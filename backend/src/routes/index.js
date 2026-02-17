const express = require('express');
const router = express.Router();

const authRoutes = require('./auth');
const userRoutes = require('./users');
const gameRoutes = require('./games');
const teamRoutes = require('./teams');
const friendRoutes = require('./friends');
const tournamentRoutes = require('./tournaments');
const settingsRoutes = require('./settings');
const abilityRoutes = require('./abilities');
const gameModeRoutes = require('./gameModes');
const localeRoutes = require('./locales');

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/games', gameRoutes);
router.use('/teams', teamRoutes);
router.use('/friends', friendRoutes);
router.use('/tournaments', tournamentRoutes);
router.use('/settings', settingsRoutes);
router.use('/abilities', abilityRoutes);
router.use('/game-modes', gameModeRoutes);
router.use('/locales', localeRoutes);

module.exports = router;
