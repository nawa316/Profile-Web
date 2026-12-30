'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../components/Header';
import DeleteModal from '../components/DeleteModal';
import { blogApi } from '@/lib/api';
import { Plus, Edit2, Trash2, Search, Filter, FileText } from 'lucide-react';

export default function BlogsPage() {
  const router = useRouter();
  const [blogs, setBlogs] = useState<any[]>([]);
  const [filteredBlogs, setFilteredBlogs] = useState<any[]>([]);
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
    fetchBlogs();
    fetchCategories();
  }, []);

  useEffect(() => {
    let filtered = blogs;

    if (searchTerm) {
      filtered = filtered.filter(
        (blog) =>
          blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          blog.excerpt?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter((blog) => blog.category === selectedCategory);
    }

    setFilteredBlogs(filtered);
  }, [blogs, searchTerm, selectedCategory]);

  const fetchBlogs = async () => {
    try {
      const data = await blogApi.getAll('all');
      setBlogs(data);
      setFilteredBlogs(data);
    } catch (error) {
      console.error('Failed to fetch blogs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await blogApi.getCategories('all');
      setCategories(data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.id) return;

    setIsDeleting(true);
    try {
      await blogApi.delete(deleteModal.id);
      await fetchBlogs();
      setDeleteModal({ isOpen: false, id: null, title: '' });
    } catch (error) {
      console.error('Failed to delete blog:', error);
      alert('Failed to delete blog');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div>
      <Header title="Blogs" subtitle="Manage your blog posts" />

      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        {/* Actions Bar */}
        <div className="mb-6 flex flex-col md:flex-row gap-3 md:gap-4 justify-between">
          <div className="flex-1 flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
              />
              <input
                type="text"
                placeholder="Search blogs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 glass-input rounded-xl text-sm"
              />
            </div>

            {/* Category Filter */}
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
            onClick={() => router.push('/admin/blogs/create')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 glass-button-primary rounded-xl text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
          >
            <Plus size={18} />
            <span>New Blog</span>
          </button>
        </div>

        {/* Table */}
        <div className="glass-panel rounded-2xl overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-sm text-[var(--text-muted)]">
              Loading blogs...
            </div>
          ) : filteredBlogs.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-12 h-12 rounded-2xl glass-pill-nested flex items-center justify-center mx-auto mb-3 text-[var(--text-muted)]">
                <FileText size={22} />
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {searchTerm || selectedCategory
                  ? 'No blogs found matching your filters'
                  : 'No blogs yet'}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {searchTerm || selectedCategory
                  ? 'Try adjusting your search or category filter.'
                  : 'Create your first blog post to get started.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[var(--glass-bg-subtle)] border-b border-[var(--glass-border-outer)]">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      Title
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      Author
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      Published
                    </th>
                    <th className="px-6 py-3.5 text-right text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--glass-border-outer)]">
                  {filteredBlogs.map((blog) => (
                    <tr
                      key={blog.id}
                      className="hover:bg-[var(--glass-bg-subtle)] transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-sm text-[var(--text-primary)]">
                            {blog.title}
                          </p>
                          {blog.excerpt && (
                            <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-1">
                              {blog.excerpt}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#6b8af6]/15 text-[#4f6ef2] dark:text-[#a5b8ff] border border-[#6b8af6]/30">
                          {blog.category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                            blog.status === 'draft'
                              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                          }`}
                        >
                          {blog.status === 'draft' ? 'Draft' : 'Published'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-[var(--text-secondary)]">
                        {blog.author}
                      </td>
                      <td className="px-6 py-4 text-sm text-[var(--text-muted)]">
                        {formatDate(blog.published_at)}
                      </td>
                      <td className="px-6 py-4 text-right text-sm font-medium whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => router.push(`/admin/blogs/${blog.id}/edit`)}
                          className="text-[#4f6ef2] dark:text-[#8ba6ff] hover:underline mr-4 inline-flex items-center gap-1"
                        >
                          <Edit2 size={15} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteModal({ isOpen: true, id: blog.id, title: blog.title })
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

        {/* Stats */}
        <div className="mt-4 text-xs text-[var(--text-muted)]">
          Showing {filteredBlogs.length} of {blogs.length} blogs
        </div>
      </div>

      {/* Delete Modal */}
      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, id: null, title: '' })}
        onConfirm={handleDelete}
        title="Delete Blog"
        message={`Are you sure you want to delete "${deleteModal.title}"? This action cannot be undone.`}
        isLoading={isDeleting}
      />
    </div>
  );
}
