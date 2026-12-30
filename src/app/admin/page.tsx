'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from './components/Header';
import StatsCard from './components/StatsCard';
import { FileText, Briefcase, Award, FolderKanban, ArrowUpRight } from 'lucide-react';
import { blogApi, portfolioApi, experienceApi, projectApi } from '@/lib/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    blogs: 0,
    portfolios: 0,
    experiences: 0,
    projects: 0,
    loading: true,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [blogs, portfolios, experiences, projects] = await Promise.all([
          blogApi.getAll('all'),
          portfolioApi.getAll(),
          experienceApi.getAll(),
          projectApi.getAll().catch(() => []),
        ]);

        setStats({
          blogs: blogs.length,
          portfolios: portfolios.length,
          experiences: experiences.length,
          projects: projects.length,
          loading: false,
        });
      } catch (error) {
        console.error('Failed to fetch stats:', error);
        setStats((prev) => ({ ...prev, loading: false }));
      }
    };

    fetchStats();
  }, []);

  const quickActions = [
    {
      href: '/admin/projects',
      icon: FolderKanban,
      title: 'Projects Board',
      subtitle: 'Manage tasks & roadmaps',
      badgeClass:
        'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300',
    },
    {
      href: '/admin/blogs/create',
      icon: FileText,
      title: 'New Blog',
      subtitle: 'Create blog post',
      badgeClass:
        'bg-[#6b8af6]/15 border-[#6b8af6]/30 text-[#4f6ef2] dark:text-[#8ba6ff]',
    },
    {
      href: '/admin/portfolios/create',
      icon: Briefcase,
      title: 'New Portfolio',
      subtitle: 'Add project showcase',
      badgeClass:
        'bg-purple-500/15 border-purple-500/30 text-purple-700 dark:text-purple-300',
    },
    {
      href: '/admin/experiences/create',
      icon: Award,
      title: 'New Experience',
      subtitle: 'Add work or organization',
      badgeClass:
        'bg-indigo-500/15 border-indigo-500/30 text-indigo-700 dark:text-indigo-300',
    },
  ];

  return (
    <div>
      <Header
        title="Dashboard"
        subtitle="Welcome back! Here's what's happening with your portfolio."
      />

      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6 mb-8">
          <StatsCard
            icon={FileText}
            title="Total Blogs"
            value={stats.loading ? '...' : stats.blogs}
            subtitle="Published & draft articles"
            color="blue"
          />
          <StatsCard
            icon={Briefcase}
            title="Total Portfolios"
            value={stats.loading ? '...' : stats.portfolios}
            subtitle="Project showcases"
            color="purple"
          />
          <StatsCard
            icon={Award}
            title="Total Experiences"
            value={stats.loading ? '...' : stats.experiences}
            subtitle="Organizations & work"
            color="indigo"
          />
          <StatsCard
            icon={FolderKanban}
            title="Active Projects"
            value={stats.loading ? '...' : stats.projects}
            subtitle="GitHub-style boards"
            color="blue"
          />
        </div>

        {/* Quick Actions */}
        <div className="glass-panel rounded-3xl p-6 md:p-8">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-[var(--text-primary)] dm_serif_text">
                Quick Actions
              </h2>
              <p className="text-xs md:text-sm text-[var(--text-muted)] mt-0.5">
                Jump directly into your most frequent tasks
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.href}
                  href={action.href}
                  className="glass-card-interactive rounded-2xl p-4 flex items-center gap-3.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
                >
                  <div
                    className={`p-2.5 rounded-xl border ${action.badgeClass} shrink-0 transition-transform group-hover:scale-105`}
                  >
                    <Icon size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-[var(--text-primary)] flex items-center gap-1 group-hover:text-[var(--accent-primary)] transition-colors">
                      <span className="truncate">{action.title}</span>
                      <ArrowUpRight
                        size={14}
                        className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all shrink-0"
                      />
                    </p>
                    <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                      {action.subtitle}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
