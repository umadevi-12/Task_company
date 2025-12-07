const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const userController = require('../controllers/userController');

// All routes require authentication
router.use(authenticate);

// Get user profile
router.get('/me', userController.getProfile);

// Get user balances
router.get('/balances', userController.getUserBalances);

// Create user (internal use)
router.post('/', userController.createUser);

module.exports = router;