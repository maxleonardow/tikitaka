const db = require('../../database');
const activityService = require('./activityService');
const notifyService = require('./notifyService');
const config = require('../config');

function createGame(data, userId) {
  const now = Math.floor(Date.now() / 1000);
  const gameDate = data.date instanceof Date ? Math.floor(data.date.getTime() / 1000) : parseInt(data.date);
  const d = new Date(gameDate * 1000);
  const dayOfWeek = d.getDay();
  const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

  const result = db.prepare(`
    INSERT INTO games (name, description, price, gender, payment, type, status, address, place_id,
      location_lat, location_lng, date, dayOfWeek, time, game_mode_id, user_id, img, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    data.name, data.description, data.price || 0, data.gender,
    data.payment || 1, data.type || 1, data.address, data.place_id,
    data.location_lat, data.location_lng, gameDate, dayOfWeek, time,
    data.game_mode_id, userId, data.img || null, now, now
  );

  const gameId = result.lastInsertRowid;

  // Add creator as admin player
  db.prepare(`
    INSERT INTO game_user (game_id, user_id, status, numberOfTeam, is_player, is_admin, created_at, updated_at)
    VALUES (?, ?, 2, 1, 1, 1, ?, ?)
  `).run(gameId, userId, now, now);

  activityService.createActivity(userId, 1, 'Game', gameId, 'Ha creado un partido');

  return db.prepare('SELECT * FROM games WHERE id = ?').get(gameId);
}

function updateGame(gameId, data) {
  const now = Math.floor(Date.now() / 1000);
  const fields = [];
  const values = [];

  for (const [key, val] of Object.entries(data)) {
    if (['name', 'description', 'price', 'gender', 'payment', 'type', 'address',
         'place_id', 'location_lat', 'location_lng', 'game_mode_id', 'img'].includes(key)) {
      fields.push(`${key} = ?`);
      values.push(val);
    }
  }

  if (data.date) {
    const gameDate = data.date instanceof Date ? Math.floor(data.date.getTime() / 1000) : parseInt(data.date);
    fields.push('date = ?');
    values.push(gameDate);
    const d = new Date(gameDate * 1000);
    fields.push('dayOfWeek = ?');
    values.push(d.getDay());
    fields.push('time = ?');
    values.push(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`);
  }

  if (fields.length === 0) return null;

  fields.push('updated_at = ?');
  values.push(now);
  values.push(gameId);

  db.prepare(`UPDATE games SET ${fields.join(', ')} WHERE id = ?`).run(...values);

  // Notify players
  const players = getAcceptedPlayerIds(gameId);
  const game = db.prepare('SELECT * FROM games WHERE id = ?').get(gameId);
  const creator = db.prepare('SELECT * FROM users WHERE id = ?').get(game.user_id);
  if (players.length > 0) {
    notifyService.createNotification(config.NOTIFICATION_CODES.GAME_UPDATE, players,
      { id: gameId, type: 'Game', name: game.name, img: game.img },
      { id: creator.id, name: creator.name, img: creator.img });
  }

  return game;
}

function cancelGame(gameId, reason, userId) {
  const now = Math.floor(Date.now() / 1000);
  db.prepare('UPDATE games SET status = 3, reason = ?, updated_at = ? WHERE id = ?').run(reason, now, gameId);

  const game = db.prepare('SELECT * FROM games WHERE id = ?').get(gameId);
  const players = getAcceptedPlayerIds(gameId).filter(id => id !== userId);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);

  if (players.length > 0) {
    notifyService.createNotification(config.NOTIFICATION_CODES.GAME_CANCEL, players,
      { id: gameId, type: 'Game', name: game.name },
      { id: user.id, name: user.name, img: user.img });
  }

  return game;
}

