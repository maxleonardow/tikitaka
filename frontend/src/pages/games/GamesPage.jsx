import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/client';
import useSettingsStore from '../../store/settingsStore';

const DAYS = [
  { value: 0, short: 'Dom' },
  { value: 1, short: 'Lun' },
  { value: 2, short: 'Mar' },
  { value: 3, short: 'Mie' },
  { value: 4, short: 'Jue' },
  { value: 5, short: 'Vie' },
  { value: 6, short: 'Sab' },
];

const DISTANCE_OPTIONS = [
  { value: 5000, label: '5 km' },
  { value: 10000, label: '10 km' },
  { value: 20000, label: '20 km' },
  { value: 50000, label: '50 km' },
  { value: '', label: 'Todos' },
];

export default function GamesPage() {
  const navigate = useNavigate();
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  // Filter state
  const [distance, setDistance] = useState('');
  const [gender, setGender] = useState('');
  const [gameMode, setGameMode] = useState('');
  const [selectedDays, setSelectedDays] = useState([]);
  const [timeFrom, setTimeFrom] = useState(0);
  const [timeTo, setTimeTo] = useState(24);
  const [userLocation, setUserLocation] = useState(null);

  const getGameStatusLabel = useSettingsStore((s) => s.getGameStatusLabel);
  const getGameModeLabel = useSettingsStore((s) => s.getGameModeLabel);
  const gameStatuses = useSettingsStore((s) => s.gameStatuses);
  const gameModes = useSettingsStore((s) => s.gameModes);
  const genders = useSettingsStore((s) => s.genders);

  // Try to get user location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => setUserLocation({ lat: 19.4326, lng: -99.1332 }) // Default CDMX
      );
    } else {
      setUserLocation({ lat: 19.4326, lng: -99.1332 });
    }
  }, []);

  const fetchGames = useCallback(async () => {
    setLoading(true);
    try {
      const params = { status: statusFilter, per_page: 50 };

      if (distance && userLocation) {
        params.location_lat = userLocation.lat;
        params.location_lng = userLocation.lng;
        params.distance = distance;
      }
      if (gender) params.gender = gender;
      if (gameMode) params.game_mode = gameMode;
      if (selectedDays.length > 0) params.daysOfWeek = selectedDays.join(',');
      if (timeFrom > 0) params.time_from = timeFrom;
      if (timeTo < 24) params.time_to = timeTo;

      const { data } = await api.get('/games', { params });
      setGames(data.data || []);
    } catch (err) {
      console.error('Error fetching games', err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, distance, gender, gameMode, selectedDays, timeFrom, timeTo, userLocation]);

  useEffect(() => {
    fetchGames();
  }, [fetchGames]);

  const toggleDay = (dayVal) => {
    setSelectedDays((prev) =>
      prev.includes(dayVal) ? prev.filter((d) => d !== dayVal) : [...prev, dayVal]
    );
  };

  const clearFilters = () => {
    setDistance('');
    setGender('');
    setGameMode('');
    setSelectedDays([]);
    setTimeFrom(0);
    setTimeTo(24);
  };

  const hasActiveFilters = distance || gender || gameMode || selectedDays.length > 0 || timeFrom > 0 || timeTo < 24;

  // Helpers
  const val = (attr) => (typeof attr === 'object' && attr !== null ? attr.value : attr);
  const lbl = (attr) => (typeof attr === 'object' && attr !== null ? attr.label : '');

  const formatDate = (dateVal) => {
    if (!dateVal) return '';
    const d = typeof dateVal === 'number' ? new Date(dateVal * 1000) : new Date(dateVal);
    return d.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' });
  };

  const formatTime = (dateVal) => {
    if (!dateVal) return '';
    const d = typeof dateVal === 'number' ? new Date(dateVal * 1000) : new Date(dateVal);
    return d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="p-4 pb-24 relative">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl font-bold text-gray-800">Partidos</h2>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full transition ${
            hasActiveFilters
              ? 'bg-[#0E8828] text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <span>{'\u2699\uFE0F'}</span> Filtros
          {hasActiveFilters && (
            <span className="w-4 h-4 bg-white text-[#0E8828] rounded-full text-[10px] font-bold flex items-center justify-center">
              {[distance, gender, gameMode, selectedDays.length > 0, timeFrom > 0 || timeTo < 24].filter(Boolean).length}
            </span>
          )}
        </button>
      </div>

      {/* Location bar */}
      <div className="flex items-center gap-2 mb-3 bg-gray-50 rounded-lg px-3 py-2">
        <span className="text-sm">{'\uD83D\uDCCD'}</span>
        <p className="text-xs text-gray-500 flex-1">
          {userLocation
            ? 'Buscando cerca de tu ubicacion actual'
            : 'Obteniendo ubicacion...'}
        </p>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-4 space-y-4 animate-in">
          {/* Filter chips row */}
          <div className="space-y-3">
            {/* Distance */}
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1.5 block">Distancia</label>
              <div className="flex gap-1.5 flex-wrap">
                {DISTANCE_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => setDistance(opt.value)}
                    className={`px-3 py-1.5 text-xs rounded-full transition ${
                      distance === opt.value
                        ? 'bg-[#0E8828] text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Gender */}
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1.5 block">Genero</label>
              <div className="flex gap-1.5 flex-wrap">
                <button
                  onClick={() => setGender('')}
                  className={`px-3 py-1.5 text-xs rounded-full transition ${
                    !gender ? 'bg-[#0E8828] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Todos
                </button>
                {(genders.GAME || []).map((g) => (
                  <button
                    key={g.value}
                    onClick={() => setGender(g.value)}
                    className={`px-3 py-1.5 text-xs rounded-full transition ${
                      gender === g.value
                        ? 'bg-[#0E8828] text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Game mode */}
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1.5 block">Modo</label>
              <div className="flex gap-1.5 flex-wrap">
                <button
                  onClick={() => setGameMode('')}
                  className={`px-3 py-1.5 text-xs rounded-full transition ${
                    !gameMode ? 'bg-[#0E8828] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Todos
                </button>
                {gameModes.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setGameMode(m.id)}
                    className={`px-3 py-1.5 text-xs rounded-full transition ${
                      gameMode === m.id
                        ? 'bg-[#0E8828] text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Days of week */}
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1.5 block">Dias</label>
            <div className="flex gap-1.5">
              {DAYS.map((day) => (
                <button
                  key={day.value}
                  onClick={() => toggleDay(day.value)}
                  className={`flex-1 py-2 text-xs font-medium rounded-lg transition ${
                    selectedDays.includes(day.value)
                      ? 'bg-[#0E8828] text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {day.short}
                </button>
              ))}
            </div>
          </div>

          {/* Time range */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-gray-500">Horario</label>
              <span className="text-xs text-[#0E8828] font-medium">{timeFrom}:00 — {timeTo}:00</span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={23}
                value={timeFrom}
                onChange={(e) => {
                  const v = parseInt(e.target.value);
                  setTimeFrom(v);
                  if (v >= timeTo) setTimeTo(v + 1);
                }}
                className="flex-1 accent-[#0E8828] h-1.5"
              />
              <input
                type="range"
                min={1}
                max={24}
                value={timeTo}
                onChange={(e) => {
                  const v = parseInt(e.target.value);
                  setTimeTo(v);
                  if (v <= timeFrom) setTimeFrom(v - 1);
                }}
                className="flex-1 accent-[#0E8828] h-1.5"
              />
            </div>
          </div>

          {/* Clear filters */}
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="w-full text-xs text-red-500 font-medium py-1.5 hover:text-red-600 transition"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      {/* Status filter tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {gameStatuses.map((s) => (
          <button
            key={s.value}
            onClick={() => setStatusFilter(s.value)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition ${
              statusFilter === s.value
                ? 'bg-[#0E8828] text-white'
                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Games list */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin h-8 w-8 border-4 border-[#0E8828] border-t-transparent rounded-full" />
        </div>
      ) : games.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-4xl mb-2">{'\u26BD'}</p>
          <p>No hay partidos</p>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="mt-2 text-sm text-[#0E8828] font-medium hover:underline"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {games.map((game) => (
            <Link
              key={game.id}
              to={`/games/${game.id}`}
              className="block bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-800 truncate">{game.name}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {game.game_mode?.name || getGameModeLabel(game.game_mode_id)} &middot; {game.address || game.location_name || 'Sin ubicacion'}
                  </p>
                </div>
                <span
                  className={`text-xs font-medium px-2 py-1 rounded-full ml-2 flex-shrink-0 ${
                    val(game.status) === 1
                      ? 'bg-green-100 text-green-700'
                      : val(game.status) === 3
                        ? 'bg-red-100 text-red-700'
                        : val(game.status) === 4
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {lbl(game.status) || getGameStatusLabel(val(game.status))}
                </span>
              </div>

              <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                <span>{'\uD83D\uDCC5'} {formatDate(game.date || game.when)}</span>
                <span>{'\u23F0'} {game.time || formatTime(game.date || game.when)}</span>
                <span>{'\uD83D\uDC65'} {game.accepted_players_count || game.player_count || 0}/{game.game_mode?.players_total || game.num_players || '?'}</span>
                {game.price > 0 && <span className="text-[#0E8828] font-medium">${game.price}</span>}
              </div>

              {/* Gender badge */}
              {game.gender && (
                <div className="mt-2">
                  <span className="text-[10px] bg-gray-50 text-gray-500 px-2 py-0.5 rounded-full">
                    {lbl(game.gender) || 'Mixto'}
                  </span>
                </div>
              )}
            </Link>
          ))}
        </div>
      )}

      {/* FAB - Create game */}
      <button
        onClick={() => navigate('/games/create')}
        className="fixed bottom-20 right-5 w-14 h-14 bg-[#0E8828] text-white rounded-full shadow-lg hover:bg-[#0a6b1f] transition flex items-center justify-center text-2xl z-40"
        title="Crear Partido"
      >
        +
      </button>
    </div>
  );
}
