const mongoose = require('mongoose');

const settlementSchema = new mongoose.Schema({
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
  note: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Settlement', settlementSchema);