function joinGame(gameId, userId, numberOfTeam) {
  const game = db.prepare('SELECT g.*, gm.players_per_teams, gm.number_of_teams FROM games g JOIN game_modes gm ON gm.id = g.game_mode_id WHERE g.id = ?').get(gameId);
  if (!game) throw new Error('Game not found');
  if (game.status !== 1) throw new Error('Game is not available');

  const now = Math.floor(Date.now() / 1000);
  if (game.date && game.date < now) throw new Error('Game has already started');

  const existing = db.prepare('SELECT * FROM game_user WHERE game_id = ? AND user_id = ?').get(gameId, userId);
  if (existing) throw new Error('Already in game');

  if (numberOfTeam < 1 || numberOfTeam > game.number_of_teams) {
    throw new Error('Invalid team number');
  }

  const teamCount = db.prepare('SELECT COUNT(*) as count FROM game_user WHERE game_id = ? AND numberOfTeam = ? AND status = 2').get(gameId, numberOfTeam);
  if (game.players_per_teams && teamCount.count >= game.players_per_teams) {
    throw new Error('Team is full');
  }

  db.prepare(`
    INSERT INTO game_user (game_id, user_id, status, numberOfTeam, is_player, is_admin, created_at, updated_at)
    VALUES (?, ?, 2, ?, 1, 0, ?, ?)
  `).run(gameId, userId, numberOfTeam, now, now);

  activityService.createActivity(userId, 2, 'Game', gameId, 'Se ha anotado en un partido');

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  notifyService.createNotification(config.NOTIFICATION_CODES.GAME_PLAYER_ACCEPTED, [game.user_id],
    { id: gameId, type: 'Game', name: game.name, img: game.img },
    { id: user.id, name: user.name, img: user.img });

  return { success: true };
}

function leaveGame(gameId, userId) {
  const game = db.prepare('SELECT * FROM games WHERE id = ?').get(gameId);
  if (!game) throw new Error('Game not found');

  db.prepare('DELETE FROM game_user WHERE game_id = ? AND user_id = ?').run(gameId, userId);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  notifyService.createNotification(config.NOTIFICATION_CODES.GAME_PLAYER_LEAVE, [game.user_id],
    { id: gameId, type: 'Game', name: game.name },
    { id: user.id, name: user.name, img: user.img });

  return { success: true };
}

function qualifyPlayers(gameId, userId, rates) {
  const now = Math.floor(Date.now() / 1000);

  db.prepare('UPDATE game_user SET qualify = ? WHERE game_id = ? AND user_id = ?').run(now, gameId, userId);

  for (const rate of rates) {
    const stats = db.prepare('SELECT * FROM user_stats WHERE user_id = ?').get(rate.id);
    if (stats) {
      const newRatings = stats.numberOfRatings + 1;
      const newRate = ((stats.numberOfRatings * stats.rate) + rate.rate) / newRatings;
      const newAttended = stats.numberOfAttended + (rate.attended ? 1 : 0);

      db.prepare(`
        UPDATE user_stats SET rate = ?, numberOfRatings = ?, numberOfAttended = ?, numberOfQualified = numberOfQualified + 1
        WHERE user_id = ?
      `).run(newRate, newRatings, newAttended, rate.id);
    }
  }

  // Check if all players have rated
  const unrated = db.prepare('SELECT COUNT(*) as count FROM game_user WHERE game_id = ? AND qualify IS NULL AND status = 2').get(gameId);
  if (unrated.count === 0) {
    calculateGameStats(gameId);
  }

  return { success: true };
}

function calculateGameStats(gameId) {
  const players = db.prepare('SELECT user_id FROM game_user WHERE game_id = ? AND status = 2').all(gameId);
  for (const p of players) {
    db.prepare('UPDATE user_stats SET numberOfPlayed = numberOfPlayed + 1 WHERE user_id = ?').run(p.user_id);
  }
  db.prepare('UPDATE games SET status = 4, updated_at = ? WHERE id = ?').run(Math.floor(Date.now() / 1000), gameId);
}

function getAcceptedPlayerIds(gameId) {
  return db.prepare('SELECT user_id FROM game_user WHERE game_id = ? AND status = 2').all(gameId).map(r => r.user_id);
}

