import React, { useState } from 'react';
import './Sidebar.css';

interface User {
  username: string;
  status: 'online' | 'offline';
  last_seen: string;
}

interface SidebarProps {
  currentUser: string;
  onlineUsers: User[];
  typingUsers: string[];
  onLogout: () => void;
  isConnected: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentUser,
  onlineUsers,
  typingUsers,
  onLogout,
  isConnected
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Get initials for avatars
  const getInitials = (name: string) => {
    return name.slice(0, 2).toUpperCase();
  };

  // Filter users by search term, and filter out current user
  const filteredUsers = onlineUsers.filter(
    (user) =>
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) &&
      user.username !== currentUser
  );

  return (
    <aside className="chat-sidebar anim-slide-in">
      <div className="sidebar-header">
        <div className="profile-section">
          <div className="avatar profile-avatar">
            {getInitials(currentUser)}
          </div>
          <div className="profile-info">
            <h3 className="profile-name" title={currentUser}>{currentUser}</h3>
            <div className="connection-status">
              <span className={`pulse-indicator ${isConnected ? 'active' : 'offline'}`}></span>
              <span className="status-text">{isConnected ? 'Connected' : 'Disconnected'}</span>
            </div>
          </div>
        </div>
        <button className="logout-btn" onClick={onLogout} title="Log Out">
          <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
        </button>
      </div>

      <div className="sidebar-search">
        <div className="search-wrapper">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="search-icon">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="users-list-section">
        <div className="list-title-wrapper">
          <h4 className="list-title">Online Users</h4>
          <span className="users-count">{filteredUsers.length}</span>
        </div>
        
        <div className="users-list">
          {filteredUsers.length === 0 ? (
            <div className="empty-list">
              <p>{searchTerm ? 'No users match search' : 'No other users online'}</p>
            </div>
          ) : (
            filteredUsers.map((user) => {
              const isTyping = typingUsers.includes(user.username);
              return (
                <div key={user.username} className={`user-item anim-fade-in ${isTyping ? 'user-typing' : ''}`}>
                  <div className="user-avatar-wrapper">
                    <div className="avatar user-avatar">
                      {getInitials(user.username)}
                    </div>
                    <span className="user-online-dot"></span>
                  </div>
                  <div className="user-item-info">
                    <span className="user-item-name" title={user.username}>{user.username}</span>
                    <span className="user-item-status">
                      {isTyping ? (
                        <span className="typing-text-color">typing...</span>
                      ) : (
                        'Active now'
                      )}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
};
