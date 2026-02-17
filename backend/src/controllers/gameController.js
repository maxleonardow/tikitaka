const db = require('../../database');
const gameService = require('../services/gameService');
const { haversineSQL } = require('../utils/haversine');
const { formatUser, formatUserMin, formatGameStatus, formatGender, formatEnum } = require('../utils/formatAttribute');
const config = require('../config');

function formatGame(g) {
  return {
    id: g.id, name: g.name, description: g.description,
    price: g.price, address: g.address,
    gender: formatGender(g.gender, 'GAME'),
    status: formatGameStatus(g.status),
    payment: formatEnum(g.payment, config.GAME_PAYMENT),
    type: formatEnum(g.type, config.GAME_TYPE),
    date: g.date, time: g.time, dayOfWeek: g.dayOfWeek,
    location_lat: g.location_lat, location_lng: g.location_lng, place_id: g.place_id,
    img: g.img,
    game_mode_id: g.game_mode_id,
    game_mode: g.game_mode_name ? { id: g.game_mode_id, name: g.game_mode_name, number_of_teams: g.number_of_teams, players_per_teams: g.players_per_teams } : null,
    user_id: g.user_id,
    accepted_players_count: g.accepted_players_count || 0,
    reason: g.reason,
    created_at: g.created_at
  };
}

function listGames(req, res) {
  const { location_lat, location_lng, distance, s, gender, game_mode, time_from, time_to, daysOfWeek, sort, order, limit, page, status, per_page } = req.query;
  const now = Math.floor(Date.now() / 1000);

  let where = ['g.deleted_at IS NULL'];

  // Filter by status (default: upcoming/status=1 with future date)
  const statusVal = status ? parseInt(status) : 1;
  where.push(`g.status = ${statusVal}`);
  // Only filter future dates for "Por Jugar" (status 1)
  if (statusVal === 1) {
    where.push(`g.date > ${now}`);
  }

  if (s) {
    where.push(`g.address LIKE '%${s.replace(/'/g, "''")}%'`);
  }

  if (gender) {
    where.push(`g.gender = ${parseInt(gender)}`);
  }

  if (game_mode) {
    where.push(`g.game_mode_id = ${parseInt(game_mode)}`);
  }

  if (location_lat && location_lng && distance) {
    where.push('g.location_lat IS NOT NULL');
    where.push('g.location_lng IS NOT NULL');
    where.push(haversineSQL(location_lat, location_lng, parseFloat(distance) / 1000, 'g.location_lat', 'g.location_lng'));
  }

  if (daysOfWeek) {
    const days = Array.isArray(daysOfWeek) ? daysOfWeek : daysOfWeek.split(',');
    where.push(`g.dayOfWeek IN (${days.map(d => parseInt(d)).join(',')})`);
  }

  const whereClause = 'WHERE ' + where.join(' AND ');
  const sortCol = sort || 'g.date';
  const sortOrder = (order || 'asc').toUpperCase();
  const lim = parseInt(per_page) || parseInt(limit) || 10;
  const pg = parseInt(page) || 1;
  const offset = (pg - 1) * lim;

  const countRow = db.prepare(`SELECT COUNT(*) as count FROM games g ${whereClause}`).get();
  const games = db.prepare(`
    SELECT g.*, gm.name as game_mode_name, gm.number_of_teams, gm.players_per_teams,
      (SELECT COUNT(*) FROM game_user WHERE game_id = g.id AND status = 2) as accepted_players_count
    FROM games g
    LEFT JOIN game_modes gm ON gm.id = g.game_mode_id
    ${whereClause}
    ORDER BY ${sortCol} ${sortOrder}
    LIMIT ? OFFSET ?
  `).all(lim, offset);

  res.json({
    data: games.map(formatGame),
    meta: { current_page: pg, per_page: lim, total: countRow.count, last_page: Math.ceil(countRow.count / lim) }
  });
}

function showGame(req, res) {
  const gameData = gameService.getGameWithDetails(parseInt(req.params.id));
  if (!gameData) return res.status(404).json({ message: 'Game not found' });

  const { players, pendingPlayers, creator, creatorStats, ...game } = gameData;
  const now = Math.floor(Date.now() / 1000);

  const myParticipation = db.prepare('SELECT * FROM game_user WHERE game_id = ? AND user_id = ?').get(game.id, req.user.id);

  const canQualify = game.status === 2 && myParticipation && !myParticipation.qualify
    && game.date < now && (now - game.date) < (14 * 24 * 3600);

  const canCancel = game.status === 1 && game.user_id === req.user.id && game.date > now + 86400;
  const canModify = game.status === 1 && game.user_id === req.user.id;

  res.json({
    ...formatGame(game),
    players: players.map(p => ({
      id: p.u_id, name: p.u_name, firstname: p.firstname, lastname: p.lastname, username: p.username,
      img: p.u_img, position: p.position, numberOfTeam: p.numberOfTeam, is_admin: !!p.is_admin
    })),
    pending_players: pendingPlayers.map(p => ({
      id: p.u_id, name: p.u_name, firstname: p.firstname, lastname: p.lastname, username: p.username, img: p.u_img
    })),
    creator: { ...formatUserMin(creator), stats: creatorStats },
    is_member: !!myParticipation,
    is_admin: myParticipation ? !!myParticipation.is_admin : false,
    my_team: myParticipation ? myParticipation.numberOfTeam : null,
    can_qualify: canQualify,
    can_cancel: canCancel,
    can_modify: canModify
  });
}

function createGame(req, res) {
  try {
    const game = gameService.createGame(req.body, req.user.id);
    const fullGame = gameService.getGameWithDetails(game.id);
    res.status(201).json(formatGame(fullGame));
  } catch (err) {
    res.status(422).json({ message: err.message });
  }
}

