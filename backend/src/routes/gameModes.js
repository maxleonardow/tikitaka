const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const gameModeController = require('../controllers/gameModeController');

router.use(authenticateToken);

router.get('/', gameModeController.listGameModes);
router.post('/', gameModeController.createGameMode);
router.get('/:id', gameModeController.showGameMode);
router.put('/:id', gameModeController.updateGameMode);
router.delete('/:id', gameModeController.deleteGameMode);

module.exports = router;
