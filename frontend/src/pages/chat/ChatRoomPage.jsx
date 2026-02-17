import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import useChatStore from '../../store/chatStore';
import { getSocket } from '../../api/socket';

export default function ChatRoomPage() {
  const { room } = useParams();
  const navigate = useNavigate();
  const me = useAuthStore((s) => s.user);
  const { messages, addMessage, setMessages, clearChat } = useChatStore();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const isPrivate = room?.startsWith('private_');
  const messageType = isPrivate ? 'private' : 'group';

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Join room and listen for messages
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !room) return;

    // Join the conversation room
    socket.emit('conversation', { room });

    // Listen for incoming messages
    const handleMessage = (data) => {
      addMessage(data);
    };

    const handleHistory = (data) => {
      setMessages(data.messages || data || []);
      setLoading(false);
    };

    socket.on('message', handleMessage);
    socket.on('message:private', handleMessage);
    socket.on('message:group', handleMessage);
    socket.on('conversation:history', handleHistory);

    // Timeout fallback for loading
    const timeout = setTimeout(() => setLoading(false), 2000);

    return () => {
      socket.off('message', handleMessage);
      socket.off('message:private', handleMessage);
      socket.off('message:group', handleMessage);
      socket.off('conversation:history', handleHistory);
      clearTimeout(timeout);
      clearChat();
    };
  }, [room, addMessage, setMessages, clearChat]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    const socket = getSocket();
    if (!socket) return;

    const event = messageType === 'private' ? 'message:private' : 'message:group';
    socket.emit(event, { room, text: text.trim() });

    // Optimistic add
    addMessage({
      id: Date.now(),
      text: text.trim(),
      user_id: me.id,
      user_name: me.name,
      created_at: new Date().toISOString(),
    });

    setText('');
    inputRef.current?.focus();
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="bg-white border-b px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-[#0E8828] text-sm hover:underline">
          &larr;
        </button>
        <h3 className="font-semibold text-gray-800 truncate">
          {room?.replace('private_', 'Chat ').replace('game_', 'Partido #').replace('team_', 'Equipo #')}
        </h3>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin h-6 w-6 border-3 border-[#0E8828] border-t-transparent rounded-full" />
          </div>
        ) : messages.length === 0 ? (
          <p className="text-center text-gray-400 py-8 text-sm">Inicia la conversacion</p>
        ) : (
          messages.map((msg, i) => {
            const isMe = msg.user_id === me?.id;
            return (
              <div key={msg.id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[75%] px-3 py-2 rounded-2xl text-sm ${
                    isMe
                      ? 'bg-[#0E8828] text-white rounded-br-md'
                      : 'bg-white text-gray-800 border border-gray-200 rounded-bl-md'
                  }`}
                >
                  {!isMe && (
                    <p className="text-xs font-medium text-[#0E8828] mb-0.5">{msg.user_name}</p>
                  )}
                  <p>{msg.text}</p>
                  <p className={`text-[10px] mt-1 ${isMe ? 'text-green-200' : 'text-gray-400'} text-right`}>
                    {formatTime(msg.created_at)}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="bg-white border-t px-4 py-3 flex gap-2">
        <input
          ref={inputRef}
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Escribe un mensaje..."
          className="flex-1 border border-gray-300 rounded-full px-4 py-2.5 text-sm focus:ring-2 focus:ring-[#0E8828] outline-none"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="bg-[#0E8828] text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#0a6b1f] transition disabled:opacity-50"
        >
          {'\u27A4'}
        </button>
      </form>
    </div>
  );
}
