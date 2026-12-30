'use client';

import { useState, useEffect, FormEvent } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Header from '../../../components/Header';
import TagInput from '../../../components/TagInput';
import { portfolioApi } from '@/lib/api';
import { ArrowLeft, Save } from 'lucide-react';

export default function EditPortfolioPage() {
  const router = useRouter();
  const params = useParams();
  const id = parseInt(params.id as string, 10);

  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image: '',
    imageFile: null as File | null,
    technologies: [] as string[],
    category: '',
    link: '',
    github: '',
  });

  useEffect(() => {
    fetchPortfolio();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchPortfolio = async () => {
    try {
      const portfolio = await portfolioApi.getById(id);
      setFormData({
        title: portfolio.title,
        description: portfolio.description,
        image: portfolio.image || '',
        imageFile: null,
        technologies: portfolio.technologies || [],
        category: portfolio.category,
        link: portfolio.link || '',
        github: portfolio.github || '',
      });
    } catch (error) {
      console.error('Failed to fetch portfolio:', error);
      alert('Failed to load portfolio');
      router.push('/admin/portfolios');
    } finally {
      setIsFetching(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      let imageUrl = formData.image;

      if (formData.imageFile) {
        const uploadData = new FormData();
        uploadData.append('file', formData.imageFile);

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

      const payload = {
        title: formData.title,
        description: formData.description,
        image: imageUrl,
        technologies: formData.technologies,
        category: formData.category,
        link: formData.link,
        github: formData.github,
      };

      await portfolioApi.update(id, payload);
      router.push('/admin/portfolios');
    } catch (error) {
      console.error('Failed to update portfolio:', error);
      alert('Failed to update portfolio');
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div>
        <Header title="Edit Portfolio" subtitle="Loading..." />
        <div className="p-4 md:p-8 max-w-4xl mx-auto">
          <div className="glass-panel rounded-3xl p-12 text-center text-sm text-[var(--text-muted)]">
            Loading portfolio...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header title="Edit Portfolio" subtitle={`Editing: ${formData.title}`} />

      <div className="p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] mb-6 transition-colors"
          >
            <ArrowLeft size={18} />
            <span>Back to Portfolios</span>
          </button>

          <div className="glass-panel rounded-3xl p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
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
                  placeholder="Enter project title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  Description *
                </label>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  rows={5}
                  className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                  placeholder="Describe your project"
                />
              </div>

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
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                    Category *
                  </label>
                  <select
                    required
                    value={formData.category}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, category: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                  >
                    <option value="" disabled className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                      Select category
                    </option>
                    <option value="web" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                      Web
                    </option>
                    <option value="desktop" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                      Desktop
                    </option>
                    <option value="mobile" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                      Mobile
                    </option>
                    <option value="other" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                      Other
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                    Project Link
                  </label>
                  <input
                    type="url"
                    value={formData.link}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, link: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                    placeholder="https://project-demo.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  GitHub Repository
                </label>
                <input
                  type="url"
                  value={formData.github}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, github: e.target.value }))
                  }
                  className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                  placeholder="https://github.com/username/repo"
                />
              </div>

              <TagInput
                label="Technologies/Tools Used"
                value={formData.technologies}
                onChange={(technologies) =>
                  setFormData((prev) => ({ ...prev, technologies }))
                }
                placeholder="Add technology (e.g., Next.js, TypeScript)"
              />

              <div className="flex flex-wrap gap-3 pt-6 border-t border-[var(--glass-border-outer)]">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="px-5 py-2.5 glass-button rounded-xl text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 glass-button-primary rounded-xl text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save size={18} />
                  <span>{isLoading ? 'Updating...' : 'Update Portfolio'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
