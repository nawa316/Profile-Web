'use client';

import { Bell, User, Sun, Moon, Menu } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useSidebar } from '@/context/SidebarContext';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const { toggleSidebar } = useSidebar();

  return (
    <header className="sticky top-0 z-30 glass-header px-4 md:px-8 py-4 md:py-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 md:gap-4 min-w-0">
          <button
            type="button"
            onClick={toggleSidebar}
            className="p-2 rounded-xl glass-pill-nested text-[var(--text-secondary)] hover:text-[var(--text-primary)] lg:hidden transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
            title="Toggle Sidebar"
            aria-label="Toggle Sidebar"
          >
            <Menu size={22} />
          </button>
          <div className="min-w-0">
            <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-primary)] dm_serif_text truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[var(--text-muted)] mt-0.5 text-xs md:text-sm truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 md:gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-9 h-9 rounded-full glass-pill-nested flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--glass-border-strong)] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? (
              <Sun size={18} className="text-amber-300" />
            ) : (
              <Moon size={18} className="text-slate-700" />
            )}
          </button>

          <button
            type="button"
            className="w-9 h-9 rounded-full glass-pill-nested flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--glass-border-strong)] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell size={18} />
          </button>

          <div className="flex items-center gap-2.5 pl-3 border-l border-[var(--glass-border-outer)]">
            <div className="w-9 h-9 rounded-full glass-button-primary flex items-center justify-center shrink-0">
              <User size={18} className="text-white" />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-[var(--text-primary)] leading-tight">
                Admin
              </p>
              <p className="text-xs text-[var(--text-muted)]">Administrator</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
