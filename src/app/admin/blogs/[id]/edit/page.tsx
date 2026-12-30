'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Header from '../../../components/Header';
import TagInput from '../../../components/TagInput';
import MarkdownEditor from '@/components/MarkdownEditor';
import { blogApi } from '@/lib/api';
import { ArrowLeft, Save } from 'lucide-react';

export default function EditBlogPage() {
  const router = useRouter();
  const params = useParams();
  const id = parseInt(params.id as string, 10);

  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    image: '',
    imageFile: null as File | null,
    author: '',
    category: '',
    tags: [] as string[],
    status: 'draft' as 'draft' | 'published',
    published_at: '',
    read_time: 5,
  });

  useEffect(() => {
    fetchBlog();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchBlog = async () => {
    try {
      const blog = await blogApi.getById(id);
      setFormData({
        title: blog.title,
        slug: blog.slug,
        excerpt: blog.excerpt || '',
        content: blog.content,
        image: blog.image || '',
        imageFile: null,
        author: blog.author,
        category: blog.category,
        tags: blog.tags || [],
        status: blog.status || 'draft',
        published_at: blog.published_at.split('T')[0],
        read_time: blog.read_time,
      });
    } catch (error) {
      console.error('Failed to fetch blog:', error);
      alert('Failed to load blog');
      router.push('/admin/blogs');
    } finally {
      setIsFetching(false);
    }
  };

  const handleSubmit = async (targetStatus: 'draft' | 'published') => {
    if (!formData.title || !formData.slug || !formData.content || !formData.category) {
      alert('Please fill in all required fields marked with *');
      return;
    }

    setIsLoading(true);

    try {
      let imageUrl = formData.image;

      if (formData.imageFile) {
        const uploadData = new FormData();
        uploadData.append('file', formData.imageFile);
        uploadData.append('bucket', 'blogs');

        const res = await fetch('/api/upload', {
          method: 'POST',
          body: uploadData,
        });

        const data = await res.json();
        if (!data.success) {
          throw new Error(data.error || 'Failed to upload image');
        }
        imageUrl = data.url;
      }

      const submitData = {
        title: formData.title,
        slug: formData.slug,
        excerpt: formData.excerpt,
        content: formData.content,
        image: imageUrl,
        author: formData.author,
        category: formData.category,
        tags: formData.tags,
        status: targetStatus,
        published_at: formData.published_at,
        read_time: formData.read_time,
      };

      await blogApi.update(id, submitData);
      router.push('/admin/blogs');
    } catch (error) {
      console.error('Failed to update blog:', error);
      alert('Failed to update blog');
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div>
        <Header title="Edit Blog" subtitle="Loading..." />
        <div className="p-4 md:p-8 max-w-4xl mx-auto">
          <div className="glass-panel rounded-3xl p-12 text-center text-sm text-[var(--text-muted)]">
            Loading blog...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header title="Edit Blog" subtitle={`Editing: ${formData.title}`} />

      <div className="p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] mb-6 transition-colors"
          >
            <ArrowLeft size={18} />
            <span>Back to Blogs</span>
          </button>

          <div className="glass-panel rounded-3xl p-6 md:p-8">
            <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, title: e.target.value }))
                  }
                  className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                  placeholder="Enter blog title"
                />
              </div>

              {/* Slug */}
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  Slug *
                </label>
                <input
                  type="text"
                  required
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, slug: e.target.value }))
                  }
                  className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                  placeholder="blog-url-slug"
                />
              </div>

              {/* Excerpt */}
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  Excerpt
                </label>
                <textarea
                  value={formData.excerpt}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, excerpt: e.target.value }))
                  }
                  rows={3}
                  className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                  placeholder="Short summary of the blog post"
                />
              </div>

              {/* Content */}
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  Content *
                </label>
                <MarkdownEditor
                  value={formData.content}
                  onChange={(content) => setFormData((prev) => ({ ...prev, content }))}
                  placeholder="Write your blog content here (supports Markdown)"
                />
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  Image Upload
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setFormData((prev) => ({ ...prev, imageFile: e.target.files![0] }));
                    }
                  }}
                  className="w-full px-3.5 py-2 glass-input rounded-xl text-sm file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-[#6b8af6]/15 file:text-[#4f6ef2] dark:file:text-[#a5b8ff] hover:file:bg-[#6b8af6]/25"
                />
                {formData.image && !formData.imageFile && (
                  <p className="mt-2 text-xs text-[var(--text-muted)]">
                    Current image URL: {formData.image}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Author */}
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                    Author *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.author}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, author: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                    Category *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, category: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                    placeholder="e.g., Technology, Career, Design"
                  />
                </div>

                {/* Published Date */}
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                    Published Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.published_at}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, published_at: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 glass-input rounded-xl text-sm dark:[color-scheme:dark]"
                  />
                </div>

                {/* Read Time */}
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                    Read Time (minutes) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.read_time}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        read_time: parseInt(e.target.value),
                      }))
                    }
                    className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                  />
                </div>
              </div>

              {/* Tags */}
              <TagInput
                label="Tags"
                value={formData.tags}
                onChange={(tags) => setFormData((prev) => ({ ...prev, tags }))}
                placeholder="Add tag (e.g., Web Development)"
              />

              {/* Actions */}
              <div className="flex flex-wrap gap-3 pt-6 border-t border-[var(--glass-border-outer)]">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="px-5 py-2.5 glass-button rounded-xl text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleSubmit('draft')}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium border border-[#6b8af6]/45 bg-[#6b8af6]/10 text-[#4f6ef2] dark:text-[#a5b8ff] hover:bg-[#6b8af6]/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleSubmit('published')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 glass-button-primary rounded-xl text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save size={18} />
                  <span>Publish</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
