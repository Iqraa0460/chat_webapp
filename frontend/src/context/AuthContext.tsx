import React, { createContext, useContext, useState, useEffect } from 'react';

interface AuthContextType {
  username: string | null;
  login: (username: string) => Promise<boolean>;
  logout: () => void;
  error: string | null;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [username, setUsername] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Restore session from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('chat_username');
    if (savedUser) {
      setUsername(savedUser);
    }
    setIsLoading(false);
  }, []);

  const login = async (userVal: string): Promise<boolean> => {
    if (!userVal || userVal.trim() === '') {
      setError('Username cannot be empty');
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/users/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: userVal.trim() }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setUsername(result.data.username);
        localStorage.setItem('chat_username', result.data.username);
        setIsLoading(false);
        return true;
      } else {
        setError(result.error || 'Failed to login');
        setIsLoading(false);
        return false;
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setError('Server connection error. Please try again.');
      setIsLoading(false);
      return false;
    }
  };

  const logout = () => {
    setUsername(null);
    localStorage.removeItem('chat_username');
  };

  return (
    <AuthContext.Provider value={{ username, login, logout, error, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
