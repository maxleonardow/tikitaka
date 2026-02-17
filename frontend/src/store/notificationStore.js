import { create } from 'zustand';
import api from '../api/client';

const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,
  page: 1,
  hasMore: true,

  fetchNotifications: async (page = 1) => {
    set({ loading: true });
    try {
      const { data } = await api.get('/users/me/notifications', {
        params: { page, per_page: 20 },
      });
      // API returns {data: {data: [...], meta: {...}}} - unwrap properly
      const items = Array.isArray(data.data) ? data.data : (data.data?.data || data || []);
      const list = Array.isArray(items) ? items : [];
      if (page === 1) {
        set({ notifications: list, page, hasMore: list.length >= 20, loading: false });
      } else {
        set((s) => ({
          notifications: [...s.notifications, ...list],
          page,
          hasMore: list.length >= 20,
          loading: false,
        }));
      }
    } catch (err) {
      console.error('Failed to fetch notifications', err);
      set({ loading: false });
    }
  },

  fetchUnreadCount: async () => {
    try {
      const { data } = await api.get('/users/me/notifications/pending');
      const count = typeof data.count === 'object' ? (data.count.unread || 0) : (data.count || 0);
      set({ unreadCount: count });
    } catch (err) {
      console.error('Failed to fetch unread count', err);
    }
  },

  markAsRead: async (id) => {
    try {
      await api.put(`/users/me/notifications/${id}/read`);
      set((s) => ({
        notifications: s.notifications.map((n) =>
          n.id === id ? { ...n, read_at: new Date().toISOString() } : n
        ),
        unreadCount: Math.max(0, s.unreadCount - 1),
      }));
    } catch (err) {
      console.error('Failed to mark notification as read', err);
    }
  },

  markAllAsRead: async () => {
    try {
      await api.put('/users/me/notifications/read-all');
      set((s) => ({
        notifications: s.notifications.map((n) => ({ ...n, read_at: new Date().toISOString() })),
        unreadCount: 0,
      }));
    } catch (err) {
      console.error('Failed to mark all as read', err);
    }
  },

  increment: () => set((s) => ({ unreadCount: s.unreadCount + 1 })),

  addNotification: (notification) =>
    set((s) => ({
      notifications: [notification, ...s.notifications],
      unreadCount: s.unreadCount + 1,
    })),
}));

export default useNotificationStore;
