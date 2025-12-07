const Balance = require('../models/Balance');
const DebtSimplification = require('../services/debtSimplification');

exports.getUserBalances = async (req, res) => {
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
    
    const balances = await Balance.find(query);
    
    res.json(balances);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getGroupBalances = async (req, res) => {
  try {
    const { groupId } = req.params;
    
    const balances = await Balance.find({ groupId });
    
    res.json(balances);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.simplifyDebts = async (req, res) => {
  try {
    const { groupId } = req.query;
    
    let query = {};
    if (groupId) {
      query.groupId = groupId;
    }
    
    const balances = await Balance.find(query);
    
    const simplifiedTransactions = DebtSimplification.simplifyGroupDebts(balances);
    
    res.json({
      originalBalances: balances.length,
      simplifiedTransactions,
      transactionCount: simplifiedTransactions.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};