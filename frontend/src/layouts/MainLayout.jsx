import React, { useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import useNotificationStore from '../store/notificationStore';
import { getSocket } from '../api/socket';

const tabs = [
  { to: '/home', label: 'Home', icon: '\uD83C\uDFE0' },
  { to: '/games', label: 'Partidos', icon: '\u26BD' },
  { to: '/draft', label: 'Jugadores', icon: '\uD83D\uDC65' },
  { to: '/alerts', label: 'Alertas', icon: '\uD83D\uDD14' , badge: true },
  { to: '/profile', label: 'Perfil', icon: '\uD83D\uDC64' },
];

export default function MainLayout() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const fetchUnreadCount = useNotificationStore((s) => s.fetchUnreadCount);
  const increment = useNotificationStore((s) => s.increment);

  useEffect(() => {
    fetchUnreadCount();
  }, [fetchUnreadCount]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    const handleNotify = () => increment();
    socket.on('notify', handleNotify);
    return () => socket.off('notify', handleNotify);
  }, [increment]);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Top header bar */}
      <header className="sticky top-0 z-40 bg-[#0E8828] text-white px-4 py-3 flex items-center justify-between shadow-md">
        <h1 className="text-lg font-bold tracking-wide">TikiTaka</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm opacity-90">{user?.name}</span>
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="text-xs bg-white/20 hover:bg-white/30 rounded px-2 py-1 transition"
          >
            Salir
          </button>
        </div>
      </header>

      {/* Scrollable content */}
      <main className="flex-1 pb-20 overflow-y-auto">
        <Outlet />
      </main>

      {/* Bottom tab bar */}
      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 z-50">
        <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                  isActive ? 'text-[#0E8828] font-semibold' : 'text-gray-400 hover:text-gray-600'
                }`
              }
            >
              <span className="relative text-xl leading-none">
                {tab.icon}
                {tab.badge && unreadCount > 0 && (
                  <span className="absolute -top-1 -right-2 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-red-500 rounded-full">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </span>
              <span className="text-[11px] mt-1 leading-none">{tab.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
