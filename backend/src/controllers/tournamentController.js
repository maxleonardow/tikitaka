const db = require('../../database');
const { formatGender, formatEnum } = require('../utils/formatAttribute');
const config = require('../config');

function listTournaments(req, res) {
  const lim = parseInt(req.query.limit) || 10;
  const pg = parseInt(req.query.page) || 1;
  const offset = (pg - 1) * lim;

  const countRow = db.prepare('SELECT COUNT(*) as count FROM tournaments WHERE deleted_at IS NULL').get();
  const tournaments = db.prepare(`
    SELECT t.*, gm.name as game_mode_name
    FROM tournaments t
    LEFT JOIN game_modes gm ON gm.id = t.game_mode_id
    WHERE t.deleted_at IS NULL
    ORDER BY t.date DESC
    LIMIT ? OFFSET ?
  `).all(lim, offset);

  res.json({
    data: tournaments.map(t => ({
      id: t.id, name: t.name, description: t.description, date: t.date, price: t.price,
      gender: formatGender(t.gender, 'GAME'),
      type: formatEnum(t.type, config.TOURNAMENT_TYPE),
      name_place: t.name_place, address: t.address, alt_place_name: t.alt_place_name,
      location_lat: t.location_lat, location_lng: t.location_lng,
      img: t.img, game_mode: t.game_mode_name ? { id: t.game_mode_id, name: t.game_mode_name } : null,
      user_id: t.user_id, created_at: t.created_at
    })),
    meta: { current_page: pg, per_page: lim, total: countRow.count, last_page: Math.ceil(countRow.count / lim) }
  });
}

function showTournament(req, res) {
  const t = db.prepare(`
    SELECT t.*, gm.name as game_mode_name
    FROM tournaments t
    LEFT JOIN game_modes gm ON gm.id = t.game_mode_id
    WHERE t.id = ? AND t.deleted_at IS NULL
  `).get(req.params.id);

  if (!t) return res.status(404).json({ message: 'Tournament not found' });

  const creator = db.prepare('SELECT id, name, firstname, lastname, username, img FROM users WHERE id = ?').get(t.user_id);

  res.json({
    id: t.id, name: t.name, description: t.description, date: t.date, price: t.price,
    gender: formatGender(t.gender, 'GAME'),
    type: formatEnum(t.type, config.TOURNAMENT_TYPE),
    name_place: t.name_place, address: t.address, alt_place_name: t.alt_place_name,
    location_lat: t.location_lat, location_lng: t.location_lng,
    img: t.img, game_mode: t.game_mode_name ? { id: t.game_mode_id, name: t.game_mode_name } : null,
    creator, created_at: t.created_at
  });
}

function createTournament(req, res) {
  const now = Math.floor(Date.now() / 1000);
  const { name, description, date, price, gender, type, game_mode_id, name_place, address, place_id, location_lat, location_lng, alt_place_name } = req.body;

  const result = db.prepare(`
    INSERT INTO tournaments (name, description, date, price, gender, type, game_mode_id, name_place, address,
      place_id, location_lat, location_lng, alt_place_name, user_id, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(name, description, date, price, gender, type || 1, game_mode_id, name_place, address,
    place_id, location_lat, location_lng, alt_place_name, req.user.id, now, now);

  const tournament = db.prepare('SELECT * FROM tournaments WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(tournament);
}

function updateTournament(req, res) {
  const now = Math.floor(Date.now() / 1000);
  const fields = [];
  const values = [];
  const allowed = ['name', 'description', 'date', 'price', 'gender', 'type', 'game_mode_id', 'name_place', 'address', 'place_id', 'location_lat', 'location_lng', 'alt_place_name', 'img'];

  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(req.body[key]);
    }
  }

  if (fields.length === 0) return res.status(400).json({ message: 'No fields to update' });

  fields.push('updated_at = ?');
  values.push(now, req.params.id);

  db.prepare(`UPDATE tournaments SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  const tournament = db.prepare('SELECT * FROM tournaments WHERE id = ?').get(req.params.id);
  res.json(tournament);
}

function deleteTournament(req, res) {
  const now = Math.floor(Date.now() / 1000);
  db.prepare('UPDATE tournaments SET deleted_at = ?, updated_at = ? WHERE id = ?').run(now, now, req.params.id);
  res.status(204).send();
}

function uploadMedia(req, res) {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  const imgPath = '/uploads/' + req.file.filename;
  const modelId = req.body.model_id;
  const now = Math.floor(Date.now() / 1000);
  if (modelId) {
    db.prepare('UPDATE tournaments SET img = ?, updated_at = ? WHERE id = ?').run(imgPath, now, modelId);
  }
  res.status(201).json({ img: imgPath });
}

module.exports = { listTournaments, showTournament, createTournament, updateTournament, deleteTournament, uploadMedia };
