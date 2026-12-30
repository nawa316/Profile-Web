"use client";
import React, { useEffect, useState } from "react";
import { profileApi, skillApi, certificationApi } from "@/lib/api";
import type { Profile, Skill, Certification } from "@/lib/types";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import ProfileCard from "@/components/ProfileCard";
import GitHubProgress from "@/components/GitHubProgress";
import {
  Code2,
  Laptop,
  Palette,
  Terminal,
  Database,
  Award,
  ExternalLink,
  FileText,
  Calendar,
} from "lucide-react";
import { useLanguage, Translate } from "@/context/LanguageContext";
import { ProfileCardSkeleton } from "@/components/Skeleton";

export default function AboutPage() {
  const { t } = useLanguage();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profData, skillsData, certsData] = await Promise.all([
          profileApi.get(),
          skillApi.getAll(),
          certificationApi.getAll(),
        ]);
        if (profData) setProfile(profData);
        if (skillsData) setSkills(skillsData);
        if (certsData) setCertifications(certsData);
      } catch (error) {
        console.error("Failed to fetch data", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const getIconForSkill = (skill: string) => {
    const lower = skill.toLowerCase();
    if (
      lower.includes("react") ||
      lower.includes("next") ||
      lower.includes("vue") ||
      lower.includes("tailwind") ||
      lower.includes("css") ||
      lower.includes("html")
    )
      return <Laptop className="w-5 h-5 text-[var(--accent-primary)]" />;
    if (
      lower.includes("node") ||
      lower.includes("express") ||
      lower.includes("sql") ||
      lower.includes("database") ||
      lower.includes("mongo") ||
      lower.includes("postgre") ||
      lower.includes("supa")
    )
      return <Database className="w-5 h-5 text-[var(--accent-primary)]" />;
    if (lower.includes("git") || lower.includes("docker") || lower.includes("linux"))
      return <Terminal className="w-5 h-5 text-[var(--accent-primary)]" />;
    if (lower.includes("figma") || lower.includes("ui") || lower.includes("ux") || lower.includes("design"))
      return <Palette className="w-5 h-5 text-[var(--accent-primary)]" />;
    return <Code2 className="w-5 h-5 text-[var(--accent-primary)]" />;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
    });
  };

  const isExpired = (expiryDate: string | null) => {
    if (!expiryDate) return false;
    return new Date(expiryDate) < new Date();
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <div className="min-h-screen bg-transparent text-[var(--text-primary)]">
      <Navbar />

      {/* Hero / Header */}
      <div className="pt-32 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="flex flex-col md:flex-row items-center gap-10 md:gap-14"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
          >
            {/* ProfileCard (hanging ID card) */}
            <motion.div
              variants={itemVariants}
              className="w-full md:w-1/3 flex justify-center items-start pt-4"
            >
              {isLoading ? (
                <ProfileCardSkeleton />
              ) : (
                <ProfileCard photoUrl={profile?.photo_url} name="Awan" />
              )}
            </motion.div>

            {/* Bio Glass Panel */}
            <motion.div
              variants={itemVariants}
              className="w-full md:w-2/3 glass-panel rounded-3xl p-7 md:p-10 text-center md:text-left"
            >
              <h1 className="dm_serif_text text-4xl md:text-6xl text-[var(--text-primary)] mb-2">
                {t("section.about")}
              </h1>
              <div className="w-16 h-1 bg-[#6b8af6] rounded-full mb-5 mx-auto md:mx-0" />
              <p className="text-[var(--accent-deep)] dark:text-[#a5b8ff] text-lg font-semibold mb-5">
                {profile?.tagline ? <Translate text={profile.tagline} /> : t("hero.tagline")}
              </p>
              <div className="space-y-4 text-[var(--text-secondary)] text-base md:text-lg leading-relaxed whitespace-pre-wrap">
                {profile?.about_text ? (
                  <p>
                    <Translate text={profile.about_text} />
                  </p>
                ) : (
                  <>
                    <p>{t("about.desc1")}</p>
                    <p>{t("about.desc2")}</p>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* GitHub Progress & Activity Section */}
      <GitHubProgress username={profile?.github || "nawa316"} />

      {/* Skills Section */}
      <div className="py-16 px-4 bg-transparent">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="dm_serif_text text-3xl md:text-5xl text-[var(--text-primary)]">
              {t("about.keahlian")}
            </h2>
            <div className="w-12 h-1 bg-[#6b8af6] mx-auto mt-3 rounded-full" />
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="glass-card rounded-2xl p-5 animate-pulse">
                  <div className="w-12 h-12 bg-slate-300/50 dark:bg-slate-700/50 rounded-xl mx-auto mb-3" />
                  <div className="h-4 bg-slate-300/50 dark:bg-slate-700/50 rounded w-3/4 mx-auto" />
                  <div className="h-3 bg-slate-300/45 dark:bg-slate-700/45 rounded w-1/2 mx-auto mt-2" />
                </div>
              ))
            ) : skills.length > 0 ? (
              skills.map((skill, index) => (
                <motion.div
                  key={skill.id}
                  className="glass-card-interactive rounded-2xl p-5 group flex flex-col items-center justify-center text-center cursor-default"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: (index % 10) * 0.05 }}
                >
                  <div className="bg-[#6b8af6]/15 border border-[#6b8af6]/25 w-12 h-12 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300 p-2 overflow-hidden">
                    {skill.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={skill.image}
                        alt={skill.name}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      getIconForSkill(skill.name)
                    )}
                  </div>
                  <h3 className="text-sm md:text-base font-semibold text-[var(--text-primary)]">
                    {skill.name}
                  </h3>
                  {skill.category && (
                    <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-medium mt-1">
                      {skill.category}
                    </span>
                  )}
                </motion.div>
              ))
            ) : (
              <div className="col-span-full glass-panel rounded-3xl py-12 px-6 text-center">
                <p className="text-[var(--text-muted)]">{t("portfolio.notFound")}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Certifications Section */}
      {certifications.length > 0 && (
        <div className="py-16 pb-24 px-4 bg-transparent">
          <div className="max-w-6xl mx-auto">
            <motion.div
              className="text-center mb-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="dm_serif_text text-3xl md:text-5xl text-[var(--text-primary)]">
                {t("about.sertifikasi")}
              </h2>
              <div className="w-12 h-1 bg-[#6b8af6] mx-auto mt-3 rounded-full" />
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {certifications.map((cert, index) => (
                <motion.div
                  key={cert.id}
                  className="glass-card-interactive rounded-2xl p-6 group"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: (index % 6) * 0.08 }}
                >
                  <div className="flex items-start gap-4">
                    <div className="bg-[#6b8af6]/15 border border-[#6b8af6]/25 w-12 h-12 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300">
                      <Award className="w-6 h-6 text-[var(--accent-primary)]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-[var(--text-primary)] text-base leading-tight mb-1">
                        <Translate text={cert.name} />
                      </h3>
                      <p className="text-sm text-[var(--accent-deep)] dark:text-[#a5b8ff] font-medium mb-2">
                        <Translate text={cert.issuer} />
                      </p>
                      <div className="flex items-center gap-3 text-xs text-[var(--text-muted)] mb-2 flex-wrap">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(cert.date)}
                        </span>
                        {cert.expiry_date && (
                          <span
                            className={`inline-flex items-center gap-1 ${
                              isExpired(cert.expiry_date)
                                ? "text-red-600 dark:text-red-400"
                                : "text-[var(--text-muted)]"
                            }`}
                          >
                            - {formatDate(cert.expiry_date)}
                            {isExpired(cert.expiry_date) && " (Expired)"}
                          </span>
                        )}
                      </div>
                      {cert.description && (
                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-3">
                          <Translate text={cert.description} />
                        </p>
                      )}
                      <div className="flex items-center gap-3 flex-wrap pt-2 border-t border-[var(--glass-border-outer)]">
                        {cert.credential_url && (
                          <a
                            href={cert.credential_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-[var(--accent-deep)] dark:text-[#a5b8ff] hover:text-[var(--accent-primary)] font-semibold transition-colors"
                          >
                            <ExternalLink className="w-3 h-3" />
                            {t("about.viewCredential")}
                          </a>
                        )}
                        {cert.file_url && (
                          <a
                            href={cert.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-[var(--accent-deep)] dark:text-[#a5b8ff] hover:text-[var(--accent-primary)] font-semibold transition-colors"
                          >
                            <FileText className="w-3 h-3" />
                            {cert.file_url.match(/\.(jpg|jpeg|png|gif|webp)$/i)
                              ? t("about.viewImage")
                              : t("about.viewPdf")}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
