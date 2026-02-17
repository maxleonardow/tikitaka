const express = require('express');
const http = require('http');
const fs = require('fs');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const { runSchema } = require('./schema');
const routes = require('./src/routes');
const { setupSocket } = require('./src/socket/socketHandler');
const { startCronJobs } = require('./src/services/cronService');
const { port } = require('./src/config');

// Ensure required directories exist (ephemeral disk on Render resets)
['uploads', 'uploads/default', 'data'].forEach((dir) => {
  const fullPath = path.join(__dirname, dir);
  if (!fs.existsSync(fullPath)) fs.mkdirSync(fullPath, { recursive: true });
});

// Initialize database schema
runSchema();

const app = express();
const server = http.createServer(app);

// Socket.IO
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});
setupSocket(io);

// Make io available to routes for real-time notifications
app.set('io', io);

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API routes
app.use('/api', routes);

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: Date.now() }));

// Production: serve frontend build
const frontendPath = path.join(__dirname, 'public');
if (fs.existsSync(frontendPath)) {
  app.use(express.static(frontendPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
  });
}

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err.message, err.stack);
  if (err.message === 'Only image files are allowed') {
    return res.status(400).json({ message: err.message });
  }
  res.status(500).json({ message: 'Internal server error' });
});

// Start cron jobs
startCronJobs();

// Start server
server.listen(port, () => {
  console.log(`TikiTaka API running on http://localhost:${port}`);
  console.log(`Socket.IO ready`);
});
