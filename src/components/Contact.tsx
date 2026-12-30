'use client';

import { FC, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLanguage } from '@/context/LanguageContext';
import { CheckCircle2, AlertCircle, Loader2, Send } from 'lucide-react';

export type FormData = {
  name: string;
  email: string;
  message: string;
};

const Contact: FC = () => {
  const { t } = useLanguage();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>();

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');

  async function onSubmit(data: FormData) {
    setStatus('loading');
    setFeedbackMessage('');
    try {
      const res = await fetch('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const response = await res.json();
      if (!res.ok) {
        throw new Error(response?.error || response?.message || 'Failed to send message');
      }
      setStatus('success');
      setFeedbackMessage(response?.message || 'Message sent successfully!');
      reset();
    } catch (err) {
      setStatus('error');
      setFeedbackMessage(
        err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      );
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full h-full" noValidate>
      {status === 'success' && (
        <div
          role="status"
          className="mb-5 flex items-start gap-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <p>{feedbackMessage}</p>
        </div>
      )}

      {status === 'error' && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-2xl border border-red-500/35 bg-red-500/15 px-4 py-3 text-sm text-red-700 dark:text-red-300"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>{feedbackMessage}</p>
        </div>
      )}

      <div className="mb-5">
        <label
          htmlFor="name"
          className="mb-2 block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider"
        >
          {t('form.name')}
        </label>
        <input
          id="name"
          type="text"
          placeholder={t('form.placeholder.name')}
          aria-invalid={!!errors.name}
          className={`w-full rounded-xl glass-input py-3 px-4 text-sm md:text-base ${
            errors.name ? 'border-red-500/60 focus:border-red-500' : ''
          }`}
          {...register('name', { required: true })}
        />
        {errors.name && (
          <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
            {t('form.placeholder.name')}
          </p>
        )}
      </div>

      <div className="mb-5">
        <label
          htmlFor="email"
          className="mb-2 block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider"
        >
          {t('form.email')}
        </label>
        <input
          id="email"
          type="email"
          placeholder={t('form.placeholder.email')}
          aria-invalid={!!errors.email}
          className={`w-full rounded-xl glass-input py-3 px-4 text-sm md:text-base ${
            errors.email ? 'border-red-500/60 focus:border-red-500' : ''
          }`}
          {...register('email', {
            required: true,
            pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
          })}
        />
        {errors.email && (
          <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
            {t('form.placeholder.email')}
          </p>
        )}
      </div>

      <div className="mb-6">
        <label
          htmlFor="message"
          className="mb-2 block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider"
        >
          {t('form.message')}
        </label>
        <textarea
          id="message"
          rows={5}
          placeholder={t('form.placeholder.message')}
          aria-invalid={!!errors.message}
          className={`w-full resize-none rounded-xl glass-input py-3 px-4 text-sm md:text-base ${
            errors.message ? 'border-red-500/60 focus:border-red-500' : ''
          }`}
          {...register('message', { required: true })}
        />
        {errors.message && (
          <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
            {t('form.placeholder.message')}
          </p>
        )}
      </div>

      <div>
        <button
          type="submit"
          disabled={status === 'loading'}
          aria-busy={status === 'loading'}
          className="w-full rounded-xl glass-button-primary py-3.5 px-8 text-sm md:text-base font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
        >
          {status === 'loading' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Sending...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>{t('btn.send')}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default Contact;
