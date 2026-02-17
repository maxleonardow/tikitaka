/**
 * Production startup script for TikiTaka.
 * Seeds the database if it doesn't exist (ephemeral disk on Render),
 * then starts the Express server.
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const dbPath = path.join(__dirname, 'tikitaka.db');

if (!fs.existsSync(dbPath)) {
  console.log('[TikiTaka] No database found. Running seed script...');
  try {
    execSync('node seed.js', { cwd: __dirname, stdio: 'inherit' });
    console.log('[TikiTaka] Seed complete.');
  } catch (err) {
    console.error('[TikiTaka] Seed failed:', err.message);
    process.exit(1);
  }
} else {
  console.log('[TikiTaka] Database exists. Skipping seed.');
}

console.log('[TikiTaka] Starting server...');
require('./server');
