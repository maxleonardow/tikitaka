const { getUserPermissions } = require('../middleware/authGates');

function getAbilities(req, res) {
  const perms = getUserPermissions(req.user.id);
  res.json({ data: perms });
}

module.exports = { getAbilities };
