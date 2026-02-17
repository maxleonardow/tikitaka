const jwt = require('jsonwebtoken');
const db = require('../../database');
const { jwtSecret } = require('../config');

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Unauthenticated' });
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    const user = db.prepare('SELECT * FROM users WHERE id = ? AND deleted_at IS NULL').get(decoded.userId);

    if (!user) {
      return res.status(401).json({ message: 'Unauthenticated' });
    }

    if (!user.active) {
      return res.status(401).json({ message: 'Inactive User' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Unauthenticated' });
  }
}

function generateToken(userId) {
  return jwt.sign({ userId }, jwtSecret, { expiresIn: '7d' });
}

module.exports = { authenticateToken, generateToken };
