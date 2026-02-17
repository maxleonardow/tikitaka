const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const localesController = require('../controllers/localesController');

router.use(authenticateToken);

router.get('/languages', localesController.getLanguages);
router.get('/messages', localesController.getMessages);

module.exports = router;
