const bcrypt = require('bcryptjs');
const db = require('../../database');
const { haversineSQL } = require('../utils/haversine');
const { formatUser, formatUserMin, formatPosition, formatGender } = require('../utils/formatAttribute');
const friendService = require('../services/friendService');
const activityService = require('../services/activityService');

function listUsers(req, res) {
  const { s, location_lat, location_lng, distance, gender, position, sort, order, limit, page } = req.query;
  const currentUserId = req.user.id;

  let where = ['u.deleted_at IS NULL', 'u.active = 1', `u.id != ${currentUserId}`];
  let params = [];

  if (s) {
    where.push(`(u.name LIKE ? OR u.firstname LIKE ? OR u.lastname LIKE ? OR u.username LIKE ? OR u.email LIKE ?)`);
    const search = `%${s}%`;
    params.push(search, search, search, search, search);
  }

  if (gender) {
    where.push('u.gender = ?');
    params.push(parseInt(gender));
  }

  if (position) {
    const positions = Array.isArray(position) ? position : [position];
    where.push(`u.position IN (${positions.map(() => '?').join(',')})`);
    params.push(...positions.map(p => parseInt(p)));
  }

  if (location_lat && location_lng && distance) {
    where.push('u.location_lat IS NOT NULL');
    where.push('u.location_lng IS NOT NULL');
    where.push(haversineSQL(location_lat, location_lng, parseFloat(distance) / 1000, 'u.location_lat', 'u.location_lng'));
  }

  const whereClause = where.length > 0 ? 'WHERE ' + where.join(' AND ') : '';
  const sortCol = sort || 'u.id';
  const sortOrder = (order || 'desc').toUpperCase();
  const lim = parseInt(limit) || 10;
  const pg = parseInt(page) || 1;
  const offset = (pg - 1) * lim;

  const countRow = db.prepare(`SELECT COUNT(*) as count FROM users u ${whereClause}`).get(...params);
  const users = db.prepare(`
    SELECT u.*, us.rate, us.numberOfRatings, us.numberOfPlayed, us.numberOfAttended
    FROM users u
    LEFT JOIN user_stats us ON us.user_id = u.id
    ${whereClause}
    ORDER BY ${sortCol} ${sortOrder}
    LIMIT ? OFFSET ?
  `).all(...params, lim, offset);

  res.json({
    data: users.map(u => ({
      ...formatUser(u),
      stats: { rate: u.rate, numberOfRatings: u.numberOfRatings, numberOfPlayed: u.numberOfPlayed, numberOfAttended: u.numberOfAttended }
    })),
    meta: { current_page: pg, per_page: lim, total: countRow.count, last_page: Math.ceil(countRow.count / lim) }
  });
}

