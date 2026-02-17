import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api/client';

export default function FriendRequestsPage() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/friends/pending');
      setRequests(data.data || data || []);
    } catch (err) {
      console.error('Error fetching friend requests', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAccept = async (userId) => {
    try {
      await api.put(`/friends/${userId}/accept`);
      fetchRequests();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const handleDeny = async (userId) => {
    try {
      await api.put(`/friends/${userId}/deny`);
      fetchRequests();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  return (
    <div className="p-4 max-w-lg mx-auto">
      <button onClick={() => navigate(-1)} className="text-sm text-[#0E8828] mb-3 hover:underline">
        &larr; Volver
      </button>

      <h2 className="text-xl font-bold text-gray-800 mb-4">Solicitudes de amistad</h2>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin h-8 w-8 border-4 border-[#0E8828] border-t-transparent rounded-full" />
        </div>
      ) : requests.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-4xl mb-2">{'\uD83E\uDD1D'}</p>
          <p>Sin solicitudes pendientes</p>
        </div>
      ) : (
        <div className="space-y-2">
          {requests.map((req) => (
            <div
              key={req.id}
              className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100"
            >
              <Link to={`/users/${req.id}`} className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-lg font-bold text-gray-500">
                  {req.name?.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{req.name}</p>
                  <p className="text-xs text-gray-400">{req.email}</p>
                </div>
              </Link>
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={() => handleAccept(req.id)}
                  className="text-xs bg-[#0E8828] text-white px-3 py-1.5 rounded-lg hover:bg-[#0a6b1f] transition"
                >
                  Aceptar
                </button>
                <button
                  onClick={() => handleDeny(req.id)}
                  className="text-xs bg-red-100 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-200 transition"
                >
                  Rechazar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
