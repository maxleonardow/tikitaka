const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { loadPermissions } = require('../middleware/authGates');
const { profileComplete } = require('../middleware/profileComplete');
const { upload } = require('../middleware/upload');
const teamController = require('../controllers/teamController');

router.use(authenticateToken, loadPermissions);

router.get('/', teamController.listTeams);
router.get('/create', teamController.getCreateMeta);
router.post('/', profileComplete, teamController.createTeam);
router.post('/media', upload.single('file'), teamController.uploadMedia);
router.get('/:id', teamController.showTeam);
router.put('/:id', profileComplete, teamController.updateTeam);
router.delete('/:id', teamController.deleteTeam);
router.post('/:id/join', profileComplete, teamController.joinTeam);
router.delete('/:id/leave', profileComplete, teamController.leaveTeam);
router.get('/:id/players', teamController.getPlayers);
router.post('/:id/players', profileComplete, teamController.addPlayers);
router.delete('/:id/players', teamController.removePlayers);
router.get('/:id/players/pending', teamController.getPendingPlayers);
router.patch('/:id/players/:userId/accept', profileComplete, teamController.acceptPlayer);
router.patch('/:id/players/:userId/deny', profileComplete, teamController.denyPlayer);

module.exports = router;
