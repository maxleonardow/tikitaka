import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/client';
import useAuthStore from '../../store/authStore';
// Helper to extract label from API's formatted attributes
const lbl = (attr) => (typeof attr === 'object' && attr !== null ? attr.label : '');

export default function MyProfilePage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const refreshUser = useAuthStore((s) => s.refreshUser);

  const [stats, setStats] = useState(null);
  const [friends, setFriends] = useState([]);
  const [games, setGames] = useState([]);
  const [teams, setTeams] = useState([]);
  const [activeTab, setActiveTab] = useState('stats');

  useEffect(() => {
    refreshUser();
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, friendsRes, gamesRes, teamsRes] = await Promise.all([
        api.get('/users/me/stats').catch(() => ({ data: null })),
        api.get('/users/me/friends').catch(() => ({ data: { data: [] } })),
        api.get('/users/me/games').catch(() => ({ data: { data: [] } })),
        api.get('/users/me/teams').catch(() => ({ data: { data: [] } })),
      ]);
      setStats(statsRes.data);
      setFriends(friendsRes.data?.data || friendsRes.data || []);
      setGames(gamesRes.data?.data || gamesRes.data || []);
      setTeams(teamsRes.data?.data || teamsRes.data || []);
    } catch (err) {
      console.error('Error fetching profile data', err);
    }
  };

  const tabs = [
    { key: 'stats', label: 'Stats' },
    { key: 'friends', label: `Amigos (${friends.length})` },
    { key: 'games', label: `Partidos (${games.length})` },
    { key: 'teams', label: `Equipos (${teams.length})` },
  ];

  return (
    <div className="p-4 max-w-lg mx-auto">
      {/* Profile header */}
      <div className="bg-white rounded-2xl shadow-sm border p-5 text-center mb-4">
        <div className="w-20 h-20 bg-[#0E8828] text-white rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-3">
          {user?.name?.charAt(0)}
        </div>
        <h2 className="text-xl font-bold text-gray-800">{user?.name}</h2>
        <p className="text-sm text-gray-500 mt-1">
          {lbl(user?.position) || 'Sin posicion'} {'\u2022'} {lbl(user?.gender)}
        </p>
        {user?.stats?.rate > 0 && (
          <p className="text-sm text-yellow-500 mt-1">{'\u2B50'} {user.stats.rate.toFixed(1)}</p>
        )}
        <div className="flex gap-2 justify-center mt-4">
          <button
            onClick={() => navigate('/profile/edit')}
            className="bg-[#0E8828] text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-[#0a6b1f] transition"
          >
            Editar Perfil
          </button>
          <button
            onClick={() => navigate('/friends/requests')}
            className="bg-gray-100 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-200 transition"
          >
            Solicitudes
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-gray-100 rounded-lg p-1 mb-4">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 text-xs font-medium py-2 rounded-md transition ${
              activeTab === tab.key
                ? 'bg-white text-[#0E8828] shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'stats' && (
        <div className="bg-white rounded-2xl shadow-sm border p-5">
          <h3 className="font-semibold text-gray-800 mb-3">Estadisticas</h3>
          <div className="grid grid-cols-2 gap-4">
            <StatBox label="Partidos jugados" value={user?.stats?.numberOfPlayed || stats?.games_played || 0} />
            <StatBox label="Partidos asistidos" value={user?.stats?.numberOfAttended || stats?.numberOfAttended || 0} />
            <StatBox label="Calificacion" value={user?.stats?.rate ? user.stats.rate.toFixed(1) : '0'} />
            <StatBox label="Calificaciones" value={user?.stats?.numberOfRatings || 0} />
          </div>
        </div>
      )}

      {activeTab === 'friends' && (
        <div className="space-y-2">
          {friends.length === 0 ? (
            <p className="text-center text-gray-400 py-8">Sin amigos aun</p>
          ) : (
            friends.map((f) => (
              <Link
                key={f.id}
                to={`/users/${f.id}`}
                className="flex items-center gap-3 p-3 bg-white rounded-xl border hover:shadow-sm transition"
              >
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-sm font-bold text-gray-500">
                  {f.name?.charAt(0)}
                </div>
                <span className="text-sm font-medium text-gray-800">{f.name}</span>
              </Link>
            ))
          )}
        </div>
      )}

      {activeTab === 'games' && (
        <div className="space-y-2">
          {games.length === 0 ? (
            <p className="text-center text-gray-400 py-8">Sin partidos</p>
          ) : (
            games.map((g) => (
              <Link
                key={g.id}
                to={`/games/${g.id}`}
                className="block p-3 bg-white rounded-xl border hover:shadow-sm transition"
              >
                <p className="text-sm font-medium text-gray-800">{g.name}</p>
                <p className="text-xs text-gray-400">{g.date ? new Date(g.date * 1000).toLocaleDateString('es-MX') : ''}</p>
              </Link>
            ))
          )}
        </div>
      )}

      {activeTab === 'teams' && (
        <div className="space-y-2">
          {teams.length === 0 ? (
            <p className="text-center text-gray-400 py-8">Sin equipos</p>
          ) : (
            teams.map((t) => (
              <Link
                key={t.id}
                to={`/teams/${t.id}`}
                className="flex items-center gap-3 p-3 bg-white rounded-xl border hover:shadow-sm transition"
              >
                <div className="w-10 h-10 bg-[#0E8828]/10 rounded-full flex items-center justify-center text-sm font-bold text-[#0E8828]">
                  {t.name?.charAt(0)}
                </div>
                <span className="text-sm font-medium text-gray-800">{t.name}</span>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function StatBox({ label, value }) {
  return (
    <div className="bg-gray-50 rounded-lg p-3 text-center">
      <p className="text-2xl font-bold text-[#0E8828]">{value}</p>
      <p className="text-xs text-gray-500 mt-1">{label}</p>
    </div>
  );
}
