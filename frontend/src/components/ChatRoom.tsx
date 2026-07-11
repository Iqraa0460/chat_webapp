import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Sidebar } from './Sidebar';
import { MessageList } from './MessageList';
import { InputBar } from './InputBar';
import './ChatRoom.css';

interface Message {
  id?: number;
  sender: string;
  text: string;
  timestamp: string;
}

interface User {
  username: string;
  status: 'online' | 'offline';
  last_seen: string;
}

export const ChatRoom: React.FC = () => {
  const { username, logout } = useAuth();
  const { socket, isConnected } = useSocket();
  const [messages, setMessages] = useState<Message[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<User[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);

  // 1. Fetch message history on mount
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/messages`);
        const result = await response.json();
        if (response.ok && result.success) {
          setMessages(result.data);
        } else {
          setApiError('Failed to load chat history');
        }
      } catch (err) {
        console.error('Fetch history error:', err);
        setApiError('Unable to connect to history API. Real-time fallback active.');
      }
    };

    fetchHistory();
  }, []);

  // 2. Setup Socket event listeners
  useEffect(() => {
    if (!socket) return;

    // Receive message
    socket.on('message', (message: Message) => {
      setMessages((prev) => {
        // Prevent duplicate messages
        if (prev.some((m) => m.id === message.id && m.id !== undefined)) {
          return prev;
        }
        return [...prev, message];
      });
    });

    // Receive initial online users list
    socket.on('online_users', (users: User[]) => {
      setOnlineUsers(users);
    });

    // Receive single user online/offline status changes
    socket.on('user_status_change', (changedUser: User) => {
      setOnlineUsers((prev) => {
        const exists = prev.some((u) => u.username === changedUser.username);
        
        if (changedUser.status === 'online') {
          if (exists) {
            return prev.map((u) => (u.username === changedUser.username ? changedUser : u));
          } else {
            return [...prev, changedUser];
          }
        } else {
          // If user went offline, filter them out of the online list
          return prev.filter((u) => u.username !== changedUser.username);
        }
      });
    });

    // User typing
    socket.on('typing', (typingUser: string) => {
      setTypingUsers((prev) => {
        if (prev.includes(typingUser)) return prev;
        return [...prev, typingUser];
      });
    });

    // User stopped typing
    socket.on('stop_typing', (typingUser: string) => {
      setTypingUsers((prev) => prev.filter((u) => u !== typingUser));
    });

    // Cleanup events on disconnect/unmount
    return () => {
      socket.off('message');
      socket.off('online_users');
      socket.off('user_status_change');
      socket.off('typing');
      socket.off('stop_typing');
    };
  }, [socket]);

  // 3. Action handlers
  const handleSendMessage = (text: string) => {
    if (!socket || !username) return;
    socket.emit('send_message', { sender: username, text });
  };

  const handleTyping = () => {
    if (!socket || !username) return;
    socket.emit('typing', username);
  };

  const handleStopTyping = () => {
    if (!socket || !username) return;
    socket.emit('stop_typing', username);
  };

  const activeTypingCount = typingUsers.filter(u => u !== username).length;
  const getTypingStatusText = () => {
    const typingFiltered = typingUsers.filter(u => u !== username);
    if (typingFiltered.length === 0) return '';
    if (typingFiltered.length === 1) return `${typingFiltered[0]} is typing...`;
    if (typingFiltered.length === 2) return `${typingFiltered[0]} and ${typingFiltered[1]} are typing...`;
    return 'Several people are typing...';
  };

  return (
    <div className="chat-room-container anim-fade-in">
      <Sidebar
        currentUser={username || ''}
        onlineUsers={onlineUsers}
        typingUsers={typingUsers}
        onLogout={logout}
        isConnected={isConnected}
      />

      <main className="chat-main">
        {/* Header */}
        <header className="chat-header">
          <div className="header-info">
            <h2>Public Lounge</h2>
            <div className="header-meta">
              <span className="online-badge">
                <span className="pulse-indicator active"></span>
                {onlineUsers.length} online
              </span>
              {activeTypingCount > 0 && (
                <span className="header-typing-indicator anim-fade-in">
                  <span className="dot"></span>
                  <span className="dot"></span>
                  <span className="dot"></span>
                  <span className="typing-text">{getTypingStatusText()}</span>
                </span>
              )}
            </div>
          </div>
          {apiError && <div className="api-warning">{apiError}</div>}
        </header>

        {/* Message Feed */}
        <MessageList messages={messages} currentUser={username || ''} />

        {/* Message Input */}
        <InputBar
          onSendMessage={handleSendMessage}
          onTyping={handleTyping}
          onStopTyping={handleStopTyping}
        />
      </main>
    </div>
  );
};
