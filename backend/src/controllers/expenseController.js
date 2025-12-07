const Expense = require('../models/Expense');
const Balance = require('../models/Balance');
const Group = require('../models/Group');
const User = require('../models/User');
const DebtSimplification = require('../services/debtSimplification');

exports.createExpense = async (req, res) => {
  try {
    const { description, amount, groupId, splitType, splits } = req.body;
    const userId = req.user.uid;
    
    // Validate amount
    if (amount <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than 0' });
    }
    
    // Get payer info
    const payerUser = await User.findOne({ uid: userId });
    if (!payerUser) {
      return res.status(404).json({ error: 'Payer not found' });
    }
    
    let group = null;
    if (groupId) {
      group = await Group.findById(groupId);
      if (!group) {
        return res.status(404).json({ error: 'Group not found' });
      }
      
      // Check if all participants are group members
      const participantIds = splits.map(s => s.userId);
      const allMembers = group.members.every(member => 
        participantIds.includes(member.userId)
      );
      
      if (!allMembers) {
        return res.status(400).json({ error: 'All participants must be group members' });
      }
    }
    
    // Validate splits based on split type
    let validatedSplits = [];
    
    switch (splitType) {
      case 'equal':
        const equalAmount = amount / splits.length;
        validatedSplits = splits.map(participant => ({
          ...participant,
          amount: equalAmount
        }));
        break;
        
      case 'exact':
        const totalExact = splits.reduce((sum, s) => sum + s.amount, 0);
        if (Math.abs(totalExact - amount) > 0.01) {
          return res.status(400).json({ error: 'Exact amounts must sum to total expense' });
        }
        validatedSplits = splits;
        break;
        
      case 'percent':
        const totalPercent = splits.reduce((sum, s) => sum + s.percentage, 0);
        if (Math.abs(totalPercent - 100) > 0.01) {
          return res.status(400).json({ error: 'Percentages must sum to 100' });
        }
        validatedSplits = splits.map(participant => ({
          ...participant,
          amount: (amount * participant.percentage) / 100
        }));
        break;
        
      default:
        return res.status(400).json({ error: 'Invalid split type' });
    }
    
    // Create expense
    const expense = new Expense({
      description,
      amount,
      payer: {
        userId: payerUser.uid,
        email: payerUser.email,
        name: payerUser.name
      },
      groupId,
      splitType,
      splits: validatedSplits,
      createdBy: userId
    });
    
    await expense.save();
    
    // Update balances for each split
    for (const split of validatedSplits) {
      if (split.userId !== userId) { // Skip payer themselves
        const balance = await Balance.findOne({
          'fromUser.userId': split.userId,
          'toUser.userId': userId,
          groupId: groupId || null
        });
        
        if (balance) {
          balance.amount += split.amount;
          await balance.save();
        } else {
          // Check for reverse balance
          const reverseBalance = await Balance.findOne({
            'fromUser.userId': userId,
            'toUser.userId': split.userId,
            groupId: groupId || null
          });
          
          if (reverseBalance) {
            if (reverseBalance.amount > split.amount) {
              reverseBalance.amount -= split.amount;
              await reverseBalance.save();
            } else if (reverseBalance.amount < split.amount) {
              const newBalance = new Balance({
                fromUser: {
                  userId: split.userId,
                  email: split.email,
                  name: split.name
                },
                toUser: {
                  userId: payerUser.uid,
                  email: payerUser.email,
                  name: payerUser.name
                },
                amount: split.amount - reverseBalance.amount,
                groupId: groupId || null
              });
              await newBalance.save();
              await Balance.findByIdAndDelete(reverseBalance._id);
            } else {
              await Balance.findByIdAndDelete(reverseBalance._id);
            }
          } else {
            const newBalance = new Balance({
              fromUser: {
                userId: split.userId,
                email: split.email,
                name: split.name
              },
              toUser: {
                userId: payerUser.uid,
                email: payerUser.email,
                name: payerUser.name
              },
              amount: split.amount,
              groupId: groupId || null
            });
            await newBalance.save();
          }
        }
      }
    }
    
    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getExpenses = async (req, res) => {
  try {
    const { groupId } = req.query;
    const userId = req.user.uid;
    
    let query = {};
    
    if (groupId) {
      query.groupId = groupId;
      // Verify user has access to group
      const group = await Group.findById(groupId);
      if (!group || !group.members.some(m => m.userId === userId)) {
        return res.status(403).json({ error: 'Access denied' });
      }
    } else {
      // Personal expenses
      query.$or = [
        { 'payer.userId': userId },
        { 'splits.userId': userId }
      ];
    }
    
    const expenses = await Expense.find(query)
      .sort({ createdAt: -1 })
      .populate('groupId', 'name');
    
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateExpense = async (req, res) => {
  try {
    const { expenseId } = req.params;
    const userId = req.user.uid;
    
    const expense = await Expense.findById(expenseId);
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }
    
    // Check if user is creator or payer
    if (expense.createdBy !== userId && expense.payer.userId !== userId) {
      return res.status(403).json({ error: 'Only creator or payer can update expense' });
    }
    
    const updates = req.body;
    Object.keys(updates).forEach(key => {
      expense[key] = updates[key];
    });
    
    expense.updatedAt = Date.now();
    await expense.save();
    
    res.json(expense);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteExpense = async (req, res) => {
  try {
    const { expenseId } = req.params;
    const userId = req.user.uid;
    
    const expense = await Expense.findById(expenseId);
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }
    
    // Check if user is creator or payer
    if (expense.createdBy !== userId && expense.payer.userId !== userId) {
      return res.status(403).json({ error: 'Only creator or payer can delete expense' });
    }
    
    await Expense.findByIdAndDelete(expenseId);
    
    // TODO: Revert balances (implementation depends on requirements)
    
    res.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};