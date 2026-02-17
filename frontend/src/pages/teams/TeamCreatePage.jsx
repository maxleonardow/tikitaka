import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import useSettingsStore from '../../store/settingsStore';

export default function TeamCreatePage() {
  const navigate = useNavigate();
  const genders = useSettingsStore((s) => s.genders);

  const [form, setForm] = useState({
    name: '',
    gender: 3,
    description: '',
    location_name: '',
    location_lat: 19.4326,
    location_lng: -99.1332,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'number' ? Number(value) : value }));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/teams', form);
      navigate(`/teams/${data.team?.id || data.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear equipo');
      setLoading(false);
    }
  };

  return (
    <div className="p-4 max-w-lg mx-auto">
      <button onClick={() => navigate(-1)} className="text-sm text-[#0E8828] mb-3 hover:underline">
        &larr; Volver
      </button>

      <h2 className="text-xl font-bold text-gray-800 mb-4">Crear Equipo</h2>

      {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-3 mb-4">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border p-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del equipo</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            placeholder="Ej: Los Guerreros"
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
            {genders.TEAM?.map((g) => (
              <option key={g.value} value={g.value}>{g.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ubicacion</label>
          <input
            type="text"
            name="location_name"
            value={form.location_name}
            onChange={handleChange}
            placeholder="Zona o colonia"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Descripcion</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            placeholder="Describe tu equipo..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !form.name}
          className="w-full bg-[#0E8828] text-white font-semibold py-2.5 rounded-lg hover:bg-[#0a6b1f] transition disabled:opacity-50 text-sm"
        >
          {loading ? 'Creando...' : 'Crear Equipo'}
        </button>
      </form>
    </div>
  );
}
