import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/client';
import useAuthStore from '../../store/authStore';

// Helper to extract value/label from API's formatted attributes
const val = (attr) => (typeof attr === 'object' && attr !== null ? attr.value : attr);
const lbl = (attr) => (typeof attr === 'object' && attr !== null ? attr.label : String(attr || ''));

export default function GameDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const me = useAuthStore((s) => s.user);

  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchGame = useCallback(async () => {
    try {
      const { data } = await api.get(`/games/${id}`);
      setGame(data.game || data);
    } catch (err) {
      console.error('Error fetching game', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchGame();
  }, [fetchGame]);

  const statusVal = val(game?.status);
  const isOwner = game?.user_id === me?.id;
  const isPlayer = game?.is_member || game?.players?.some((p) => p.id === me?.id);
  const totalSlots = game?.game_mode?.players_total || (game?.game_mode?.players_per_teams * (game?.game_mode?.number_of_teams || 2)) || 10;
  const isFull = (game?.players?.length || 0) >= totalSlots;
  const canJoin = !isPlayer && !isFull && statusVal === 1;
  const canLeave = isPlayer && !isOwner && statusVal === 1;

  const handleJoin = async () => {
    setActionLoading(true);
    try {
      await api.post(`/games/${id}/join`);
      fetchGame();
    } catch (err) {
      alert(err.response?.data?.message || 'Error al unirte');
    } finally {
      setActionLoading(false);
    }
  };

  const handleLeave = async () => {
    setActionLoading(true);
    try {
      await api.post(`/games/${id}/leave`);
      fetchGame();
    } catch (err) {
      alert(err.response?.data?.message || 'Error al salir');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Estas seguro de cancelar este partido?')) return;
    setActionLoading(true);
    try {
      await api.put(`/games/${id}/cancel`);
      fetchGame();
    } catch (err) {
      alert(err.response?.data?.message || 'Error al cancelar');
    } finally {
      setActionLoading(false);
    }
  };

  const formatDateTime = (dateVal) => {
    if (!dateVal) return '';
    const d = typeof dateVal === 'number' ? new Date(dateVal * 1000) : new Date(dateVal);
    return d.toLocaleString('es-MX', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin h-8 w-8 border-4 border-[#0E8828] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!game) {
    return <div className="p-4 text-center text-gray-500">Partido no encontrado</div>;
  }

  return (
    <div className="p-4 max-w-lg mx-auto">
      <button onClick={() => navigate(-1)} className="text-sm text-[#0E8828] mb-3 hover:underline">
        &larr; Volver
      </button>

      <div className="bg-white rounded-2xl shadow-sm border p-5">
        <div className="flex justify-between items-start mb-3">
          <h2 className="text-xl font-bold text-gray-800">{game.name}</h2>
          <span
            className={`text-xs font-medium px-2.5 py-1 rounded-full ${
              statusVal === 1
                ? 'bg-green-100 text-green-700'
                : statusVal === 3
                  ? 'bg-red-100 text-red-700'
                  : 'bg-gray-100 text-gray-600'
            }`}
          >
            {lbl(game.status)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
          <div>
            <span className="text-gray-400">Modalidad</span>
            <p className="font-medium text-gray-700">{game.game_mode?.name || ''}</p>
          </div>
          <div>
            <span className="text-gray-400">Jugadores</span>
            <p className="font-medium text-gray-700">{game.players?.length || game.accepted_players_count || 0} / {totalSlots}</p>
          </div>
          <div>
            <span className="text-gray-400">Fecha</span>
            <p className="font-medium text-gray-700">{formatDateTime(game.date)}{game.time ? ` - ${game.time}` : ''}</p>
          </div>
          <div>
            <span className="text-gray-400">Costo</span>
            <p className="font-medium text-gray-700">{game.price > 0 ? `$${game.price}` : 'Gratis'}</p>
          </div>
          {game.address && (
            <div className="col-span-2">
              <span className="text-gray-400">Ubicacion</span>
              <p className="font-medium text-gray-700">{game.address}</p>
            </div>
          )}
          {game.description && (
            <div className="col-span-2">
              <span className="text-gray-400">Detalles</span>
              <p className="font-medium text-gray-700">{game.description}</p>
            </div>
          )}
          {game.gender && (
            <div>
              <span className="text-gray-400">Genero</span>
              <p className="font-medium text-gray-700">{lbl(game.gender)}</p>
            </div>
          )}
        </div>

        {game.creator && (
          <div className="mt-4 pt-3 border-t">
            <span className="text-xs text-gray-400">Organizador</span>
            <Link to={`/users/${game.creator.id}`} className="flex items-center gap-2 mt-1 hover:bg-gray-50 rounded-lg p-1 -ml-1">
              <div className="w-8 h-8 bg-[#0E8828] text-white rounded-full flex items-center justify-center text-sm font-bold">
                {game.creator.name?.charAt(0)}
              </div>
              <span className="text-sm font-medium text-gray-700">{game.creator.name}</span>
            </Link>
          </div>
        )}

        <div className="mt-4 pt-3 border-t flex gap-2">
          {canJoin && (
            <button
              onClick={handleJoin}
              disabled={actionLoading}
              className="flex-1 bg-[#0E8828] text-white font-medium py-2.5 rounded-lg hover:bg-[#0a6b1f] transition disabled:opacity-50 text-sm"
            >
              Unirme al partido
            </button>
          )}
          {canLeave && (
            <button
              onClick={handleLeave}
              disabled={actionLoading}
              className="flex-1 bg-red-500 text-white font-medium py-2.5 rounded-lg hover:bg-red-600 transition disabled:opacity-50 text-sm"
            >
              Salir del partido
            </button>
          )}
          {isOwner && statusVal === 1 && (
            <button
              onClick={handleCancel}
              disabled={actionLoading}
              className="flex-1 bg-red-500 text-white font-medium py-2.5 rounded-lg hover:bg-red-600 transition disabled:opacity-50 text-sm"
            >
              Cancelar partido
            </button>
          )}
          {isPlayer && (
            <button
              onClick={() => navigate(`/chat/game_${game.id}`)}
              className="flex-1 bg-gray-100 text-gray-700 font-medium py-2.5 rounded-lg hover:bg-gray-200 transition text-sm"
            >
              Chat del partido
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 bg-white rounded-2xl shadow-sm border p-5">
        <h3 className="font-semibold text-gray-800 mb-3">
          Jugadores ({game.players?.length || 0}/{totalSlots})
        </h3>
        {game.players && game.players.length > 0 ? (
          <div className="space-y-2">
            {game.players.map((player) => (
              <Link
                key={player.id}
                to={`/users/${player.id}`}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition"
              >
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-sm font-bold text-gray-600">
                  {player.name?.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {player.name} {player.is_admin ? '(Organizador)' : ''}
                  </p>
                  <p className="text-xs text-gray-400">
                    Equipo {player.numberOfTeam}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400 text-center py-4">Sin jugadores aun</p>
        )}
      </div>
    </div>
  );
}
