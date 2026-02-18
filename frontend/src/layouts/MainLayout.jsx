import React, { useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import useNotificationStore from '../store/notificationStore';
import { getSocket } from '../api/socket';

/* ── SVG Icons (outline style matching the PDF mockup) ────────── */
const IconHome = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? '#0E8828' : '#9CA3AF'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" />
    <path d="M9 21V12h6v9" />
  </svg>
);

const IconBall = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? '#0E8828' : '#9CA3AF'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 2a15 15 0 014 10 15 15 0 01-4 10 15 15 0 01-4-10 15 15 0 014-10z" />
    <path d="M2 12h20" />
  </svg>
);

const IconUsers = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? '#0E8828' : '#9CA3AF'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 00-3-3.87" />
    <path d="M16 3.13a4 4 0 010 7.75" />
  </svg>
);

const IconBell = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? '#0E8828' : '#9CA3AF'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 01-3.46 0" />
  </svg>
);

const IconUser = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? '#0E8828' : '#9CA3AF'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const tabs = [
  { to: '/home', label: 'Home', Icon: IconHome },
  { to: '/games', label: 'Partidos', Icon: IconBall },
  { to: '/draft', label: 'Jugadores', Icon: IconUsers },
  { to: '/alerts', label: 'Alertas', Icon: IconBell, badge: true },
  { to: '/profile', label: 'Perfil', Icon: IconUser },
];

/* ── Page title mapping ───────────────────────────────────────── */
const pageTitles = {
  '/home': 'Home',
  '/games': 'Buscar partido',
  '/games/create': 'Crear partido',
  '/draft': 'Explorar',
  '/draft/players': 'Jugadores',
  '/draft/teams': 'Equipos',
  '/alerts': 'Notificaciones',
  '/profile': 'Mi perfil',
  '/profile/edit': 'Editar perfil',
  '/friends/requests': 'Solicitudes',
  '/tournaments': 'Torneos',
};

export default function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();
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

  /* Determine page title and if back arrow is needed */
  const path = location.pathname;
  const isSubPage = path.includes('/games/') || path.includes('/teams/') || path.includes('/users/') ||
    path.includes('/profile/edit') || path.includes('/friends/') || path.includes('/chat/') ||
    path.includes('/tournaments/');
  const pageTitle = pageTitles[path] || (path.startsWith('/games/') ? 'Partido' : path.startsWith('/teams/') ? 'Equipo' : path.startsWith('/users/') ? 'Jugador' : path.startsWith('/chat/') ? 'Chat' : 'TikiTaka');

  return (
    <div className="flex flex-col min-h-screen bg-[#f5f5f5]">
      {/* ── Top header bar (dark, slim like PDF) ── */}
      <header className="sticky top-0 z-40 bg-[#2D3436] text-white px-4 py-2.5 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2">
          {isSubPage ? (
            <button onClick={() => navigate(-1)} className="p-1 -ml-1 hover:bg-white/10 rounded-lg transition">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              {/* Shield/ball logo icon */}
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L3 7v6c0 5.25 3.83 10.16 9 11.34C17.17 23.16 21 18.25 21 13V7l-9-5z" fill="#0E8828" opacity="0.9"/>
                <circle cx="12" cy="12" r="4" fill="white" opacity="0.9"/>
                <path d="M12 8v8M8 12h8" stroke="#0E8828" strokeWidth="1.5"/>
              </svg>
              <span className="text-base font-bold tracking-wide">TikiTaka</span>
            </div>
          )}
          {isSubPage && <span className="text-sm font-medium">{pageTitle}</span>}
        </div>
        <div className="flex items-center gap-2">
          {!isSubPage && <span className="text-xs text-white/70 hidden sm:block">{user?.name}</span>}
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="text-xs bg-white/10 hover:bg-white/20 rounded-lg px-2.5 py-1.5 transition"
          >
            Salir
          </button>
        </div>
      </header>

      {/* ── Scrollable content ── */}
      <main className="flex-1 pb-20 overflow-y-auto">
        <Outlet />
      </main>

      {/* ── Bottom tab bar (clean, icon-based like PDF) ── */}
      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 z-50 shadow-[0_-1px_3px_rgba(0,0,0,0.05)]">
        <div className="flex justify-around items-center h-14 max-w-lg mx-auto">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                  isActive ? 'text-[#0E8828]' : 'text-gray-400'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="relative">
                    <tab.Icon active={isActive} />
                    {tab.badge && unreadCount > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 flex items-center justify-center min-w-[16px] h-[16px] px-0.5 text-[9px] font-bold text-white bg-red-500 rounded-full">
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}
                  </span>
                  <span className={`text-[10px] mt-0.5 leading-none ${isActive ? 'font-semibold' : 'font-normal'}`}>
                    {tab.label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
