const db = require('../../database');

function getUserPermissions(userId) {
  const rows = db.prepare(`
    SELECT DISTINCT p.title FROM permissions p
    JOIN permission_role pr ON pr.permission_id = p.id
    JOIN role_user ru ON ru.role_id = pr.role_id
    WHERE ru.user_id = ? AND p.deleted_at IS NULL
  `).all(userId);
  return rows.map(r => r.title);
}

function gate(permission) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthenticated' });
    }
    const perms = getUserPermissions(req.user.id);
    if (!perms.includes(permission)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    next();
  };
}

function loadPermissions(req, res, next) {
  if (req.user) {
    req.user.permissions = getUserPermissions(req.user.id);
  }
  next();
}

module.exports = { gate, loadPermissions, getUserPermissions };
