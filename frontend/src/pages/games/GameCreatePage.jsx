import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import useSettingsStore from '../../store/settingsStore';

export default function GameCreatePage() {
  const navigate = useNavigate();
  const gameModes = useSettingsStore((s) => s.gameModes);
  const genders = useSettingsStore((s) => s.genders);
  const gamePayments = useSettingsStore((s) => s.gamePayments);
  const gameTypes = useSettingsStore((s) => s.gameTypes);

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({
    name: '',
    game_mode_id: '',
    num_players: 10,
    gender: 3,
    when: '',
    when_end: '',
    cost: 0,
    payment: 1,
    type: 1,
    location_name: '',
    location_lat: 19.4326,
    location_lng: -99.1332,
    details: '',
  });

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'number' ? Number(value) : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.post('/games', form);
      navigate(`/games/${data.game?.id || data.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear partido');
      setLoading(false);
    }
  };

  const canNext = () => {
    if (step === 1) return form.name && form.game_mode_id && form.num_players > 0;
    if (step === 2) return form.when;
    return true;
  };

  return (
    <div className="p-4 max-w-lg mx-auto">
      <button onClick={() => navigate(-1)} className="text-sm text-[#0E8828] mb-3 hover:underline">
        &larr; Volver
      </button>

      <h2 className="text-xl font-bold text-gray-800 mb-4">Crear Partido</h2>

      {/* Step indicators */}
      <div className="flex items-center gap-2 mb-6">
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            className={`h-1.5 flex-1 rounded-full transition ${s <= step ? 'bg-[#0E8828]' : 'bg-gray-200'}`}
          />
        ))}
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 text-sm rounded-lg p-3 mb-4">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border p-5 space-y-4">
        {step === 1 && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del partido</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="Ej: Cascarita en el parque"
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Modalidad</label>
              <select
                name="game_mode_id"
                value={form.game_mode_id}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none"
              >
                <option value="">Seleccionar...</option>
                {gameModes.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Jugadores</label>
                <input
                  type="number"
                  name="num_players"
                  value={form.num_players}
                  onChange={handleChange}
                  min={2}
                  max={50}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Genero</label>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none"
                >
                  {genders.GAME?.map((g) => (
                    <option key={g.value} value={g.value}>{g.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha y hora de inicio</label>
              <input
                type="datetime-local"
                name="when"
                value={form.when}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha y hora de fin (opcional)</label>
              <input
                type="datetime-local"
                name="when_end"
                value={form.when_end}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ubicacion</label>
              <input
                type="text"
                name="location_name"
                value={form.location_name}
                onChange={handleChange}
                placeholder="Nombre del campo o cancha"
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none"
              />
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Costo ($)</label>
                <input
                  type="number"
                  name="cost"
                  value={form.cost}
                  onChange={handleChange}
                  min={0}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pago</label>
                <select
                  name="payment"
                  value={form.payment}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none"
                >
                  {gamePayments.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Detalles (opcional)</label>
              <textarea
                name="details"
                value={form.details}
                onChange={handleChange}
                rows={3}
                placeholder="Instrucciones adicionales, reglas, etc."
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none resize-none"
              />
            </div>
          </>
        )}

        {/* Navigation buttons */}
        <div className="flex gap-2 pt-2">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="flex-1 bg-gray-100 text-gray-700 font-medium py-2.5 rounded-lg hover:bg-gray-200 transition text-sm"
            >
              Anterior
            </button>
          )}
          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              disabled={!canNext()}
              className="flex-1 bg-[#0E8828] text-white font-medium py-2.5 rounded-lg hover:bg-[#0a6b1f] transition disabled:opacity-50 text-sm"
            >
              Siguiente
            </button>
          ) : (
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-[#0E8828] text-white font-medium py-2.5 rounded-lg hover:bg-[#0a6b1f] transition disabled:opacity-50 text-sm"
            >
              {loading ? 'Creando...' : 'Crear Partido'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
