const User = require('../models/User');
const Balance = require('../models/Balance');
const Group = require('../models/Group');

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findOne({ uid: req.user.uid });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getUserBalances = async (req, res) => {
  try {
    const userId = req.user.uid;
    
    // Calculate total owed (user owes others)
    const totalOwed = await Balance.aggregate([
      { $match: { 'fromUser.userId': userId } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    // Calculate total to receive (others owe user)
    const totalToReceive = await Balance.aggregate([
      { $match: { 'toUser.userId': userId } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    // Calculate individual balances
    const balances = await Balance.find({
      $or: [
        { 'fromUser.userId': userId },
        { 'toUser.userId': userId }
      ]
    });
    
    // Calculate global balance
    const globalBalance = (totalToReceive[0]?.total || 0) - (totalOwed[0]?.total || 0);
    
    res.json({
      totalOwed: totalOwed[0]?.total || 0,
      totalToReceive: totalToReceive[0]?.total || 0,
      globalBalance,
      balances
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createUser = async (req, res) => {
  try {
    const { uid, email, name } = req.body;
    
    const existingUser = await User.findOne({ uid });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }
    
    const user = new User({
      uid,
      email,
      name
    });
    
    await user.save();
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};