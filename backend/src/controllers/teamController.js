const db = require('../../database');
const teamService = require('../services/teamService');
const { haversineSQL } = require('../utils/haversine');
const { formatGender, formatUserMin } = require('../utils/formatAttribute');
const config = require('../config');

function listTeams(req, res) {
  const { s, location_lat, location_lng, distance, gender, sort, order, limit, page } = req.query;

  let where = ['t.deleted_at IS NULL'];

  if (s) {
    where.push(`(t.name LIKE '%${s.replace(/'/g, "''")}%' OR t.description LIKE '%${s.replace(/'/g, "''")}%')`);
  }

  if (gender) {
    where.push(`t.gender = ${parseInt(gender)}`);
  }

  if (location_lat && location_lng && distance) {
    where.push('t.location_lat IS NOT NULL');
    where.push('t.location_lng IS NOT NULL');
    where.push(haversineSQL(location_lat, location_lng, parseFloat(distance) / 1000, 't.location_lat', 't.location_lng'));
  }

  const whereClause = 'WHERE ' + where.join(' AND ');
  const lim = parseInt(limit) || 10;
  const pg = parseInt(page) || 1;
  const offset = (pg - 1) * lim;

  const countRow = db.prepare(`SELECT COUNT(*) as count FROM teams t ${whereClause}`).get();
  const teams = db.prepare(`
    SELECT t.*, (SELECT COUNT(*) FROM team_user WHERE team_id = t.id AND status = 2) as accepted_players_count
    FROM teams t
    ${whereClause}
    ORDER BY ${sort || 't.created_at'} ${(order || 'desc').toUpperCase()}
    LIMIT ? OFFSET ?
  `).all(lim, offset);

  res.json({
    data: teams.map(t => ({
      id: t.id, name: t.name, description: t.description,
      gender: formatGender(t.gender, 'TEAM'),
      img: t.img, location_lat: t.location_lat, location_lng: t.location_lng,
      formatted_location: t.formatted_location, user_id: t.user_id,
      accepted_players_count: t.accepted_players_count, created_at: t.created_at
    })),
    meta: { current_page: pg, per_page: lim, total: countRow.count, last_page: Math.ceil(countRow.count / lim) }
  });
}

function showTeam(req, res) {
  const teamData = teamService.getTeamWithDetails(parseInt(req.params.id));
  if (!teamData) return res.status(404).json({ message: 'Team not found' });

  const { players, pendingPlayers, creator, creatorStats, ...team } = teamData;
  const myMembership = db.prepare('SELECT * FROM team_user WHERE team_id = ? AND user_id = ?').get(team.id, req.user.id);

  res.json({
    id: team.id, name: team.name, description: team.description,
    gender: formatGender(team.gender, 'TEAM'),
    img: team.img, location_lat: team.location_lat, location_lng: team.location_lng,
    formatted_location: team.formatted_location, user_id: team.user_id,
    accepted_players_count: team.accepted_players_count,
    players: players.map(p => ({
      id: p.u_id, name: p.u_name, firstname: p.firstname, lastname: p.lastname,
      username: p.username, img: p.u_img, position: p.position, is_admin: !!p.is_admin
    })),
    pending_players: pendingPlayers.map(p => ({
      id: p.u_id, name: p.u_name, firstname: p.firstname, lastname: p.lastname,
      username: p.username, img: p.u_img, status: p.status
    })),
    creator: { ...formatUserMin(creator), stats: creatorStats },
    is_member: myMembership ? myMembership.status === 2 : false,
    is_admin: myMembership ? !!myMembership.is_admin : false,
    is_pending: myMembership ? myMembership.status === 1 : false,
    is_invited: myMembership ? myMembership.status === 4 : false,
    created_at: team.created_at
  });
}

function createTeam(req, res) {
  try {
    const team = teamService.createTeam(req.body, req.user.id);
    const fullTeam = teamService.getTeamWithDetails(team.id);
    res.status(201).json(fullTeam);
  } catch (err) {
    res.status(422).json({ message: err.message });
  }
}

