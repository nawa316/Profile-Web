'use client';
import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import Header from '../../components/Header';
import { educationApi } from '@/lib/api';
import { ArrowLeft, Save } from 'lucide-react';

export default function EditEducationPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { register, handleSubmit, reset } = useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    educationApi.getById(parseInt(resolvedParams.id)).then((data) => {
      const formattedData = { ...data };
      if (formattedData.start_date) formattedData.start_date = formattedData.start_date.split('T')[0];
      if (formattedData.end_date) formattedData.end_date = formattedData.end_date.split('T')[0];
      reset(formattedData);
    });
  }, [resolvedParams.id, reset]);

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      if (data.start_date === '') data.start_date = null;
      if (data.end_date === '') data.end_date = null;
      await educationApi.update(parseInt(resolvedParams.id), data);
      router.push('/admin/educations');
    } catch (e: any) {
      alert('Failed to update: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Header title="Edit Education" subtitle="Update education" />
      <div className="p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] mb-6 transition-colors"
          >
            <ArrowLeft size={18} />
            <span>Back to Educations</span>
          </button>

          <div className="glass-panel rounded-3xl p-6 md:p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  Institution *
                </label>
                <input
                  type="text"
                  required
                  {...register('institution')}
                  className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                    Degree
                  </label>
                  <input
                    type="text"
                    {...register('degree')}
                    className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                    Major
                  </label>
                  <input
                    type="text"
                    {...register('major')}
                    className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    {...register('start_date')}
                    className="w-full px-4 py-2.5 glass-input rounded-xl text-sm dark:[color-scheme:dark]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                    End Date
                  </label>
                  <input
                    type="date"
                    {...register('end_date')}
                    className="w-full px-4 py-2.5 glass-input rounded-xl text-sm dark:[color-scheme:dark]"
                  />
                  <p className="text-xs text-[var(--text-muted)] mt-1.5">
                    Leave empty if ongoing
                  </p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  GPA
                </label>
                <input
                  type="text"
                  {...register('gpa')}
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
                  <span>{loading ? 'Saving...' : 'Update Education'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
