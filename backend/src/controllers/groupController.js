const Group = require('../models/Group');
const User = require('../models/User');

exports.createGroup = async (req, res) => {
  try {
    const { name, description } = req.body;
    const adminId = req.user.uid;
    
    // Get admin user info
    const adminUser = await User.findOne({ uid: adminId });
    if (!adminUser) {
      return res.status(404).json({ error: 'Admin user not found' });
    }
    
    const group = new Group({
      name,
      description,
      admin: adminId,
      members: [{
        userId: adminId,
        email: adminUser.email,
        name: adminUser.name
      }]
    });
    
    await group.save();
    res.status(201).json(group);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.addMember = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { email } = req.body;
    
    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }
    
    // Check if user is group admin
    if (group.admin !== req.user.uid) {
      return res.status(403).json({ error: 'Only admin can add members' });
    }
    
    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Check if user is already a member
    const isMember = group.members.some(member => member.userId === user.uid);
    if (isMember) {
      return res.status(400).json({ error: 'User is already a member' });
    }
    
    // Add user to group
    group.members.push({
      userId: user.uid,
      email: user.email,
      name: user.name
    });
    
    await group.save();
    res.json(group);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.removeMember = async (req, res) => {
  try {
    const { groupId, userId } = req.params;
    
    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }
    
    // Check if user is group admin
    if (group.admin !== req.user.uid) {
      return res.status(403).json({ error: 'Only admin can remove members' });
    }
    
    // Check if trying to remove admin
    if (userId === group.admin) {
      return res.status(400).json({ error: 'Cannot remove admin from group' });
    }
    
    // Remove member
    group.members = group.members.filter(member => member.userId !== userId);
    
    await group.save();
    res.json(group);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getUserGroups = async (req, res) => {
  try {
    const groups = await Group.find({
      'members.userId': req.user.uid
    });
    
    res.json(groups);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getGroupMembers = async (req, res) => {
  try {
    const { groupId } = req.params;
    
    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }
    
    // Check if user is a member of the group
    const isMember = group.members.some(member => member.userId === req.user.uid);
    if (!isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    res.json(group.members);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};