const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const tournamentController = require('../controllers/tournamentController');

router.use(authenticateToken);

router.get('/', tournamentController.listTournaments);
router.post('/', tournamentController.createTournament);
router.get('/:id', tournamentController.showTournament);
router.put('/:id', tournamentController.updateTournament);
router.delete('/:id', tournamentController.deleteTournament);
router.post('/media', upload.single('file'), tournamentController.uploadMedia);

module.exports = router;
