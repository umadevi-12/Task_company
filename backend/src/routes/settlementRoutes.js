const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const settlementController = require('../controllers/settlementController');

// All routes require authentication
router.use(authenticate);

// Create settlement
router.post('/', settlementController.createSettlement);

// Get settlement history
router.get('/', settlementController.getSettlementHistory);

module.exports = router;