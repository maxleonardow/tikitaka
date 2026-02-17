const db = require('../../database');
const config = require('../config');

function getSettings(req, res) {
  const gameModes = db.prepare('SELECT * FROM game_modes WHERE deleted_at IS NULL').all();

  res.json({
    activities: config.ACTIVITY_TYPES,
    genders: {
      user: config.GENDERS.USER,
      team: config.GENDERS.TEAM,
      game: config.GENDERS.GAME
    },
    positions: config.POSITIONS,
    game_modes: gameModes.map(gm => ({
      ...gm,
      players_total: gm.number_of_teams * (gm.players_per_teams || 0)
    })),
    timezone: config.timezone,
    game_status: config.GAME_STATUS,
    game_payment: config.GAME_PAYMENT,
    game_type: config.GAME_TYPE,
    tournament_type: config.TOURNAMENT_TYPE
  });
}

module.exports = { getSettings };
