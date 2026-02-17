const JsonStore = require('../utils/jsonStore');
const chatsStore = new JsonStore('chats.json');
const messagesStore = new JsonStore('messages.json');

function findOrCreateChat(room, modelType, modelId, modelAltId) {
  let chat = chatsStore.findOne(c => c.room === room);
  if (!chat) {
    chat = chatsStore.add({
      room,
      model_type: modelType || 'User',
      model_id: modelId,
      model_alt_id: modelAltId,
      last_message_id: null
    });
  }
  return chat;
}

function getChatByRoom(room) {
  return chatsStore.findOne(c => c.room === room);
}

function getUserChats(userId) {
  const allChats = chatsStore.getAll();
  return allChats.filter(chat => {
    if (chat.room.startsWith('user:')) {
      const ids = chat.room.replace('user:', '').split(':').map(Number);
      return ids.includes(userId);
    }
    return true;
  }).map(chat => {
    const lastMsg = chat.last_message_id
      ? messagesStore.getById(chat.last_message_id)
      : null;
    return { ...chat, lastMessage: lastMsg };
  }).sort((a, b) => {
    const aTime = a.lastMessage ? new Date(a.lastMessage.created_at) : new Date(a.created_at);
    const bTime = b.lastMessage ? new Date(b.lastMessage.created_at) : new Date(b.created_at);
    return bTime - aTime;
  });
}

function getMessages(chatId, page = 1, limit = 20) {
  const all = messagesStore.find(m => m.chat_id === chatId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  const offset = (page - 1) * limit;
  return {
    data: all.slice(offset, offset + limit).reverse(),
    meta: {
      current_page: page,
      per_page: limit,
      total: all.length,
      last_page: Math.ceil(all.length / limit)
    }
  };
}

function addMessage(chatId, senderId, senderName, senderImg, content) {
  const msg = messagesStore.add({
    chat_id: chatId,
    sender_id: senderId,
    sender_name: senderName,
    sender_img: senderImg || '/uploads/default/user.jpeg',
    content: { text: content },
    read_by: [senderId]
  });

  chatsStore.update(chatId, { last_message_id: msg.id });
  return msg;
}

function buildPrivateRoom(userId1, userId2) {
  const min = Math.min(userId1, userId2);
  const max = Math.max(userId1, userId2);
  return `user:${min}:${max}`;
}

function buildGameRoom(gameId, teamNum) {
  return `game:${gameId}:${teamNum || 'all'}`;
}

function buildTeamRoom(teamId) {
  return `team:${teamId}`;
}

module.exports = {
  findOrCreateChat, getChatByRoom, getUserChats, getMessages, addMessage,
  buildPrivateRoom, buildGameRoom, buildTeamRoom
};
