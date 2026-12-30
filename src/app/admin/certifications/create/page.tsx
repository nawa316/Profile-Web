'use client';
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../../components/Header';
import { certificationApi } from '@/lib/api';
import { ArrowLeft, Save, FileText, X } from 'lucide-react';

export default function CreateCertificationPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    issuer: '',
    date: '',
    expiry_date: '',
    description: '',
    credential_url: '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      if (selected.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (ev) => setFilePreview(ev.target?.result as string);
        reader.readAsDataURL(selected);
      } else {
        setFilePreview(null);
      }
    }
  };

  const removeFile = () => {
    setFile(null);
    setFilePreview(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let fileUrl = '';

      if (file) {
        const uploadData = new FormData();
        uploadData.append('file', file);
        uploadData.append('bucket', 'certifications');

        const res = await fetch('/api/upload', {
          method: 'POST',
          body: uploadData,
        });

        const data = await res.json();
        if (!data.success) {
          throw new Error(data.error || 'Failed to upload file');
        }
        fileUrl = data.url;
      }

      const payload = {
        name: formData.name,
        issuer: formData.issuer,
        date: formData.date,
        expiry_date: formData.expiry_date || null,
        description: formData.description || null,
        credential_url: formData.credential_url || null,
        file_url: fileUrl || null,
      };

      await certificationApi.create(payload);
      router.push('/admin/certifications');
    } catch (error: any) {
      console.error('Failed to create certification:', error);
      alert('Failed to create certification: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Header title="Create Certification" subtitle="Add a new certification" />
      <div className="p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] mb-6 transition-colors"
          >
            <ArrowLeft size={18} />
            <span>Back to Certifications</span>
          </button>

          <div className="glass-panel rounded-3xl p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  Certification Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                  placeholder="e.g., AWS Certified Solutions Architect"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  Issuer *
                </label>
                <input
                  type="text"
                  required
                  value={formData.issuer}
                  onChange={(e) => setFormData((prev) => ({ ...prev, issuer: e.target.value }))}
                  className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                  placeholder="e.g., Amazon Web Services"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                    Issue Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData((prev) => ({ ...prev, date: e.target.value }))}
                    className="w-full px-4 py-2.5 glass-input rounded-xl text-sm dark:[color-scheme:dark]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={formData.expiry_date}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, expiry_date: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 glass-input rounded-xl text-sm dark:[color-scheme:dark]"
                  />
                  <p className="mt-1.5 text-xs text-[var(--text-muted)]">
                    Leave empty if no expiry
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  Credential URL
                </label>
                <input
                  type="url"
                  value={formData.credential_url}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, credential_url: e.target.value }))
                  }
                  className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                  placeholder="https://www.credential-url.com/verify/..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  className="w-full px-4 py-2.5 glass-input rounded-xl text-sm"
                  rows={3}
                  placeholder="Brief description of the certification..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                  Certificate File
                </label>
                {filePreview ? (
                  <div className="relative inline-block">
                    <img
                      src={filePreview}
                      alt="Preview"
                      className="max-h-40 rounded-xl border border-[var(--glass-border-outer)]"
                    />
                    <button
                      type="button"
                      onClick={removeFile}
                      aria-label="Remove file"
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : file ? (
                  <div className="flex items-center gap-3 p-3 glass-pill-nested rounded-xl">
                    <FileText size={20} className="text-[var(--text-muted)] shrink-0" />
                    <span className="text-sm text-[var(--text-primary)] flex-1 truncate">
                      {file.name}
                    </span>
                    <button
                      type="button"
                      onClick={removeFile}
                      aria-label="Remove file"
                      className="text-red-500 dark:text-red-400 hover:text-red-600"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileChange}
                    className="w-full px-3.5 py-2 glass-input rounded-xl text-sm file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-[#6b8af6]/15 file:text-[#4f6ef2] dark:file:text-[#a5b8ff] hover:file:bg-[#6b8af6]/25"
                  />
                )}
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  Upload the certificate as an image (PNG, JPG) or PDF file.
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
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 glass-button-primary rounded-xl text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save size={18} />
                  <span>{loading ? 'Saving...' : 'Create Certification'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
