import { create } from 'zustand';
import api from '../api/client';
import { connectSocket, disconnectSocket } from '../api/socket';

const useAuthStore = create((set, get) => ({
  token: localStorage.getItem('token') || null,
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      connectSocket(data.token);
      set({ token: data.token, user: data.user, loading: false });
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Error al iniciar sesion';
      set({ error: msg, loading: false });
      throw err;
    }
  },

  register: async (payload) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/register', payload);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      connectSocket(data.token);
      set({ token: data.token, user: data.user, loading: false });
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Error al registrarse';
      set({ error: msg, loading: false });
      throw err;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    disconnectSocket();
    set({ token: null, user: null });
  },

  refreshUser: async () => {
    try {
      const { data } = await api.get('/users/me');
      // /users/me returns user object directly, not wrapped in {user: ...}
      const user = data.user || data;
      localStorage.setItem('user', JSON.stringify(user));
      set({ user });
    } catch (err) {
      console.error('Failed to refresh user', err);
    }
  },

  updateUser: (patch) => {
    const user = { ...get().user, ...patch };
    localStorage.setItem('user', JSON.stringify(user));
    set({ user });
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;
