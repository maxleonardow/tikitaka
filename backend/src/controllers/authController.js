const bcrypt = require('bcryptjs');
const db = require('../../database');
const { generateToken } = require('../middleware/auth');
const { formatUser } = require('../utils/formatAttribute');

function register(req, res) {
  const { firstname, lastname, name, email, password, username } = req.body;

  if (!email || !password) {
    return res.status(422).json({ message: 'Email and password are required' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(422).json({ message: 'Email already taken' });
  }

  if (username) {
    const existingUsername = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
    if (existingUsername) {
      return res.status(422).json({ message: 'Username already taken' });
    }
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const now = Math.floor(Date.now() / 1000);

  const result = db.prepare(`
    INSERT INTO users (firstname, lastname, name, email, username, password, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(firstname || '', lastname || '', name || `${firstname || ''} ${lastname || ''}`.trim(), email, username || email.split('@')[0], hashedPassword, now, now);

  const userId = result.lastInsertRowid;

  // Assign Player role (id=2)
  db.prepare('INSERT OR IGNORE INTO role_user (user_id, role_id) VALUES (?, 2)').run(userId);

  // Create stats
  db.prepare('INSERT OR IGNORE INTO user_stats (user_id) VALUES (?)').run(userId);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  const token = generateToken(userId);

  res.status(201).json({ token, user: formatUser(user) });
}

function login(req, res) {
  const { email, password, device_name } = req.body;

  if (!email || !password) {
    return res.status(422).json({ message: 'Email and password are required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ? AND deleted_at IS NULL').get(email);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  if (!bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  if (!user.active) {
    return res.status(401).json({ message: 'Inactive User' });
  }

  const token = generateToken(user.id);
  const stats = db.prepare('SELECT * FROM user_stats WHERE user_id = ?').get(user.id);

  res.json({ token, user: { ...formatUser(user), stats } });
}

function socialLogin(req, res) {
  const { token: socialToken, email, name, device_name } = req.body;

  if (!email) {
    return res.status(422).json({ message: 'Email is required' });
  }

  let user = db.prepare('SELECT * FROM users WHERE email = ? AND deleted_at IS NULL').get(email);

  if (!user) {
    const now = Math.floor(Date.now() / 1000);
    const hashedPassword = bcrypt.hashSync('social-login-' + Date.now(), 10);
    const result = db.prepare(`
      INSERT INTO users (name, email, username, password, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(name || email.split('@')[0], email, email.split('@')[0] + '_' + Date.now(), hashedPassword, now, now);

    db.prepare('INSERT OR IGNORE INTO role_user (user_id, role_id) VALUES (?, 2)').run(result.lastInsertRowid);
    db.prepare('INSERT OR IGNORE INTO user_stats (user_id) VALUES (?)').run(result.lastInsertRowid);
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  }

  const jwtToken = generateToken(user.id);
  const stats = db.prepare('SELECT * FROM user_stats WHERE user_id = ?').get(user.id);

  res.json({ token: jwtToken, user: { ...formatUser(user), stats } });
}

function passwordRecovery(req, res) {
  res.json({ message: 'If the email exists, a recovery link has been sent.' });
}

module.exports = { register, login, socialLogin, passwordRecovery };
