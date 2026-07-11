import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './Login.css';

export const Login: React.FC = () => {
  const [inputUsername, setInputUsername] = useState('');
  const { login, error, isLoading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inputUsername.trim()) {
      await login(inputUsername.trim());
    }
  };

  return (
    <div className="login-wrapper anim-fade-in">
      <div className="login-card">
        <div className="login-header">
          <div className="logo-icon">✨</div>
          <h1>Join Chat</h1>
          <p>Enter your username to start messaging in real-time</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              value={inputUsername}
              onChange={(e) => setInputUsername(e.target.value)}
              placeholder="e.g. Alice"
              maxLength={20}
              disabled={isLoading}
              autoComplete="off"
              required
            />
          </div>

          {error && <div className="error-message anim-fade-in">⚠️ {error}</div>}

          <button type="submit" className="login-button" disabled={isLoading || !inputUsername.trim()}>
            {isLoading ? (
              <span className="spinner"></span>
            ) : (
              'Enter Chat Room'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
