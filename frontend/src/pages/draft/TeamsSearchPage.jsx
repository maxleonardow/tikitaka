import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/client';

/* ── Search icon ── */
const SearchIcon = () => (
  <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const AVATAR_COLORS = ['bg-emerald-500', 'bg-teal-500', 'bg-green-600', 'bg-cyan-600', 'bg-lime-600', 'bg-sky-500'];

export default function TeamsSearchPage() {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchTeams = async () => {
    setLoading(true);
    try {
      const params = { per_page: 50 };
      if (search) params.search = search;
      const { data } = await api.get('/teams', { params });
      setTeams(data.data || []);
    } catch (err) {
      console.error('Error fetching teams', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchTeams();
  };

  return (
    <div>
      {/* Search + create */}
      <div className="flex gap-2 mb-4">
        <form onSubmit={handleSearchSubmit} className="flex-1 relative">
          <SearchIcon />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar equipos..."
            className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-[#0E8828]/30 focus:border-[#0E8828] outline-none transition shadow-sm"
          />
        </form>
        <button
          onClick={() => navigate('/teams/create')}
          className="bg-[#0E8828] text-white text-sm font-semibold px-4 rounded-xl hover:bg-[#0a6b1f] transition-all duration-200 whitespace-nowrap shadow-sm shadow-green-400/20 flex items-center gap-1"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Equipo
        </button>
      </div>

      {/* Teams list */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin h-8 w-8 border-4 border-[#0E8828] border-t-transparent rounded-full" />
        </div>
      ) : teams.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
            </svg>
          </div>
          <p className="text-gray-400 text-sm">No se encontraron equipos</p>
        </div>
      ) : (
        <div className="space-y-2">
          {teams.map((team) => {
            const initial = team.name?.charAt(0)?.toUpperCase() || '?';
            const colorIdx = initial.charCodeAt(0) % AVATAR_COLORS.length;
            const memberCount = team.accepted_players_count || team.member_count || 0;

            return (
              <Link
                key={team.id}
                to={`/teams/${team.id}`}
                className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all duration-200"
              >
                {/* Team avatar */}
                <div className={`w-12 h-12 ${AVATAR_COLORS[colorIdx]} rounded-full flex items-center justify-center flex-shrink-0 shadow-sm`}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
                    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
                  </svg>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 truncate text-sm">{team.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round">
                      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                    </svg>
                    <span className="text-xs text-gray-400">{memberCount} miembros</span>
                  </div>
                </div>

                {/* Arrow */}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
