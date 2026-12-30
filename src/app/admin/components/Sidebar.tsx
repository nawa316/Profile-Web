'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Award,
  LogOut,
  User,
  GraduationCap,
  BadgeCheck,
  Trophy,
  Code2,
  FolderKanban,
  X,
  ExternalLink,
} from 'lucide-react';
import { useSidebar } from '@/context/SidebarContext';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isOpen, closeSidebar } = useSidebar();

  useEffect(() => {
    closeSidebar();
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSidebar();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeSidebar]);

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/admin' },
    { icon: FolderKanban, label: 'Projects', href: '/admin/projects' },
    { icon: User, label: 'Profile Settings', href: '/admin/profile' },
    { icon: FileText, label: 'Blogs', href: '/admin/blogs' },
    { icon: Briefcase, label: 'Portfolios', href: '/admin/portfolios' },
    { icon: GraduationCap, label: 'Educations', href: '/admin/educations' },
    { icon: BadgeCheck, label: 'Certifications', href: '/admin/certifications' },
    { icon: Award, label: 'Experiences', href: '/admin/experiences' },
    { icon: Trophy, label: 'Achievements', href: '/admin/achievements' },
    { icon: Code2, label: 'Skills', href: '/admin/skills' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    router.push('/login');
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/45 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Admin navigation"
        className={`fixed inset-y-0 left-0 z-50 w-64 glass-sidebar text-[var(--text-primary)] h-screen flex flex-col transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:sticky lg:top-0 lg:h-screen ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo/Brand & Close Button */}
        <div className="p-6 border-b border-[var(--glass-border-outer)] flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold dm_serif_text text-[var(--text-primary)] tracking-tight">
              Admin Panel<span className="text-[var(--accent-primary)]">.</span>
            </h1>
            <p className="text-xs font-medium text-[var(--text-muted)] mt-0.5">
              Profile Web · Liquid Glass
            </p>
          </div>
          <button
            type="button"
            onClick={closeSidebar}
            className="lg:hidden p-1.5 rounded-xl glass-pill-nested text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3.5 overflow-y-auto">
          <ul className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/admin' && pathname.startsWith(item.href));

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6] ${
                      isActive
                        ? 'bg-[#6b8af6]/15 text-[#3c45b9] dark:text-[#a5b8ff] border border-[#6b8af6]/35 shadow-sm'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--glass-bg-subtle)] border border-transparent'
                    }`}
                  >
                    <Icon
                      size={18}
                      className={
                        isActive
                          ? 'text-[#4f6ef2] dark:text-[#7c98ff]'
                          : 'text-[var(--text-muted)]'
                      }
                    />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer Actions */}
        <div className="p-3.5 border-t border-[var(--glass-border-outer)] space-y-1.5">
          <Link
            href="/"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl w-full text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--glass-bg-subtle)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
          >
            <ExternalLink size={18} className="text-[var(--text-muted)]" />
            <span>View Public Site</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl w-full text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
