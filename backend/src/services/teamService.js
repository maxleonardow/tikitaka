const db = require('../../database');
const activityService = require('./activityService');
const notifyService = require('./notifyService');
const config = require('../config');

function createTeam(data, userId) {
  const now = Math.floor(Date.now() / 1000);

  const result = db.prepare(`
    INSERT INTO teams (name, description, gender, place_id, location_lat, location_lng, formatted_location, user_id, img, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    data.name, data.description, data.gender, data.place_id,
    data.location_lat, data.location_lng, data.formatted_location || null,
    userId, data.img || null, now, now
  );

  const teamId = result.lastInsertRowid;

  // Add creator as admin
  db.prepare(`
    INSERT INTO team_user (team_id, user_id, status, is_player, is_admin, created_at, updated_at)
    VALUES (?, ?, 2, 1, 1, ?, ?)
  `).run(teamId, userId, now, now);

  // Invite other players
  if (data.players && data.players.length > 0) {
    const insertPlayer = db.prepare(`
      INSERT OR IGNORE INTO team_user (team_id, user_id, status, is_player, is_admin, created_at, updated_at)
      VALUES (?, ?, 4, 1, 0, ?, ?)
    `);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    for (const playerId of data.players) {
      if (playerId !== userId) {
        insertPlayer.run(teamId, playerId, now, now);
        notifyService.createNotification(config.NOTIFICATION_CODES.TEAM_PLAYER_NEW, [playerId],
          { id: teamId, type: 'Team', name: data.name },
          { id: user.id, name: user.name, img: user.img });
      }
    }
  }

  activityService.createActivity(userId, 3, 'Team', teamId, 'Ha creado un equipo');

  return db.prepare('SELECT * FROM teams WHERE id = ?').get(teamId);
}

function updateTeam(teamId, data) {
  const now = Math.floor(Date.now() / 1000);
  const fields = [];
  const values = [];

  for (const [key, val] of Object.entries(data)) {
    if (['name', 'description', 'gender', 'place_id', 'location_lat', 'location_lng', 'formatted_location', 'img'].includes(key)) {
      fields.push(`${key} = ?`);
      values.push(val);
    }
  }

  if (fields.length === 0) return null;
  fields.push('updated_at = ?');
  values.push(now);
  values.push(teamId);

  db.prepare(`UPDATE teams SET ${fields.join(', ')} WHERE id = ?`).run(...values);

  const team = db.prepare('SELECT * FROM teams WHERE id = ?').get(teamId);
  const playerIds = getAcceptedPlayerIds(teamId).filter(id => id !== team.user_id);
  const creator = db.prepare('SELECT * FROM users WHERE id = ?').get(team.user_id);

  if (playerIds.length > 0) {
    notifyService.createNotification(config.NOTIFICATION_CODES.TEAM_UPDATE, playerIds,
      { id: teamId, type: 'Team', name: team.name },
      { id: creator.id, name: creator.name, img: creator.img });
  }

  return team;
}

function deleteTeam(teamId) {
  const now = Math.floor(Date.now() / 1000);
  const team = db.prepare('SELECT * FROM teams WHERE id = ?').get(teamId);
  if (!team) return null;

  const playerIds = getAcceptedPlayerIds(teamId).filter(id => id !== team.user_id);
  const creator = db.prepare('SELECT * FROM users WHERE id = ?').get(team.user_id);

  db.prepare('UPDATE teams SET deleted_at = ?, updated_at = ? WHERE id = ?').run(now, now, teamId);

  if (playerIds.length > 0) {
    notifyService.createNotification(config.NOTIFICATION_CODES.TEAM_DELETE, playerIds,
      { id: teamId, type: 'Team', name: team.name },
      { id: creator.id, name: creator.name, img: creator.img });
  }

  return team;
}

function joinTeam(teamId, userId) {
  const now = Math.floor(Date.now() / 1000);
  const existing = db.prepare('SELECT * FROM team_user WHERE team_id = ? AND user_id = ?').get(teamId, userId);

  if (existing) {
    if (existing.status === config.TEAM_USER_STATUS.PENDING_INVITATION) {
      db.prepare('UPDATE team_user SET status = 2, updated_at = ? WHERE team_id = ? AND user_id = ?').run(now, teamId, userId);
      activityService.createActivity(userId, 4, 'Team', teamId, 'Se ha unido a un equipo');
      return { success: true, status: 'accepted' };
    }
    throw new Error('Already in team');
  }

  db.prepare(`
    INSERT INTO team_user (team_id, user_id, status, is_player, is_admin, created_at, updated_at)
    VALUES (?, ?, 1, 1, 0, ?, ?)
  `).run(teamId, userId, now, now);

  const team = db.prepare('SELECT * FROM teams WHERE id = ?').get(teamId);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  notifyService.createNotification(config.NOTIFICATION_CODES.TEAM_PLAYER_JOIN, [team.user_id],
    { id: teamId, type: 'Team', name: team.name },
    { id: user.id, name: user.name, img: user.img });

  return { success: true, status: 'pending' };
}

function leaveTeam(teamId, userId) {
  db.prepare('DELETE FROM team_user WHERE team_id = ? AND user_id = ?').run(teamId, userId);
  return { success: true };
}

function acceptPlayer(teamId, userId) {
  const now = Math.floor(Date.now() / 1000);
  db.prepare('UPDATE team_user SET status = 2, updated_at = ? WHERE team_id = ? AND user_id = ?').run(now, teamId, userId);

  const team = db.prepare('SELECT * FROM teams WHERE id = ?').get(teamId);
  const creator = db.prepare('SELECT * FROM users WHERE id = ?').get(team.user_id);
  notifyService.createNotification(config.NOTIFICATION_CODES.TEAM_PLAYER_ACCEPTED, [userId],
    { id: teamId, type: 'Team', name: team.name },
    { id: creator.id, name: creator.name, img: creator.img });

  activityService.createActivity(userId, 4, 'Team', teamId, 'Se ha unido a un equipo');

  return { success: true };
}

function denyPlayer(teamId, userId) {
  const now = Math.floor(Date.now() / 1000);
  db.prepare('UPDATE team_user SET status = 3, updated_at = ? WHERE team_id = ? AND user_id = ?').run(now, teamId, userId);
  return { success: true };
}

function removePlayer(teamId, userId) {
  db.prepare('DELETE FROM team_user WHERE team_id = ? AND user_id = ?').run(teamId, userId);
  return { success: true };
}

function getAcceptedPlayerIds(teamId) {
  return db.prepare('SELECT user_id FROM team_user WHERE team_id = ? AND status = 2').all(teamId).map(r => r.user_id);
}

function getTeamWithDetails(teamId) {
  const team = db.prepare(`
    SELECT t.*, gm.name as game_mode_name
    FROM teams t
    LEFT JOIN game_modes gm ON gm.id = t.id
    WHERE t.id = ? AND t.deleted_at IS NULL
  `).get(teamId);

  if (!team) return null;

  const players = db.prepare(`
    SELECT tu.*, u.id as u_id, u.firstname, u.lastname, u.name as u_name, u.username, u.img as u_img,
           u.position, u.gender as u_gender
    FROM team_user tu
    JOIN users u ON u.id = tu.user_id
    WHERE tu.team_id = ? AND tu.status = 2
  `).all(teamId);

  const pendingPlayers = db.prepare(`
    SELECT tu.*, u.id as u_id, u.firstname, u.lastname, u.name as u_name, u.username, u.img as u_img
    FROM team_user tu
    JOIN users u ON u.id = tu.user_id
    WHERE tu.team_id = ? AND tu.status IN (1, 4)
  `).all(teamId);

  const creator = db.prepare('SELECT * FROM users WHERE id = ?').get(team.user_id);
  const creatorStats = db.prepare('SELECT * FROM user_stats WHERE user_id = ?').get(team.user_id);

  const acceptedCount = db.prepare('SELECT COUNT(*) as count FROM team_user WHERE team_id = ? AND status = 2').get(teamId);

  return { ...team, players, pendingPlayers, creator, creatorStats, accepted_players_count: acceptedCount.count };
}

module.exports = {
  createTeam, updateTeam, deleteTeam, joinTeam, leaveTeam,
  acceptPlayer, denyPlayer, removePlayer, getTeamWithDetails, getAcceptedPlayerIds
};