function updateTeam(req, res) {
  try {
    const team = teamService.updateTeam(parseInt(req.params.id), req.body);
    if (!team) return res.status(400).json({ message: 'No fields to update' });
    const fullTeam = teamService.getTeamWithDetails(team.id);
    res.json(fullTeam);
  } catch (err) {
    res.status(422).json({ message: err.message });
  }
}

function deleteTeam(req, res) {
  teamService.deleteTeam(parseInt(req.params.id));
  res.status(204).send();
}

function joinTeam(req, res) {
  try {
    const result = teamService.joinTeam(parseInt(req.params.id), req.user.id);
    res.json(result);
  } catch (err) {
    res.status(422).json({ message: err.message });
  }
}

function leaveTeam(req, res) {
  teamService.leaveTeam(parseInt(req.params.id), req.user.id);
  res.json({ success: true });
}

function getPlayers(req, res) {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  const players = db.prepare(`
    SELECT u.id, u.firstname, u.lastname, u.name, u.username, u.img, u.position, tu.is_admin
    FROM team_user tu
    JOIN users u ON u.id = tu.user_id
    WHERE tu.team_id = ? AND tu.status = 2
    LIMIT ? OFFSET ?
  `).all(req.params.id, limit, offset);

  const countRow = db.prepare('SELECT COUNT(*) as count FROM team_user WHERE team_id = ? AND status = 2').get(req.params.id);

  res.json({
    data: players,
    meta: { current_page: page, per_page: limit, total: countRow.count, last_page: Math.ceil(countRow.count / limit) }
  });
}

function addPlayers(req, res) {
  const { players } = req.body;
  if (!players) return res.status(422).json({ message: 'players array required' });

  const now = Math.floor(Date.now() / 1000);
  for (const p of players) {
    const playerId = p.id || p;
    db.prepare(`
      INSERT OR IGNORE INTO team_user (team_id, user_id, status, is_player, is_admin, created_at, updated_at)
      VALUES (?, ?, 1, 1, 0, ?, ?)
    `).run(req.params.id, playerId, now, now);
  }
  res.json({ success: true });
}

function removePlayers(req, res) {
  const { players } = req.body;
  if (!players) return res.status(422).json({ message: 'players array required' });

  for (const p of players) {
    teamService.removePlayer(parseInt(req.params.id), p.id || p);
  }
  res.json({ success: true });
}

function getPendingPlayers(req, res) {
  const players = db.prepare(`
    SELECT u.id, u.firstname, u.lastname, u.name, u.username, u.img, tu.status
    FROM team_user tu
    JOIN users u ON u.id = tu.user_id
    WHERE tu.team_id = ? AND tu.status IN (1, 4)
  `).all(req.params.id);

  res.json({ data: players });
}

function acceptPlayer(req, res) {
  teamService.acceptPlayer(parseInt(req.params.id), parseInt(req.params.userId));
  res.json({ success: true });
}

function denyPlayer(req, res) {
  teamService.denyPlayer(parseInt(req.params.id), parseInt(req.params.userId));
  res.json({ success: true });
}

function uploadMedia(req, res) {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

  const imgPath = '/uploads/' + req.file.filename;
  const modelId = req.body.model_id;
  const now = Math.floor(Date.now() / 1000);

  if (modelId) {
    db.prepare('UPDATE teams SET img = ?, updated_at = ? WHERE id = ?').run(imgPath, now, modelId);
  }

  res.status(201).json({ img: imgPath });
}

function getCreateMeta(req, res) {
  const users = db.prepare('SELECT id, name, firstname, lastname, username, img FROM users WHERE active = 1 AND deleted_at IS NULL').all();
  res.json({ users, genders: config.GENDERS.TEAM });
}

module.exports = {
  listTeams, showTeam, createTeam, updateTeam, deleteTeam,
  joinTeam, leaveTeam, getPlayers, addPlayers, removePlayers,
  getPendingPlayers, acceptPlayer, denyPlayer, uploadMedia, getCreateMeta
};
