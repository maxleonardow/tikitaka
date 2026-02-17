const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { profileComplete } = require('../middleware/profileComplete');
const friendController = require('../controllers/friendController');

router.use(authenticateToken);

router.get('/', friendController.allFriends);
router.get('/pending', friendController.pendingRequests);
router.get('/activity', friendController.activity);
router.get('/friendships', friendController.allFriendships);
router.get('/friendsOfFriends', friendController.friendsOfFriends);

// Support both frontend patterns
router.post('/:recipientId', profileComplete, friendController.addFriend);
router.post('/:recipientId/add', profileComplete, friendController.addFriend);
router.delete('/:friendId', profileComplete, friendController.removeFriend);
router.patch('/:senderId/accept', profileComplete, friendController.acceptFriend);
router.put('/:senderId/accept', profileComplete, friendController.acceptFriend);
router.patch('/:senderId/deny', profileComplete, friendController.denyFriend);
router.put('/:senderId/deny', profileComplete, friendController.denyFriend);

module.exports = router;
