const db = require('./database');

function runSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS permissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL UNIQUE,
      created_at INTEGER DEFAULT (unixepoch()),
      updated_at INTEGER DEFAULT (unixepoch()),
      deleted_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      created_at INTEGER DEFAULT (unixepoch()),
      updated_at INTEGER DEFAULT (unixepoch()),
      deleted_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS permission_role (
      role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
      permission_id INTEGER NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
      PRIMARY KEY (role_id, permission_id)
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      firstname TEXT,
      lastname TEXT,
      name TEXT,
      description TEXT,
      username TEXT UNIQUE,
      email TEXT UNIQUE NOT NULL,
      email_verified_at INTEGER,
      position INTEGER,
      gender INTEGER,
      phone TEXT,
      img TEXT DEFAULT '/uploads/default/user.jpeg',
      active INTEGER DEFAULT 1,
      place_id TEXT,
      location_lat REAL,
      location_lng REAL,
      formatted_location TEXT,
      google_id TEXT,
      facebook_id TEXT,
      apple_id TEXT,
      password TEXT NOT NULL,
      birthday INTEGER,
      created_at INTEGER DEFAULT (unixepoch()),
      updated_at INTEGER DEFAULT (unixepoch()),
      deleted_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS role_user (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
      PRIMARY KEY (user_id, role_id)
    );

    CREATE TABLE IF NOT EXISTS user_stats (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      rate REAL DEFAULT 0,
      numberOfRatings INTEGER DEFAULT 0,
      numberOfAttended INTEGER DEFAULT 0,
      numberOfQualified INTEGER DEFAULT 0,
      numberOfPlayed INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS game_modes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      number_of_teams INTEGER NOT NULL DEFAULT 2,
      players_per_teams INTEGER,
      created_at INTEGER DEFAULT (unixepoch()),
      updated_at INTEGER DEFAULT (unixepoch()),
      deleted_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS games (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price REAL DEFAULT 0,
      gender INTEGER NOT NULL,
      payment INTEGER NOT NULL DEFAULT 1,
      type INTEGER NOT NULL DEFAULT 1,
      status INTEGER DEFAULT 1,
      img TEXT,
      reason TEXT,
      place_id TEXT,
      address TEXT,
      location_lat REAL,
      location_lng REAL,
      date INTEGER,
      dayOfWeek INTEGER,
      time TEXT,
      game_mode_id INTEGER REFERENCES game_modes(id),
      user_id INTEGER REFERENCES users(id),
      created_at INTEGER DEFAULT (unixepoch()),
      updated_at INTEGER DEFAULT (unixepoch()),
      deleted_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS game_user (
      game_id INTEGER NOT NULL REFERENCES games(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      status INTEGER DEFAULT 2,
      numberOfTeam INTEGER,
      is_player INTEGER DEFAULT 1,
      is_admin INTEGER DEFAULT 0,
      qualify INTEGER,
      created_at INTEGER DEFAULT (unixepoch()),
      updated_at INTEGER DEFAULT (unixepoch()),
      PRIMARY KEY (game_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS teams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      gender INTEGER NOT NULL,
      place_id TEXT,
      location_lat REAL,
      location_lng REAL,
      img TEXT,
      formatted_location TEXT,
      user_id INTEGER REFERENCES users(id),
      created_at INTEGER DEFAULT (unixepoch()),
      updated_at INTEGER DEFAULT (unixepoch()),
      deleted_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS team_user (
      team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      status INTEGER DEFAULT 1,
      is_player INTEGER DEFAULT 1,
      is_admin INTEGER DEFAULT 0,
      created_at INTEGER DEFAULT (unixepoch()),
      updated_at INTEGER DEFAULT (unixepoch()),
      PRIMARY KEY (team_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS tournaments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      gender INTEGER NOT NULL,
      type INTEGER NOT NULL DEFAULT 1,
      date INTEGER,
      price REAL DEFAULT 0,
      name_place TEXT,
      address TEXT,
      place_id TEXT,
      location_lat REAL,
      location_lng REAL,
      alt_place_name TEXT,
      img TEXT,
      game_mode_id INTEGER REFERENCES game_modes(id),
      user_id INTEGER REFERENCES users(id),
      created_at INTEGER DEFAULT (unixepoch()),
      updated_at INTEGER DEFAULT (unixepoch()),
      deleted_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS friendships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_id INTEGER NOT NULL REFERENCES users(id),
      recipient_id INTEGER NOT NULL REFERENCES users(id),
      status TEXT DEFAULT 'pending',
      created_at INTEGER DEFAULT (unixepoch()),
      updated_at INTEGER DEFAULT (unixepoch())
    );

    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type INTEGER NOT NULL,
      description TEXT,
      subject_id INTEGER,
      subject_type TEXT,
      user_id INTEGER REFERENCES users(id),
      created_at INTEGER DEFAULT (unixepoch()),
      updated_at INTEGER DEFAULT (unixepoch())
    );

    CREATE TABLE IF NOT EXISTS media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      model_type TEXT NOT NULL,
      model_id INTEGER NOT NULL,
      collection_name TEXT NOT NULL,
      file_name TEXT NOT NULL,
      mime_type TEXT,
      size INTEGER DEFAULT 0,
      created_at INTEGER DEFAULT (unixepoch()),
      updated_at INTEGER DEFAULT (unixepoch())
    );
  `);
}

module.exports = { runSchema };
