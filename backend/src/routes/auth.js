const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/sanctum/token', authController.login);
router.post('/google/token', authController.socialLogin);
router.post('/facebook/token', authController.socialLogin);
router.post('/apple/token', authController.socialLogin);
router.post('/password/email', authController.passwordRecovery);

module.exports = router;
