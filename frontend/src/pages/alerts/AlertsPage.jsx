import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import useNotificationStore from '../../store/notificationStore';
import useChatStore from '../../store/chatStore';

const TABS = [
  { key: 'notifications', label: 'Notificaciones' },
  { key: 'messages', label: 'Mensajes' },
];

export default function AlertsPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('notifications');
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
    // Navigate based on notification type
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

  const getNotificationIcon = (code) => {
    if (!code) return '\uD83D\uDD14';
    if (code.startsWith('game.')) return '\u26BD';
    if (code.startsWith('team.')) return '\uD83D\uDC65';
    if (code.startsWith('user.friend')) return '\uD83E\uDD1D';
    return '\uD83D\uDD14';
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const now = new Date();
    const diff = (now - d) / 1000;
    if (diff < 60) return 'ahora';
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
  };

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800">Alertas</h2>
        {activeTab === 'notifications' && notifications.length > 0 && (
          <button
            onClick={markAllAsRead}
            className="text-xs text-[#0E8828] font-medium hover:underline"
          >
            Marcar todo leido
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex bg-gray-100 rounded-lg p-1 mb-4">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 text-sm font-medium py-2 rounded-md transition ${
              activeTab === tab.key
                ? 'bg-white text-[#0E8828] shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notifications tab */}
      {activeTab === 'notifications' && (
        <div>
          {nLoading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin h-8 w-8 border-4 border-[#0E8828] border-t-transparent rounded-full" />
            </div>
          ) : notifications.length === 0 ? (
            <p className="text-center text-gray-400 py-8">Sin notificaciones</p>
          ) : (
            <div className="space-y-2">
              {notifications.map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleNotificationClick(n)}
                  className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left transition hover:shadow-sm ${
                    (n.read_at || n.is_read) ? 'bg-white border-gray-100' : 'bg-green-50 border-green-200'
                  }`}
                >
                  <span className="text-xl mt-0.5">{getNotificationIcon(n.code)}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-800">
                      {n.message || n.title || `${n.sender_name || ''} — ${n.model_name || 'Notificacion'}`}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{formatTime(n.created_at)}</p>
                  </div>
                  {!(n.read_at || n.is_read) && (
                    <span className="w-2.5 h-2.5 bg-[#0E8828] rounded-full mt-1.5 flex-shrink-0" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Messages tab */}
      {activeTab === 'messages' && (
        <div>
          {cLoading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin h-8 w-8 border-4 border-[#0E8828] border-t-transparent rounded-full" />
            </div>
          ) : chats.length === 0 ? (
            <p className="text-center text-gray-400 py-8">Sin conversaciones</p>
          ) : (
            <div className="space-y-2">
              {chats.map((chat) => (
                <button
                  key={chat.room || chat.id}
                  onClick={() => handleChatClick(chat)}
                  className="w-full flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 text-left hover:shadow-sm transition"
                >
                  <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-lg font-bold text-gray-500">
                    {(chat.name || chat.model_type || '?').charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {chat.name || `${chat.model_type === 'Game' ? '⚽ Partido' : chat.model_type === 'Team' ? '👥 Equipo' : '💬 Chat'} ${chat.room || ''}`}
                    </p>
                    <p className="text-xs text-gray-400 truncate mt-0.5">
                      {chat.lastMessage?.content?.text || chat.last_message || ''}
                    </p>
                  </div>
                  {(chat.lastMessage?.created_at || chat.last_message_at) && (
                    <span className="text-xs text-gray-400 flex-shrink-0">
                      {formatTime(chat.lastMessage?.created_at || chat.last_message_at)}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
