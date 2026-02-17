const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'tikitaka.db');

// Ensure clean state
try { fs.unlinkSync(dbPath); } catch {}

// Create fresh connection directly (bypass database.js cache issue)
const freshDb = new Database(dbPath);
freshDb.pragma('journal_mode = WAL');
freshDb.pragma('foreign_keys = ON');
freshDb.function('radians', (deg) => (deg * Math.PI) / 180);
freshDb.function('acos', (val) => { if (val > 1) val = 1; if (val < -1) val = -1; return Math.acos(val); });
freshDb.function('cos', Math.cos);
freshDb.function('sin', Math.sin);

// Run schema
const { runSchema } = require('./schema');
// Override the db in schema module
delete require.cache[require.resolve('./database')];
// Schema uses require('./database') internally, so we need to ensure it gets a working db
// The simplest approach: run the schema SQL directly here
freshDb.exec(`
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
    firstname TEXT, lastname TEXT, name TEXT,
    email TEXT NOT NULL UNIQUE, username TEXT UNIQUE,
    email_verified_at INTEGER, password TEXT NOT NULL,
    two_factor_secret TEXT, two_factor_recovery_codes TEXT, remember_token TEXT,
    description TEXT, position INTEGER, gender INTEGER, phone TEXT, birthday INTEGER,
    location_lat REAL, location_lng REAL, formatted_location TEXT,
    social_id TEXT, social_type TEXT, active INTEGER DEFAULT 1,
    img TEXT DEFAULT '/uploads/default/user.jpeg',
    created_at INTEGER DEFAULT (unixepoch()), updated_at INTEGER DEFAULT (unixepoch()), deleted_at INTEGER
  );
  CREATE TABLE IF NOT EXISTS user_stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rate REAL DEFAULT 0, numberOfRatings INTEGER DEFAULT 0,
    numberOfPlayed INTEGER DEFAULT 0, numberOfAttended INTEGER DEFAULT 0,
    UNIQUE(user_id)
  );
  CREATE TABLE IF NOT EXISTS role_user (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, role_id)
  );
  CREATE TABLE IF NOT EXISTS game_modes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, number_of_teams INTEGER NOT NULL DEFAULT 2,
    players_per_teams INTEGER NOT NULL DEFAULT 5,
    created_at INTEGER DEFAULT (unixepoch()), updated_at INTEGER DEFAULT (unixepoch()), deleted_at INTEGER
  );
  CREATE TABLE IF NOT EXISTS games (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, description TEXT, price REAL DEFAULT 0,
    gender INTEGER DEFAULT 3, payment INTEGER DEFAULT 1, type INTEGER DEFAULT 1, status INTEGER DEFAULT 1,
    address TEXT, location_lat REAL, location_lng REAL,
    date INTEGER, dayOfWeek INTEGER, time TEXT, reason TEXT,
    game_mode_id INTEGER REFERENCES game_modes(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    img TEXT, place_id TEXT,
    created_at INTEGER DEFAULT (unixepoch()), updated_at INTEGER DEFAULT (unixepoch()), deleted_at INTEGER
  );
  CREATE TABLE IF NOT EXISTS game_user (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    game_id INTEGER NOT NULL REFERENCES games(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status INTEGER DEFAULT 1, numberOfTeam INTEGER DEFAULT 1,
    is_player INTEGER DEFAULT 1, is_admin INTEGER DEFAULT 0, qualify INTEGER,
    created_at INTEGER DEFAULT (unixepoch()), updated_at INTEGER DEFAULT (unixepoch()),
    UNIQUE(game_id, user_id)
  );
  CREATE TABLE IF NOT EXISTS teams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, description TEXT, gender INTEGER DEFAULT 3,
    location_lat REAL, location_lng REAL, formatted_location TEXT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    created_at INTEGER DEFAULT (unixepoch()), updated_at INTEGER DEFAULT (unixepoch()), deleted_at INTEGER
  );
  CREATE TABLE IF NOT EXISTS team_user (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status INTEGER DEFAULT 1, is_player INTEGER DEFAULT 1, is_admin INTEGER DEFAULT 0,
    created_at INTEGER DEFAULT (unixepoch()), updated_at INTEGER DEFAULT (unixepoch()),
    UNIQUE(team_id, user_id)
  );
  CREATE TABLE IF NOT EXISTS tournaments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, description TEXT, gender INTEGER DEFAULT 3, type INTEGER DEFAULT 1,
    date INTEGER, price REAL DEFAULT 0, name_place TEXT, address TEXT,
    location_lat REAL, location_lng REAL,
    game_mode_id INTEGER REFERENCES game_modes(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    created_at INTEGER DEFAULT (unixepoch()), updated_at INTEGER DEFAULT (unixepoch()), deleted_at INTEGER
  );
  CREATE TABLE IF NOT EXISTS friendships (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recipient_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'pending',
    created_at INTEGER DEFAULT (unixepoch()), updated_at INTEGER DEFAULT (unixepoch()),
    UNIQUE(sender_id, recipient_id)
  );
  CREATE TABLE IF NOT EXISTS activities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type INTEGER NOT NULL, description TEXT, subject_type TEXT, subject_id INTEGER,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at INTEGER DEFAULT (unixepoch()), updated_at INTEGER DEFAULT (unixepoch())
  );
  CREATE TABLE IF NOT EXISTS media (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    model_type TEXT NOT NULL, model_id INTEGER NOT NULL,
    collection_name TEXT DEFAULT 'default', name TEXT NOT NULL, file_name TEXT NOT NULL,
    mime_type TEXT, disk TEXT DEFAULT 'local', size INTEGER DEFAULT 0,
    created_at INTEGER DEFAULT (unixepoch()), updated_at INTEGER DEFAULT (unixepoch())
  );
`);

