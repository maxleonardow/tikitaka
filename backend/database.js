const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'tikitaka.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Register math functions for Haversine distance queries
db.function('radians', (deg) => (deg * Math.PI) / 180);
db.function('acos', (val) => {
  if (val > 1) val = 1;
  if (val < -1) val = -1;
  return Math.acos(val);
});
db.function('cos', Math.cos);
db.function('sin', Math.sin);

module.exports = db;
