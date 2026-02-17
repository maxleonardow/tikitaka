const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const settingsController = require('../controllers/settingsController');

router.get('/', authenticateToken, settingsController.getSettings);

module.exports = router;