function updateGame(req, res) {
  try {
    const game = gameService.updateGame(parseInt(req.params.id), req.body);
    if (!game) return res.status(400).json({ message: 'No fields to update' });
    const fullGame = gameService.getGameWithDetails(game.id);
    res.json(formatGame(fullGame));
  } catch (err) {
    res.status(422).json({ message: err.message });
  }
}

function deleteGame(req, res) {
  const now = Math.floor(Date.now() / 1000);
  db.prepare('UPDATE games SET deleted_at = ?, updated_at = ? WHERE id = ?').run(now, now, req.params.id);
  res.status(204).send();
}

function cancelGame(req, res) {
  const { reason } = req.body;
  if (!reason) return res.status(422).json({ message: 'Reason is required' });

  try {
    gameService.cancelGame(parseInt(req.params.id), reason, req.user.id);
    res.json({ success: true });
  } catch (err) {
    res.status(422).json({ message: err.message });
  }
}

function joinGame(req, res) {
  const { numberOfTeam } = req.body;
  if (!numberOfTeam) return res.status(422).json({ message: 'numberOfTeam is required' });

  try {
    const result = gameService.joinGame(parseInt(req.params.id), req.user.id, parseInt(numberOfTeam));
    res.json(result);
  } catch (err) {
    res.status(422).json({ message: err.message });
  }
}

function leaveGame(req, res) {
  try {
    const result = gameService.leaveGame(parseInt(req.params.id), req.user.id);
    res.json(result);
  } catch (err) {
    res.status(422).json({ message: err.message });
  }
}

function getPlayers(req, res) {
  const players = db.prepare(`
    SELECT gu.*, u.id as u_id, u.firstname, u.lastname, u.name as u_name, u.username, u.img as u_img, u.position
    FROM game_user gu
    JOIN users u ON u.id = gu.user_id
    WHERE gu.game_id = ? AND gu.status = 2
    ORDER BY gu.numberOfTeam
  `).all(req.params.id);

  res.json({ data: players.map(p => ({ id: p.u_id, name: p.u_name, firstname: p.firstname, lastname: p.lastname, username: p.username, img: p.u_img, position: p.position, numberOfTeam: p.numberOfTeam, is_admin: !!p.is_admin })) });
}

function getPendingPlayers(req, res) {
  const players = db.prepare(`
    SELECT u.id, u.firstname, u.lastname, u.name, u.username, u.img
    FROM game_user gu
    JOIN users u ON u.id = gu.user_id
    WHERE gu.game_id = ? AND gu.status = 1
  `).all(req.params.id);

  res.json({ data: players });
}

function acceptPlayer(req, res) {
  const { user_id } = req.query;
  if (!user_id) return res.status(422).json({ message: 'user_id is required' });

  const now = Math.floor(Date.now() / 1000);
  db.prepare('UPDATE game_user SET status = 2, updated_at = ? WHERE game_id = ? AND user_id = ?').run(now, req.params.id, user_id);
  res.json({ success: true });
}

function denyPlayer(req, res) {
  const { user_id } = req.query;
  if (!user_id) return res.status(422).json({ message: 'user_id is required' });

  db.prepare('DELETE FROM game_user WHERE game_id = ? AND user_id = ? AND status = 1').run(req.params.id, user_id);
  res.json({ success: true });
}

function removePlayers(req, res) {
  const { players } = req.body;
  if (!players || !Array.isArray(players)) return res.status(422).json({ message: 'players array required' });

  for (const p of players) {
    db.prepare('DELETE FROM game_user WHERE game_id = ? AND user_id = ?').run(req.params.id, p.id || p);
  }
  res.json({ success: true });
}

function getQualifyPlayers(req, res) {
  const players = db.prepare(`
    SELECT u.id, u.name, u.firstname, u.lastname, u.username, u.img
    FROM game_user gu
    JOIN users u ON u.id = gu.user_id
    WHERE gu.game_id = ? AND gu.status = 2 AND gu.user_id != ?
  `).all(req.params.id, req.user.id);

  res.json({ data: players });
}

function qualifyPlayers(req, res) {
  const { rates } = req.body;
  if (!rates || !Array.isArray(rates)) return res.status(422).json({ message: 'rates array required' });

  try {
    const result = gameService.qualifyPlayers(parseInt(req.params.id), req.user.id, rates);
    res.json(result);
  } catch (err) {
    res.status(422).json({ message: err.message });
  }
}

function uploadMedia(req, res) {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

  const imgPath = '/uploads/' + req.file.filename;
  const modelId = req.body.model_id;
  const now = Math.floor(Date.now() / 1000);

  if (modelId) {
    db.prepare('UPDATE games SET img = ?, updated_at = ? WHERE id = ?').run(imgPath, now, modelId);
  }

  db.prepare(`
    INSERT INTO media (model_type, model_id, collection_name, file_name, mime_type, size, created_at, updated_at)
    VALUES ('Game', ?, 'game_img', ?, ?, ?, ?, ?)
  `).run(modelId || 0, req.file.filename, req.file.mimetype, req.file.size, now, now);

  res.status(201).json({ img: imgPath });
}

function getCreateMeta(req, res) {
  const gameModes = db.prepare('SELECT * FROM game_modes WHERE deleted_at IS NULL').all();
  res.json({
    game_modes: gameModes,
    genders: config.GENDERS.GAME,
    payments: config.GAME_PAYMENT,
    types: config.GAME_TYPE
  });
}

module.exports = {
  listGames, showGame, createGame, updateGame, deleteGame, cancelGame,
  joinGame, leaveGame, getPlayers, getPendingPlayers, acceptPlayer, denyPlayer,
  removePlayers, getQualifyPlayers, qualifyPlayers, uploadMedia, getCreateMeta
};
