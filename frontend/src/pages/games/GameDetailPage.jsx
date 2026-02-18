import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/client';
import useAuthStore from '../../store/authStore';

// Helper to extract value/label from API's formatted attributes
const val = (attr) => (typeof attr === 'object' && attr !== null ? attr.value : attr);
const lbl = (attr) => (typeof attr === 'object' && attr !== null ? attr.label : String(attr || ''));

/* ── SVG Icons ─────────────────────────────────────────────────── */
const IconCalendar = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

const IconClock = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </svg>
);

const IconUsers = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
  </svg>
);

const IconMoney = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
  </svg>
);

const IconMapPin = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const IconGender = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="9" r="5" />
    <path d="M9 14v7M6 18h6M19 1v6M16 4h6M19 7a5 5 0 11-3 4" />
  </svg>
);

const IconMode = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="20" height="14" rx="2" />
    <line x1="12" y1="3" x2="12" y2="17" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const IconInfo = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4M12 8h.01" />
  </svg>
);

const IconChat = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
  </svg>
);

/* ── Soccer field line pattern for banner ──────────────────────── */
const FieldPatternSVG = () => (
  <svg
    className="absolute inset-0 w-full h-full opacity-[0.10]"
    viewBox="0 0 400 160"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    preserveAspectRatio="xMidYMid slice"
  >
    <rect x="30" y="15" width="340" height="130" rx="2" stroke="white" strokeWidth="2" fill="none" />
    <line x1="200" y1="15" x2="200" y2="145" stroke="white" strokeWidth="2" />
    <circle cx="200" cy="80" r="30" stroke="white" strokeWidth="2" fill="none" />
    <circle cx="200" cy="80" r="3" fill="white" />
    <rect x="30" y="40" width="60" height="80" stroke="white" strokeWidth="1.5" fill="none" />
    <rect x="30" y="55" width="25" height="50" stroke="white" strokeWidth="1.5" fill="none" />
    <rect x="310" y="40" width="60" height="80" stroke="white" strokeWidth="1.5" fill="none" />
    <rect x="345" y="55" width="25" height="50" stroke="white" strokeWidth="1.5" fill="none" />
    <path d="M30 25 Q40 15 50 15" stroke="white" strokeWidth="1.5" fill="none" />
    <path d="M360 15 Q370 15 370 25" stroke="white" strokeWidth="1.5" fill="none" />
    <path d="M30 135 Q40 145 50 145" stroke="white" strokeWidth="1.5" fill="none" />
    <path d="M360 145 Q370 145 370 135" stroke="white" strokeWidth="1.5" fill="none" />
  </svg>
);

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

  const formatDate = (dateVal) => {
    if (!dateVal) return '';
    const d = typeof dateVal === 'number' ? new Date(dateVal * 1000) : new Date(dateVal);
    return d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
  };

  const formatTime = (dateVal) => {
    if (!dateVal) return '';
    const d = typeof dateVal === 'number' ? new Date(dateVal * 1000) : new Date(dateVal);
    return d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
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

  const playersCount = game.players?.length || game.accepted_players_count || 0;

  return (
    <div className="max-w-lg mx-auto">
      {/* ── Header banner with gradient + field pattern ── */}
      <div className="relative h-44 bg-gradient-to-br from-emerald-500 via-green-600 to-[#1a472a] overflow-hidden">
        <FieldPatternSVG />

        {/* Status badge floating top-right */}
        <div className="absolute top-3 right-3 z-10">
          <span
            className={`text-[11px] font-bold px-3 py-1.5 rounded-full backdrop-blur-sm shadow-sm ${
              statusVal === 1
                ? 'bg-white/90 text-green-700'
                : statusVal === 3
                  ? 'bg-white/90 text-red-600'
                  : statusVal === 4
                    ? 'bg-white/90 text-blue-600'
                    : 'bg-white/90 text-gray-600'
            }`}
          >
            {lbl(game.status)}
          </span>
        </div>

        {/* Game name overlay at bottom of banner */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 via-black/30 to-transparent px-5 pt-10 pb-4">
          <h1 className="text-xl font-bold text-white leading-tight drop-shadow-sm">
            {game.name}
          </h1>
          {game.game_mode?.name && (
            <span className="inline-block mt-1.5 text-[11px] font-semibold bg-white/20 text-white px-2.5 py-0.5 rounded-full backdrop-blur-sm">
              {game.game_mode.name}
            </span>
          )}
        </div>
      </div>

      {/* ── Info card ── */}
      <div className="mx-4 -mt-3 relative z-10 bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <div className="grid grid-cols-2 gap-4">
          {/* Date */}
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex-shrink-0"><IconCalendar /></div>
            <div className="min-w-0">
              <span className="text-[11px] text-gray-400 uppercase tracking-wider font-medium">Fecha</span>
              <p className="text-sm font-semibold text-gray-800 leading-tight mt-0.5">
                {formatDate(game.date)}
              </p>
            </div>
          </div>

          {/* Time */}
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex-shrink-0"><IconClock /></div>
            <div className="min-w-0">
              <span className="text-[11px] text-gray-400 uppercase tracking-wider font-medium">Hora</span>
              <p className="text-sm font-semibold text-gray-800 leading-tight mt-0.5">
                {game.time || formatTime(game.date)}
              </p>
            </div>
          </div>

          {/* Players */}
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex-shrink-0"><IconUsers /></div>
            <div className="min-w-0">
              <span className="text-[11px] text-gray-400 uppercase tracking-wider font-medium">Jugadores</span>
              <p className="text-sm font-semibold text-gray-800 leading-tight mt-0.5">
                {playersCount} / {totalSlots}
                {isFull && <span className="ml-1 text-[10px] text-red-500 font-bold">LLENO</span>}
              </p>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex-shrink-0"><IconMoney /></div>
            <div className="min-w-0">
              <span className="text-[11px] text-gray-400 uppercase tracking-wider font-medium">Costo</span>
              <p className="text-sm font-semibold text-gray-800 leading-tight mt-0.5">
                {game.price > 0 ? `$${game.price}` : 'Gratis'}
              </p>
            </div>
          </div>

          {/* Location (full width) */}
          {game.address && (
            <div className="col-span-2 flex items-start gap-2.5">
              <div className="mt-0.5 flex-shrink-0"><IconMapPin /></div>
              <div className="min-w-0">
                <span className="text-[11px] text-gray-400 uppercase tracking-wider font-medium">Ubicacion</span>
                <p className="text-sm font-semibold text-gray-800 leading-tight mt-0.5">
                  {game.address}
                </p>
              </div>
            </div>
          )}

          {/* Gender */}
          {game.gender && (
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 flex-shrink-0"><IconGender /></div>
              <div className="min-w-0">
                <span className="text-[11px] text-gray-400 uppercase tracking-wider font-medium">Genero</span>
                <p className="text-sm font-semibold text-gray-800 leading-tight mt-0.5">
                  {lbl(game.gender)}
                </p>
              </div>
            </div>
          )}

          {/* Mode */}
          {game.game_mode?.name && (
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 flex-shrink-0"><IconMode /></div>
              <div className="min-w-0">
                <span className="text-[11px] text-gray-400 uppercase tracking-wider font-medium">Modalidad</span>
                <p className="text-sm font-semibold text-gray-800 leading-tight mt-0.5">
                  {game.game_mode.name}
                </p>
              </div>
            </div>
          )}

          {/* Description (full width) */}
          {game.description && (
            <div className="col-span-2 flex items-start gap-2.5">
              <div className="mt-0.5 flex-shrink-0"><IconInfo /></div>
              <div className="min-w-0">
                <span className="text-[11px] text-gray-400 uppercase tracking-wider font-medium">Detalles</span>
                <p className="text-sm text-gray-600 leading-relaxed mt-0.5">
                  {game.description}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Creator / Organizer section ── */}
      {game.creator && (
        <div className="mx-4 mt-3 bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <span className="text-[11px] text-gray-400 uppercase tracking-wider font-medium">Organizador</span>
          <Link
            to={`/users/${game.creator.id}`}
            className="flex items-center gap-3 mt-2 hover:bg-gray-50 rounded-xl p-2 -m-2 transition"
          >
            <div className="w-11 h-11 bg-gradient-to-br from-[#0E8828] to-emerald-600 text-white rounded-full flex items-center justify-center text-sm font-bold shadow-sm">
              {game.creator.name?.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800 truncate">{game.creator.name}</p>
              <span className="inline-block text-[10px] font-semibold text-[#0E8828] bg-green-50 px-2 py-0.5 rounded-full mt-0.5">
                Organizador
              </span>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </Link>
        </div>
      )}

      {/* ── Action buttons ── */}
      <div className="mx-4 mt-3 flex gap-2">
        {canJoin && (
          <button
            onClick={handleJoin}
            disabled={actionLoading}
            className="flex-1 flex items-center justify-center gap-2 bg-[#0E8828] text-white font-semibold py-3 rounded-xl hover:bg-[#0a6b1f] transition disabled:opacity-50 text-sm shadow-sm shadow-green-500/20"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Unirme
          </button>
        )}
        {canLeave && (
          <button
            onClick={handleLeave}
            disabled={actionLoading}
            className="flex-1 flex items-center justify-center gap-2 bg-white text-red-500 font-semibold py-3 rounded-xl border-2 border-red-200 hover:bg-red-50 hover:border-red-300 transition disabled:opacity-50 text-sm"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
            </svg>
            Salir
          </button>
        )}
        {isOwner && statusVal === 1 && (
          <button
            onClick={handleCancel}
            disabled={actionLoading}
            className="flex-1 flex items-center justify-center gap-2 bg-white text-red-500 font-semibold py-3 rounded-xl border-2 border-red-200 hover:bg-red-50 hover:border-red-300 transition disabled:opacity-50 text-sm"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M15 9l-6 6M9 9l6 6" />
            </svg>
            Cancelar
          </button>
        )}
        {isPlayer && (
          <button
            onClick={() => navigate(`/chat/game_${game.id}`)}
            className="flex-1 flex items-center justify-center gap-2 bg-white text-gray-600 font-semibold py-3 rounded-xl border-2 border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition text-sm"
          >
            <IconChat />
            Chat
          </button>
        )}
      </div>

      {/* ── Players / Integrantes section (avatar grid) ── */}
      <div className="mx-4 mt-3 mb-6 bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-gray-800">
            Integrantes
          </h3>
          <span className="text-xs font-semibold text-[#0E8828] bg-green-50 px-2.5 py-1 rounded-full">
            {playersCount}/{totalSlots}
          </span>
        </div>

        {game.players && game.players.length > 0 ? (
          <div className="flex flex-wrap gap-4">
            {game.players.map((player) => (
              <Link
                key={player.id}
                to={`/users/${player.id}`}
                className="flex flex-col items-center w-16 group"
              >
                {/* Avatar circle */}
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold shadow-sm transition group-hover:scale-105 ${
                    player.is_admin || player.id === game.user_id
                      ? 'bg-gradient-to-br from-[#0E8828] to-emerald-600 text-white ring-2 ring-[#0E8828]/30'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {player.name?.charAt(0)}
                </div>
                {/* Name */}
                <p className="text-[11px] text-gray-600 mt-1.5 text-center leading-tight truncate w-full font-medium">
                  {player.name?.split(' ')[0]}
                </p>
                {/* Role badge */}
                {(player.is_admin || player.id === game.user_id) && (
                  <span className="text-[8px] font-bold text-[#0E8828] uppercase tracking-wider mt-0.5">
                    Org.
                  </span>
                )}
                {player.numberOfTeam && !(player.is_admin || player.id === game.user_id) && (
                  <span className="text-[9px] text-gray-400 mt-0.5">
                    Eq. {player.numberOfTeam}
                  </span>
                )}
              </Link>
            ))}

            {/* Empty slot placeholders */}
            {Array.from({ length: Math.max(0, totalSlots - playersCount) }).map((_, i) => (
              <div key={`empty-${i}`} className="flex flex-col items-center w-16">
                <div className="w-12 h-12 rounded-full border-2 border-dashed border-gray-200 flex items-center justify-center">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </div>
                <p className="text-[11px] text-gray-300 mt-1.5 text-center leading-tight font-medium">
                  Libre
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6">
            <div className="w-14 h-14 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-2">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
              </svg>
            </div>
            <p className="text-sm text-gray-400">Sin jugadores aun</p>
            <p className="text-xs text-gray-300 mt-0.5">Se el primero en unirte</p>
          </div>
        )}
      </div>
    </div>
  );
}
