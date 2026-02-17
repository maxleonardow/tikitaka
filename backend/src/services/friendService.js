const db = require('../../database');
const notifyService = require('./notifyService');
const config = require('../config');

function addFriend(userId, recipientId) {
  if (userId === recipientId) throw new Error('Cannot friend yourself');

  const existing = db.prepare(`
    SELECT * FROM friendships
    WHERE (sender_id = ? AND recipient_id = ?) OR (sender_id = ? AND recipient_id = ?)
  `).get(userId, recipientId, recipientId, userId);

  if (existing) {
    if (existing.status === 'accepted') throw new Error('Already friends');
    if (existing.status === 'pending') throw new Error('Request already pending');
  }

  const now = Math.floor(Date.now() / 1000);
  db.prepare(`
    INSERT INTO friendships (sender_id, recipient_id, status, created_at, updated_at)
    VALUES (?, ?, 'pending', ?, ?)
  `).run(userId, recipientId, now, now);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  notifyService.createNotification(config.NOTIFICATION_CODES.FRIEND_ADD, [recipientId],
    { id: userId, type: 'User', name: user.name, img: user.img },
    { id: user.id, name: user.name, img: user.img });

  return { success: true };
}

function acceptFriend(userId, senderId) {
  const now = Math.floor(Date.now() / 1000);
  const result = db.prepare(`
    UPDATE friendships SET status = 'accepted', updated_at = ?
    WHERE sender_id = ? AND recipient_id = ? AND status = 'pending'
  `).run(now, senderId, userId);

  if (result.changes === 0) throw new Error('No pending request found');

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  notifyService.createNotification(config.NOTIFICATION_CODES.FRIEND_ACCEPT, [senderId],
    { id: userId, type: 'User', name: user.name, img: user.img },
    { id: user.id, name: user.name, img: user.img });

  return { success: true };
}

function denyFriend(userId, senderId) {
  const now = Math.floor(Date.now() / 1000);
  db.prepare(`
    UPDATE friendships SET status = 'denied', updated_at = ?
    WHERE sender_id = ? AND recipient_id = ? AND status = 'pending'
  `).run(now, senderId, userId);
  return { success: true };
}

function removeFriend(userId, friendId) {
  db.prepare(`
    DELETE FROM friendships
    WHERE ((sender_id = ? AND recipient_id = ?) OR (sender_id = ? AND recipient_id = ?))
    AND status = 'accepted'
  `).run(userId, friendId, friendId, userId);
  return { success: true };
}

function getAllFriends(userId) {
  return db.prepare(`
    SELECT u.* FROM users u
    WHERE u.id IN (
      SELECT CASE WHEN sender_id = ? THEN recipient_id ELSE sender_id END
      FROM friendships
      WHERE (sender_id = ? OR recipient_id = ?) AND status = 'accepted'
    ) AND u.deleted_at IS NULL
  `).all(userId, userId, userId);
}

function getPendingRequests(userId) {
  return db.prepare(`
    SELECT f.*, u.id as u_id, u.firstname, u.lastname, u.name as u_name, u.username, u.img as u_img
    FROM friendships f
    JOIN users u ON u.id = f.sender_id
    WHERE f.recipient_id = ? AND f.status = 'pending'
    ORDER BY f.created_at DESC
  `).all(userId);
}

function getAllFriendships(userId) {
  return db.prepare(`
    SELECT f.*,
      su.name as sender_name, su.img as sender_img, su.username as sender_username,
      ru.name as recipient_name, ru.img as recipient_img, ru.username as recipient_username
    FROM friendships f
    JOIN users su ON su.id = f.sender_id
    JOIN users ru ON ru.id = f.recipient_id
    WHERE f.sender_id = ? OR f.recipient_id = ?
    ORDER BY f.updated_at DESC
  `).all(userId, userId);
}

function getFriendsOfFriends(userId) {
  const friendIds = getAllFriends(userId).map(f => f.id);
  if (friendIds.length === 0) return [];

  const placeholders = friendIds.map(() => '?').join(',');
  return db.prepare(`
    SELECT DISTINCT u.* FROM users u
    WHERE u.id IN (
      SELECT CASE WHEN sender_id IN (${placeholders}) THEN recipient_id ELSE sender_id END
      FROM friendships
      WHERE (sender_id IN (${placeholders}) OR recipient_id IN (${placeholders})) AND status = 'accepted'
    )
    AND u.id != ?
    AND u.id NOT IN (${placeholders})
    AND u.deleted_at IS NULL
  `).all(...friendIds, ...friendIds, ...friendIds, userId, ...friendIds);
}

function getFriendshipStatus(userId, otherUserId) {
  const friendship = db.prepare(`
    SELECT * FROM friendships
    WHERE (sender_id = ? AND recipient_id = ?) OR (sender_id = ? AND recipient_id = ?)
  `).get(userId, otherUserId, otherUserId, userId);

  if (!friendship) return 'none';
  if (friendship.status === 'accepted') return 'friends';
  if (friendship.status === 'pending' && friendship.sender_id === userId) return 'pending_sent';
  if (friendship.status === 'pending' && friendship.recipient_id === userId) return 'pending_received';
  return friendship.status;
}

module.exports = {
  addFriend, acceptFriend, denyFriend, removeFriend,
  getAllFriends, getPendingRequests, getAllFriendships, getFriendsOfFriends,
  getFriendshipStatus
};
