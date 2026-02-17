import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';

export default function TournamentsPage() {
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTournaments = async () => {
      try {
        const { data } = await api.get('/tournaments');
        setTournaments(data.data || []);
      } catch (err) {
        console.error('Error fetching tournaments', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTournaments();
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Torneos</h2>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin h-8 w-8 border-4 border-[#0E8828] border-t-transparent rounded-full" />
        </div>
      ) : tournaments.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-4xl mb-2">{'\uD83C\uDFC6'}</p>
          <p>No hay torneos disponibles</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tournaments.map((t) => (
            <Link
              key={t.id}
              to={`/tournaments/${t.id}`}
              className="block bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-800 truncate">{t.name}</h3>
                  <p className="text-xs text-gray-500 mt-1">
                    {t.type === 1 ? 'Torneo' : 'Liga'} &middot; {t.team_count || 0} equipos
                  </p>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ml-2 ${
                  t.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                }`}>
                  {t.status === 'active' ? 'Activo' : t.status || 'Pendiente'}
                </span>
              </div>
              <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                {t.start_date && <span>{'\uD83D\uDCC5'} {formatDate(t.start_date)}</span>}
                {t.location_name && <span>{'\uD83D\uDCCD'} {t.location_name}</span>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