const now = Math.floor(Date.now() / 1000);
const hash = bcrypt.hashSync('password123', 10);

console.log('Seeding database...');

// ===== PERMISSIONS =====
const permissionTitles = [
  'user_access', 'user_create', 'user_show', 'user_edit', 'user_delete',
  'role_access', 'role_create', 'role_show', 'role_edit', 'role_delete',
  'permission_access', 'permission_create', 'permission_show', 'permission_edit', 'permission_delete',
  'team_access', 'team_create', 'team_show', 'team_edit', 'team_delete', 'team_join',
  'game_access', 'game_create', 'game_show', 'game_edit', 'game_delete',
  'game_mode_access', 'game_mode_create', 'game_mode_show', 'game_mode_edit', 'game_mode_delete',
  'tournament_access', 'tournament_create', 'tournament_show', 'tournament_edit', 'tournament_delete'
];

const insertPerm = freshDb.prepare('INSERT INTO permissions (title, created_at, updated_at) VALUES (?, ?, ?)');
for (const title of permissionTitles) {
  insertPerm.run(title, now, now);
}

// ===== ROLES =====
freshDb.prepare('INSERT INTO roles (id, title, created_at, updated_at) VALUES (1, ?, ?, ?)').run('Admin', now, now);
freshDb.prepare('INSERT INTO roles (id, title, created_at, updated_at) VALUES (2, ?, ?, ?)').run('Player', now, now);

// Admin gets all permissions
const allPerms = freshDb.prepare('SELECT id FROM permissions').all();
const insertPermRole = freshDb.prepare('INSERT INTO permission_role (role_id, permission_id) VALUES (?, ?)');
for (const p of allPerms) {
  insertPermRole.run(1, p.id);
}

// Player gets team/game/tournament/game_mode permissions
const playerPerms = freshDb.prepare("SELECT id FROM permissions WHERE title NOT LIKE 'user_%' AND title NOT LIKE 'role_%' AND title NOT LIKE 'permission_%'").all();
for (const p of playerPerms) {
  insertPermRole.run(2, p.id);
}

// ===== GAME MODES =====
const insertGM = freshDb.prepare('INSERT INTO game_modes (name, number_of_teams, players_per_teams, created_at, updated_at) VALUES (?, ?, ?, ?, ?)');
insertGM.run('Futbol 5', 2, 5, now, now);
insertGM.run('Futbol 7', 2, 7, now, now);
insertGM.run('Futbol 8', 2, 8, now, now);
insertGM.run('Futbol 11', 2, 11, now, now);

