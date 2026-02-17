const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { loadPermissions } = require('../middleware/authGates');
const { profileComplete } = require('../middleware/profileComplete');
const { upload } = require('../middleware/upload');
const gameController = require('../controllers/gameController');

router.use(authenticateToken, loadPermissions);

router.get('/', gameController.listGames);
router.get('/create', gameController.getCreateMeta);
router.post('/', profileComplete, gameController.createGame);
router.post('/media', upload.single('file'), gameController.uploadMedia);
router.get('/:id', gameController.showGame);
router.put('/:id', profileComplete, gameController.updateGame);
router.delete('/:id', gameController.deleteGame);
router.delete('/:id/cancel', gameController.cancelGame);
router.put('/:id/cancel', gameController.cancelGame);       // alias for frontend
router.post('/:id/join', profileComplete, gameController.joinGame);
router.delete('/:id/leave', profileComplete, gameController.leaveGame);
router.post('/:id/leave', profileComplete, gameController.leaveGame);  // alias for frontend
router.get('/:id/players', gameController.getPlayers);
router.delete('/:id/players', gameController.removePlayers);
router.get('/:id/pending', gameController.getPendingPlayers);
router.patch('/:id/accept', gameController.acceptPlayer);
router.patch('/:id/deny', gameController.denyPlayer);
router.get('/:id/qualify', gameController.getQualifyPlayers);
router.post('/:id/qualify', gameController.qualifyPlayers);

module.exports = router;
