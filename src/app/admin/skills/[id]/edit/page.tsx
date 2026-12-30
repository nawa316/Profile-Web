'use client';

import { useState, useEffect, FormEvent } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Header from '../../../components/Header';
import { skillApi } from '@/lib/api';
import { ArrowLeft, Save } from 'lucide-react';

export default function EditSkillPage() {
  const router = useRouter();
  const params = useParams();
  const id = parseInt(params.id as string, 10);

  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    image: '',
    imageFile: null as File | null,
  });

  useEffect(() => {
    fetchSkill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchSkill = async () => {
    try {
      const skill = await skillApi.getById(id);
      setFormData({
        name: skill.name,
        category: skill.category || '',
        image: skill.image || '',
        imageFile: null,
      });
    } catch (error) {
      console.error('Failed to fetch skill:', error);
      alert('Failed to load skill data');
      router.push('/admin/skills');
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
        uploadData.append('bucket', 'skills');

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
        name: formData.name,
        category: formData.category || 'Other',
        image: imageUrl || null,
      };

      await skillApi.update(id, payload);
      router.push('/admin/skills');
    } catch (error: any) {
      console.error('Failed to update skill:', error);
      alert('Failed to update skill: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div>
        <Header title="Edit Skill" subtitle="Loading..." />
        <div className="p-4 md:p-8 max-w-xl mx-auto">
          <div className="glass-panel rounded-3xl p-12 text-center text-sm text-[var(--text-muted)]">
            Loading skill details...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header title="Edit Skill" subtitle={`Editing: ${formData.name}`} />

      <div className="p-4 md:p-8">
        <div className="max-w-xl mx-auto">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] mb-6 transition-colors"
          >
            <ArrowLeft size={18} />
            <span>Back to Skills</span>
          </button>

          <div className="glass-panel rounded-3xl p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  Skill Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                  placeholder="Enter skill name (e.g., React, TypeScript)"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  Category *
                </label>
                <select
                  required
                  value={formData.category}
                  onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
                  className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                >
                  <option
                    value=""
                    disabled
                    className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    Select category
                  </option>
                  <option
                    value="Frontend"
                    className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    Frontend
                  </option>
                  <option
                    value="Backend"
                    className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    Backend
                  </option>
                  <option
                    value="Database"
                    className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    Database
                  </option>
                  <option
                    value="Mobile"
                    className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    Mobile
                  </option>
                  <option
                    value="Tools"
                    className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    Tools
                  </option>
                  <option
                    value="Design"
                    className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    Design
                  </option>
                  <option
                    value="Other"
                    className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    Other
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  Skill Logo / Image
                </label>

                {formData.image && (
                  <div className="mb-3 flex items-center gap-3 p-3 glass-pill-nested rounded-xl max-w-xs">
                    <div className="w-12 h-12 rounded-lg bg-white/80 dark:bg-slate-800/80 border border-[var(--glass-border-outer)] flex items-center justify-center overflow-hidden p-1 shrink-0">
                      <img
                        src={formData.image}
                        alt="Current logo"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span className="text-xs text-[var(--text-muted)] truncate max-w-[180px]">
                      {formData.image.split('/').pop()}
                    </span>
                  </div>
                )}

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
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  Select a new image file only if you wish to change the current one.
                </p>
              </div>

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
                  <span>{isLoading ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