// ===== USERS =====
const users = [
  { id: 1, firstname: 'Admin', lastname: 'TikiTaka', email: 'admin@tikitaka.com', username: 'admin', position: null, gender: 1, role: 1, description: 'Administrador del sistema', lat: 19.4326, lng: -99.1332, location: 'CDMX Centro' },
  { id: 2, firstname: 'Carlos', lastname: 'Rodriguez', email: 'carlos@demo.com', username: 'carlos_r', position: 2, gender: 1, role: 2, description: 'Delantero nato, me encanta el futbol', lat: 19.4284, lng: -99.1377, location: 'Condesa, CDMX' },
  { id: 3, firstname: 'Maria', lastname: 'Lopez', email: 'maria@demo.com', username: 'maria_l', position: 3, gender: 2, role: 2, description: 'Mediocampista con vision de juego', lat: 19.4320, lng: -99.1500, location: 'Roma Norte, CDMX' },
  { id: 4, firstname: 'Juan', lastname: 'Garcia', email: 'juan@demo.com', username: 'juan_g', position: 4, gender: 1, role: 2, description: 'Defensa central, lider en la cancha', lat: 19.4350, lng: -99.1420, location: 'Polanco, CDMX' },
  { id: 5, firstname: 'Ana', lastname: 'Martinez', email: 'ana@demo.com', username: 'ana_m', position: 1, gender: 2, role: 2, description: 'Portera con buenos reflejos', lat: 19.4200, lng: -99.1600, location: 'Coyoacan, CDMX' },
  { id: 6, firstname: 'Pedro', lastname: 'Sanchez', email: 'pedro@demo.com', username: 'pedro_s', position: 2, gender: 1, role: 2, description: 'Velocidad y gol', lat: 19.4400, lng: -99.1250, location: 'Narvarte, CDMX' },
  { id: 7, firstname: 'Lucia', lastname: 'Fernandez', email: 'lucia@demo.com', username: 'lucia_f', position: 3, gender: 2, role: 2, description: 'Creadora de juego', lat: 19.4100, lng: -99.1700, location: 'San Angel, CDMX' },
  { id: 8, firstname: 'Diego', lastname: 'Hernandez', email: 'diego@demo.com', username: 'diego_h', position: 4, gender: 1, role: 2, description: 'Muro defensivo', lat: 19.4450, lng: -99.1100, location: 'Del Valle, CDMX' },
  { id: 9, firstname: 'Sofia', lastname: 'Ramirez', email: 'sofia@demo.com', username: 'sofia_r', position: 1, gender: 2, role: 2, description: 'Seguridad bajo los postes', lat: 19.4150, lng: -99.1450, location: 'Tlalpan, CDMX' },
  { id: 10, firstname: 'Pablo', lastname: 'Moreno', email: 'pablo@demo.com', username: 'pablo_m', position: null, gender: 1, role: 2, description: 'Nuevo jugador buscando equipo', lat: 19.4380, lng: -99.1550, location: 'Reforma, CDMX' }
];

const insertUser = freshDb.prepare(`
  INSERT INTO users (id, firstname, lastname, name, email, username, password, description, position, gender,
    phone, location_lat, location_lng, formatted_location, birthday, active, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
`);

const insertRoleUser = freshDb.prepare('INSERT INTO role_user (user_id, role_id) VALUES (?, ?)');
const insertStats = freshDb.prepare('INSERT INTO user_stats (user_id, rate, numberOfRatings, numberOfPlayed, numberOfAttended) VALUES (?, ?, ?, ?, ?)');

for (const u of users) {
  insertUser.run(u.id, u.firstname, u.lastname, `${u.firstname} ${u.lastname}`,
    u.email, u.username, hash, u.description, u.position, u.gender,
    '+52 55 1234 ' + String(u.id).padStart(4, '0'),
    u.lat, u.lng, u.location,
    now - (365 * 24 * 3600 * (20 + u.id)), // ~20-30 years old
    now, now);
  insertRoleUser.run(u.id, u.role);
  const rate = u.id <= 9 ? (3 + Math.random() * 2) : 0;
  insertStats.run(u.id, Math.round(rate * 10) / 10, u.id <= 9 ? Math.floor(Math.random() * 10 + 5) : 0, u.id <= 9 ? Math.floor(Math.random() * 15 + 3) : 0, u.id <= 9 ? Math.floor(Math.random() * 10 + 2) : 0);
}

