const mongoose = require('mongoose');

const balanceSchema = new mongoose.Schema({
  fromUser: {
    userId: String,
    email: String,
    name: String
  },
  toUser: {
    userId: String,
    email: String,
    name: String
  },
  amount: {
    type: Number,
    required: true
  },
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Balance', balanceSchema);