import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, loading, error, clearError } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });

  const handleChange = (e) => {
    clearError();
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(form.email, form.password);
      navigate('/games');
    } catch {
      // error is set in store
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-[#0E8828] to-[#0a6b1f] px-4">
      {/* Logo */}
      <div className="mb-8 text-center">
        <h1 className="text-5xl font-extrabold text-white tracking-tight">TikiTaka</h1>
        <p className="text-green-200 mt-2 text-sm">Encuentra tu partido ideal</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-6 space-y-5"
      >
        {error && (
          <div className="bg-red-50 text-red-600 text-sm rounded-lg p-3 text-center">{error}</div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Correo electronico</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
            placeholder="carlos@demo.com"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] focus:border-transparent outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Contrasena</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
            placeholder="password123"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] focus:border-transparent outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#0E8828] hover:bg-[#0a6b1f] text-white font-semibold rounded-lg py-2.5 text-sm transition disabled:opacity-50"
        >
          {loading ? 'Iniciando sesion...' : 'Iniciar Sesion'}
        </button>

        <p className="text-center text-sm text-gray-500">
          No tienes cuenta?{' '}
          <Link to="/register" className="text-[#0E8828] font-medium hover:underline">
            Registrate
          </Link>
        </p>

        {/* Demo hint */}
        <div className="text-center text-xs text-gray-400 border-t pt-3 mt-3">
          Demo: <strong>carlos@demo.com</strong> / <strong>password123</strong>
        </div>
      </form>
    </div>
  );
}
