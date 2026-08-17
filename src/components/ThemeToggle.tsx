"use client";

import React, { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  // useEffect only runs on the client, so now we can safely show the UI
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    // Avoid layout shifts by rendering a placeholder of identical proportions
    return (
      <div 
        id="theme-toggle-placeholder"
        className="w-[42px] h-[42px] rounded-full border border-neutral-200/50 dark:border-neutral-700/50 bg-neutral-100/50 dark:bg-neutral-800/50"
      />
    );
  }

  const isDark = theme === 'dark';

  return (
    <button
      id="theme-toggle-btn"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="p-2.5 rounded-full transition-all duration-300 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 border border-neutral-200/50 dark:border-neutral-700/50 focus:outline-none focus:ring-1 focus:ring-neutral-400 dark:focus:ring-neutral-500 cursor-pointer"
      title={isDark ? "Activer le mode clair" : "Activer le mode sombre"}
      aria-label="Changer de thème"
    >
      <div className="relative w-5 h-5 flex items-center justify-center overflow-hidden">
        {/* Sun Icon */}
        <span className={`absolute transform transition-transform duration-500 ${isDark ? 'translate-y-8 opacity-0' : 'translate-y-0 opacity-100'}`}>
          <Sun className="w-5 h-5 stroke-[1.5]" />
        </span>
        {/* Moon Icon */}
        <span className={`absolute transform transition-transform duration-500 ${isDark ? 'translate-y-0 opacity-100' : '-translate-y-8 opacity-0'}`}>
          <Moon className="w-5 h-5 stroke-[1.5]" />
        </span>
      </div>
    </button>
  );
}
