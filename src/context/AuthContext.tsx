"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface User {
  email: string;
  role: 'client' | 'admin';
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  // Load user from localStorage on mount (for persistent demo simulation)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('luxury_user');
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch (e) {
          localStorage.removeItem('luxury_user');
        }
      }
    }
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    let resolvedEmail = email;
    if (email === 'admin' && password === '1234') {
      resolvedEmail = 'admin@maisonluxe.com';
    } else if (!email.includes('@')) {
      resolvedEmail = `${email}@client.com`;
    }

    try {
      const response = await fetch('/api/auth/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resolvedEmail, name: resolvedEmail.split('@')[0] })
      });
      if (response.ok) {
        const dbUser = await response.json();
        const loggedUser: User = {
          email: dbUser.email,
          role: dbUser.role.toLowerCase() as 'admin' | 'client'
        };
        setUser(loggedUser);
        if (typeof window !== 'undefined') {
          localStorage.setItem('luxury_user', JSON.stringify(loggedUser));
        }
        return true;
      }
    } catch (err) {
      console.error('Login sync failed:', err);
    }

    // Fallback in case of database connectivity issues
    let loggedUser: User;
    if (email === 'admin' && password === '1234') {
      loggedUser = { email: 'admin@maisonluxe.com', role: 'admin' };
    } else {
      loggedUser = { email: email.includes('@') ? email : `${email}@client.com`, role: 'client' };
    }

    setUser(loggedUser);
    if (typeof window !== 'undefined') {
      localStorage.setItem('luxury_user', JSON.stringify(loggedUser));
    }
    return true;
  };

  const register = async (email: string, password: string): Promise<boolean> => {
    const resolvedEmail = email.includes('@') ? email : `${email}@client.com`;
    try {
      const response = await fetch('/api/auth/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resolvedEmail, name: resolvedEmail.split('@')[0] })
      });
      if (response.ok) {
        const dbUser = await response.json();
        const registeredUser: User = {
          email: dbUser.email,
          role: dbUser.role.toLowerCase() as 'admin' | 'client'
        };
        setUser(registeredUser);
        if (typeof window !== 'undefined') {
          localStorage.setItem('luxury_user', JSON.stringify(registeredUser));
        }
        return true;
      }
    } catch (err) {
      console.error('Register sync failed:', err);
    }

    const registeredUser: User = { 
      email: resolvedEmail, 
      role: 'client' 
    };
    setUser(registeredUser);
    if (typeof window !== 'undefined') {
      localStorage.setItem('luxury_user', JSON.stringify(registeredUser));
    }
    return true;
  };

  const logout = () => {
    setUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('luxury_user');
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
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
