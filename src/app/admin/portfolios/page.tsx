'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../components/Header';
import DeleteModal from '../components/DeleteModal';
import { portfolioApi } from '@/lib/api';
import { Plus, Edit2, Trash2, Search, Filter, Briefcase } from 'lucide-react';

export default function PortfoliosPage() {
  const router = useRouter();
  const [portfolios, setPortfolios] = useState<any[]>([]);
  const [filteredPortfolios, setFilteredPortfolios] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    id: number | null;
    title: string;
  }>({
    isOpen: false,
    id: null,
    title: '',
  });
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchPortfolios();
    fetchCategories();
  }, []);

  useEffect(() => {
    let filtered = portfolios;

    if (searchTerm) {
      filtered = filtered.filter(
        (portfolio) =>
          portfolio.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          portfolio.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter((portfolio) => portfolio.category === selectedCategory);
    }

    setFilteredPortfolios(filtered);
  }, [portfolios, searchTerm, selectedCategory]);

  const fetchPortfolios = async () => {
    try {
      const data = await portfolioApi.getAll();
      setPortfolios(data);
      setFilteredPortfolios(data);
    } catch (error) {
      console.error('Failed to fetch portfolios:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await portfolioApi.getCategories();
      setCategories(data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.id) return;

    setIsDeleting(true);
    try {
      await portfolioApi.delete(deleteModal.id);
      await fetchPortfolios();
      setDeleteModal({ isOpen: false, id: null, title: '' });
    } catch (error) {
      console.error('Failed to delete portfolio:', error);
      alert('Failed to delete portfolio');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      <Header title="Portfolios" subtitle="Manage your portfolio projects" />

      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        {/* Actions Bar */}
        <div className="mb-6 flex flex-col md:flex-row gap-3 md:gap-4 justify-between">
          <div className="flex-1 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
              />
              <input
                type="text"
                placeholder="Search portfolios..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 glass-input rounded-xl text-sm"
              />
            </div>

            <div className="relative">
              <Filter
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
              />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full sm:w-auto pl-10 pr-8 py-2.5 glass-input rounded-xl text-sm appearance-none cursor-pointer"
              >
                <option value="" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                  All Categories
                </option>
                {categories.map((cat) => (
                  <option
                    key={cat}
                    value={cat}
                    className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() => router.push('/admin/portfolios/create')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 glass-button-primary rounded-xl text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
          >
            <Plus size={18} />
            <span>New Portfolio</span>
          </button>
        </div>

        {/* Grid View */}
        {loading ? (
          <div className="glass-panel rounded-2xl p-12 text-center text-sm text-[var(--text-muted)]">
            Loading portfolios...
          </div>
        ) : filteredPortfolios.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center">
            <div className="w-12 h-12 rounded-2xl glass-pill-nested flex items-center justify-center mx-auto mb-3 text-[var(--text-muted)]">
              <Briefcase size={22} />
            </div>
            <p className="text-sm font-medium text-[var(--text-primary)]">
              {searchTerm || selectedCategory
                ? 'No portfolios found matching your filters'
                : 'No portfolios yet'}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              {searchTerm || selectedCategory
                ? 'Try adjusting your search or category filter.'
                : 'Create your first portfolio project to showcase your work.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPortfolios.map((portfolio) => (
              <div
                key={portfolio.id}
                className="glass-card-interactive rounded-2xl overflow-hidden flex flex-col"
              >
                {portfolio.image && (
                  <div className="h-48 bg-slate-200/50 dark:bg-slate-800/50 overflow-hidden relative">
                    <img
                      src={portfolio.image}
                      alt={portfolio.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}

                <div className="p-6 flex-1 flex flex-col">
                  <div className="mb-3">
                    <h3 className="text-lg font-bold text-[var(--text-primary)] dm_serif_text mb-2">
                      {portfolio.title}
                    </h3>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30">
                      {portfolio.category}
                    </span>
                  </div>

                  <p className="text-sm text-[var(--text-secondary)] mb-4 line-clamp-2 flex-1">
                    {portfolio.description}
                  </p>

                  {portfolio.technologies && portfolio.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {portfolio.technologies.slice(0, 3).map((tech: string, idx: number) => (
                        <span
                          key={idx}
                          className="text-xs px-2.5 py-0.5 glass-pill-nested text-[var(--text-secondary)] rounded-full"
                        >
                          {tech}
                        </span>
                      ))}
                      {portfolio.technologies.length > 3 && (
                        <span className="text-xs px-2.5 py-0.5 glass-pill-nested text-[var(--text-muted)] rounded-full">
                          +{portfolio.technologies.length - 3}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex gap-2.5 mt-auto pt-4 border-t border-[var(--glass-border-outer)]">
                    <button
                      type="button"
                      onClick={() => router.push(`/admin/portfolios/${portfolio.id}/edit`)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium glass-button rounded-xl text-[#4f6ef2] dark:text-[#a5b8ff]"
                    >
                      <Edit2 size={14} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteModal({
                          isOpen: true,
                          id: portfolio.id,
                          title: portfolio.title,
                        })
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-red-500/35 bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20 transition-colors"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 text-xs text-[var(--text-muted)]">
          Showing {filteredPortfolios.length} of {portfolios.length} portfolios
        </div>
      </div>

      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, id: null, title: '' })}
        onConfirm={handleDelete}
        title="Delete Portfolio"
        message={`Are you sure you want to delete "${deleteModal.title}"? This action cannot be undone.`}
        isLoading={isDeleting}
      />
    </div>
  );
}
