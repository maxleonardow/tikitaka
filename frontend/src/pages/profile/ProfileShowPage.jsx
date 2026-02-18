import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/client';
import useAuthStore from '../../store/authStore';
import useSettingsStore from '../../store/settingsStore';

export default function ProfileShowPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const me = useAuthStore((s) => s.user);
  const getPositionLabel = useSettingsStore((s) => s.getPositionLabel);
  const getGenderLabel = useSettingsStore((s) => s.getGenderLabel);

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [friendStatus, setFriendStatus] = useState(null); // null, 'pending', 'friends', 'none'
  const [actionLoading, setActionLoading] = useState(false);

  const fetchUser = useCallback(async () => {
    try {
      const { data } = await api.get(`/users/${id}`);
      const u = data.user || data;
      setUser(u);
      // Determine friend status from friends array
      const isFriend = u.friends?.some((f) => f.id === me?.id);
      setFriendStatus(data.friendship_status || (isFriend ? 'friends' : 'none'));
    } catch (err) {
      console.error('Error fetching user', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (parseInt(id) === me?.id) {
      navigate('/profile', { replace: true });
      return;
    }
    fetchUser();
  }, [id, me, navigate, fetchUser]);

  const handleAddFriend = async () => {
    setActionLoading(true);
    try {
      await api.post(`/friends/${id}/add`);
      setFriendStatus('pending');
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveFriend = async () => {
    setActionLoading(true);
    try {
      await api.delete(`/friends/${id}`);
      setFriendStatus('none');
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleChat = async () => {
    navigate(`/chat/private_${[me.id, parseInt(id)].sort().join('_')}`);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: user?.name,
        text: `Mira el perfil de ${user?.name} en TikiTaka`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href).then(() => {
        alert('Enlace copiado');
      }).catch(() => {});
    }
  };

  // Helpers
  const positionLabel = user?.position?.label || getPositionLabel(user?.position) || '';
  const userRating = user?.stats?.rate || 0;

  const renderStars = (rating) => {
    const stars = [];
    const full = Math.floor(rating);
    const hasHalf = rating - full >= 0.25;
    for (let i = 0; i < 5; i++) {
      if (i < full) {
        stars.push(
          <svg key={i} className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        );
      } else if (i === full && hasHalf) {
        stars.push(
          <svg key={i} className="w-4 h-4 text-yellow-400" viewBox="0 0 20 20">
            <defs>
              <linearGradient id={`half-${i}`}>
                <stop offset="50%" stopColor="currentColor" />
                <stop offset="50%" stopColor="#D1D5DB" />
              </linearGradient>
            </defs>
            <path fill={`url(#half-${i})`} d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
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

  const computeAge = (birthday) => {
    if (!birthday) return null;
    const birthDate = typeof birthday === 'number' ? new Date(birthday * 1000) : new Date(birthday);
    if (isNaN(birthDate.getTime())) return null;
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    return age > 0 && age < 120 ? age : null;
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin h-8 w-8 border-4 border-[#0E8828] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    return <div className="p-4 text-center text-gray-500">Usuario no encontrado</div>;
  }

  const age = computeAge(user.birthday);
  const locationText = user.formatted_location || user.location_name || '';
  const bio = user.description || user.bio || '';
  const friends = user.friends || [];
  const teams = user.teams || [];

  return (
    <div className="max-w-lg mx-auto pb-6">
      {/* Cover + Avatar Section */}
      <div className="bg-white rounded-b-2xl shadow-sm overflow-hidden">
        {/* Green gradient cover with field pattern */}
        <div className="h-28 bg-gradient-to-br from-[#0E8828] via-[#0d7a24] to-[#064516] relative overflow-hidden">
          <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 400 120" preserveAspectRatio="none">
            <circle cx="200" cy="60" r="30" fill="none" stroke="white" strokeWidth="1.5" />
            <line x1="200" y1="0" x2="200" y2="120" stroke="white" strokeWidth="1.5" />
            <rect x="10" y="5" width="380" height="110" fill="none" stroke="white" strokeWidth="1.5" rx="4" />
            <rect x="10" y="25" width="60" height="70" fill="none" stroke="white" strokeWidth="1" />
            <rect x="330" y="25" width="60" height="70" fill="none" stroke="white" strokeWidth="1" />
            <rect x="10" y="40" width="25" height="40" fill="none" stroke="white" strokeWidth="1" />
            <rect x="365" y="40" width="25" height="40" fill="none" stroke="white" strokeWidth="1" />
            <circle cx="200" cy="60" r="3" fill="white" />
          </svg>
        </div>

        {/* Avatar overlapping cover */}
        <div className="flex flex-col items-center -mt-12 pb-5 px-4">
          <div className="w-20 h-20 bg-gradient-to-br from-[#0E8828] to-[#0a6b1f] rounded-full flex items-center justify-center text-3xl font-bold text-white border-4 border-white shadow-md">
            {user.name?.charAt(0) || '?'}
          </div>

          {/* Name */}
          <h2 className="text-lg font-bold text-gray-900 mt-2">{user.name}</h2>

          {/* Position label */}
          {positionLabel && (
            <p className="text-sm text-gray-500 -mt-0.5">{positionLabel}</p>
          )}

          {/* Star rating */}
          <div className="flex items-center gap-0.5 mt-1.5">
            {renderStars(userRating)}
            {userRating > 0 && (
              <span className="text-xs text-gray-500 ml-1">{userRating.toFixed(1)}</span>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 mt-4 space-y-4">
        {/* Bio Section */}
        {(positionLabel || age || bio) && (
          <div className="bg-white rounded-2xl shadow-sm border p-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-2">Sobre mi</h3>
            <div className="space-y-1.5">
              {(positionLabel || age) && (
                <p className="text-sm text-gray-600">
                  {positionLabel && <span className="font-medium text-[#0E8828]">{positionLabel}</span>}
                  {positionLabel && age && <span className="text-gray-300 mx-1.5">{'\u00B7'}</span>}
                  {age && <span>{age} anos</span>}
                </p>
              )}
              {bio && <p className="text-sm text-gray-600 leading-relaxed">{bio}</p>}
            </div>
          </div>
        )}

        {/* Ubicacion Section */}
        {locationText && (
          <div className="bg-white rounded-2xl shadow-sm border p-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-2">Ubicacion</h3>
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
              </svg>
              <p className="text-sm text-gray-600">{locationText}</p>
            </div>
          </div>
        )}

        {/* Historial de partidos */}
        <div className="bg-white rounded-2xl shadow-sm border p-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Historial de partidos</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-[#0E8828]">{user.stats?.numberOfPlayed || 0}</p>
              <p className="text-xs text-gray-500 mt-0.5">Partidos jugados</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-[#0E8828]">{user.stats?.numberOfOrganized || user.stats?.numberOfAttended || 0}</p>
              <p className="text-xs text-gray-500 mt-0.5">Partidos organizados</p>
            </div>
          </div>
        </div>

        {/* Equipos Section */}
        {teams.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border p-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">Equipos</h3>
            <div className="flex gap-4 overflow-x-auto pb-1 -mx-1 px-1">
              {teams.map((team) => (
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
          </div>
        )}

        {/* Amigos Section */}
        {friends.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border p-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">Amigos ({friends.length})</h3>
            <div className="grid grid-cols-2 gap-3">
              {friends.slice(0, 6).map((friend) => (
                <Link
                  key={friend.id}
                  to={`/users/${friend.id}`}
                  className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-gray-50 transition group"
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center text-sm font-bold text-gray-500 border-2 border-white shadow-sm group-hover:shadow-md transition flex-shrink-0">
                    {friend.name?.charAt(0)}
                  </div>
                  <p className="text-xs text-gray-600 truncate">@{friend.name?.split(' ')[0]?.toLowerCase()}</p>
                </Link>
              ))}
            </div>
            {friends.length > 6 && (
              <p className="text-xs text-center text-[#0E8828] font-medium mt-2">
                +{friends.length - 6} mas
              </p>
            )}
          </div>
        )}

        {/* Action Buttons - stacked vertically */}
        <div className="space-y-2.5 pt-1">
          {/* Primary action: Mensaje or Agregar amigo */}
          {friendStatus === 'friends' && (
            <>
              <button
                onClick={handleChat}
                className="w-full flex items-center justify-center gap-2 bg-[#0E8828] text-white font-semibold py-3 rounded-xl hover:bg-[#0a6b1f] transition text-sm shadow-sm"
              >
                <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25z" />
                </svg>
                Mensaje
              </button>
              <button
                onClick={handleRemoveFriend}
                disabled={actionLoading}
                className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 font-medium py-3 rounded-xl hover:bg-red-100 transition disabled:opacity-50 text-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M22 10.5h-6m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
                </svg>
                Eliminar amigo
              </button>
            </>
          )}

          {friendStatus === 'none' && (
            <>
              <button
                onClick={handleAddFriend}
                disabled={actionLoading}
                className="w-full flex items-center justify-center gap-2 bg-[#0E8828] text-white font-semibold py-3 rounded-xl hover:bg-[#0a6b1f] transition disabled:opacity-50 text-sm shadow-sm"
              >
                <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
                </svg>
                Agregar amigo
              </button>
              <button
                onClick={handleChat}
                className="w-full flex items-center justify-center gap-2 bg-gray-100 text-gray-700 font-medium py-3 rounded-xl hover:bg-gray-200 transition text-sm border border-gray-200"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25z" />
                </svg>
                Mensaje
              </button>
            </>
          )}

          {friendStatus === 'pending' && (
            <>
              <button
                disabled
                className="w-full flex items-center justify-center gap-2 bg-gray-100 text-gray-500 font-medium py-3 rounded-xl text-sm cursor-not-allowed"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Solicitud enviada
              </button>
              <button
                onClick={handleChat}
                className="w-full flex items-center justify-center gap-2 bg-gray-100 text-gray-700 font-medium py-3 rounded-xl hover:bg-gray-200 transition text-sm border border-gray-200"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25z" />
                </svg>
                Mensaje
              </button>
            </>
          )}

          {/* Invitar a tu equipo - always shown */}
          <button
            onClick={() => navigate(`/draft/players`)}
            className="w-full flex items-center justify-center gap-2 bg-gray-100 text-gray-700 font-medium py-3 rounded-xl hover:bg-gray-200 transition text-sm border border-gray-200"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
            </svg>
            Invitar a tu equipo
          </button>

          {/* Compartir */}
          <button
            onClick={handleShare}
            className="w-full flex items-center justify-center gap-2 bg-gray-100 text-gray-700 font-medium py-3 rounded-xl hover:bg-gray-200 transition text-sm border border-gray-200"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
            </svg>
            Compartir
          </button>
        </div>
      </div>
    </div>
  );
}
