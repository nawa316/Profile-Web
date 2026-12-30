'use client';
import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import Header from '../../components/Header';
import { achievementApi } from '@/lib/api';
import { ArrowLeft, Save } from 'lucide-react';

export default function EditAchievementPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { register, handleSubmit, reset } = useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    achievementApi.getById(parseInt(resolvedParams.id)).then((data) => {
      reset(data);
    });
  }, [resolvedParams.id, reset]);

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      await achievementApi.update(parseInt(resolvedParams.id), {
        ...data,
        year: parseInt(data.year, 10),
      });
      router.push('/admin/achievements');
    } catch (e: any) {
      alert('Failed to update: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Header title="Edit Achievement" subtitle="Update achievement" />
      <div className="p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] mb-6 transition-colors"
          >
            <ArrowLeft size={18} />
            <span>Back to Achievements</span>
          </button>

          <div className="glass-panel rounded-3xl p-6 md:p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  {...register('title')}
                  className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  Year *
                </label>
                <input
                  type="number"
                  required
                  {...register('year')}
                  className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  Description
                </label>
                <textarea
                  {...register('description')}
                  className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                  rows={4}
                />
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
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 glass-button-primary rounded-xl text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save size={18} />
                  <span>{loading ? 'Saving...' : 'Update Achievement'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
