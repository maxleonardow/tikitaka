import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/client';
import useAuthStore from '../../store/authStore';
import useSettingsStore from '../../store/settingsStore';
import useNotificationStore from '../../store/notificationStore';

export default function HomePage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const refreshUser = useAuthStore((s) => s.refreshUser);
  const getPositionLabel = useSettingsStore((s) => s.getPositionLabel);
  const unreadCount = useNotificationStore((s) => s.unreadCount);

  const [upcomingGames, setUpcomingGames] = useState([]);
  const [myTeams, setMyTeams] = useState([]);
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    refreshUser();
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [gamesRes, teamsRes, friendsRes] = await Promise.allSettled([
        api.get('/games', { params: { status: 1, per_page: 5 } }),
        api.get(`/users/me/teams`, { params: { per_page: 5 } }),
        api.get(`/users/me/friends`, { params: { per_page: 6 } }),
      ]);

      if (gamesRes.status === 'fulfilled') {
        const gData = gamesRes.value.data;
        setUpcomingGames(gData.data || gData || []);
      }
      if (teamsRes.status === 'fulfilled') {
        const tData = teamsRes.value.data;
        setMyTeams(Array.isArray(tData.data) ? tData.data : (tData.data?.data || tData || []));
      }
      if (friendsRes.status === 'fulfilled') {
        const fData = friendsRes.value.data;
        setFriends(Array.isArray(fData.data) ? fData.data : (fData.data?.data || fData || []));
      }
    } catch (err) {
      console.error('Error loading dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateVal) => {
    if (!dateVal) return '';
    const d = typeof dateVal === 'number' ? new Date(dateVal * 1000) : new Date(dateVal);
    return d.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' });
  };

  const formatTime = (dateVal) => {
    if (!dateVal) return '';
    const d = typeof dateVal === 'number' ? new Date(dateVal * 1000) : new Date(dateVal);
    return d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  };

  const posLabel = user?.position?.label || getPositionLabel(typeof user?.position === 'object' ? user?.position?.value : user?.position) || '';

  const userRating = user?.stats?.rate || 0;

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalf = rating - fullStars >= 0.25 && rating - fullStars < 0.75;
    const totalFilled = hasHalf ? fullStars + 1 : fullStars;
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <svg key={i} className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        );
      } else if (i === fullStars && hasHalf) {
        stars.push(
          <svg key={i} className="w-4 h-4 text-yellow-400" viewBox="0 0 20 20">
            <defs>
              <linearGradient id={`halfStar${i}`}>
                <stop offset="50%" stopColor="currentColor" />
                <stop offset="50%" stopColor="#D1D5DB" />
              </linearGradient>
            </defs>
            <path fill={`url(#halfStar${i})`} d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        );
      } else {
        stars.push(
          <svg key={i} className="w-4 h-4 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        );
      }
    }
    return stars;
  };

  return (
    <div className="p-4 space-y-5">
      {/* Profile header card with cover photo */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden relative">
        {/* Cover photo area - gradient with field pattern */}
        <div className="h-28 bg-gradient-to-br from-[#0E8828] via-[#0d7a24] to-[#064516] relative overflow-hidden">
          {/* Subtle field line pattern SVG overlay */}
          <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 400 120" preserveAspectRatio="none">
            {/* Center circle */}
            <circle cx="200" cy="60" r="30" fill="none" stroke="white" strokeWidth="1.5" />
            {/* Center line */}
            <line x1="200" y1="0" x2="200" y2="120" stroke="white" strokeWidth="1.5" />
            {/* Outer border */}
            <rect x="10" y="5" width="380" height="110" fill="none" stroke="white" strokeWidth="1.5" rx="4" />
            {/* Penalty areas */}
            <rect x="10" y="25" width="60" height="70" fill="none" stroke="white" strokeWidth="1" />
            <rect x="330" y="25" width="60" height="70" fill="none" stroke="white" strokeWidth="1" />
            {/* Goal areas */}
            <rect x="10" y="40" width="25" height="40" fill="none" stroke="white" strokeWidth="1" />
            <rect x="365" y="40" width="25" height="40" fill="none" stroke="white" strokeWidth="1" />
            {/* Center dot */}
            <circle cx="200" cy="60" r="3" fill="white" />
          </svg>

          {/* Notification bell - top right of cover */}
          {unreadCount > 0 && (
            <Link
              to="/alerts"
              className="absolute top-3 right-3 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full w-9 h-9 flex items-center justify-center transition z-10"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
              </svg>
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-red-500 rounded-full flex items-center justify-center">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            </Link>
          )}
        </div>

        {/* Avatar overlapping cover */}
        <div className="flex flex-col items-center -mt-12 pb-4 px-4">
          <div className="w-20 h-20 bg-gradient-to-br from-[#0E8828] to-[#0a6b1f] rounded-full flex items-center justify-center text-3xl font-bold text-white border-4 border-white shadow-md">
            {user?.name?.charAt(0) || '?'}
          </div>

          <h2 className="text-lg font-bold text-gray-900 mt-2">{user?.name || 'Jugador'}</h2>
          {posLabel && <p className="text-sm text-gray-500 -mt-0.5">{posLabel}</p>}

          {/* Star rating */}
          <div className="flex items-center gap-0.5 mt-1">
            {renderStars(userRating)}
            {userRating > 0 && (
              <span className="text-xs text-gray-500 ml-1">{userRating.toFixed(1)}</span>
            )}
          </div>

          {/* Inline quick stats */}
          <div className="flex items-center gap-1 mt-2.5 text-xs text-gray-500">
            <span className="font-semibold text-gray-700">{user?.stats?.numberOfPlayed || 0}</span>
            <span>Partidos</span>
            <span className="text-gray-300 mx-0.5">{'\u00B7'}</span>
            <span className="font-semibold text-gray-700">{user?.stats?.numberOfAttended || 0}</span>
            <span>Asistidos</span>
            <span className="text-gray-300 mx-0.5">{'\u00B7'}</span>
            <span className="font-semibold text-gray-700">{user?.stats?.rate ? user.stats.rate.toFixed(1) : '---'}</span>
            <svg className="w-3.5 h-3.5 text-yellow-400 -ml-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Quick actions - minimal style */}
      <div className="grid grid-cols-4 gap-2">
        <QuickAction
          icon={
            <svg className="w-5 h-5 text-[#0E8828]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
          }
          label="Crear Partido"
          onClick={() => navigate('/games/create')}
        />
        <QuickAction
          icon={
            <svg className="w-5 h-5 text-[#0E8828]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
          }
          label="Buscar Jugador"
          onClick={() => navigate('/draft/players')}
        />
        <QuickAction
          icon={
            <svg className="w-5 h-5 text-[#0E8828]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-4.5A3.375 3.375 0 0012.75 10.5h-.75a.75.75 0 01-.75-.75V6.75a3 3 0 116 0v3a.75.75 0 01-.75.75h-.75A3.375 3.375 0 0012 14.25v4.5" />
            </svg>
          }
          label="Torneos"
          onClick={() => navigate('/tournaments')}
        />
        <QuickAction
          icon={
            <svg className="w-5 h-5 text-[#0E8828]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
          }
          label="Solicitudes"
          onClick={() => navigate('/friends/requests')}
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin h-8 w-8 border-4 border-[#0E8828] border-t-transparent rounded-full" />
        </div>
      ) : (
        <>
          {/* Partidos para ti - social card style */}
          <Section title="Partidos para ti" actionLabel="Ver todos" actionTo="/games">
            {upcomingGames.length === 0 ? (
              <div className="text-center py-6 text-gray-400">
                <svg className="w-10 h-10 mx-auto mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm">No hay partidos proximos</p>
                <button
                  onClick={() => navigate('/games/create')}
                  className="mt-2 text-sm text-[#0E8828] font-medium hover:underline"
                >
                  Crear uno ahora
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingGames.slice(0, 3).map((game) => (
                  <Link
                    key={game.id}
                    to={`/games/${game.id}`}
                    className="block bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-md transition"
                  >
                    {/* Decorative field image header */}
                    <div className="h-24 bg-gradient-to-br from-[#1a9d35] via-[#0E8828] to-[#063d12] relative overflow-hidden">
                      <svg className="absolute inset-0 w-full h-full opacity-[0.08]" viewBox="0 0 400 100" preserveAspectRatio="none">
                        <circle cx="200" cy="50" r="25" fill="none" stroke="white" strokeWidth="2" />
                        <line x1="200" y1="0" x2="200" y2="100" stroke="white" strokeWidth="2" />
                        <rect x="8" y="4" width="384" height="92" fill="none" stroke="white" strokeWidth="2" rx="3" />
                        <rect x="8" y="20" width="50" height="60" fill="none" stroke="white" strokeWidth="1.5" />
                        <rect x="342" y="20" width="50" height="60" fill="none" stroke="white" strokeWidth="1.5" />
                        <circle cx="200" cy="50" r="2.5" fill="white" />
                      </svg>
                      {/* Player count badge on the image */}
                      <div className="absolute top-3 right-3 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                        {game.accepted_players_count || game.player_count || 0}/{game.game_mode?.players_total || game.num_players || '?'} jugadores
                      </div>
                    </div>

                    {/* Card body */}
                    <div className="p-3.5">
                      <h4 className="text-sm font-semibold text-gray-900 truncate">{game.name}</h4>
                      <p className="text-xs text-gray-400 mt-0.5 truncate">
                        {game.game_mode?.label || game.game_mode?.name || 'Futbol'} {'\u00B7'} {game.location?.name || game.location || ''}
                      </p>
                      <div className="flex items-center gap-1.5 mt-2 text-xs text-gray-500">
                        <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                        </svg>
                        <span>{formatDate(game.date || game.when)}</span>
                        <span className="text-gray-300">{'\u00B7'}</span>
                        <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>{game.time || formatTime(game.date || game.when)}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Section>

          {/* Mis Equipos - circular avatars */}
          <Section title="Mis Equipos" actionLabel="Buscar" actionTo="/draft/teams">
            {myTeams.length === 0 ? (
              <div className="text-center py-6 text-gray-400">
                <svg className="w-10 h-10 mx-auto mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                </svg>
                <p className="text-sm">Aun no perteneces a un equipo</p>
                <button
                  onClick={() => navigate('/draft/teams')}
                  className="mt-2 text-sm text-[#0E8828] font-medium hover:underline"
                >
                  Explorar equipos
                </button>
              </div>
            ) : (
              <div className="flex gap-4 overflow-x-auto pb-1 -mx-1 px-1">
                {myTeams.map((team) => (
                  <Link
                    key={team.id}
                    to={`/teams/${team.id}`}
                    className="flex-shrink-0 flex flex-col items-center w-16 group"
                  >
                    <div className="w-14 h-14 bg-gradient-to-br from-[#0E8828] to-[#0a6b1f] rounded-full flex items-center justify-center text-lg font-bold text-white shadow-sm group-hover:shadow-md transition">
                      {team.name?.charAt(0)}
                    </div>
                    <p className="text-[11px] font-medium text-gray-700 mt-1.5 truncate w-full text-center">{team.name}</p>
                  </Link>
                ))}
              </div>
            )}
          </Section>

          {/* Amigos - circular avatars with @handle */}
          <Section title="Amigos" actionLabel="Ver todos" actionTo="/profile">
            {friends.length === 0 ? (
              <div className="text-center py-6 text-gray-400">
                <svg className="w-10 h-10 mx-auto mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                </svg>
                <p className="text-sm">Agrega amigos para jugar juntos</p>
                <button
                  onClick={() => navigate('/draft/players')}
                  className="mt-2 text-sm text-[#0E8828] font-medium hover:underline"
                >
                  Buscar jugadores
                </button>
              </div>
            ) : (
              <div className="flex gap-4 overflow-x-auto pb-1 -mx-1 px-1">
                {friends.slice(0, 6).map((friend) => (
                  <Link
                    key={friend.id}
                    to={`/users/${friend.id}`}
                    className="flex-shrink-0 flex flex-col items-center w-16 group"
                  >
                    <div className="w-14 h-14 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center text-xl font-bold text-gray-500 group-hover:shadow-md transition border-2 border-white shadow-sm">
                      {friend.name?.charAt(0)}
                    </div>
                    <p className="text-[11px] text-gray-500 mt-1.5 truncate w-full text-center">@{friend.name?.split(' ')[0]}</p>
                  </Link>
                ))}
              </div>
            )}
          </Section>
        </>
      )}
    </div>
  );
}

function Section({ title, actionLabel, actionTo, children }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2.5">
        <h3 className="text-base font-bold text-gray-800">{title}</h3>
        {actionLabel && actionTo && (
          <Link to={actionTo} className="text-xs text-[#0E8828] font-medium hover:underline">
            {actionLabel} {'\u203A'}
          </Link>
        )}
      </div>
      {children}
    </div>
  );
}

function QuickAction({ icon, label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 bg-white rounded-xl border border-gray-100 py-2.5 px-1.5 hover:border-[#0E8828]/30 hover:shadow-sm transition active:scale-95"
    >
      <span className="flex items-center justify-center">{icon}</span>
      <span className="text-[10px] font-medium text-gray-600 leading-tight text-center">{label}</span>
    </button>
  );
}
