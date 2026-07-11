import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { Login } from './components/Login';
import { ChatRoom } from './components/ChatRoom';
import './App.css';

const AppContent: React.FC = () => {
  const { username, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="app-loader">
        <span className="spinner"></span>
        <p>Loading session...</p>
      </div>
    );
  }

  return !username ? <Login /> : <ChatRoom />;
};

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <AppContent />
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
