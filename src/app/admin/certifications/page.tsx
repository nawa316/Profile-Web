'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../components/Header';
import DeleteModal from '../components/DeleteModal';
import { certificationApi } from '@/lib/api';
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  FileText,
  ExternalLink,
  BadgeCheck,
} from 'lucide-react';

export default function CertificationsPage() {
  const router = useRouter();
  const [data, setData] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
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
    fetchData();
  }, []);

  useEffect(() => {
    let filtered = data;
    if (searchTerm) {
      filtered = filtered.filter(
        (item) =>
          (item.name &&
            item.name.toString().toLowerCase().includes(searchTerm.toLowerCase())) ||
          (item.issuer &&
            item.issuer.toString().toLowerCase().includes(searchTerm.toLowerCase())) ||
          (item.description &&
            item.description.toString().toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    setFilteredData(filtered);
  }, [data, searchTerm]);

  const fetchData = async () => {
    try {
      const res = await certificationApi.getAll();
      setData(res);
      setFilteredData(res);
    } catch (error) {
      console.error('Failed to fetch:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.id) return;

    setIsDeleting(true);
    try {
      await certificationApi.delete(deleteModal.id);
      await fetchData();
      setDeleteModal({ isOpen: false, id: null, title: '' });
    } catch (error) {
      console.error('Failed to delete:', error);
      alert('Failed to delete item');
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

  return (
    <div>
      <Header title="Certifications" subtitle="Manage your certifications" />

      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        <div className="mb-6 flex flex-col md:flex-row gap-3 md:gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
            />
            <input
              type="text"
              placeholder="Search certifications..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 glass-input rounded-xl text-sm"
            />
          </div>

          <button
            type="button"
            onClick={() => router.push('/admin/certifications/create')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 glass-button-primary rounded-xl text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
          >
            <Plus size={18} />
            <span>New Certification</span>
          </button>
        </div>

        <div className="glass-panel rounded-2xl overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-sm text-[var(--text-muted)]">
              Loading certifications...
            </div>
          ) : filteredData.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-12 h-12 rounded-2xl glass-pill-nested flex items-center justify-center mx-auto mb-3 text-[var(--text-muted)]">
                <BadgeCheck size={22} />
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {searchTerm ? 'No items found matching your search' : 'No certifications yet'}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {searchTerm
                  ? 'Try adjusting your search query.'
                  : 'Add your first certification to showcase your credentials.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[var(--glass-bg-subtle)] border-b border-[var(--glass-border-outer)]">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      Certification Name
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      Issuer
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      File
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
                        <p className="font-semibold text-sm text-[var(--text-primary)]">
                          {item.name}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-sm text-[var(--text-secondary)]">
                        {item.issuer}
                      </td>
                      <td className="px-6 py-4 text-sm text-[var(--text-muted)] whitespace-nowrap">
                        {formatDate(item.date)}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {item.file_url ? (
                          <a
                            href={item.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#4f6ef2] dark:text-[#8ba6ff] hover:underline"
                          >
                            {item.file_url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                              <img
                                src={item.file_url}
                                alt="Thumb"
                                className="w-8 h-8 rounded-lg object-cover border border-[var(--glass-border-outer)]"
                              />
                            ) : (
                              <>
                                <FileText size={16} />
                                <ExternalLink size={12} />
                              </>
                            )}
                          </a>
                        ) : (
                          <span className="text-[var(--text-muted)]">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right text-sm font-medium whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => router.push(`/admin/certifications/${item.id}`)}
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
                              id: item.id,
                              title: item.name || 'Item',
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
          Showing {filteredData.length} of {data.length} items
        </div>
      </div>

      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, id: null, title: '' })}
        onConfirm={handleDelete}
        title="Delete Certification"
        message={`Are you sure you want to delete "${deleteModal.title}"? This action cannot be undone.`}
        isLoading={isDeleting}
      />
    </div>
  );
}
