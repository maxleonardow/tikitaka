const db = require('../../database');

function listGameModes(req, res) {
  const modes = db.prepare('SELECT * FROM game_modes WHERE deleted_at IS NULL ORDER BY id').all();
  res.json({ data: modes.map(m => ({ ...m, players_total: m.number_of_teams * (m.players_per_teams || 0) })) });
}

function showGameMode(req, res) {
  const mode = db.prepare('SELECT * FROM game_modes WHERE id = ? AND deleted_at IS NULL').get(req.params.id);
  if (!mode) return res.status(404).json({ message: 'Game mode not found' });
  res.json({ ...mode, players_total: mode.number_of_teams * (mode.players_per_teams || 0) });
}

function createGameMode(req, res) {
  const { name, number_of_teams, players_per_teams } = req.body;
  if (!name || !number_of_teams) return res.status(422).json({ message: 'name and number_of_teams required' });

  const now = Math.floor(Date.now() / 1000);
  const result = db.prepare('INSERT INTO game_modes (name, number_of_teams, players_per_teams, created_at, updated_at) VALUES (?, ?, ?, ?, ?)').run(name, number_of_teams, players_per_teams || null, now, now);
  const mode = db.prepare('SELECT * FROM game_modes WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(mode);
}

function updateGameMode(req, res) {
  const now = Math.floor(Date.now() / 1000);
  const { name, number_of_teams, players_per_teams } = req.body;
  db.prepare('UPDATE game_modes SET name = COALESCE(?, name), number_of_teams = COALESCE(?, number_of_teams), players_per_teams = COALESCE(?, players_per_teams), updated_at = ? WHERE id = ?')
    .run(name, number_of_teams, players_per_teams, now, req.params.id);
  const mode = db.prepare('SELECT * FROM game_modes WHERE id = ?').get(req.params.id);
  res.json(mode);
}

function deleteGameMode(req, res) {
  const now = Math.floor(Date.now() / 1000);
  db.prepare('UPDATE game_modes SET deleted_at = ?, updated_at = ? WHERE id = ?').run(now, now, req.params.id);
  res.status(204).send();
}

module.exports = { listGameModes, showGameMode, createGameMode, updateGameMode, deleteGameMode };
