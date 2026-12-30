'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../components/Header';
import DeleteModal from '../components/DeleteModal';
import { skillApi } from '@/lib/api';
import { Plus, Edit2, Trash2, Search, Code2 } from 'lucide-react';
import type { Skill } from '@/lib/types';

export default function SkillsPage() {
  const router = useRouter();
  const [data, setData] = useState<Skill[]>([]);
  const [filteredData, setFilteredData] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    id: number | null;
    name: string;
  }>({
    isOpen: false,
    id: null,
    name: '',
  });
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    let filtered = data;
    if (searchTerm) {
      filtered = filtered.filter(
        (item) =>
          (item.name && item.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (item.category &&
            item.category.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    setFilteredData(filtered);
  }, [data, searchTerm]);

  const fetchData = async () => {
    try {
      const res = await skillApi.getAll();
      setData(res);
      setFilteredData(res);
    } catch (error) {
      console.error('Failed to fetch skills:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.id) return;

    setIsDeleting(true);
    try {
      await skillApi.delete(deleteModal.id);
      await fetchData();
      setDeleteModal({ isOpen: false, id: null, name: '' });
    } catch (error) {
      console.error('Failed to delete skill:', error);
      alert('Failed to delete skill');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      <Header title="Skills" subtitle="Manage your professional skills" />

      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        <div className="mb-6 flex flex-col md:flex-row gap-3 md:gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
            />
            <input
              type="text"
              placeholder="Search skills by name or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 glass-input rounded-xl text-sm"
            />
          </div>

          <button
            type="button"
            onClick={() => router.push('/admin/skills/create')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 glass-button-primary rounded-xl text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
          >
            <Plus size={18} />
            <span>New Skill</span>
          </button>
        </div>

        <div className="glass-panel rounded-2xl overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-sm text-[var(--text-muted)]">
              Loading skills...
            </div>
          ) : filteredData.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-12 h-12 rounded-2xl glass-pill-nested flex items-center justify-center mx-auto mb-3 text-[var(--text-muted)]">
                <Code2 size={22} />
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {searchTerm ? 'No skills found matching your search' : 'No skills yet'}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {searchTerm
                  ? 'Try adjusting your search query.'
                  : 'Create your first skill to display on your profile.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[var(--glass-bg-subtle)] border-b border-[var(--glass-border-outer)]">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      Icon / Image
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      Skill Name
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3.5 text-right text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--glass-border-outer)]">
                  {filteredData.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-[var(--glass-bg-subtle)] transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="w-10 h-10 rounded-xl glass-pill-nested flex items-center justify-center overflow-hidden p-1.5">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <Code2 className="text-[#4f6ef2] dark:text-[#8ba6ff] w-5 h-5" />
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-semibold text-sm text-[var(--text-primary)]">
                          {item.name}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className="px-2.5 py-0.5 text-xs font-medium bg-[#6b8af6]/15 text-[#4f6ef2] dark:text-[#a5b8ff] border border-[#6b8af6]/30 rounded-full">
                          {item.category || 'Uncategorized'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-sm font-medium whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => router.push(`/admin/skills/${item.id}/edit`)}
                          className="text-[#4f6ef2] dark:text-[#8ba6ff] hover:underline mr-4 inline-flex items-center gap-1"
                        >
                          <Edit2 size={15} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteModal({ isOpen: true, id: item.id, name: item.name })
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
          Showing {filteredData.length} of {data.length} skills
        </div>
      </div>

      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, id: null, name: '' })}
        onConfirm={handleDelete}
        title="Delete Skill"
        message={`Are you sure you want to delete "${deleteModal.name}"? This action cannot be undone.`}
        isLoading={isDeleting}
      />
    </div>
  );
}
