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

  return (
    <div className="p-4 max-w-lg mx-auto">
      <button onClick={() => navigate(-1)} className="text-sm text-[#0E8828] mb-3 hover:underline">
        &larr; Volver
      </button>

      <div className="bg-white rounded-2xl shadow-sm border p-5 text-center">
        <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center text-3xl font-bold text-gray-500 mx-auto mb-3">
          {user.name?.charAt(0)}
        </div>
        <h2 className="text-xl font-bold text-gray-800">{user.name}</h2>
        <p className="text-sm text-gray-500 mt-1">
          {user.position?.label || getPositionLabel(user.position) || 'Sin posicion'} {'\u2022'} {user.gender?.label || getGenderLabel('USER', user.gender) || ''}
        </p>
        {user.stats?.rate > 0 && (
          <p className="text-sm text-yellow-500 mt-1">{'\u2B50'} {user.stats.rate.toFixed(1)}</p>
        )}
        {(user.description || user.bio) && <p className="text-sm text-gray-600 mt-3">{user.description || user.bio}</p>}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="bg-gray-50 rounded-lg p-2">
            <p className="text-lg font-bold text-[#0E8828]">{user.stats?.numberOfPlayed || 0}</p>
            <p className="text-[10px] text-gray-500">Partidos</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-2">
            <p className="text-lg font-bold text-[#0E8828]">{user.stats?.numberOfAttended || 0}</p>
            <p className="text-[10px] text-gray-500">Asistidos</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-2">
            <p className="text-lg font-bold text-[#0E8828]">{user.stats?.numberOfRatings || 0}</p>
            <p className="text-[10px] text-gray-500">Calificaciones</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-4">
          {friendStatus === 'none' && (
            <button
              onClick={handleAddFriend}
              disabled={actionLoading}
              className="flex-1 bg-[#0E8828] text-white font-medium py-2.5 rounded-lg hover:bg-[#0a6b1f] transition disabled:opacity-50 text-sm"
            >
              Agregar amigo
            </button>
          )}
          {friendStatus === 'pending' && (
            <button disabled className="flex-1 bg-gray-100 text-gray-500 font-medium py-2.5 rounded-lg text-sm cursor-not-allowed">
              Solicitud enviada
            </button>
          )}
          {friendStatus === 'friends' && (
            <button
              onClick={handleRemoveFriend}
              disabled={actionLoading}
              className="flex-1 bg-red-50 text-red-600 font-medium py-2.5 rounded-lg hover:bg-red-100 transition disabled:opacity-50 text-sm"
            >
              Eliminar amigo
            </button>
          )}
          <button
            onClick={handleChat}
            className="flex-1 bg-gray-100 text-gray-700 font-medium py-2.5 rounded-lg hover:bg-gray-200 transition text-sm"
          >
            Mensaje
          </button>
        </div>
      </div>
    </div>
  );
}
