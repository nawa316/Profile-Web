'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../components/Header';
import DeleteModal from '../components/DeleteModal';
import { experienceApi } from '@/lib/api';
import { Plus, Edit2, Trash2, Search, Filter, Award } from 'lucide-react';

export default function ExperiencesPage() {
  const router = useRouter();
  const [experiences, setExperiences] = useState<any[]>([]);
  const [filteredExperiences, setFilteredExperiences] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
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
    fetchExperiences();
  }, []);

  useEffect(() => {
    let filtered = experiences;

    if (searchTerm) {
      filtered = filtered.filter(
        (exp) =>
          exp.organization.toLowerCase().includes(searchTerm.toLowerCase()) ||
          exp.role?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedType) {
      filtered = filtered.filter((exp) => exp.type === selectedType);
    }

    setFilteredExperiences(filtered);
  }, [experiences, searchTerm, selectedType]);

  const fetchExperiences = async () => {
    try {
      const data = await experienceApi.getAll();
      setExperiences(data);
      setFilteredExperiences(data);
    } catch (error) {
      console.error('Failed to fetch experiences:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.id) return;

    setIsDeleting(true);
    try {
      await experienceApi.delete(deleteModal.id);
      await fetchExperiences();
      setDeleteModal({ isOpen: false, id: null, title: '' });
    } catch (error) {
      console.error('Failed to delete experience:', error);
      alert('Failed to delete experience');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Present';
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
    });
  };

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case 'work':
        return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
      case 'organization':
        return 'bg-[#6b8af6]/15 text-[#4f6ef2] dark:text-[#a5b8ff] border-[#6b8af6]/30';
      case 'volunteer':
        return 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30';
      default:
        return 'bg-slate-500/15 text-[var(--text-secondary)] border-[var(--glass-border-outer)]';
    }
  };

  return (
    <div>
      <Header
        title="Experiences"
        subtitle="Manage your work and organizational experiences"
      />

      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        <div className="mb-6 flex flex-col md:flex-row gap-3 md:gap-4 justify-between">
          <div className="flex-1 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
              />
              <input
                type="text"
                placeholder="Search experiences..."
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
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full sm:w-auto pl-10 pr-8 py-2.5 glass-input rounded-xl text-sm appearance-none cursor-pointer"
              >
                <option value="" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                  All Types
                </option>
                <option value="work" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                  Work
                </option>
                <option value="organization" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                  Organization
                </option>
                <option value="volunteer" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                  Volunteer
                </option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() => router.push('/admin/experiences/create')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 glass-button-primary rounded-xl text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
          >
            <Plus size={18} />
            <span>New Experience</span>
          </button>
        </div>

        <div className="glass-panel rounded-2xl overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-sm text-[var(--text-muted)]">
              Loading experiences...
            </div>
          ) : filteredExperiences.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-12 h-12 rounded-2xl glass-pill-nested flex items-center justify-center mx-auto mb-3 text-[var(--text-muted)]">
                <Award size={22} />
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {searchTerm || selectedType
                  ? 'No experiences found matching your filters'
                  : 'No experiences yet'}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {searchTerm || selectedType
                  ? 'Try adjusting your search or type filter.'
                  : 'Add your first experience to build your timeline.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[var(--glass-bg-subtle)] border-b border-[var(--glass-border-outer)]">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      Organization
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      Period
                    </th>
                    <th className="px-6 py-3.5 text-right text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--glass-border-outer)]">
                  {filteredExperiences.map((exp) => (
                    <tr
                      key={exp.id}
                      className="hover:bg-[var(--glass-bg-subtle)] transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-sm text-[var(--text-primary)]">
                            {exp.organization}
                          </p>
                          {exp.location && (
                            <p className="text-xs text-[var(--text-muted)] mt-0.5">
                              {exp.location}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-[var(--text-secondary)]">
                        {exp.role}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${getTypeBadgeColor(
                            exp.type
                          )}`}
                        >
                          {exp.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-[var(--text-muted)] whitespace-nowrap">
                        {formatDate(exp.start_date)} - {formatDate(exp.end_date)}
                      </td>
                      <td className="px-6 py-4 text-right text-sm font-medium whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => router.push(`/admin/experiences/${exp.id}/edit`)}
                          className="text-[#4f6ef2] dark:text-[#8ba6ff] hover:underline mr-4 inline-flex items-center gap-1"
                        >
                          <Edit2 size={15} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteModal({
                              isOpen: true,
                              id: exp.id,
                              title: exp.organization,
                            })
                          }
                          className="text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1"
                        >
                          <Trash2 size={15} />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="mt-4 text-xs text-[var(--text-muted)]">
          Showing {filteredExperiences.length} of {experiences.length} experiences
        </div>
      </div>

      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, id: null, title: '' })}
        onConfirm={handleDelete}
        title="Delete Experience"
        message={`Are you sure you want to delete experience at "${deleteModal.title}"? This action cannot be undone.`}
        isLoading={isDeleting}
      />
    </div>
  );
}
