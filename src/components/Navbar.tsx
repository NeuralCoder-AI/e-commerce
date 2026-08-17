import React from 'react';
import { Search, ShoppingBag, User, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ThemeToggle from './ThemeToggle';

interface NavbarProps {
  onCartClick: () => void;
  onAuthClick: () => void;
  onAdminClick?: () => void;
  onOrdersClick?: () => void;
}

export default function Navbar({ onCartClick, onAuthClick, onAdminClick, onOrdersClick }: NavbarProps) {
  const { user, logout } = useAuth();
  const { getCartCount } = useCart();

  const cartCount = user ? getCartCount() : 0;

  const getTruncatedEmail = (email: string) => {
    const name = email.split('@')[0];
    return name.length > 12 ? `${name.substring(0, 10)}...` : name;
  };

  return (
    <header 
      id="main-navbar-header"
      className="sticky top-0 z-50 w-full border-b border-neutral-200/60 dark:border-neutral-800/60 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between gap-4">
          
          {/* Logo Section */}
          <div className="flex-1 lg:flex-none">
            <a 
              id="brand-logo-link"
              href="/" 
              className="inline-block"
            >
              <h1 className="text-xl sm:text-2xl font-light tracking-[0.25em] text-neutral-900 dark:text-neutral-50 hover:opacity-80 transition-opacity">
                MAISON <span className="font-semibold">LUXE</span>
              </h1>
              <p className="text-[9px] tracking-[0.4em] text-neutral-400 dark:text-neutral-500 uppercase -mt-0.5">
                haute couture
              </p>
            </a>
          </div>

          {/* Nav Links - Desktop */}
          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium tracking-wide text-neutral-600 dark:text-neutral-300">
            <a href="#collections" className="relative py-1 hover:text-neutral-900 dark:hover:text-white transition-colors group">
              Collections
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-neutral-900 dark:bg-white transition-all duration-300 group-hover:w-full"></span>
            </a>
            <a href="#catalogue" className="relative py-1 hover:text-neutral-900 dark:hover:text-white transition-colors group">
              Manteaux
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-neutral-900 dark:bg-white transition-all duration-300 group-hover:w-full"></span>
            </a>
            <a href="#catalogue" className="relative py-1 hover:text-neutral-900 dark:hover:text-white transition-colors group">
              Robes &amp; Tailleurs
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-neutral-900 dark:bg-white transition-all duration-300 group-hover:w-full"></span>
            </a>
            <a href="#atelier" className="relative py-1 hover:text-neutral-900 dark:hover:text-white transition-colors group">
              L'Atelier
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-neutral-900 dark:bg-white transition-all duration-300 group-hover:w-full"></span>
            </a>
          </nav>

          {/* Right Section - Search, Icons, Theme & Auth */}
          <div className="flex flex-1 items-center justify-end gap-2 sm:gap-4 md:flex-initial">
            
            {/* Visual Search Bar */}
            <div className="relative hidden md:block w-48 lg:w-64">
              <input
                id="navbar-search-input"
                type="text"
                placeholder="Rechercher une pièce..."
                className="w-full h-10 pl-9 pr-4 rounded-full text-xs font-light tracking-wide bg-neutral-50 hover:bg-neutral-100/70 focus:bg-white border border-neutral-200/50 dark:bg-neutral-800/50 dark:hover:bg-neutral-800 dark:focus:bg-neutral-900 dark:border-neutral-700/50 text-neutral-800 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-400 dark:focus:ring-neutral-500 transition-all duration-300"
              />
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500" />
            </div>

            {/* Mobile Search Trigger Icon */}
            <button 
              id="navbar-search-btn-mobile"
              className="md:hidden p-2 text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white transition-colors"
              aria-label="Rechercher"
            >
              <Search className="w-5 h-5 stroke-[1.5]" />
            </button>

            {/* Authenticated / Guest User Blocks */}
            {!user ? (
              /* Guest: Show Connexion button */
              <button
                id="navbar-auth-btn"
                onClick={onAuthClick}
                className="p-2 text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white transition-colors relative flex items-center gap-1.5 group cursor-pointer"
                title="Mon compte"
                aria-label="Se connecter"
              >
                <User className="w-5 h-5 stroke-[1.5] group-hover:scale-105 transition-transform" />
                <span className="hidden sm:inline text-xs font-medium tracking-wide">Connexion</span>
              </button>
            ) : (
              /* Logged In User */
              <div className="flex items-center gap-1.5 sm:gap-3.5">
                {/* User email display */}
                <div className="flex items-center gap-1 px-2.5 py-1.5 bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 rounded text-xs select-none">
                  {user.role === 'admin' ? (
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                  ) : (
                    <User className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
                  )}
                  <span className="font-light max-w-[90px] sm:max-w-none truncate">{getTruncatedEmail(user.email)}</span>
                </div>

                {/* Role Specific Actions: Admin vs Client */}
                {user.role === 'admin' ? (
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      if (onAdminClick) onAdminClick();
                    }}
                    className="text-xs font-semibold tracking-wider text-amber-600 dark:text-amber-400 hover:opacity-80 transition-opacity bg-amber-500/10 hover:bg-amber-500/20 px-2.5 py-1.5 border border-amber-500/20 cursor-pointer"
                  >
                    Dashboard Admin
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    {onOrdersClick && (
                      <button
                        onClick={onOrdersClick}
                        className="text-xs font-medium tracking-wider text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer border-r border-neutral-200 dark:border-neutral-800 pr-2.5 mr-0.5"
                      >
                        Mes Commandes
                      </button>
                    )}
                    <button
                      onClick={onCartClick}
                      className="text-xs font-medium tracking-wider text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
                    >
                      Mon Panier
                    </button>
                  </div>
                )}

                {/* Logout Button */}
                <button
                  onClick={logout}
                  className="p-2 text-neutral-400 hover:text-red-500 transition-all cursor-pointer"
                  title="Déconnexion"
                  aria-label="Se déconnecter"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Cart Icon (with count badge, always visible on the right) */}
            <button
              id="navbar-cart-btn"
              onClick={onCartClick}
              className="p-2 text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white transition-colors relative group cursor-pointer"
              title="Mon panier"
              aria-label="Voir le panier"
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.5] group-hover:scale-105 transition-transform" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-neutral-900 dark:bg-neutral-50 text-[9px] font-semibold text-white dark:text-neutral-900 animate-pulse">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Theme Switcher */}
            <div className="pl-1 border-l border-neutral-200/60 dark:border-neutral-800/60">
              <ThemeToggle />
            </div>

          </div>

        </div>
      </div>
    </header>
  );
}
