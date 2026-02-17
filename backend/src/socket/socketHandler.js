const jwt = require('jsonwebtoken');
const db = require('../../database');
const { jwtSecret } = require('../config');
const chatService = require('../services/chatService');
const notifyService = require('../services/notifyService');

function setupSocket(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token;
    if (!token) return next(new Error('Authentication required'));

    try {
      const decoded = jwt.verify(token, jwtSecret);
      const user = db.prepare('SELECT id, name, img FROM users WHERE id = ?').get(decoded.userId);
      if (!user) return next(new Error('User not found'));
      socket.user = user;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user.id;

    // Join personal room
    socket.join(`user:${userId}`);

    // Join game and team rooms
    const gameRooms = db.prepare('SELECT game_id, numberOfTeam FROM game_user WHERE user_id = ? AND status = 2').all(userId);
    for (const gr of gameRooms) {
      socket.join(`game:${gr.game_id}:${gr.numberOfTeam || 'all'}`);
    }

    const teamRooms = db.prepare('SELECT team_id FROM team_user WHERE user_id = ? AND status = 2').all(userId);
    for (const tr of teamRooms) {
      socket.join(`team:${tr.team_id}`);
    }

    // Join/leave rooms dynamically
    socket.on('join', (room) => socket.join(room));
    socket.on('leave', (room) => socket.leave(room));

    // Notifications
    socket.on('notification:list', (query, cb) => {
      const result = notifyService.getUserNotifications(userId, query?.page || 1, query?.limit || 20);
      if (cb) cb(result);
    });

    socket.on('notification:read', (query, cb) => {
      if (query?.id) notifyService.markAsRead(query.id, userId);
      if (cb) cb({ success: true });
    });

    socket.on('notification:readAll', (query, cb) => {
      notifyService.markAllAsRead(userId);
      if (cb) cb({ success: true });
    });

    socket.on('notification:pending', (query, cb) => {
      const counts = notifyService.getPendingCounts(userId);
      if (cb) cb(counts);
    });

    // Chat
    socket.on('chat:list', (query, cb) => {
      const chats = chatService.getUserChats(userId);
      if (cb) cb({ data: chats });
    });

    socket.on('chat:find', (query, cb) => {
      if (!query?.room) return cb?.({ error: 'room required' });
      const chat = chatService.findOrCreateChat(query.room, query.model_type, query.model_id, query.model_alt_id);
      socket.join(query.room);
      if (cb) cb(chat);
    });

    socket.on('conversation', (query, cb) => {
      if (!query?.chat_id) return cb?.({ error: 'chat_id required' });
      const messages = chatService.getMessages(query.chat_id, query.page || 1, query.limit || 20);
      if (cb) cb(messages);
    });

    socket.on('message:private', (data, cb) => {
      if (!data?.room || !data?.content) return cb?.({ error: 'room and content required' });
      const chat = chatService.findOrCreateChat(data.room, 'User', null, null);
      const msg = chatService.addMessage(chat.id, userId, socket.user.name, socket.user.img, data.content);
      io.to(data.room).emit('message', { ...msg, room: data.room });
      if (cb) cb(msg);
    });

    socket.on('message:group', (data, cb) => {
      if (!data?.room || !data?.content) return cb?.({ error: 'room and content required' });
      const chat = chatService.findOrCreateChat(data.room, data.model_type || 'Group', null, null);
      const msg = chatService.addMessage(chat.id, userId, socket.user.name, socket.user.img, data.content);
      io.to(data.room).emit('message', { ...msg, room: data.room });
      if (cb) cb(msg);
    });

    // Typing indicators
    socket.on('typing', (data) => {
      if (data?.to) socket.to(data.to).emit('notifyTyping', { user: socket.user, content: data.content });
    });

    socket.on('stopTyping', (data) => {
      if (data?.to) socket.to(data.to).emit('notifyStopTyping', { user: socket.user });
    });

    // Share content
    socket.on('share', (data) => {
      if (data?.to) {
        const rooms = Array.isArray(data.to) ? data.to : [data.to];
        for (const room of rooms) {
          io.to(room).emit('share', { content: data.content, from: socket.user });
        }
      }
    });

    socket.on('disconnect', () => {});
  });

  return io;
}

// Helper to emit notifications from services
function emitNotification(io, notification) {
  if (!notification.receivers) return;
  for (const receiver of notification.receivers) {
    io.to(`user:${receiver.user_id}`).emit('notify', {
      ...notification,
      receivers: undefined,
      is_read: false,
      is_complete: receiver.is_complete
    });
  }
}

module.exports = { setupSocket, emitNotification };
