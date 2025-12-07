const mongoose = require('mongoose');

const splitSchema = new mongoose.Schema({
  userId: String,
  email: String,
  name: String,
  amount: Number,
  percentage: Number,
  paid: {
    type: Boolean,
    default: false
  }
});

const expenseSchema = new mongoose.Schema({
  description: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'USD'
  },
  payer: {
    userId: String,
    email: String,
    name: String
  },
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group'
  },
  splitType: {
    type: String,
    enum: ['equal', 'exact', 'percent'],
    required: true
  },
  splits: [splitSchema],
  createdBy: {
    type: String,
    required: true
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

module.exports = mongoose.model('Expense', expenseSchema);