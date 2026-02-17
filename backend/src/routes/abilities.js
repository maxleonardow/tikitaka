const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const abilitiesController = require('../controllers/abilitiesController');

router.get('/', authenticateToken, abilitiesController.getAbilities);

module.exports = router;