// ===== TEAMS =====
const insertTeam = freshDb.prepare(`
  INSERT INTO teams (id, name, description, gender, location_lat, location_lng, formatted_location, user_id, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const insertTeamUser = freshDb.prepare('INSERT INTO team_user (team_id, user_id, status, is_player, is_admin, created_at, updated_at) VALUES (?, ?, ?, 1, ?, ?, ?)');

insertTeam.run(1, 'Los Guerreros', 'Equipo competitivo de futbol varonil', 1, 19.4284, -99.1377, 'Condesa, CDMX', 2, now, now);
insertTeamUser.run(1, 2, 2, 1, now, now); // Carlos admin
insertTeamUser.run(1, 4, 2, 0, now, now); // Juan
insertTeamUser.run(1, 6, 2, 0, now, now); // Pedro
insertTeamUser.run(1, 8, 2, 0, now, now); // Diego

insertTeam.run(2, 'Las Estrellas', 'Equipo femenil de futbol', 2, 19.4320, -99.1500, 'Roma Norte, CDMX', 3, now, now);
insertTeamUser.run(2, 3, 2, 1, now, now); // Maria admin
insertTeamUser.run(2, 5, 2, 0, now, now); // Ana
insertTeamUser.run(2, 7, 2, 0, now, now); // Lucia

insertTeam.run(3, 'Equipo Mixto FC', 'Todos son bienvenidos', 3, 19.4350, -99.1420, 'Polanco, CDMX', 4, now, now);
insertTeamUser.run(3, 4, 2, 1, now, now); // Juan admin
insertTeamUser.run(3, 2, 2, 0, now, now); // Carlos
insertTeamUser.run(3, 3, 2, 0, now, now); // Maria
insertTeamUser.run(3, 5, 2, 0, now, now); // Ana
insertTeamUser.run(3, 6, 2, 0, now, now); // Pedro

// ===== GAMES =====
const insertGame = freshDb.prepare(`
  INSERT INTO games (id, name, description, price, gender, payment, type, status, address, location_lat, location_lng, date, dayOfWeek, time, game_mode_id, user_id, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, 1, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const insertGameUser = freshDb.prepare('INSERT INTO game_user (game_id, user_id, status, numberOfTeam, is_player, is_admin, created_at, updated_at) VALUES (?, ?, 2, ?, 1, ?, ?, ?)');

// Game 1: Upcoming (tomorrow)
const tomorrow = now + 86400;
const tomorrowDate = new Date(tomorrow * 1000);
insertGame.run(1, 'Partido del Sabado', 'Cascarita en la Condesa, todos los niveles bienvenidos', 100, 3, 1, 'Cancha La Condesa, CDMX', 19.4284, -99.1377, tomorrow, tomorrowDate.getDay(), '18:00', 1, 2, now, now);
insertGameUser.run(1, 2, 1, 1, now, now); // Carlos admin team 1
insertGameUser.run(1, 4, 1, 0, now, now); // Juan team 1
insertGameUser.run(1, 6, 2, 0, now, now); // Pedro team 2
insertGameUser.run(1, 8, 2, 0, now, now); // Diego team 2

// Game 2: Upcoming (3 days)
const threeDays = now + 3 * 86400;
const threeDaysDate = new Date(threeDays * 1000);
insertGame.run(2, 'Liga Dominical', 'Partido de liga semanal, necesitamos jugadores', 150, 1, 1, 'Deportivo Chapultepec', 19.4200, -99.1800, threeDays, threeDaysDate.getDay(), '10:00', 2, 4, now, now);
insertGameUser.run(2, 4, 1, 1, now, now); // Juan admin team 1
insertGameUser.run(2, 2, 1, 0, now, now); // Carlos team 1
insertGameUser.run(2, 3, 2, 0, now, now); // Maria team 2

// Game 3: Played (yesterday, ready for rating)
const yesterday = now - 86400;
const yesterdayDate = new Date(yesterday * 1000);
insertGame.run(3, 'Futbol Rapido', 'Partido rapido entre amigos', 80, 3, 2, 'Cancha Narvarte', 19.4400, -99.1250, yesterday, yesterdayDate.getDay(), '20:00', 1, 6, now, now);
insertGameUser.run(3, 6, 1, 1, now, now); // Pedro admin
insertGameUser.run(3, 2, 1, 0, now, now); // Carlos
insertGameUser.run(3, 8, 2, 0, now, now); // Diego
insertGameUser.run(3, 4, 2, 0, now, now); // Juan

// Game 4: Cancelled
insertGame.run(4, 'Torneo Relámpago', 'Cancelado por lluvia', 200, 1, 3, 'Estadio Azteca', 19.3029, -99.1505, now + 7 * 86400, 0, '16:00', 3, 2, now, now);
freshDb.prepare('UPDATE games SET reason = ? WHERE id = 4').run('Cancelado por mal clima');

// Game 5: Finalized
const twoWeeksAgo = now - 15 * 86400;
insertGame.run(5, 'Clasico de Barrio', 'Gran partido finalizado', 100, 1, 4, 'Parque Mexico', 19.4130, -99.1680, twoWeeksAgo, 6, '17:00', 1, 2, now - 15 * 86400, now);
insertGameUser.run(5, 2, 1, 1, now, now);
insertGameUser.run(5, 4, 2, 0, now, now);
freshDb.prepare('UPDATE game_user SET qualify = ? WHERE game_id = 5').run(now - 14 * 86400);

// ===== FRIENDSHIPS =====
const insertFriendship = freshDb.prepare('INSERT INTO friendships (sender_id, recipient_id, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?)');
insertFriendship.run(2, 3, 'accepted', now, now);
insertFriendship.run(2, 4, 'accepted', now, now);
insertFriendship.run(2, 6, 'accepted', now, now);
insertFriendship.run(3, 5, 'accepted', now, now);
insertFriendship.run(3, 7, 'accepted', now, now);
insertFriendship.run(4, 8, 'accepted', now, now);
insertFriendship.run(6, 8, 'accepted', now, now);
insertFriendship.run(9, 2, 'pending', now, now); // Sofia wants to friend Carlos
insertFriendship.run(10, 4, 'pending', now, now); // Pablo wants to friend Juan

// ===== ACTIVITIES =====
const insertActivity = freshDb.prepare('INSERT INTO activities (type, description, subject_type, subject_id, user_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
insertActivity.run(1, 'Ha creado un partido', 'Game', 1, 2, now, now);
insertActivity.run(2, 'Se ha anotado en un partido', 'Game', 1, 4, now, now);
insertActivity.run(2, 'Se ha anotado en un partido', 'Game', 1, 6, now, now);
insertActivity.run(1, 'Ha creado un partido', 'Game', 2, 4, now, now);
insertActivity.run(3, 'Ha creado un equipo', 'Team', 1, 2, now, now);
insertActivity.run(4, 'Se ha unido a un equipo', 'Team', 1, 4, now, now);
insertActivity.run(3, 'Ha creado un equipo', 'Team', 2, 3, now, now);

// ===== TOURNAMENTS =====
const insertTournament = freshDb.prepare(`
  INSERT INTO tournaments (name, description, gender, type, date, price, name_place, address, location_lat, location_lng, game_mode_id, user_id, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
insertTournament.run('Copa TikiTaka 2024', 'Torneo anual de futbol 5', 3, 1, now + 30 * 86400, 500, 'Centro Deportivo Condesa', 'Av. Amsterdam 123, Condesa', 19.4115, -99.1707, 1, 2, now, now);
insertTournament.run('Liga Femenil CDMX', 'Liga de futbol femenil', 2, 2, now + 14 * 86400, 300, 'Deportivo Chapultepec', 'Paseo de la Reforma s/n', 19.4200, -99.1800, 2, 3, now, now);

// ===== JSON DATA =====
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

// Chats
const chats = [
  { id: 'chat_1', room: 'user:2:3', model_type: 'User', model_id: 2, model_alt_id: 3, last_message_id: 'msg_3', created_at: new Date(now * 1000).toISOString() },
  { id: 'chat_2', room: 'user:2:4', model_type: 'User', model_id: 2, model_alt_id: 4, last_message_id: 'msg_5', created_at: new Date(now * 1000).toISOString() },
  { id: 'chat_3', room: 'team:1', model_type: 'Team', model_id: 1, last_message_id: 'msg_7', created_at: new Date(now * 1000).toISOString() },
  { id: 'chat_4', room: 'game:1:1', model_type: 'Game', model_id: 1, last_message_id: 'msg_9', created_at: new Date(now * 1000).toISOString() }
];
fs.writeFileSync(path.join(dataDir, 'chats.json'), JSON.stringify(chats, null, 2));

// Messages
const messages = [
  { id: 'msg_1', chat_id: 'chat_1', sender_id: 2, sender_name: 'Carlos Rodriguez', content: { text: 'Hola Maria! Juegas el sabado?' }, created_at: new Date((now - 3600) * 1000).toISOString() },
  { id: 'msg_2', chat_id: 'chat_1', sender_id: 3, sender_name: 'Maria Lopez', content: { text: 'Si! Ya me anote' }, created_at: new Date((now - 3000) * 1000).toISOString() },
  { id: 'msg_3', chat_id: 'chat_1', sender_id: 2, sender_name: 'Carlos Rodriguez', content: { text: 'Perfecto, nos vemos ahi' }, created_at: new Date((now - 2400) * 1000).toISOString() },
  { id: 'msg_4', chat_id: 'chat_2', sender_id: 4, sender_name: 'Juan Garcia', content: { text: 'Carlos, necesitamos un delantero para la liga' }, created_at: new Date((now - 7200) * 1000).toISOString() },
  { id: 'msg_5', chat_id: 'chat_2', sender_id: 2, sender_name: 'Carlos Rodriguez', content: { text: 'Cuenta conmigo, ahi estare' }, created_at: new Date((now - 6000) * 1000).toISOString() },
  { id: 'msg_6', chat_id: 'chat_3', sender_id: 2, sender_name: 'Carlos Rodriguez', content: { text: 'Equipo, entrenamiento el miercoles a las 7pm' }, created_at: new Date((now - 1800) * 1000).toISOString() },
  { id: 'msg_7', chat_id: 'chat_3', sender_id: 4, sender_name: 'Juan Garcia', content: { text: 'Ahi estare!' }, created_at: new Date((now - 1200) * 1000).toISOString() },
  { id: 'msg_8', chat_id: 'chat_4', sender_id: 2, sender_name: 'Carlos Rodriguez', content: { text: 'Equipo 1, lleguen 15 min antes' }, created_at: new Date((now - 900) * 1000).toISOString() },
  { id: 'msg_9', chat_id: 'chat_4', sender_id: 4, sender_name: 'Juan Garcia', content: { text: 'Entendido capitan' }, created_at: new Date((now - 600) * 1000).toISOString() }
];
fs.writeFileSync(path.join(dataDir, 'messages.json'), JSON.stringify(messages, null, 2));

// Notifications
const notifications = [
  { id: 'notif_1', code: 'game.players.accepted', model_id: 1, model_type: 'Game', model_name: 'Partido del Sabado', sender_id: 4, sender_name: 'Juan Garcia', sender_img: '/uploads/default/user.jpeg', receivers: [{ user_id: 2, is_read: false, is_complete: true }], created_at: new Date((now - 600) * 1000).toISOString() },
  { id: 'notif_2', code: 'game.players.accepted', model_id: 1, model_type: 'Game', model_name: 'Partido del Sabado', sender_id: 6, sender_name: 'Pedro Sanchez', sender_img: '/uploads/default/user.jpeg', receivers: [{ user_id: 2, is_read: false, is_complete: true }], created_at: new Date((now - 300) * 1000).toISOString() },
  { id: 'notif_3', code: 'user.friend.add', model_id: 9, model_type: 'User', model_name: 'Sofia Ramirez', sender_id: 9, sender_name: 'Sofia Ramirez', sender_img: '/uploads/default/user.jpeg', receivers: [{ user_id: 2, is_read: false, is_complete: false }], created_at: new Date((now - 120) * 1000).toISOString() },
  { id: 'notif_4', code: 'game.qualify', model_id: 3, model_type: 'Game', model_name: 'Futbol Rapido', sender_id: 6, sender_name: 'Pedro Sanchez', sender_img: '/uploads/default/user.jpeg', receivers: [{ user_id: 2, is_read: false, is_complete: false }, { user_id: 4, is_read: false, is_complete: false }, { user_id: 8, is_read: false, is_complete: false }], created_at: new Date(now * 1000).toISOString() }
];
fs.writeFileSync(path.join(dataDir, 'notifications.json'), JSON.stringify(notifications, null, 2));

console.log('Seed complete!');
console.log('Users created: 10');
console.log('Login: carlos@demo.com / password123');
console.log('Admin: admin@tikitaka.com / password123');

process.exit(0);
