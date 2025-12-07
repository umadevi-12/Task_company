const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const expenseController = require('../controllers/expenseController');

// All routes require authentication
router.use(authenticate);

// Create expense
router.post('/', expenseController.createExpense);

// Get expenses
router.get('/', expenseController.getExpenses);

// Update expense
router.put('/:expenseId', expenseController.updateExpense);

// Delete expense
router.delete('/:expenseId', expenseController.deleteExpense);

module.exports = router;