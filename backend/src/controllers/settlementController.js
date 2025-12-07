const Settlement = require('../models/Settlement');
const Balance = require('../models/Balance');
const User = require('../models/User');

exports.createSettlement = async (req, res) => {
  try {
    const { toUserId, amount, groupId, note } = req.body;
    const fromUserId = req.user.uid;
    
    if (amount <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than 0' });
    }
    
    // Get user info
    const fromUser = await User.findOne({ uid: fromUserId });
    const toUser = await User.findOne({ uid: toUserId });
    
    if (!fromUser || !toUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Create settlement record
    const settlement = new Settlement({
      fromUser: {
        userId: fromUser.uid,
        email: fromUser.email,
        name: fromUser.name
      },
      toUser: {
        userId: toUser.uid,
        email: toUser.email,
        name: toUser.name
      },
      amount,
      groupId,
      note
    });
    
    await settlement.save();
    
    // Update balances
    const balance = await Balance.findOne({
      'fromUser.userId': fromUserId,
      'toUser.userId': toUserId,
      groupId: groupId || null
    });
    
    if (balance) {
      if (balance.amount > amount) {
        balance.amount -= amount;
        await balance.save();
      } else if (balance.amount < amount) {
        // Create reverse balance for remaining amount
        const remaining = amount - balance.amount;
        const reverseBalance = new Balance({
          fromUser: {
            userId: toUser.uid,
            email: toUser.email,
            name: toUser.name
          },
          toUser: {
            userId: fromUser.uid,
            email: fromUser.email,
            name: fromUser.name
          },
          amount: remaining,
          groupId: groupId || null
        });
        await reverseBalance.save();
        await Balance.findByIdAndDelete(balance._id);
      } else {
        // Exact amount, delete balance
        await Balance.findByIdAndDelete(balance._id);
      }
    } else {
      // Check for reverse balance
      const reverseBalance = await Balance.findOne({
        'fromUser.userId': toUserId,
        'toUser.userId': fromUserId,
        groupId: groupId || null
      });
      
      if (reverseBalance) {
        reverseBalance.amount += amount;
        await reverseBalance.save();
      } else {
        // Create new balance indicating user overpaid
        const newBalance = new Balance({
          fromUser: {
            userId: toUser.uid,
            email: toUser.email,
            name: toUser.name
          },
          toUser: {
            userId: fromUser.uid,
            email: fromUser.email,
            name: fromUser.name
          },
          amount,
          groupId: groupId || null
        });
        await newBalance.save();
      }
    }
    
    res.status(201).json(settlement);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getSettlementHistory = async (req, res) => {
  try {
    const userId = req.user.uid;
    const { groupId } = req.query;
    
    let query = {
      $or: [
        { 'fromUser.userId': userId },
        { 'toUser.userId': userId }
      ]
    };
    
    if (groupId) {
      query.groupId = groupId;
    }
    
    const settlements = await Settlement.find(query)
      .sort({ createdAt: -1 });
    
    res.json(settlements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};