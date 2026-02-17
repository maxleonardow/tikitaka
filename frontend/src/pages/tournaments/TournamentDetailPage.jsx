import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/client';

export default function TournamentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tournament, setTournament] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(`/tournaments/${id}`);
        setTournament(data.tournament || data);
      } catch (err) {
        console.error('Error fetching tournament', err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin h-8 w-8 border-4 border-[#0E8828] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!tournament) {
    return <div className="p-4 text-center text-gray-500">Torneo no encontrado</div>;
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Sin fecha';
    return new Date(dateStr).toLocaleDateString('es-MX', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
  };

  return (
    <div className="p-4 max-w-lg mx-auto">
      <button onClick={() => navigate(-1)} className="text-sm text-[#0E8828] mb-3 hover:underline">
        &larr; Volver
      </button>

      <div className="bg-white rounded-2xl shadow-sm border p-5">
        <div className="flex justify-between items-start mb-3">
          <h2 className="text-xl font-bold text-gray-800">{tournament.name}</h2>
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-green-100 text-green-700">
            {tournament.type === 1 ? 'Torneo' : 'Liga'}
          </span>
        </div>

        {tournament.description && (
          <p className="text-sm text-gray-600 mb-4">{tournament.description}</p>
        )}

        <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
          <div>
            <span className="text-gray-400">Inicio</span>
            <p className="font-medium text-gray-700">{formatDate(tournament.start_date)}</p>
          </div>
          <div>
            <span className="text-gray-400">Fin</span>
            <p className="font-medium text-gray-700">{formatDate(tournament.end_date)}</p>
          </div>
          {tournament.location_name && (
            <div className="col-span-2">
              <span className="text-gray-400">Ubicacion</span>
              <p className="font-medium text-gray-700">{tournament.location_name}</p>
            </div>
          )}
          <div>
            <span className="text-gray-400">Equipos</span>
            <p className="font-medium text-gray-700">{tournament.num_teams || tournament.team_count || 0}</p>
          </div>
        </div>
      </div>

      {/* Teams in tournament */}
      {tournament.teams && tournament.teams.length > 0 && (
        <div className="mt-4 bg-white rounded-2xl shadow-sm border p-5">
          <h3 className="font-semibold text-gray-800 mb-3">Equipos participantes</h3>
          <div className="space-y-2">
            {tournament.teams.map((team) => (
              <Link
                key={team.id}
                to={`/teams/${team.id}`}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition"
              >
                <div className="w-10 h-10 bg-[#0E8828]/10 rounded-full flex items-center justify-center text-sm font-bold text-[#0E8828]">
                  {team.name?.charAt(0)}
                </div>
                <span className="text-sm font-medium text-gray-800">{team.name}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