function showUser(req, res) {
  const user = db.prepare('SELECT * FROM users WHERE id = ? AND deleted_at IS NULL').get(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  const stats = db.prepare('SELECT * FROM user_stats WHERE user_id = ?').get(user.id);
  const friends = friendService.getAllFriends(user.id);
  const friendStatus = friendService.getFriendshipStatus(req.user.id, user.id);

  const teams = db.prepare(`
    SELECT t.* FROM teams t
    JOIN team_user tu ON tu.team_id = t.id
    WHERE tu.user_id = ? AND tu.status = 2 AND t.deleted_at IS NULL
  `).all(user.id);

  const games = db.prepare(`
    SELECT g.* FROM games g
    JOIN game_user gu ON gu.game_id = g.id
    WHERE gu.user_id = ? AND gu.status = 2 AND g.deleted_at IS NULL AND g.status != 3
    ORDER BY g.date DESC
  `).all(user.id);

  res.json({
    ...formatUser(user),
    stats,
    friends: friends.map(formatUserMin),
    friends_count: friends.length,
    teams: teams.map(t => ({ id: t.id, name: t.name, img: t.img, gender: t.gender })),
    teams_count: teams.length,
    games: games.map(g => ({ id: g.id, name: g.name, date: g.date, status: g.status })),
    games_count: games.length,
    friendship_status: friendStatus
  });
}

function createUser(req, res) {
  const { firstname, lastname, name, email, username, password, description, position, gender, birthday, phone, location_lat, location_lng, place_id, formatted_location } = req.body;

  if (!email) return res.status(422).json({ message: 'Email is required' });

  const hashedPassword = bcrypt.hashSync(password || 'password123', 10);
  const now = Math.floor(Date.now() / 1000);

  const result = db.prepare(`
    INSERT INTO users (firstname, lastname, name, email, username, password, description, position, gender, birthday, phone,
      location_lat, location_lng, place_id, formatted_location, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(firstname, lastname, name, email, username, hashedPassword, description, position, gender, birthday, phone,
    location_lat, location_lng, place_id, formatted_location, now, now);

  db.prepare('INSERT OR IGNORE INTO role_user (user_id, role_id) VALUES (?, 2)').run(result.lastInsertRowid);
  db.prepare('INSERT OR IGNORE INTO user_stats (user_id) VALUES (?)').run(result.lastInsertRowid);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(formatUser(user));
}

function updateUser(req, res) {
  const userId = parseInt(req.params.id);
  const now = Math.floor(Date.now() / 1000);
  const fields = [];
  const values = [];

  const allowed = ['firstname', 'lastname', 'name', 'description', 'username', 'position', 'gender', 'birthday', 'phone', 'location_lat', 'location_lng', 'place_id', 'formatted_location'];

  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(req.body[key]);
    }
  }

  if (req.body.password) {
    fields.push('password = ?');
    values.push(bcrypt.hashSync(req.body.password, 10));
  }

  if (fields.length === 0) return res.status(400).json({ message: 'No fields to update' });

  fields.push('updated_at = ?');
  values.push(now);
  values.push(userId);

  db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`).run(...values);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  const stats = db.prepare('SELECT * FROM user_stats WHERE user_id = ?').get(userId);
  res.json({ ...formatUser(user), stats });
}

function deleteUser(req, res) {
  const now = Math.floor(Date.now() / 1000);
  db.prepare('UPDATE users SET deleted_at = ?, updated_at = ? WHERE id = ?').run(now, now, req.params.id);
  res.status(204).send();
}

function validateUser(req, res) {
  const stats = db.prepare('SELECT * FROM user_stats WHERE user_id = ?').get(req.user.id);
  res.json({ ...formatUser(req.user), stats });
}

function uploadMedia(req, res) {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

  const imgPath = '/uploads/' + req.file.filename;
  const now = Math.floor(Date.now() / 1000);

  db.prepare('UPDATE users SET img = ?, updated_at = ? WHERE id = ?').run(imgPath, now, req.user.id);

  db.prepare(`
    INSERT INTO media (model_type, model_id, collection_name, file_name, mime_type, size, created_at, updated_at)
    VALUES ('User', ?, 'user_img', ?, ?, ?, ?, ?)
  `).run(req.user.id, req.file.filename, req.file.mimetype, req.file.size, now, now);

  res.status(201).json({ img: imgPath });
}

function getUserActivity(req, res) {
  const userId = parseInt(req.params.id);
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  const activities = activityService.getUserActivities(userId, limit, offset);
  const total = activityService.countUserActivities(userId);

  res.json({
    data: activities.map(a => ({
      id: a.id,
      type: a.type,
      description: a.description,
      subject_id: a.subject_id,
      subject_type: a.subject_type,
      created_at: a.created_at,
      user: { id: a.u_id, name: a.u_name, firstname: a.firstname, lastname: a.lastname, username: a.username, img: a.u_img }
    })),
    meta: { current_page: page, per_page: limit, total, last_page: Math.ceil(total / limit) }
  });
}

function getUserTeams(req, res) {
  const userId = parseInt(req.params.id);
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  const teams = db.prepare(`
    SELECT t.*, (SELECT COUNT(*) FROM team_user WHERE team_id = t.id AND status = 2) as accepted_players_count
    FROM teams t
    JOIN team_user tu ON tu.team_id = t.id
    WHERE tu.user_id = ? AND tu.status = 2 AND t.deleted_at IS NULL
    ORDER BY t.created_at DESC
    LIMIT ? OFFSET ?
  `).all(userId, limit, offset);

  const countRow = db.prepare(`
    SELECT COUNT(*) as count FROM teams t
    JOIN team_user tu ON tu.team_id = t.id
    WHERE tu.user_id = ? AND tu.status = 2 AND t.deleted_at IS NULL
  `).get(userId);

  res.json({
    data: teams,
    meta: { current_page: page, per_page: limit, total: countRow.count, last_page: Math.ceil(countRow.count / limit) }
  });
}

function getUserGames(req, res) {
  const userId = parseInt(req.params.id);
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  const games = db.prepare(`
    SELECT g.*, gm.name as game_mode_name, gm.number_of_teams, gm.players_per_teams,
      (SELECT COUNT(*) FROM game_user WHERE game_id = g.id AND status = 2) as accepted_players_count
    FROM games g
    LEFT JOIN game_modes gm ON gm.id = g.game_mode_id
    JOIN game_user gu ON gu.game_id = g.id
    WHERE gu.user_id = ? AND gu.status = 2 AND g.deleted_at IS NULL AND g.status != 3
    ORDER BY g.date DESC
    LIMIT ? OFFSET ?
  `).all(userId, limit, offset);

  const countRow = db.prepare(`
    SELECT COUNT(*) as count FROM games g
    JOIN game_user gu ON gu.game_id = g.id
    WHERE gu.user_id = ? AND gu.status = 2 AND g.deleted_at IS NULL AND g.status != 3
  `).get(userId);

  res.json({
    data: games,
    meta: { current_page: page, per_page: limit, total: countRow.count, last_page: Math.ceil(countRow.count / limit) }
  });
}

function getUserFriends(req, res) {
  const userId = parseInt(req.params.id);
  const friends = friendService.getAllFriends(userId);

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  res.json({
    data: friends.slice(offset, offset + limit).map(formatUserMin),
    meta: { current_page: page, per_page: limit, total: friends.length, last_page: Math.ceil(friends.length / limit) }
  });
}

module.exports = {
  listUsers, showUser, createUser, updateUser, deleteUser, validateUser,
  uploadMedia, getUserActivity, getUserTeams, getUserGames, getUserFriends
};
