import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/client';
import useAuthStore from '../../store/authStore';

export default function TeamDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const me = useAuthStore((s) => s.user);

  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchTeam = useCallback(async () => {
    try {
      const { data } = await api.get(`/teams/${id}`);
      setTeam(data.team || data);
    } catch (err) {
      console.error('Error fetching team', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTeam();
  }, [fetchTeam]);

  const isOwner = (team?.user_id || team?.creator_id) === me?.id;
  const players = team?.players || team?.members?.filter((m) => m.pivot_status === 2) || [];
  const isMember = players.some((m) => m.id === me?.id);
  const pendingPlayers = team?.pending_players || team?.members?.filter((m) => m.pivot_status === 1) || [];
  const isPending = pendingPlayers.some((m) => m.id === me?.id);
  const canJoin = !isMember && !isPending;

  const handleJoin = async () => {
    setActionLoading(true);
    try {
      await api.post(`/teams/${id}/join`);
      fetchTeam();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleLeave = async () => {
    if (!confirm('Salir del equipo?')) return;
    setActionLoading(true);
    try {
      await api.post(`/teams/${id}/leave`);
      fetchTeam();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAcceptMember = async (userId) => {
    try {
      await api.put(`/teams/${id}/members/${userId}/accept`);
      fetchTeam();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const handleDenyMember = async (userId) => {
    try {
      await api.put(`/teams/${id}/members/${userId}/deny`);
      fetchTeam();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Eliminar este equipo?')) return;
    try {
      await api.delete(`/teams/${id}`);
      navigate('/draft');
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin h-8 w-8 border-4 border-[#0E8828] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!team) {
    return <div className="p-4 text-center text-gray-500">Equipo no encontrado</div>;
  }

  const acceptedMembers = players;
  const pendingMembers = pendingPlayers;

  return (
    <div className="p-4 max-w-lg mx-auto">
      <button onClick={() => navigate(-1)} className="text-sm text-[#0E8828] mb-3 hover:underline">
        &larr; Volver
      </button>

      {/* Team header */}
      <div className="bg-white rounded-2xl shadow-sm border p-5 text-center mb-4">
        <div className="w-16 h-16 bg-[#0E8828]/10 rounded-full flex items-center justify-center text-2xl font-bold text-[#0E8828] mx-auto mb-3">
          {team.name?.charAt(0)}
        </div>
        <h2 className="text-xl font-bold text-gray-800">{team.name}</h2>
        <p className="text-sm text-gray-500 mt-1">{team.accepted_players_count || acceptedMembers.length} miembros</p>
        {team.description && <p className="text-sm text-gray-600 mt-2">{team.description}</p>}

        {/* Actions */}
        <div className="flex gap-2 mt-4 justify-center">
          {canJoin && (
            <button
              onClick={handleJoin}
              disabled={actionLoading}
              className="bg-[#0E8828] text-white font-medium px-6 py-2.5 rounded-lg hover:bg-[#0a6b1f] transition disabled:opacity-50 text-sm"
            >
              Unirme
            </button>
          )}
          {isPending && (
            <button disabled className="bg-gray-100 text-gray-500 font-medium px-6 py-2.5 rounded-lg text-sm cursor-not-allowed">
              Solicitud pendiente
            </button>
          )}
          {isMember && !isOwner && (
            <button
              onClick={handleLeave}
              disabled={actionLoading}
              className="bg-red-50 text-red-600 font-medium px-6 py-2.5 rounded-lg hover:bg-red-100 transition disabled:opacity-50 text-sm"
            >
              Salir del equipo
            </button>
          )}
          {isMember && (
            <button
              onClick={() => navigate(`/chat/team_${team.id}`)}
              className="bg-gray-100 text-gray-700 font-medium px-6 py-2.5 rounded-lg hover:bg-gray-200 transition text-sm"
            >
              Chat
            </button>
          )}
          {isOwner && (
            <button
              onClick={handleDelete}
              className="bg-red-500 text-white font-medium px-6 py-2.5 rounded-lg hover:bg-red-600 transition text-sm"
            >
              Eliminar
            </button>
          )}
        </div>
      </div>

      {/* Members list */}
      <div className="bg-white rounded-2xl shadow-sm border p-5 mb-4">
        <h3 className="font-semibold text-gray-800 mb-3">Miembros ({acceptedMembers.length})</h3>
        {acceptedMembers.length > 0 ? (
          <div className="space-y-2">
            {acceptedMembers.map((m) => (
              <Link
                key={m.id}
                to={`/users/${m.id}`}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition"
              >
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-sm font-bold text-gray-500">
                  {m.name?.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {m.name} {(m.id === (team.user_id || team.creator_id) || m.is_admin) && '(Capitan)'}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400 text-center py-2">Sin miembros</p>
        )}
      </div>

      {/* Pending members (only for owner) */}
      {isOwner && pendingMembers.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border p-5">
          <h3 className="font-semibold text-gray-800 mb-3">Solicitudes ({pendingMembers.length})</h3>
          <div className="space-y-2">
            {pendingMembers.map((m) => (
              <div key={m.id} className="flex items-center gap-3 p-2">
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-sm font-bold text-gray-500">
                  {m.name?.charAt(0)}
                </div>
                <span className="flex-1 text-sm font-medium text-gray-800">{m.name}</span>
                <button
                  onClick={() => handleAcceptMember(m.id)}
                  className="text-xs bg-green-100 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-200"
                >
                  Aceptar
                </button>
                <button
                  onClick={() => handleDenyMember(m.id)}
                  className="text-xs bg-red-100 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-200"
                >
                  Rechazar
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
