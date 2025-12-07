const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const balanceController = require('../controllers/balanceController');

// All routes require authentication
router.use(authenticate);

// Get user balances
router.get('/', balanceController.getUserBalances);

// Get group balances
router.get('/group/:groupId', balanceController.getGroupBalances);

// Simplify debts
router.get('/simplify', balanceController.simplifyDebts);

module.exports = router;