'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../../components/Header';
import { skillApi } from '@/lib/api';
import { ArrowLeft, Save } from 'lucide-react';

export default function CreateSkillPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    image: '',
    imageFile: null as File | null,
  });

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

      await skillApi.create(payload);
      router.push('/admin/skills');
    } catch (error: any) {
      console.error('Failed to create skill:', error);
      alert('Failed to create skill: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <Header title="Create Skill" subtitle="Add a new skill to your profile" />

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
                  Select a PNG, JPG, SVG, or WebP image to represent this skill.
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
                  <span>{isLoading ? 'Creating...' : 'Create Skill'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
