'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Header from '../components/Header';
import { profileApi } from '@/lib/api';
import type { UpdateProfileInput } from '@/lib/types';
import { Save, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';

export default function ProfileAdminPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<UpdateProfileInput>();

  const currentCvUrl = watch('cv_url');
  const currentPhotoUrl = watch('photo_url');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const data = await profileApi.get();
      if (data) {
        reset(data);
      }
    } catch (error) {
      console.error('Failed to fetch profile', error);
      setStatusMessage({ type: 'error', text: 'Failed to load profile data.' });
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: UpdateProfileInput) => {
    setIsSaving(true);
    setStatusMessage(null);
    try {
      if (cvFile) {
        const uploadData = new FormData();
        uploadData.append('file', cvFile);
        uploadData.append('bucket', 'portfolios');

        const res = await fetch('/api/upload', {
          method: 'POST',
          body: uploadData,
        });

        const uploadResult = await res.json();
        if (!uploadResult.success) {
          throw new Error(uploadResult.error || 'Failed to upload CV');
        }
        data.cv_url = uploadResult.url;
      }

      if (photoFile) {
        const uploadPhotoData = new FormData();
        uploadPhotoData.append('file', photoFile);
        uploadPhotoData.append('bucket', 'portfolios');

        const photoRes = await fetch('/api/upload', {
          method: 'POST',
          body: uploadPhotoData,
        });

        const photoUploadResult = await photoRes.json();
        if (!photoUploadResult.success) {
          throw new Error(photoUploadResult.error || 'Failed to upload Profile Photo');
        }
        data.photo_url = photoUploadResult.url;
      }

      await profileApi.update(data);
      setStatusMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (error) {
      console.error('Failed to update profile', error);
      setStatusMessage({ type: 'error', text: 'Failed to update profile. Please try again.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <Header
        title="Profile Settings"
        subtitle="Manage your personal information, links, and about bio."
      />

      <div className="p-4 md:p-8 max-w-4xl mx-auto">
        {isLoading ? (
          <div className="glass-panel rounded-3xl p-8 space-y-4 animate-pulse">
            <div className="h-6 w-1/3 rounded-lg bg-slate-300/40 dark:bg-slate-700/40" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-11 rounded-xl bg-slate-300/40 dark:bg-slate-700/40"
                />
              ))}
            </div>
            <div className="h-28 rounded-xl bg-slate-300/40 dark:bg-slate-700/40" />
          </div>
        ) : (
          <div className="space-y-6">
            {statusMessage && (
              <div
                className={`glass-card rounded-2xl px-5 py-4 flex items-center gap-3 text-sm font-medium ${
                  statusMessage.type === 'success'
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-red-500/35 bg-red-500/10 text-red-700 dark:text-red-300'
                }`}
              >
                {statusMessage.type === 'success' ? (
                  <CheckCircle2 size={18} className="shrink-0" />
                ) : (
                  <AlertCircle size={18} className="shrink-0" />
                )}
                <span>{statusMessage.text}</span>
              </div>
            )}

            <div className="glass-panel rounded-3xl overflow-hidden">
              <form
                className="p-6 md:p-8 space-y-6"
                onSubmit={handleSubmit(onSubmit)}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--glass-border-outer)]">
                  <div>
                    <h2 className="text-xl font-bold text-[var(--text-primary)] dm_serif_text">
                      Personal Details
                    </h2>
                    <p className="text-xs md:text-sm text-[var(--text-muted)] mt-0.5">
                      Displayed across your public portfolio, About page, and CV.
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center justify-center gap-2 glass-button-primary px-5 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
                  >
                    <Save size={18} />
                    <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                      Name *
                    </label>
                    <input
                      {...register('name', { required: 'Name is required' })}
                      className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                    />
                    {errors.name && (
                      <p className="text-red-500 dark:text-red-400 text-xs mt-1.5">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                      Tagline / Title
                    </label>
                    <input
                      {...register('tagline')}
                      className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                      Email
                    </label>
                    <input
                      {...register('email')}
                      className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                      Phone
                    </label>
                    <input
                      {...register('phone')}
                      className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                      Location
                    </label>
                    <input
                      {...register('location')}
                      className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                      GitHub URL
                    </label>
                    <input
                      {...register('github')}
                      className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                      LinkedIn URL
                    </label>
                    <input
                      {...register('linkedin')}
                      className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                      CV PDF Upload
                    </label>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setCvFile(e.target.files[0]);
                        }
                      }}
                      className="w-full px-3.5 py-2 glass-input rounded-xl text-sm file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-[#6b8af6]/15 file:text-[#4f6ef2] dark:file:text-[#a5b8ff] hover:file:bg-[#6b8af6]/25"
                    />
                    {currentCvUrl && !cvFile && (
                      <p className="mt-2 text-xs text-[var(--text-muted)]">
                        Current CV:{' '}
                        <a
                          href={currentCvUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[var(--accent-primary)] hover:underline"
                        >
                          View File <ExternalLink size={12} />
                        </a>
                      </p>
                    )}
                    {cvFile && (
                      <p className="mt-2 text-xs text-[var(--text-muted)]">
                        Selected file: {cvFile.name}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                      Profile Photo Upload
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setPhotoFile(e.target.files[0]);
                        }
                      }}
                      className="w-full px-3.5 py-2 glass-input rounded-xl text-sm file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-[#6b8af6]/15 file:text-[#4f6ef2] dark:file:text-[#a5b8ff] hover:file:bg-[#6b8af6]/25"
                    />
                    {currentPhotoUrl && !photoFile && (
                      <p className="mt-2 text-xs text-[var(--text-muted)]">
                        Current Photo:{' '}
                        <a
                          href={currentPhotoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[var(--accent-primary)] hover:underline"
                        >
                          View Image <ExternalLink size={12} />
                        </a>
                      </p>
                    )}
                    {photoFile && (
                      <p className="mt-2 text-xs text-[var(--text-muted)]">
                        Selected file: {photoFile.name}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                      About Text
                    </label>
                    <textarea
                      {...register('about_text')}
                      rows={5}
                      className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                    />
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
