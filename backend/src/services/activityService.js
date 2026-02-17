const db = require('../../database');

function createActivity(userId, type, subjectType, subjectId, description) {
  const now = Math.floor(Date.now() / 1000);
  db.prepare(`
    INSERT INTO activities (type, description, subject_type, subject_id, user_id, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(type, description, subjectType, subjectId, userId, now, now);
}

function getUserActivities(userId, limit = 20, offset = 0) {
  return db.prepare(`
    SELECT a.*, u.id as u_id, u.firstname, u.lastname, u.name as u_name, u.username, u.img as u_img
    FROM activities a
    JOIN users u ON u.id = a.user_id
    WHERE a.user_id = ?
    ORDER BY a.created_at DESC
    LIMIT ? OFFSET ?
  `).all(userId, limit, offset);
}

function getFriendsActivities(userId, limit = 20, offset = 0) {
  return db.prepare(`
    SELECT a.*, u.id as u_id, u.firstname, u.lastname, u.name as u_name, u.username, u.img as u_img
    FROM activities a
    JOIN users u ON u.id = a.user_id
    WHERE a.user_id IN (
      SELECT CASE WHEN sender_id = ? THEN recipient_id ELSE sender_id END
      FROM friendships WHERE (sender_id = ? OR recipient_id = ?) AND status = 'accepted'
    )
    ORDER BY a.created_at DESC
    LIMIT ? OFFSET ?
  `).all(userId, userId, userId, limit, offset);
}

function countUserActivities(userId) {
  const row = db.prepare('SELECT COUNT(*) as count FROM activities WHERE user_id = ?').get(userId);
  return row.count;
}

module.exports = { createActivity, getUserActivities, getFriendsActivities, countUserActivities };
