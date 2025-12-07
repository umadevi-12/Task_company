const express = require('express');
const router = express.Router();
const { authenticate, authorizeGroupAdmin } = require('../middleware/auth');
const groupController = require('../controllers/groupController');

// All routes require authentication
router.use(authenticate);

// Create group
router.post('/', groupController.createGroup);

// Get user's groups
router.get('/', groupController.getUserGroups);

// Add member to group
router.post('/:groupId/members', authorizeGroupAdmin, groupController.addMember);

// Remove member from group
router.delete('/:groupId/members/:userId', authorizeGroupAdmin, groupController.removeMember);

// Get group members
router.get('/:groupId/members', groupController.getGroupMembers);

module.exports = router;