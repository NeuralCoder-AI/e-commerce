"use client";

import React, { useState, FormEvent, useEffect } from 'react';
import { X, Lock, Mail, Key, ShieldCheck, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Product } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Product | null;
}

export default function AuthModal({ isOpen, onClose, product }: AuthModalProps) {
  const { login, register, user } = useAuth();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Clear inputs and state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setEmail('');
      setPassword('');
      setError('');
      setIsSuccess(false);
      setSuccessMsg('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email) {
      setError('Veuillez entrer une adresse email valide.');
      return;
    }
    if (password.length < 4) {
      setError('Le mot de passe doit contenir au moins 4 caractères.');
      return;
    }

    try {
      if (activeTab === 'login') {
        await login(email, password);
        const isAdmin = email === 'admin' && password === '1234';
        setIsSuccess(true);
        setSuccessMsg(isAdmin ? 'Connexion réussie en tant qu’administrateur !' : 'Connexion réussie !');
        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
        await register(email, password);
        setIsSuccess(true);
        setSuccessMsg('Compte créé avec succès !');
        setTimeout(() => {
          onClose();
        }, 1200);
      }
    } catch (err: any) {
      setError(err?.message || 'Une erreur est survenue lors de l’authentification.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-neutral-900/60 dark:bg-black/80 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div 
        className="relative w-full max-w-md bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 shadow-2xl overflow-hidden transform scale-100 transition-all duration-300"
        role="dialog"
        aria-modal="true"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer z-10"
          aria-label="Fermer"
        >
          <X className="w-5 h-5 stroke-[1.5]" />
        </button>

        {/* Top Warning Banner (Only displayed if triggered by trying to add to cart or cart view) */}
        {product && (
          <div className="bg-neutral-50 dark:bg-neutral-950 border-b border-neutral-100 dark:border-neutral-800 p-4 pt-5 text-center flex flex-col items-center gap-1.5">
            <div className="p-2 bg-neutral-100 dark:bg-neutral-800 rounded-full text-neutral-600 dark:text-neutral-400">
              <Lock className="w-4 h-4 stroke-[1.5]" />
            </div>
            <p className="text-xs font-medium text-neutral-800 dark:text-neutral-200 max-w-xs leading-relaxed">
              Veuillez vous connecter pour ajouter <span className="font-semibold">{product.name}</span> à votre panier.
            </p>
          </div>
        )}

        {/* Form Body */}
        <div className="p-6 sm:p-8">
          {isSuccess ? (
            <div className="py-12 text-center flex flex-col items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-neutral-900 dark:bg-neutral-100 flex items-center justify-center text-white dark:text-neutral-900 animate-pulse">
                <Check className="w-6 h-6 stroke-[2]" />
              </div>
              <h3 className="text-sm font-semibold uppercase tracking-widest text-neutral-900 dark:text-white">
                Maison Luxe
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-xs font-light">
                {successMsg}
              </p>
            </div>
          ) : (
            <>
              {/* Tab Selector */}
              <div className="flex border-b border-neutral-100 dark:border-neutral-800 mb-6">
                <button
                  onClick={() => {
                    setActiveTab('login');
                    setError('');
                  }}
                  className={`flex-1 pb-3 text-xs uppercase tracking-widest font-medium border-b-2 transition-all cursor-pointer ${
                    activeTab === 'login'
                      ? 'border-neutral-900 dark:border-white text-neutral-900 dark:text-white'
                      : 'border-transparent text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300'
                  }`}
                >
                  Se connecter
                </button>
                <button
                  onClick={() => {
                    setActiveTab('register');
                    setError('');
                  }}
                  className={`flex-1 pb-3 text-xs uppercase tracking-widest font-medium border-b-2 transition-all cursor-pointer ${
                    activeTab === 'register'
                      ? 'border-neutral-900 dark:border-white text-neutral-900 dark:text-white'
                      : 'border-transparent text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300'
                  }`}
                >
                  S'inscrire
                </button>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400 text-xs font-light">
                  {error}
                </div>
              )}

              {/* Form fields */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-medium uppercase tracking-widest text-neutral-400 dark:text-neutral-500 mb-1.5">
                    Identifiant ou Adresse email
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder={activeTab === 'login' ? "admin ou email@exemple.com" : "votre@email.com"}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-11 pl-10 pr-4 text-xs bg-neutral-50 dark:bg-neutral-800/40 text-neutral-800 dark:text-neutral-100 border border-neutral-200/60 dark:border-neutral-800 focus:outline-none focus:ring-1 focus:ring-neutral-400 dark:focus:ring-neutral-500 transition-all"
                    />
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-medium uppercase tracking-widest text-neutral-400 dark:text-neutral-500 mb-1.5">
                    Mot de passe
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-11 pl-10 pr-4 text-xs bg-neutral-50 dark:bg-neutral-800/40 text-neutral-800 dark:text-neutral-100 border border-neutral-200/60 dark:border-neutral-800 focus:outline-none focus:ring-1 focus:ring-neutral-400 dark:focus:ring-neutral-500 transition-all"
                    />
                    <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  </div>
                </div>

                {/* Role Simulation Helper Banner */}
                {activeTab === 'login' && (
                  <div className="p-3 bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-800/60 rounded flex gap-2.5 items-start mt-2">
                    <ShieldCheck className="w-4 h-4 text-neutral-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-[10px] font-semibold text-neutral-700 dark:text-neutral-300">
                        Accès Démo Administrateur :
                      </p>
                      <p className="text-[10px] text-neutral-400 dark:text-neutral-500 font-light leading-relaxed mt-0.5">
                        Utilisez l'identifiant <span className="font-mono bg-neutral-100 dark:bg-neutral-900 px-1 rounded text-neutral-800 dark:text-neutral-100">admin</span> et mot de passe <span className="font-mono bg-neutral-100 dark:bg-neutral-900 px-1 rounded text-neutral-800 dark:text-neutral-100">1234</span> pour explorer le rôle Administrateur.
                      </p>
                    </div>
                  </div>
                )}

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full h-12 bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-50 dark:hover:bg-neutral-200 dark:text-neutral-900 text-white text-xs font-semibold uppercase tracking-widest transition-colors mt-6 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {activeTab === 'login' ? 'Se connecter' : 'Créer mon compte'}
                </button>
              </form>
            </>
          )}
        </div>

        {/* Footer info */}
        <div className="px-6 py-4 bg-neutral-50 dark:bg-neutral-950 border-t border-neutral-100 dark:border-neutral-800/60 text-center">
          <p className="text-[10px] text-neutral-400 dark:text-neutral-500 font-light">
            Données cryptées de bout en bout • Maison Luxe Héritage
          </p>
        </div>
      </div>
    </div>
  );
}
