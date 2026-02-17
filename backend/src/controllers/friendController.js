const friendService = require('../services/friendService');
const activityService = require('../services/activityService');
const { formatUserMin } = require('../utils/formatAttribute');

function allFriends(req, res) {
  const friends = friendService.getAllFriends(req.user.id);
  res.json({ data: friends.map(formatUserMin) });
}

function pendingRequests(req, res) {
  const pending = friendService.getPendingRequests(req.user.id);
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  res.json({
    data: pending.slice(offset, offset + limit).map(p => ({
      id: p.id,
      sender: { id: p.u_id, name: p.u_name, firstname: p.firstname, lastname: p.lastname, username: p.username, img: p.u_img },
      created_at: p.created_at
    })),
    meta: { current_page: page, per_page: limit, total: pending.length, last_page: Math.ceil(pending.length / limit) }
  });
}

function activity(req, res) {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  const activities = activityService.getFriendsActivities(req.user.id, limit, offset);

  res.json({
    data: activities.map(a => ({
      id: a.id, type: a.type, description: a.description,
      subject_id: a.subject_id, subject_type: a.subject_type, created_at: a.created_at,
      user: { id: a.u_id, name: a.u_name, firstname: a.firstname, lastname: a.lastname, username: a.username, img: a.u_img }
    }))
  });
}

function allFriendships(req, res) {
  const friendships = friendService.getAllFriendships(req.user.id);
  res.json({ data: friendships });
}

function friendsOfFriends(req, res) {
  const fof = friendService.getFriendsOfFriends(req.user.id);
  res.json({ data: fof.map(formatUserMin) });
}

function addFriend(req, res) {
  try {
    const result = friendService.addFriend(req.user.id, parseInt(req.params.recipientId));
    res.json(result);
  } catch (err) {
    res.status(422).json({ message: err.message });
  }
}

function removeFriend(req, res) {
  friendService.removeFriend(req.user.id, parseInt(req.params.friendId));
  res.json({ success: true });
}

function acceptFriend(req, res) {
  try {
    friendService.acceptFriend(req.user.id, parseInt(req.params.senderId));
    res.json({ success: true });
  } catch (err) {
    res.status(422).json({ message: err.message });
  }
}

function denyFriend(req, res) {
  friendService.denyFriend(req.user.id, parseInt(req.params.senderId));
  res.json({ success: true });
}

module.exports = { allFriends, pendingRequests, activity, allFriendships, friendsOfFriends, addFriend, removeFriend, acceptFriend, denyFriend };