function getGameWithDetails(gameId) {
  const game = db.prepare(`
    SELECT g.*, gm.name as game_mode_name, gm.number_of_teams, gm.players_per_teams
    FROM games g
    LEFT JOIN game_modes gm ON gm.id = g.game_mode_id
    WHERE g.id = ? AND g.deleted_at IS NULL
  `).get(gameId);

  if (!game) return null;

  const players = db.prepare(`
    SELECT gu.*, u.id as u_id, u.firstname, u.lastname, u.name as u_name, u.username, u.img as u_img,
           u.position, u.gender as u_gender
    FROM game_user gu
    JOIN users u ON u.id = gu.user_id
    WHERE gu.game_id = ? AND gu.status = 2
    ORDER BY gu.numberOfTeam, gu.created_at
  `).all(gameId);

  const pendingPlayers = db.prepare(`
    SELECT gu.*, u.id as u_id, u.firstname, u.lastname, u.name as u_name, u.username, u.img as u_img
    FROM game_user gu
    JOIN users u ON u.id = gu.user_id
    WHERE gu.game_id = ? AND gu.status = 1
  `).all(gameId);

  const creator = db.prepare('SELECT * FROM users WHERE id = ?').get(game.user_id);
  const creatorStats = db.prepare('SELECT * FROM user_stats WHERE user_id = ?').get(game.user_id);

  return { ...game, players, pendingPlayers, creator, creatorStats };
}

function checkGameStatusTransitions() {
  const now = Math.floor(Date.now() / 1000);
  const threeHoursAgo = now - (3 * 3600);

  // Mark as "Jugado" (played) games that are 3+ hours past
  const played = db.prepare('SELECT * FROM games WHERE status = 1 AND date < ? AND deleted_at IS NULL').all(threeHoursAgo);
  for (const game of played) {
    db.prepare('UPDATE games SET status = 2, updated_at = ? WHERE id = ?').run(now, game.id);
    const playerIds = getAcceptedPlayerIds(game.id);
    if (playerIds.length > 0) {
      const creator = db.prepare('SELECT * FROM users WHERE id = ?').get(game.user_id);
      notifyService.createNotification(config.NOTIFICATION_CODES.GAME_QUALIFY, playerIds,
        { id: game.id, type: 'Game', name: game.name },
        { id: creator.id, name: creator.name, img: creator.img }, false);
    }
  }

  // Mark as "Finalizado" games that are 14+ days past and status=2
  const fourteenDaysAgo = now - (14 * 24 * 3600);
  const finished = db.prepare('SELECT * FROM games WHERE status = 2 AND date < ? AND deleted_at IS NULL').all(fourteenDaysAgo);
  for (const game of finished) {
    calculateGameStats(game.id);
  }

  // Remind about games starting in ~2 hours
  const twoHoursFromNow = now + (2 * 3600);
  const fiveMinutes = 5 * 60;
  const upcoming = db.prepare('SELECT * FROM games WHERE status = 1 AND date BETWEEN ? AND ? AND deleted_at IS NULL')
    .all(twoHoursFromNow - fiveMinutes, twoHoursFromNow + fiveMinutes);
  for (const game of upcoming) {
    const playerIds = getAcceptedPlayerIds(game.id);
    if (playerIds.length > 0) {
      const creator = db.prepare('SELECT * FROM users WHERE id = ?').get(game.user_id);
      notifyService.createNotification(config.NOTIFICATION_CODES.GAME_PLAYED_SOON, playerIds,
        { id: game.id, type: 'Game', name: game.name },
        { id: creator.id, name: creator.name, img: creator.img });
    }
  }
}

module.exports = {
  createGame, updateGame, cancelGame, joinGame, leaveGame,
  qualifyPlayers, getGameWithDetails, getAcceptedPlayerIds,
  checkGameStatusTransitions, calculateGameStats
};
