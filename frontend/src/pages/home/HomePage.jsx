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

  return (
    <div className="p-4 space-y-5">
      {/* Welcome card */}
      <div className="bg-gradient-to-br from-[#0E8828] to-[#0a6b1f] rounded-2xl p-5 text-white shadow-lg">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-2xl font-bold backdrop-blur-sm">
            {user?.name?.charAt(0) || '?'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white/70 text-sm">Bienvenido de vuelta</p>
            <h2 className="text-xl font-bold truncate">{user?.name || 'Jugador'}</h2>
            {posLabel && <p className="text-white/80 text-sm">{posLabel}</p>}
          </div>
          {unreadCount > 0 && (
            <Link
              to="/alerts"
              className="relative bg-white/20 hover:bg-white/30 rounded-full w-10 h-10 flex items-center justify-center transition"
            >
              <span className="text-lg">{'\uD83D\uDD14'}</span>
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-red-500 rounded-full flex items-center justify-center">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            </Link>
          )}
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="bg-white/15 rounded-xl p-3 text-center backdrop-blur-sm">
            <p className="text-2xl font-bold">{user?.stats?.numberOfPlayed || 0}</p>
            <p className="text-[11px] text-white/70 mt-0.5">Partidos</p>
          </div>
          <div className="bg-white/15 rounded-xl p-3 text-center backdrop-blur-sm">
            <p className="text-2xl font-bold">{user?.stats?.numberOfAttended || 0}</p>
            <p className="text-[11px] text-white/70 mt-0.5">Asistidos</p>
          </div>
          <div className="bg-white/15 rounded-xl p-3 text-center backdrop-blur-sm">
            <p className="text-2xl font-bold">
              {user?.stats?.rate ? user.stats.rate.toFixed(1) : '—'}
            </p>
            <p className="text-[11px] text-white/70 mt-0.5">{'\u2B50'} Rating</p>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-4 gap-3">
        <QuickAction icon={'\u26BD'} label="Crear Partido" onClick={() => navigate('/games/create')} />
        <QuickAction icon={'\uD83D\uDC65'} label="Buscar Jugador" onClick={() => navigate('/draft/players')} />
        <QuickAction icon={'\uD83C\uDFC6'} label="Torneos" onClick={() => navigate('/tournaments')} />
        <QuickAction icon={'\uD83E\uDD1D'} label="Solicitudes" onClick={() => navigate('/friends/requests')} />
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin h-8 w-8 border-4 border-[#0E8828] border-t-transparent rounded-full" />
        </div>
      ) : (
        <>
          {/* Upcoming games */}
          <Section title="Proximos Partidos" actionLabel="Ver todos" actionTo="/games">
            {upcomingGames.length === 0 ? (
              <div className="text-center py-6 text-gray-400">
                <p className="text-3xl mb-1">{'\u26BD'}</p>
                <p className="text-sm">No hay partidos proximos</p>
                <button
                  onClick={() => navigate('/games/create')}
                  className="mt-2 text-sm text-[#0E8828] font-medium hover:underline"
                >
                  Crear uno ahora
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {upcomingGames.slice(0, 3).map((game) => (
                  <Link
                    key={game.id}
                    to={`/games/${game.id}`}
                    className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 hover:shadow-sm transition"
                  >
                    <div className="w-11 h-11 bg-[#0E8828]/10 rounded-lg flex items-center justify-center text-lg">
                      {'\u26BD'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{game.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {formatDate(game.date || game.when)} {'\u00B7'} {game.time || formatTime(game.date || game.when)}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs font-medium text-[#0E8828]">
                        {game.accepted_players_count || game.player_count || 0}/{game.game_mode?.players_total || game.num_players || '?'}
                      </p>
                      <p className="text-[10px] text-gray-400">jugadores</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Section>

          {/* My teams */}
          <Section title="Mis Equipos" actionLabel="Buscar" actionTo="/draft/teams">
            {myTeams.length === 0 ? (
              <div className="text-center py-6 text-gray-400">
                <p className="text-3xl mb-1">{'\uD83C\uDFC3'}</p>
                <p className="text-sm">Aun no perteneces a un equipo</p>
                <button
                  onClick={() => navigate('/draft/teams')}
                  className="mt-2 text-sm text-[#0E8828] font-medium hover:underline"
                >
                  Explorar equipos
                </button>
              </div>
            ) : (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {myTeams.map((team) => (
                  <Link
                    key={team.id}
                    to={`/teams/${team.id}`}
                    className="flex-shrink-0 w-32 bg-white rounded-xl border border-gray-100 p-3 text-center hover:shadow-sm transition"
                  >
                    <div className="w-10 h-10 bg-[#0E8828]/10 rounded-full flex items-center justify-center text-lg font-bold text-[#0E8828] mx-auto">
                      {team.name?.charAt(0)}
                    </div>
                    <p className="text-xs font-medium text-gray-800 mt-2 truncate">{team.name}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{team.accepted_players_count || team.member_count || 0} miembros</p>
                  </Link>
                ))}
              </div>
            )}
          </Section>

          {/* Friends */}
          <Section title="Amigos" actionLabel="Ver todos" actionTo="/profile">
            {friends.length === 0 ? (
              <div className="text-center py-6 text-gray-400">
                <p className="text-3xl mb-1">{'\uD83E\uDD1D'}</p>
                <p className="text-sm">Agrega amigos para jugar juntos</p>
                <button
                  onClick={() => navigate('/draft/players')}
                  className="mt-2 text-sm text-[#0E8828] font-medium hover:underline"
                >
                  Buscar jugadores
                </button>
              </div>
            ) : (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {friends.slice(0, 6).map((friend) => (
                  <Link
                    key={friend.id}
                    to={`/users/${friend.id}`}
                    className="flex-shrink-0 w-20 text-center"
                  >
                    <div className="w-14 h-14 bg-gray-200 rounded-full flex items-center justify-center text-xl font-bold text-gray-500 mx-auto">
                      {friend.name?.charAt(0)}
                    </div>
                    <p className="text-[11px] text-gray-600 mt-1.5 truncate">{friend.name?.split(' ')[0]}</p>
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
      <div className="flex items-center justify-between mb-2">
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
      className="flex flex-col items-center gap-1.5 bg-white rounded-xl border border-gray-100 p-3 hover:shadow-sm hover:border-gray-200 transition"
    >
      <span className="text-2xl">{icon}</span>
      <span className="text-[10px] font-medium text-gray-600 leading-tight text-center">{label}</span>
    </button>
  );
}
