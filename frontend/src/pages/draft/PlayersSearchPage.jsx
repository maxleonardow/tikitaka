import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import useSettingsStore from '../../store/settingsStore';

export default function PlayersSearchPage() {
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
      const { data } = await api.get('/users', { params });
      setPlayers(data.data || []);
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

  return (
    <div>
      {/* Search bar */}
      <form onSubmit={handleSearchSubmit} className="mb-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar jugadores..."
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none"
        />
      </form>

      {/* Position filter */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        <button
          onClick={() => setPositionFilter('')}
          className={`px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition ${
            !positionFilter ? 'bg-[#0E8828] text-white' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
          }`}
        >
          Todos
        </button>
        {positions.map((p) => (
          <button
            key={p.value}
            onClick={() => setPositionFilter(p.value)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition ${
              positionFilter === p.value
                ? 'bg-[#0E8828] text-white'
                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Players list */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin h-8 w-8 border-4 border-[#0E8828] border-t-transparent rounded-full" />
        </div>
      ) : players.length === 0 ? (
        <p className="text-center text-gray-400 py-8">No se encontraron jugadores</p>
      ) : (
        <div className="space-y-2">
          {players.map((player) => (
            <Link
              key={player.id}
              to={`/users/${player.id}`}
              className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 hover:shadow-sm transition"
            >
              <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-lg font-bold text-gray-500">
                {player.name?.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-800 truncate">{player.name}</p>
                <p className="text-xs text-gray-400">
                  {player.position?.label || getPositionLabel(player.position) || 'Sin posicion'}
                  {(player.stats?.rate || player.avg_rating) ? ` \u2022 \u2B50 ${(player.stats?.rate || player.avg_rating).toFixed(1)}` : ''}
                </p>
              </div>
              <div className="text-xs text-gray-400">
                {player.stats?.numberOfPlayed || player.games_played || 0} partidos
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
