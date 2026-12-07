'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, FolderKanban } from 'lucide-react';
import { projectApi } from '@/lib/api';
import type { PMProjectDetail } from '@/lib/types';
import ProjectWorkspace from '../components/ProjectWorkspace';
import '../ghp.css';

export default function AdminProjectDetailPage() {
  const params = useParams();
  const id = Number(params?.id);

  const [detail, setDetail] = useState<PMProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id || isNaN(id)) {
      setError('Invalid project ID');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    projectApi
      .getById(id)
      .then((data) => {
        if (!cancelled) setDetail(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || 'Failed to load project');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="ghp-root h-screen flex flex-col items-center justify-center gap-3">
        <FolderKanban size={28} className="animate-pulse" style={{ color: 'var(--ghp-accent)' }} />
        <p className="text-sm ghp-text-muted">Loading project workspace...</p>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="ghp-root h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-base font-semibold ghp-text">{error || 'Project not found'}</p>
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium ghp-btn"
        >
          <ArrowLeft size={15} /> Back to Projects
        </Link>
      </div>
    );
  }

  return <ProjectWorkspace initialDetail={detail} />;
}
