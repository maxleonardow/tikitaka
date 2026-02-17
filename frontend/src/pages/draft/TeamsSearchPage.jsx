import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/client';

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
        <form onSubmit={handleSearchSubmit} className="flex-1">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar equipos..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none"
          />
        </form>
        <button
          onClick={() => navigate('/teams/create')}
          className="bg-[#0E8828] text-white text-sm font-medium px-4 rounded-lg hover:bg-[#0a6b1f] transition whitespace-nowrap"
        >
          + Equipo
        </button>
      </div>

      {/* Teams list */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin h-8 w-8 border-4 border-[#0E8828] border-t-transparent rounded-full" />
        </div>
      ) : teams.length === 0 ? (
        <p className="text-center text-gray-400 py-8">No se encontraron equipos</p>
      ) : (
        <div className="space-y-2">
          {teams.map((team) => (
            <Link
              key={team.id}
              to={`/teams/${team.id}`}
              className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 hover:shadow-sm transition"
            >
              <div className="w-12 h-12 bg-[#0E8828]/10 rounded-full flex items-center justify-center text-lg font-bold text-[#0E8828]">
                {team.name?.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-800 truncate">{team.name}</p>
                <p className="text-xs text-gray-400">
                  {team.accepted_players_count || team.member_count || 0} miembros
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
