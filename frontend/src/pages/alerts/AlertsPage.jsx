import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import useNotificationStore from '../../store/notificationStore';
import useChatStore from '../../store/chatStore';

/* ── SVG icon helpers ── */
const IconBell = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0E8828" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 01-3.46 0" />
  </svg>
);

const IconGame = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0E8828" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 2a14.5 14.5 0 000 20M12 2a14.5 14.5 0 010 20M2 12h20" />
  </svg>
);

const IconTeam = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0E8828" strokeWidth="2" strokeLinecap="round">
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
  </svg>
);

const IconFriend = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0E8828" strokeWidth="2" strokeLinecap="round">
    <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <line x1="19" y1="8" x2="19" y2="14" />
    <line x1="22" y1="11" x2="16" y2="11" />
  </svg>
);

const TABS = [
  { key: 'messages', label: 'Mensajes' },
  { key: 'notifications', label: 'Notificaciones' },
];

export default function AlertsPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('messages');
  const { notifications, loading: nLoading, fetchNotifications, markAsRead, markAllAsRead } = useNotificationStore();
  const { chats, loading: cLoading, fetchChats } = useChatStore();

  useEffect(() => {
    if (activeTab === 'notifications') {
      fetchNotifications(1);
    } else {
      fetchChats();
    }
  }, [activeTab, fetchNotifications, fetchChats]);

  const handleNotificationClick = (n) => {
    if (!n.read_at && !n.is_read) markAsRead(n.id);
    if (n.model_type === 'Game') navigate(`/games/${n.model_id}`);
    else if (n.model_type === 'Team') navigate(`/teams/${n.model_id}`);
    else if (n.model_type === 'User') navigate(`/users/${n.model_id}`);
    else if (n.data?.game_id) navigate(`/games/${n.data.game_id}`);
    else if (n.data?.team_id) navigate(`/teams/${n.data.team_id}`);
    else if (n.data?.user_id) navigate(`/users/${n.data.user_id}`);
  };

  const handleChatClick = (chat) => {
    navigate(`/chat/${chat.room}`);
  };

  const getNotificationIconSVG = (code) => {
    if (!code) return <IconBell />;
    if (code.startsWith('game.')) return <IconGame />;
    if (code.startsWith('team.')) return <IconTeam />;
    if (code.startsWith('user.friend')) return <IconFriend />;
    return <IconBell />;
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const now = new Date();
    const diff = (now - d) / 1000;
    if (diff < 60) return 'ahora';
    if (diff < 3600) return `${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
  };

  return (
    <div className="p-4">
      {/* Header row */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800">Alertas</h2>
        {activeTab === 'notifications' && notifications.length > 0 && (
          <button
            onClick={markAllAsRead}
            className="text-xs text-[#0E8828] font-semibold hover:underline"
          >
            Marcar todo leido
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex bg-gray-100 rounded-xl p-1 mb-5">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 text-sm font-semibold py-2.5 rounded-lg transition-all duration-200 ${
              activeTab === tab.key
                ? 'bg-white text-[#0E8828] shadow-sm'
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Messages Tab ── */}
      {activeTab === 'messages' && (
        <div>
          {cLoading ? (
            <div className="flex justify-center py-16">
              <div className="animate-spin h-8 w-8 border-4 border-[#0E8828] border-t-transparent rounded-full" />
            </div>
          ) : chats.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                </svg>
              </div>
              <p className="text-gray-400 text-sm">Sin conversaciones</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {chats.map((chat) => {
                const initial = (chat.name || chat.model_type || '?').charAt(0).toUpperCase();
                const colors = ['bg-emerald-500', 'bg-teal-500', 'bg-green-600', 'bg-cyan-600', 'bg-lime-600'];
                const colorIdx = initial.charCodeAt(0) % colors.length;
                return (
                  <button
                    key={chat.room || chat.id}
                    onClick={() => handleChatClick(chat)}
                    className="w-full flex items-center gap-3 p-3 bg-white rounded-2xl border border-gray-100 text-left hover:shadow-md hover:border-gray-200 transition-all duration-200"
                  >
                    {/* Avatar */}
                    <div className={`w-12 h-12 ${colors[colorIdx]} rounded-full flex items-center justify-center text-white font-bold text-base flex-shrink-0 shadow-sm`}>
                      {initial}
                    </div>
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">
                        {chat.name || (chat.model_type === 'Game' ? 'Partido' : chat.model_type === 'Team' ? 'Equipo' : 'Chat')}
                      </p>
                      <p className="text-xs text-gray-400 truncate mt-0.5">
                        {chat.lastMessage?.content?.text || chat.last_message || 'Sin mensajes'}
                      </p>
                    </div>
                    {/* Timestamp */}
                    {(chat.lastMessage?.created_at || chat.last_message_at) && (
                      <span className="text-[11px] text-gray-400 flex-shrink-0 font-medium">
                        {formatTime(chat.lastMessage?.created_at || chat.last_message_at)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Notifications Tab ── */}
      {activeTab === 'notifications' && (
        <div>
          {nLoading ? (
            <div className="flex justify-center py-16">
              <div className="animate-spin h-8 w-8 border-4 border-[#0E8828] border-t-transparent rounded-full" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 01-3.46 0" />
                </svg>
              </div>
              <p className="text-gray-400 text-sm">Sin notificaciones</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {notifications.map((n) => {
                const isUnread = !(n.read_at || n.is_read);
                return (
                  <button
                    key={n.id}
                    onClick={() => handleNotificationClick(n)}
                    className={`w-full flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all duration-200 hover:shadow-md ${
                      isUnread
                        ? 'bg-green-50/70 border-green-200/60 hover:border-green-300'
                        : 'bg-white border-gray-100 hover:border-gray-200'
                    }`}
                  >
                    {/* Icon circle */}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      isUnread ? 'bg-[#0E8828]/10' : 'bg-gray-100'
                    }`}>
                      {getNotificationIconSVG(n.code)}
                    </div>
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm leading-snug ${isUnread ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                        {n.message || n.title || `${n.sender_name || ''} — ${n.model_name || 'Notificacion'}`}
                      </p>
                      <p className="text-[11px] text-gray-400 mt-1 font-medium">{formatTime(n.created_at)}</p>
                    </div>
                    {/* Unread dot */}
                    {isUnread && (
                      <span className="w-2.5 h-2.5 bg-[#0E8828] rounded-full flex-shrink-0 shadow-sm shadow-green-400/40" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
