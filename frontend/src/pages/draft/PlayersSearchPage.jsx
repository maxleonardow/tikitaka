import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import useSettingsStore from '../../store/settingsStore';

/* ── Position badge colors ── */
const POSITION_COLORS = {
  forward: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200' },
  midfielder: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200' },
  defender: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200' },
  goalkeeper: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200' },
};

const getPositionColor = (val) => {
  if (!val) return { bg: 'bg-gray-100', text: 'text-gray-500', border: 'border-gray-200' };
  const v = (typeof val === 'string' ? val : '').toLowerCase();
  if (v.includes('delant') || v.includes('forward') || v === 'DEL') return POSITION_COLORS.forward;
  if (v.includes('medio') || v.includes('mid') || v === 'MED') return POSITION_COLORS.midfielder;
  if (v.includes('defens') || v.includes('defend') || v === 'DEF') return POSITION_COLORS.defender;
  if (v.includes('porter') || v.includes('goal') || v === 'POR') return POSITION_COLORS.goalkeeper;
  return { bg: 'bg-gray-100', text: 'text-gray-500', border: 'border-gray-200' };
};

/* ── Star rating ── */
const StarRating = ({ rating }) => {
  if (!rating) return null;
  const full = Math.floor(rating);
  const half = rating - full >= 0.25;
  const empty = 5 - full - (half ? 1 : 0);
  return (
    <span className="inline-flex items-center gap-0.5">
      {[...Array(full)].map((_, i) => (
        <svg key={`f${i}`} width="12" height="12" viewBox="0 0 20 20" fill="#F59E0B">
          <path d="M10 1l2.39 4.84 5.34.78-3.87 3.77.92 5.32L10 13.27l-4.78 2.44.92-5.32L2.27 6.62l5.34-.78z" />
        </svg>
      ))}
      {half && (
        <svg width="12" height="12" viewBox="0 0 20 20">
          <defs>
            <linearGradient id="halfStar">
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="50%" stopColor="#E5E7EB" />
            </linearGradient>
          </defs>
          <path d="M10 1l2.39 4.84 5.34.78-3.87 3.77.92 5.32L10 13.27l-4.78 2.44.92-5.32L2.27 6.62l5.34-.78z" fill="url(#halfStar)" />
        </svg>
      )}
      {[...Array(empty)].map((_, i) => (
        <svg key={`e${i}`} width="12" height="12" viewBox="0 0 20 20" fill="#E5E7EB">
          <path d="M10 1l2.39 4.84 5.34.78-3.87 3.77.92 5.32L10 13.27l-4.78 2.44.92-5.32L2.27 6.62l5.34-.78z" />
        </svg>
      ))}
      <span className="text-[11px] text-gray-500 ml-1 font-medium">{rating.toFixed(1)}</span>
    </span>
  );
};

/* ── Search icon SVG ── */
const SearchIcon = () => (
  <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

export default function PlayersSearchPage({ isRanking = false }) {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [positionFilter, setPositionFilter] = useState('');
  const positions = useSettingsStore((s) => s.positions);
  const getPositionLabel = useSettingsStore((s) => s.getPositionLabel);

  const fetchPlayers = async () => {
    setLoading(true);
    try {
      const params = { per_page: 50 };
      if (search) params.search = search;
      if (positionFilter) params.position = positionFilter;
      if (isRanking) params.sort = 'rating';
      const { data } = await api.get('/users', { params });
      let list = data.data || [];
      if (isRanking) {
        list = [...list].sort((a, b) => {
          const rA = a.stats?.rate || a.avg_rating || 0;
          const rB = b.stats?.rate || b.avg_rating || 0;
          return rB - rA;
        });
      }
      setPlayers(list);
    } catch (err) {
      console.error('Error fetching players', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlayers();
  }, [positionFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchPlayers();
  };

  const AVATAR_COLORS = ['bg-emerald-500', 'bg-teal-500', 'bg-green-600', 'bg-cyan-600', 'bg-lime-600', 'bg-sky-500'];

  return (
    <div>
      {/* Search bar */}
      <form onSubmit={handleSearchSubmit} className="mb-3 relative">
        <SearchIcon />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={isRanking ? 'Buscar en ranking...' : 'Buscar jugadores...'}
          className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-[#0E8828]/30 focus:border-[#0E8828] outline-none transition shadow-sm"
        />
      </form>

      {/* Position filter chips */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1 no-scrollbar">
        <button
          onClick={() => setPositionFilter('')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap transition-all duration-200 border ${
            !positionFilter
              ? 'bg-[#0E8828] text-white border-[#0E8828] shadow-sm shadow-green-400/20'
              : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300 hover:text-gray-700'
          }`}
        >
          Todos
        </button>
        {positions.map((p) => {
          const pc = getPositionColor(p.value);
          const isActive = positionFilter === p.value;
          return (
            <button
              key={p.value}
              onClick={() => setPositionFilter(p.value)}
              className={`px-4 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap transition-all duration-200 border ${
                isActive
                  ? 'bg-[#0E8828] text-white border-[#0E8828] shadow-sm shadow-green-400/20'
                  : `${pc.bg} ${pc.text} ${pc.border}`
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* Players list */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin h-8 w-8 border-4 border-[#0E8828] border-t-transparent rounded-full" />
        </div>
      ) : players.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
            </svg>
          </div>
          <p className="text-gray-400 text-sm">No se encontraron jugadores</p>
        </div>
      ) : (
        <div className="space-y-2">
          {players.map((player, idx) => {
            const initial = player.name?.charAt(0)?.toUpperCase() || '?';
            const colorIdx = initial.charCodeAt(0) % AVATAR_COLORS.length;
            const rating = player.stats?.rate || player.avg_rating || 0;
            const posLabel = player.position?.label || getPositionLabel(player.position) || '';
            const pc = getPositionColor(player.position?.value || player.position || posLabel);
            const gamesPlayed = player.stats?.numberOfPlayed || player.games_played || 0;

            return (
              <Link
                key={player.id}
                to={`/users/${player.id}`}
                className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all duration-200"
              >
                {/* Rank number (only in ranking mode) */}
                {isRanking && (
                  <span className={`text-sm font-bold w-6 text-center flex-shrink-0 ${
                    idx === 0 ? 'text-amber-500' : idx === 1 ? 'text-gray-400' : idx === 2 ? 'text-amber-700' : 'text-gray-300'
                  }`}>
                    {idx + 1}
                  </span>
                )}

                {/* Avatar */}
                <div className={`w-12 h-12 ${AVATAR_COLORS[colorIdx]} rounded-full flex items-center justify-center text-white font-bold text-base flex-shrink-0 shadow-sm`}>
                  {initial}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 truncate text-sm">{player.name}</p>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    {posLabel ? (
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${pc.bg} ${pc.text} ${pc.border}`}>
                        {posLabel}
                      </span>
                    ) : (
                      <span className="text-[10px] text-gray-400">Sin posicion</span>
                    )}
                    {rating > 0 && <StarRating rating={rating} />}
                  </div>
                </div>

                {/* Games count */}
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-bold text-gray-700">{gamesPlayed}</p>
                  <p className="text-[10px] text-gray-400">partidos</p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
