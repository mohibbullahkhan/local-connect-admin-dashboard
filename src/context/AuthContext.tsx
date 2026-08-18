'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { fetchApi, AdminUser } from '@/lib/api';

interface AuthContextType {
  user: AdminUser | null;
  token: string | null;
  isLoading: boolean;
  login: (phone: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    const savedToken = localStorage.getItem('admin_token');
    if (!savedToken) {
      setUser(null);
      setToken(null);
      setIsLoading(false);
      return;
    }

    try {
      const userData = await fetchApi<AdminUser>('/auth/me');
      if (userData.role !== 'ADMIN') {
        throw new Error('Access denied. Administrator privileges required.');
      }
      setUser(userData);
      setToken(savedToken);
    } catch (err) {
      console.error('Failed to load authenticated user:', err);
      localStorage.removeItem('admin_token');
      setUser(null);
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (phone: string, password: string) => {
    setIsLoading(true);
    try {
      const data = await fetchApi<{ user: AdminUser; accessToken: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ phone, password }),
      });

      if (data.user.role !== 'ADMIN') {
        throw new Error('Unauthorized: Only Administrator accounts can log in here.');
      }

      localStorage.setItem('admin_token', data.accessToken);
      setToken(data.accessToken);
      setUser(data.user);
    } catch (error) {
      setIsLoading(false);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('admin_token');
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
