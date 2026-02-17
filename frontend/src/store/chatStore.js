import { create } from 'zustand';
import api from '../api/client';
import { getSocket } from '../api/socket';

const useChatStore = create((set, get) => ({
  chats: [],
  currentChat: null,
  messages: [],
  loading: false,
  typing: {},

  fetchChats: async () => {
    set({ loading: true });
    try {
      const { data } = await api.get('/users/me/chats');
      set({ chats: data.chats || data || [], loading: false });
    } catch (err) {
      console.error('Failed to fetch chats', err);
      set({ loading: false });
    }
  },

  findOrCreateChat: async (userId) => {
    try {
      const socket = getSocket();
      return new Promise((resolve) => {
        socket.emit('chat:find', { user_id: userId }, (response) => {
          set({ currentChat: response.chat || response });
          resolve(response.chat || response);
        });
      });
    } catch (err) {
      console.error('Failed to find/create chat', err);
    }
  },

  joinRoom: (room) => {
    const socket = getSocket();
    if (socket) {
      socket.emit('conversation', { room });
    }
  },

  sendMessage: (room, text, type = 'private') => {
    const socket = getSocket();
    if (!socket) return;
    const event = type === 'private' ? 'message:private' : 'message:group';
    socket.emit(event, { room, text });
  },

  addMessage: (message) => {
    set((s) => ({
      messages: [...s.messages, message],
    }));
  },

  setMessages: (messages) => set({ messages }),

  setTyping: (room, userId, isTyping) => {
    set((s) => ({
      typing: { ...s.typing, [`${room}:${userId}`]: isTyping },
    }));
  },

  clearChat: () => set({ currentChat: null, messages: [], typing: {} }),
}));

export default useChatStore;
