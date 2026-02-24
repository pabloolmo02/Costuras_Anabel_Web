
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, firebaseAuth } from '@/lib/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('costuras_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async () => {
    try {
      const loggedInUser = await firebaseAuth.signInWithGoogle();
      setUser(loggedInUser);
      localStorage.setItem('costuras_user', JSON.stringify(loggedInUser));
    } catch (error) {
      console.error('Login failed', error);
    }
  };

  const logout = async () => {
    await firebaseAuth.signOut();
    setUser(null);
    localStorage.removeItem('costuras_user');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
