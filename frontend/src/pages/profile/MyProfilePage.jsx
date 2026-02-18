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
  const logout = useAuthStore((s) => s.logout);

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

  const rating = user?.stats?.rate || 0;
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.25 && rating - fullStars < 0.75;
  const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);

  const gamesPlayed = user?.stats?.numberOfPlayed || stats?.games_played || 0;
  const gamesOrganized = user?.stats?.numberOfOrganized || stats?.games_organized || 0;
  const gamesAttended = user?.stats?.numberOfAttended || stats?.numberOfAttended || 0;
  const numberOfRatings = user?.stats?.numberOfRatings || 0;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="max-w-lg mx-auto pb-8">
      {/* Cover photo area with green gradient and soccer field SVG */}
      <div className="relative">
        <div className="h-32 bg-gradient-to-br from-[#1a9d35] via-[#0E8828] to-[#063d12] rounded-b-3xl overflow-hidden">
          <svg className="absolute inset-0 w-full h-full opacity-[0.08]" viewBox="0 0 400 130" preserveAspectRatio="none">
            <circle cx="200" cy="65" r="30" fill="none" stroke="white" strokeWidth="2" />
            <line x1="200" y1="0" x2="200" y2="130" stroke="white" strokeWidth="2" />
            <rect x="10" y="8" width="380" height="114" fill="none" stroke="white" strokeWidth="2" rx="3" />
            <rect x="10" y="30" width="55" height="70" fill="none" stroke="white" strokeWidth="1.5" />
            <rect x="335" y="30" width="55" height="70" fill="none" stroke="white" strokeWidth="1.5" />
            <circle cx="200" cy="65" r="3" fill="white" />
            <path d="M10,8 Q200,-10 390,8" fill="none" stroke="white" strokeWidth="0.5" opacity="0.5" />
          </svg>
        </div>

        {/* Avatar overlapping cover */}
        <div className="flex justify-center -mt-14">
          <div className="w-24 h-24 bg-gradient-to-br from-[#0E8828] to-[#0a6b1f] text-white rounded-full flex items-center justify-center text-4xl font-bold border-4 border-white shadow-lg">
            {user?.name?.charAt(0)}
          </div>
        </div>
      </div>

      {/* Profile info - centered */}
      <div className="text-center mt-3 px-4">
        <h2 className="text-xl font-bold text-gray-900">{user?.name}</h2>
        <p className="text-sm text-gray-500 mt-0.5">
          {lbl(user?.position) || 'Sin posicion'} {'\u00B7'} {lbl(user?.gender)}
        </p>

        {/* Star rating */}
        {rating > 0 && (
          <div className="flex items-center justify-center gap-1 mt-1.5">
            {[...Array(fullStars)].map((_, i) => (
              <StarIcon key={`full-${i}`} type="full" />
            ))}
            {hasHalf && <StarIcon type="half" />}
            {[...Array(emptyStars)].map((_, i) => (
              <StarIcon key={`empty-${i}`} type="empty" />
            ))}
            <span className="text-sm text-gray-500 ml-1">{rating.toFixed(1)}</span>
          </div>
        )}
      </div>

      {/* Scrollable sections */}
      <div className="mt-5 px-4 space-y-4">

        {/* Bio section */}
        {(user?.description || user?.bio) && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-2">Bio</h3>
            <p className="text-sm text-gray-600 leading-relaxed">{user.description || user.bio}</p>
          </div>
        )}

        {/* Mis partidos - stats */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Mis partidos</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-[#0E8828]">{gamesPlayed}</p>
              <p className="text-xs text-gray-500 mt-0.5">Partidos jugados</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-[#0E8828]">{gamesOrganized}</p>
              <p className="text-xs text-gray-500 mt-0.5">Partidos organizados</p>
            </div>
          </div>
        </div>

        {/* Estadisticas - compact row */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Estadisticas</h3>
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-gray-50 rounded-xl p-2.5 text-center">
              <p className="text-lg font-bold text-[#0E8828]">{gamesAttended}</p>
              <p className="text-[10px] text-gray-500 mt-0.5">Asistidos</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-2.5 text-center">
              <p className="text-lg font-bold text-[#0E8828]">{rating ? rating.toFixed(1) : '0'}</p>
              <p className="text-[10px] text-gray-500 mt-0.5">Rating</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-2.5 text-center">
              <p className="text-lg font-bold text-[#0E8828]">{numberOfRatings}</p>
              <p className="text-[10px] text-gray-500 mt-0.5">Calificaciones</p>
            </div>
          </div>
        </div>

        {/* Equipos - circular team avatars */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-800">Equipos</h3>
            {teams.length > 0 && (
              <span className="text-xs text-gray-400">{teams.length}</span>
            )}
          </div>
          {teams.length === 0 ? (
            <div className="text-center py-4">
              <svg className="w-8 h-8 mx-auto mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
              </svg>
              <p className="text-xs text-gray-400">Sin equipos aun</p>
            </div>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-1 -mx-1 px-1">
              {teams.map((t) => (
                <Link
                  key={t.id}
                  to={`/teams/${t.id}`}
                  className="flex-shrink-0 flex flex-col items-center w-16 group"
                >
                  <div className="w-14 h-14 bg-gradient-to-br from-[#0E8828] to-[#0a6b1f] rounded-full flex items-center justify-center text-lg font-bold text-white shadow-sm group-hover:shadow-md transition border-2 border-white">
                    {t.name?.charAt(0)}
                  </div>
                  <p className="text-[11px] font-medium text-gray-700 mt-1.5 truncate w-full text-center">{t.name}</p>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Amigos - grid with avatar + @handle */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-800">Amigos</h3>
            {friends.length > 0 && (
              <Link to="/friends/requests" className="text-xs text-[#0E8828] font-medium hover:underline">
                Solicitudes
              </Link>
            )}
          </div>
          {friends.length === 0 ? (
            <div className="text-center py-4">
              <svg className="w-8 h-8 mx-auto mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
              </svg>
              <p className="text-xs text-gray-400">Sin amigos aun</p>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-3">
              {friends.slice(0, 8).map((f) => (
                <Link
                  key={f.id}
                  to={`/users/${f.id}`}
                  className="flex flex-col items-center group"
                >
                  <div className="w-14 h-14 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center text-lg font-bold text-gray-500 group-hover:shadow-md transition border-2 border-white shadow-sm">
                    {f.name?.charAt(0)}
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1 truncate w-full text-center">@{f.name?.split(' ')[0]}</p>
                </Link>
              ))}
            </div>
          )}
          {friends.length > 8 && (
            <button
              onClick={() => navigate('/friends/requests')}
              className="w-full mt-3 text-xs text-[#0E8828] font-medium hover:underline"
            >
              Ver todos ({friends.length})
            </button>
          )}
        </div>

        {/* Action buttons - stacked vertically */}
        <div className="space-y-2.5 pt-2">
          <button
            onClick={() => navigate('/profile/edit')}
            className="w-full bg-[#0E8828] text-white text-sm font-semibold py-3 rounded-xl hover:bg-[#0a6b1f] transition shadow-sm"
          >
            Editar Perfil
          </button>
          <button
            onClick={() => navigate('/payments')}
            className="w-full bg-white text-gray-700 text-sm font-semibold py-3 rounded-xl border border-gray-200 hover:bg-gray-50 transition"
          >
            Metodos de pago
          </button>
          <button
            onClick={handleLogout}
            className="w-full bg-white text-gray-500 text-sm font-semibold py-3 rounded-xl border border-gray-200 hover:bg-gray-50 transition"
          >
            Cerrar sesion
          </button>
        </div>
      </div>
    </div>
  );
}

/* SVG Star icon component for visual star rating */
function StarIcon({ type }) {
  if (type === 'full') {
    return (
      <svg className="w-4 h-4 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.37-2.448a1 1 0 00-1.176 0l-3.37 2.448c-.783.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z" />
      </svg>
    );
  }
  if (type === 'half') {
    return (
      <svg className="w-4 h-4" viewBox="0 0 20 20">
        <defs>
          <linearGradient id="halfStar">
            <stop offset="50%" stopColor="#FACC15" />
            <stop offset="50%" stopColor="#D1D5DB" />
          </linearGradient>
        </defs>
        <path
          fill="url(#halfStar)"
          d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.37-2.448a1 1 0 00-1.176 0l-3.37 2.448c-.783.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z"
        />
      </svg>
    );
  }
  // empty
  return (
    <svg className="w-4 h-4 text-gray-300" viewBox="0 0 20 20" fill="currentColor">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.37-2.448a1 1 0 00-1.176 0l-3.37 2.448c-.783.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z" />
    </svg>
  );
}
