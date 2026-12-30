'use client';
import React, { useEffect, useState } from 'react';
import { Download, Mail, Phone, Linkedin, MapPin, ArrowLeft, Printer } from 'lucide-react';
import Link from 'next/link';
import {
  profileApi,
  educationApi,
  certificationApi,
  achievementApi,
  experienceApi,
} from '@/lib/api';
import type { Profile, Education, Certification, Achievement, Experience } from '@/lib/types';
import { useLanguage, Translate } from '@/context/LanguageContext';

export default function CVPage() {
  const { t, language } = useLanguage();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [educations, setEducations] = useState<Education[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [organizations, setOrganizations] = useState<Experience[]>([]);
  const [volunteers, setVolunteers] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prof, edus, certs, achs, exps] = await Promise.all([
          profileApi.get(),
          educationApi.getAll(),
          certificationApi.getAll(),
          achievementApi.getAll(),
          experienceApi.getAll(),
        ]);

        if (prof) setProfile(prof);
        if (edus) setEducations(edus);
        if (certs) setCertifications(certs);
        if (achs) setAchievements(achs);

        if (exps) {
          setOrganizations(exps.filter((e) => e.type === 'organization' || e.type === 'work'));
          setVolunteers(exps.filter((e) => e.type === 'volunteer'));
        }
      } catch (error) {
        console.error('Error fetching CV data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-transparent px-4">
        <div className="glass-panel rounded-3xl px-8 py-6 flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-[#6b8af6] border-t-transparent animate-spin" />
          <div className="text-sm font-medium text-[var(--text-secondary)]">
            {t('Loading CV Data...')}
          </div>
        </div>
      </div>
    );
  }

  const formatYear = (dateStr: string | null) => {
    if (!dateStr) return t('Present');
    return new Date(dateStr).getFullYear().toString();
  };

  const formatMonthYear = (dateStr: string | null) => {
    if (!dateStr) return t('Present');
    const locale = language === 'id' ? 'id-ID' : language === 'de' ? 'de-DE' : 'en-US';
    return new Date(dateStr).toLocaleDateString(locale, { month: 'short', year: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-transparent text-[var(--text-primary)] py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Back Button (hidden in print) */}
        <div className="no-print mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 glass-pill px-4 py-2 rounded-full text-sm text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">{t('Back to Main Page')}</span>
          </Link>
        </div>

        {/* Header Card */}
        <div className="glass-panel cv-sheet rounded-2xl sm:rounded-3xl overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-[#6b8af6]/90 to-[#3c45b9]/95 px-5 sm:px-8 py-8 sm:py-11 text-white print:bg-none print:bg-white print:text-slate-900 print:border-b print:border-slate-300">
            <h1 className="dm_serif_text text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
              {profile?.name || 'Muhammad Ade Dzakwan'}
            </h1>
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-5 text-xs sm:text-sm text-white/90 print:text-slate-700 mb-6">
              <div className="flex items-center gap-2">
                <MapPin size={16} />
                <span>
                  <Translate text={profile?.location || 'Surabaya, Jawa Timur'} />
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={16} />
                <span>{profile?.phone || '0895-1360-1357'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={16} />
                <a
                  href={`mailto:${profile?.email || 'muhammadadedzakwan@gmail.com'}`}
                  className="hover:underline"
                >
                  {profile?.email || 'muhammadadedzakwan@gmail.com'}
                </a>
              </div>
              {profile?.linkedin && (
                <div className="flex items-center gap-2">
                  <Linkedin size={16} />
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {t('LinkedIn Profile')}
                  </a>
                </div>
              )}
            </div>

            <div className="no-print flex flex-wrap gap-3">
              <a
                href={profile?.cv_url || '/CV Muhammad Ade Dzakwan.pdf'}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-white/95 text-[#3c45b9] px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-sm sm:text-base font-semibold hover:bg-white transition-colors shadow-lg w-full sm:w-auto"
              >
                <Download size={18} />
                {t('Download CV (PDF)')}
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 border border-white/30 text-white px-5 py-2.5 sm:py-3 rounded-full text-sm sm:text-base font-semibold transition-colors cursor-pointer w-full sm:w-auto"
              >
                <Printer size={18} />
                Print CV
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="glass-panel cv-sheet rounded-2xl sm:rounded-3xl p-5 sm:p-7 md:p-9 space-y-7 sm:space-y-9">
          {/* About Section */}
          <section className="cv-print-section">
            <h2 className="dm_serif_text text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-3 sm:mb-4 border-b-2 border-[#6b8af6]/60 pb-2">
              {t('desc.title')}
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
              {profile?.about_text ? (
                <Translate text={profile.about_text} />
              ) : (
                t('cv.defaultBio')
              )}
            </p>
          </section>

          {/* Education Section */}
          {educations.length > 0 && (
            <section className="cv-print-section">
              <h2 className="dm_serif_text text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-3 sm:mb-4 border-b-2 border-[#6b8af6]/60 pb-2">
                {t('Education')}
              </h2>
              <div className="space-y-4">
                {educations.map((edu) => (
                  <div key={edu.id} className="border-l-4 border-[#6b8af6] pl-3.5 sm:pl-4">
                    <h3 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
                      <Translate text={edu.institution} />
                    </h3>
                    <p className="text-sm sm:text-base text-[var(--text-muted)] italic mb-2">
                      <Translate text={edu.degree} />{' '}
                      {edu.major && (
                        <>
                          - <Translate text={edu.major} />
                        </>
                      )}{' '}
                      ({formatMonthYear(edu.start_date)} – {formatMonthYear(edu.end_date)})
                    </p>
                    <ul className="list-disc list-inside text-sm sm:text-base text-[var(--text-secondary)] space-y-0.5">
                      {edu.gpa && (
                        <li>
                          {t('GPA / Grade')}: {edu.gpa}
                        </li>
                      )}
                      {edu.description && (
                        <li>
                          <Translate text={edu.description} />
                        </li>
                      )}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Certifications Section */}
          {certifications.length > 0 && (
            <section className="cv-print-section">
              <h2 className="dm_serif_text text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-3 sm:mb-4 border-b-2 border-[#6b8af6]/60 pb-2">
                {t('Licenses & Certifications')}
              </h2>
              <div className="space-y-3 sm:space-y-4">
                {certifications.map((cert) => (
                  <div key={cert.id} className="glass-pill-nested rounded-xl p-3.5 sm:p-4">
                    <h3 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] mb-1">
                      <Translate text={cert.name} /> — {formatYear(cert.date)}
                    </h3>
                    {cert.description && (
                      <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                        <Translate text={cert.description} />
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Organization & Work Experience Section */}
          {organizations.length > 0 && (
            <section className="cv-print-section">
              <h2 className="dm_serif_text text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-3 sm:mb-4 border-b-2 border-[#6b8af6]/60 pb-2">
                {t('Experiences')}
              </h2>
              <div className="space-y-5">
                {organizations.map((org) => (
                  <div key={org.id} className="border-l-4 border-emerald-500/80 pl-3.5 sm:pl-4">
                    <h3 className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
                      <Translate text={org.role} /> — <Translate text={org.organization} />
                    </h3>
                    <p className="text-[var(--text-muted)] text-xs sm:text-sm mb-2">
                      ({formatYear(org.start_date)}
                      {org.end_date ? ` - ${formatYear(org.end_date)}` : ` - ${t('Present')}`})
                    </p>
                    <div className="text-sm sm:text-base text-[var(--text-secondary)] space-y-1 mt-1 whitespace-pre-wrap leading-relaxed">
                      <Translate text={org.description} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Achievements Section */}
          {achievements.length > 0 && (
            <section className="cv-print-section">
              <h2 className="dm_serif_text text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-3 sm:mb-4 border-b-2 border-[#6b8af6]/60 pb-2">
                {t('Achievements')}
              </h2>
              <div className="space-y-2.5">
                {achievements.map((ach) => (
                  <div key={ach.id} className="flex items-start gap-3">
                    <div className="mt-2 w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" />
                    <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                      <span className="font-semibold text-[var(--text-primary)]">
                        <Translate text={ach.title} />
                      </span>{' '}
                      {ach.year ? `(${ach.year})` : ''}
                      {ach.description && (
                        <span className="block text-[var(--text-muted)] mt-1">
                          <Translate text={ach.description} />
                        </span>
                      )}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Volunteer Experience Section */}
          {volunteers.length > 0 && (
            <section className="cv-print-section">
              <h2 className="dm_serif_text text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-3 sm:mb-4 border-b-2 border-[#6b8af6]/60 pb-2">
                {t('Volunteer Experience')}
              </h2>
              <div className="space-y-2.5">
                {volunteers.map((vol) => (
                  <div key={vol.id} className="flex items-start gap-3">
                    <div className="mt-2 w-2 h-2 rounded-full bg-purple-500 flex-shrink-0" />
                    <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                      <span className="font-semibold text-[var(--text-primary)]">
                        <Translate text={vol.role} />
                      </span>{' '}
                      — <Translate text={vol.organization} /> ({formatYear(vol.start_date)})
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Footer Download Button (hidden in print) */}
        <div className="no-print mt-8 text-center">
          <a
            href={profile?.cv_url || '/CV Muhammad Ade Dzakwan.pdf'}
            download
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 glass-button-primary px-7 sm:px-8 py-3.5 rounded-full text-sm sm:text-base font-semibold w-full sm:w-auto"
          >
            <Download size={18} />
            {t('Download CV (PDF)')}
          </a>
        </div>
      </div>
    </div>
  );
}
