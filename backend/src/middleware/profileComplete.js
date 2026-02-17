function profileComplete(req, res, next) {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ message: 'Unauthenticated' });
  }

  const requiredFields = ['position', 'gender', 'birthday', 'phone', 'location_lat', 'location_lng'];
  const missing = requiredFields.filter(f => user[f] == null || user[f] === '');

  if (missing.length > 0) {
    return res.status(403).json({
      message: 'Profile Incomplete',
      missing
    });
  }

  next();
}

module.exports = { profileComplete };
