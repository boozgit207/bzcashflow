'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@/types';
import { getAuthUser, logout as authLogout, createGuestSession } from './auth';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: SignupData) => Promise<void>;
  logout: () => void;
  enterGuestMode: () => Promise<void>;
}

interface SignupData {
  firstName: string;
  lastName: string;
  email: string;
  sex: 'male' | 'female' | 'other';
  password: string;
  secretQuestion?: string;
  secretAnswer?: string;
  profilePhoto?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on mount
    const currentUser = getAuthUser();
    setUser(currentUser);
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const { loginUser } = await import('./auth');
    const result = await loginUser(email, password);
    
    if (!result.success || !result.user) {
      throw new Error(result.error || 'Login failed');
    }
    
    setUser(result.user);
  };

  const signup = async (data: SignupData) => {
    const { registerUser } = await import('./auth');
    const result = await registerUser(
      data.firstName,
      data.lastName,
      data.email,
      data.sex,
      data.password,
      data.secretQuestion,
      data.secretAnswer,
      data.profilePhoto
    );
    
    if (!result.success) {
      throw new Error(result.error || 'Signup failed');
    }
    
    // Auto-login after signup
    await login(data.email, data.password);
  };

  const logout = () => {
    authLogout();
    setUser(null);
  };

  const enterGuestMode = async () => {
    const guestUser = await createGuestSession();
    setUser(guestUser);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout, enterGuestMode }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
