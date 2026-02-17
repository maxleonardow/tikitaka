const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { loadPermissions } = require('../middleware/authGates');
const { upload } = require('../middleware/upload');
const userController = require('../controllers/userController');
const notifyService = require('../services/notifyService');
const chatService = require('../services/chatService');
const friendService = require('../services/friendService');

router.use(authenticateToken, loadPermissions);

// ===== /me routes (must be before /:id) =====
router.get('/me', (req, res) => {
  // Re-use showUser with user's own id
  req.params.id = req.user.id;
  userController.showUser(req, res);
});

router.put('/me', (req, res) => {
  req.params.id = req.user.id;
  userController.updateUser(req, res);
});

router.get('/me/stats', (req, res) => {
  const db = require('../../database');
  const stats = db.prepare('SELECT * FROM user_stats WHERE user_id = ?').get(req.user.id);
  res.json(stats || { rate: 0, numberOfRatings: 0, numberOfPlayed: 0, numberOfAttended: 0 });
});

router.get('/me/notifications', (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const perPage = parseInt(req.query.per_page) || 20;
    const notifications = notifyService.getUserNotifications(req.user.id, page, perPage);
    res.json({ data: notifications });
  } catch (err) {
    console.error('Error fetching notifications:', err.message);
    res.json({ data: [] });
  }
});

router.get('/me/notifications/pending', (req, res) => {
  try {
    const count = notifyService.getPendingCounts(req.user.id);
    res.json({ count });
  } catch (err) {
    console.error('Error fetching pending counts:', err.message);
    res.json({ count: 0 });
  }
});

router.put('/me/notifications/:notifId/read', (req, res) => {
  try {
    notifyService.markAsRead(req.params.notifId, req.user.id);
    res.json({ success: true });
  } catch (err) {
    res.json({ success: false });
  }
});

router.put('/me/notifications/read-all', (req, res) => {
  try {
    notifyService.markAllAsRead(req.user.id);
    res.json({ success: true });
  } catch (err) {
    res.json({ success: false });
  }
});

router.get('/me/chats', (req, res) => {
  try {
    const chats = chatService.getUserChats(req.user.id);
    res.json({ chats });
  } catch (err) {
    console.error('Error fetching chats:', err.message);
    res.json({ chats: [] });
  }
});

router.get('/me/friends', (req, res) => {
  try {
    const friends = friendService.getAllFriends(req.user.id);
    res.json({ data: friends });
  } catch (err) {
    console.error('Error fetching friends:', err.message);
    res.json({ data: [] });
  }
});

router.get('/me/games', (req, res) => {
  req.params.id = req.user.id;
  userController.getUserGames(req, res);
});

router.get('/me/teams', (req, res) => {
  req.params.id = req.user.id;
  userController.getUserTeams(req, res);
});

// ===== Standard resource routes =====
router.get('/', userController.listUsers);
router.get('/validate', userController.validateUser);
router.post('/', userController.createUser);
router.post('/media', upload.single('file'), userController.uploadMedia);
router.get('/:id', userController.showUser);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);
router.get('/:id/activity', userController.getUserActivity);
router.get('/:id/teams', userController.getUserTeams);
router.get('/:id/games', userController.getUserGames);
router.get('/:id/friends', userController.getUserFriends);

module.exports = router;
