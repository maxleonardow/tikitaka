import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import useAuthStore from '../../store/authStore';
import useSettingsStore from '../../store/settingsStore';

export default function ProfileEditPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);
  const positions = useSettingsStore((s) => s.positions);
  const genders = useSettingsStore((s) => s.genders);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    birthday: '',
    gender: '',
    position: '',
    location_name: '',
    location_lat: 19.4326,
    location_lng: -99.1332,
    bio: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      // Extract plain values from formatted attributes
      const posVal = typeof user.position === 'object' ? user.position?.value : user.position;
      const genVal = typeof user.gender === 'object' ? user.gender?.value : user.gender;
      // Convert unix birthday to date string if needed
      let bday = user.birthday || '';
      if (typeof bday === 'number') {
        const d = new Date(bday * 1000);
        bday = d.toISOString().split('T')[0];
      }
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        birthday: bday,
        gender: genVal || '',
        position: posVal || '',
        location_name: user.formatted_location || user.location_name || '',
        location_lat: user.location_lat || 19.4326,
        location_lng: user.location_lng || -99.1332,
        bio: user.description || user.bio || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'number' ? Number(value) : value }));
    setError(null);
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.put('/users/me', form);
      updateUser(data.user || form);
      setSuccess(true);
      setTimeout(() => navigate('/profile'), 1000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al actualizar perfil');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 max-w-lg mx-auto">
      <button onClick={() => navigate(-1)} className="text-sm text-[#0E8828] mb-3 hover:underline">
        &larr; Volver
      </button>

      <h2 className="text-xl font-bold text-gray-800 mb-4">Editar Perfil</h2>

      {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-3 mb-4">{error}</div>}
      {success && <div className="bg-green-50 text-green-600 text-sm rounded-lg p-3 mb-4">Perfil actualizado</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border p-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Posicion</label>
            <select
              name="position"
              value={form.position}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none"
            >
              <option value="">Seleccionar...</option>
              {positions.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Genero</label>
            <select
              name="gender"
              value={form.gender}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none"
            >
              <option value="">Seleccionar...</option>
              {genders.USER?.map((g) => (
                <option key={g.value} value={g.value}>{g.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Telefono</label>
          <input
            type="tel"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="+52 55 1234 5678"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de nacimiento</label>
          <input
            type="date"
            name="birthday"
            value={form.birthday}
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
            placeholder="Tu colonia o zona"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
          <textarea
            name="bio"
            value={form.bio}
            onChange={handleChange}
            rows={3}
            placeholder="Cuentanos sobre ti..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#0E8828] text-white font-semibold py-2.5 rounded-lg hover:bg-[#0a6b1f] transition disabled:opacity-50 text-sm"
        >
          {loading ? 'Guardando...' : 'Guardar Cambios'}
        </button>
      </form>
    </div>
  );
}
