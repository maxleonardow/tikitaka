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

const CARD_GRADIENTS = [
  'from-emerald-400 to-teal-500',
  'from-green-400 to-emerald-500',
  'from-teal-400 to-cyan-500',
  'from-lime-400 to-green-500',
  'from-emerald-500 to-green-600',
  'from-cyan-400 to-teal-500',
  'from-green-500 to-teal-600',
  'from-teal-500 to-emerald-600',
];

const FieldPatternSVG = () => (
  <svg
    className="absolute inset-0 w-full h-full opacity-[0.12]"
    viewBox="0 0 400 160"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    preserveAspectRatio="xMidYMid slice"
  >
    {/* Outer border */}
    <rect x="30" y="15" width="340" height="130" rx="2" stroke="white" strokeWidth="2" fill="none" />
    {/* Center line */}
    <line x1="200" y1="15" x2="200" y2="145" stroke="white" strokeWidth="2" />
    {/* Center circle */}
    <circle cx="200" cy="80" r="30" stroke="white" strokeWidth="2" fill="none" />
    {/* Center dot */}
    <circle cx="200" cy="80" r="3" fill="white" />
    {/* Left penalty area */}
    <rect x="30" y="40" width="60" height="80" stroke="white" strokeWidth="1.5" fill="none" />
    {/* Left goal area */}
    <rect x="30" y="55" width="25" height="50" stroke="white" strokeWidth="1.5" fill="none" />
    {/* Right penalty area */}
    <rect x="310" y="40" width="60" height="80" stroke="white" strokeWidth="1.5" fill="none" />
    {/* Right goal area */}
    <rect x="345" y="55" width="25" height="50" stroke="white" strokeWidth="1.5" fill="none" />
    {/* Corner arcs */}
    <path d="M30 25 Q40 15 50 15" stroke="white" strokeWidth="1.5" fill="none" />
    <path d="M360 15 Q370 15 370 25" stroke="white" strokeWidth="1.5" fill="none" />
    <path d="M30 135 Q40 145 50 145" stroke="white" strokeWidth="1.5" fill="none" />
    <path d="M360 145 Q370 145 370 135" stroke="white" strokeWidth="1.5" fill="none" />
  </svg>
);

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
    <div className="pb-24 relative bg-gray-50 min-h-screen">
      {/* Top section with green header */}
      <div className="bg-[#0E8828] pt-4 pb-6 px-4 rounded-b-3xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Buscar partido</h2>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full transition ${
              hasActiveFilters
                ? 'bg-white text-[#0E8828]'
                : 'bg-white/20 text-white hover:bg-white/30'
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Filtros
            {hasActiveFilters && (
              <span className="w-4 h-4 bg-[#0E8828] text-white rounded-full text-[10px] font-bold flex items-center justify-center">
                {[distance, gender, gameMode, selectedDays.length > 0, timeFrom > 0 || timeTo < 24].filter(Boolean).length}
              </span>
            )}
          </button>
        </div>

        {/* Search / Location bar */}
        <div className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 shadow-sm">
          <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <p className="text-sm text-gray-400 flex-1">
            {userLocation
              ? 'Localidad - cerca de ti'
              : 'Obteniendo ubicacion...'}
          </p>
          <svg className="w-4 h-4 text-gray-300 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>

        {/* Mode filter chips */}
        <div className="flex gap-2 mt-4 overflow-x-auto pb-1 scrollbar-hide">
          <button
            onClick={() => setGameMode('')}
            className={`px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap transition-all ${
              !gameMode
                ? 'bg-white text-[#0E8828] shadow-sm'
                : 'bg-white/20 text-white border border-white/30 hover:bg-white/30'
            }`}
          >
            Todos
          </button>
          {gameModes.map((m) => (
            <button
              key={m.id}
              onClick={() => setGameMode(m.id)}
              className={`px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap transition-all ${
                gameMode === m.id
                  ? 'bg-white text-[#0E8828] shadow-sm'
                  : 'bg-white/20 text-white border border-white/30 hover:bg-white/30'
              }`}
            >
              {m.name}
            </button>
          ))}
          {/* Gender chips inline */}
          {(genders.GAME || []).map((g) => (
            <button
              key={g.value}
              onClick={() => setGender(gender === g.value ? '' : g.value)}
              className={`px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap transition-all ${
                gender === g.value
                  ? 'bg-white text-[#0E8828] shadow-sm'
                  : 'bg-white/20 text-white border border-white/30 hover:bg-white/30'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 mt-4">
        {/* Filters panel */}
        {showFilters && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-md p-5 mb-4 space-y-5">
            {/* Distance */}
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                Distancia
              </label>
              <div className="flex gap-2 flex-wrap">
                {DISTANCE_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => setDistance(opt.value)}
                    className={`px-4 py-2 text-xs font-medium rounded-full transition-all ${
                      distance === opt.value
                        ? 'bg-[#0E8828] text-white shadow-sm'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Days of week */}
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                Dias
              </label>
              <div className="flex gap-1.5">
                {DAYS.map((day) => (
                  <button
                    key={day.value}
                    onClick={() => toggleDay(day.value)}
                    className={`flex-1 py-2.5 text-xs font-semibold rounded-xl transition-all ${
                      selectedDays.includes(day.value)
                        ? 'bg-[#0E8828] text-white shadow-sm'
                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    {day.short}
                  </button>
                ))}
              </div>
            </div>

            {/* Time range */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Horario
                </label>
                <span className="text-xs text-[#0E8828] font-bold bg-green-50 px-2 py-0.5 rounded-full">
                  {timeFrom}:00 - {timeTo}:00
                </span>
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
                className="w-full text-xs text-red-500 font-semibold py-2 hover:text-red-600 transition rounded-xl hover:bg-red-50"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        )}

        {/* Status filter tabs */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1 scrollbar-hide">
          {gameStatuses.map((s) => (
            <button
              key={s.value}
              onClick={() => setStatusFilter(s.value)}
              className={`px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap transition-all ${
                statusFilter === s.value
                  ? 'bg-[#0E8828] text-white shadow-sm'
                  : 'bg-white text-gray-500 border border-gray-200 hover:border-gray-300 hover:text-gray-700'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Section heading */}
        <h3 className="text-base font-bold text-gray-800 mb-3">Partidos para ti</h3>

        {/* Games list */}
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin h-9 w-9 border-[3px] border-[#0E8828] border-t-transparent rounded-full" />
          </div>
        ) : games.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-8 h-8 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-500">No hay partidos</p>
            <p className="text-xs text-gray-400 mt-1">Intenta ajustar tus filtros</p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="mt-3 text-sm text-[#0E8828] font-semibold hover:underline"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {games.map((game, index) => (
              <Link
                key={game.id}
                to={`/games/${game.id}`}
                className="block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
              >
                {/* Decorative image area with gradient and field pattern */}
                <div className={`relative h-32 bg-gradient-to-br ${CARD_GRADIENTS[index % CARD_GRADIENTS.length]} overflow-hidden`}>
                  <FieldPatternSVG />
                  {/* Status badge overlay */}
                  <div className="absolute top-3 right-3">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full backdrop-blur-sm ${
                        val(game.status) === 1
                          ? 'bg-white/90 text-green-700'
                          : val(game.status) === 3
                            ? 'bg-white/90 text-red-600'
                            : val(game.status) === 4
                              ? 'bg-white/90 text-blue-600'
                              : 'bg-white/90 text-gray-600'
                      }`}
                    >
                      {lbl(game.status) || getGameStatusLabel(val(game.status))}
                    </span>
                  </div>
                  {/* Price badge if applicable */}
                  {game.price > 0 && (
                    <div className="absolute bottom-3 right-3">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white/90 text-[#0E8828]">
                        ${game.price}
                      </span>
                    </div>
                  )}
                </div>

                {/* Card content */}
                <div className="p-4">
                  <h3 className="font-bold text-gray-900 text-[15px] leading-tight">{game.name}</h3>
                  <p className="text-xs text-gray-400 mt-1 truncate">
                    {game.address || game.location_name || 'Sin ubicacion'}
                  </p>

                  {/* Info row */}
                  <div className="flex items-center gap-3 mt-3">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {formatDate(game.date || game.when)}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {game.time || formatTime(game.date || game.when)}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {game.accepted_players_count || game.player_count || 0}/{game.game_mode?.players_total || game.num_players || '?'}
                    </div>
                  </div>

                  {/* Bottom row: mode + gender */}
                  <div className="flex items-center gap-2 mt-3">
                    <span className="text-[10px] font-semibold bg-green-50 text-[#0E8828] px-2.5 py-1 rounded-full">
                      {game.game_mode?.name || getGameModeLabel(game.game_mode_id)}
                    </span>
                    {game.gender && (
                      <span className="text-[10px] font-medium bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">
                        {lbl(game.gender) || 'Mixto'}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* FAB - Create game */}
      <button
        onClick={() => navigate('/games/create')}
        className="fixed bottom-20 right-5 w-12 h-12 bg-[#0E8828] text-white rounded-full shadow-lg shadow-green-500/30 hover:bg-[#0a6b1f] hover:shadow-xl transition-all flex items-center justify-center z-40"
        title="Crear Partido"
      >
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
      </button>
    </div>
  );
}
