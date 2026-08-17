import React, { ReactNode, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

interface AdminLayoutProps {
  children: ReactNode;
  onNavigateHome: () => void;
}

export default function AdminLayout({ children, onNavigateHome }: AdminLayoutProps) {
  const { user } = useAuth();

  useEffect(() => {
    // If not logged in or role is not admin, redirect immediately
    if (!user || user.role !== 'admin') {
      onNavigateHome();
    }
  }, [user, onNavigateHome]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex flex-col justify-center items-center font-light">
        <div className="w-12 h-12 rounded-full border-t border-neutral-600 animate-spin mb-4"></div>
        <p className="text-sm tracking-widest text-neutral-400 uppercase">Accès refusé ou redirection...</p>
        <p className="text-xs text-neutral-500 mt-2">Veuillez vous connecter en tant qu'administrateur.</p>
      </div>
    );
  }

  return (
    <div id="admin-layout" className="min-h-screen bg-neutral-950 text-neutral-100 flex font-sans antialiased selection:bg-amber-500 selection:text-neutral-950">
      {children}
    </div>
  );
}
