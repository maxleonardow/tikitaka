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
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at 30% 20%, #12a832 0%, #0E8828 40%, #085a1a 100%)',
      }}
    >
      {/* Subtle decorative background circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-10 bg-white" />
        <div className="absolute -bottom-48 -right-48 w-[500px] h-[500px] rounded-full opacity-[0.07] bg-white" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full opacity-[0.03] bg-white" />
      </div>

      {/* Logo and branding */}
      <div className="mb-10 text-center relative z-10">
        {/* Shield / crest SVG icon */}
        <div className="mx-auto mb-4 w-20 h-20 flex items-center justify-center">
          <svg viewBox="0 0 80 90" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-20 h-[90px] drop-shadow-lg">
            {/* Shield shape */}
            <path
              d="M40 2L6 16V42C6 62.5 20.5 80.5 40 88C59.5 80.5 74 62.5 74 42V16L40 2Z"
              fill="rgba(255,255,255,0.15)"
              stroke="rgba(255,255,255,0.7)"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Inner shield highlight */}
            <path
              d="M40 10L14 21V42C14 58.5 25 73 40 80C55 73 66 58.5 66 42V21L40 10Z"
              fill="rgba(255,255,255,0.08)"
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="1"
              strokeLinejoin="round"
            />
            {/* Soccer ball icon in center */}
            <circle cx="40" cy="42" r="14" fill="rgba(255,255,255,0.9)" />
            <circle cx="40" cy="42" r="14" stroke="rgba(255,255,255,1)" strokeWidth="1.5" fill="none" />
            {/* Pentagon pattern on ball */}
            <path
              d="M40 32L44.5 35.3L43 40.5H37L35.5 35.3L40 32Z"
              fill="#0E8828"
              opacity="0.8"
            />
            <path
              d="M33 44L28.5 40L30.5 35L35.5 35.3L37 40.5L33 44Z"
              fill="#0E8828"
              opacity="0.6"
            />
            <path
              d="M47 44L51.5 40L49.5 35L44.5 35.3L43 40.5L47 44Z"
              fill="#0E8828"
              opacity="0.6"
            />
            <path
              d="M34 49L37 45H43L46 49L43 53H37L34 49Z"
              fill="#0E8828"
              opacity="0.7"
            />
            {/* Star above ball */}
            <path
              d="M40 20L41.5 24H45.5L42.5 26.5L43.5 30.5L40 28L36.5 30.5L37.5 26.5L34.5 24H38.5L40 20Z"
              fill="rgba(255,255,255,0.85)"
            />
          </svg>
        </div>

        <h1 className="text-5xl font-extrabold text-white tracking-tight drop-shadow-md">
          TikiTaka
        </h1>
        <p className="text-green-100/80 mt-2 text-sm font-medium tracking-wide">
          Encuentra tu partido ideal
        </p>
      </div>

      {/* Login card */}
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white rounded-3xl p-8 space-y-6 relative z-10"
        style={{
          boxShadow: '0 20px 60px rgba(0,0,0,0.25), 0 8px 20px rgba(0,0,0,0.15)',
        }}
      >
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl p-3 text-center flex items-center justify-center gap-2">
            <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* Email field */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            Correo electronico
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="carlos@demo.com"
              className="w-full border border-gray-300 rounded-xl pl-11 pr-4 py-3 text-sm focus:ring-2 focus:ring-[#0E8828] focus:border-transparent outline-none transition-shadow bg-gray-50/50 hover:bg-white"
            />
          </div>
        </div>

        {/* Password field */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            Contrasena
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              placeholder="password123"
              className="w-full border border-gray-300 rounded-xl pl-11 pr-4 py-3 text-sm focus:ring-2 focus:ring-[#0E8828] focus:border-transparent outline-none transition-shadow bg-gray-50/50 hover:bg-white"
            />
          </div>
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#0E8828] hover:bg-[#0a6b1f] active:bg-[#085a17] text-white font-bold rounded-xl py-3.5 text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-900/20 hover:shadow-xl hover:shadow-green-900/30 hover:-translate-y-0.5"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Iniciando sesion...
            </span>
          ) : (
            'Iniciar Sesion'
          )}
        </button>

        {/* Register link */}
        <p className="text-center text-sm text-gray-500">
          No tienes cuenta?{' '}
          <Link to="/register" className="text-[#0E8828] font-semibold hover:underline hover:text-[#0a6b1f] transition-colors">
            Registrate
          </Link>
        </p>

        {/* Demo hint */}
        <div className="text-center text-xs text-gray-400 border-t border-gray-100 pt-4 mt-4">
          Demo: <strong className="text-gray-500">carlos@demo.com</strong> / <strong className="text-gray-500">password123</strong>
        </div>
      </form>

      {/* Footer text */}
      <p className="mt-8 text-green-100/40 text-xs relative z-10">
        TikiTaka &copy; {new Date().getFullYear()}
      </p>
    </div>
  );
}
