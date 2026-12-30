"use client";
import React, { useEffect, useState, use } from "react";
import { experienceApi } from "@/lib/api";
import type { Experience } from "@/lib/types";
import Navbar from "@/components/Navbar";
import { FaCalendar, FaMapMarkerAlt, FaArrowLeft } from "react-icons/fa";
import Link from "next/link";
import Image from "next/image";
import { useLanguage, Translate } from "@/context/LanguageContext";
import ImageModal from "@/components/ImageModal";

export default function ExperienceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { t, language } = useLanguage();
  const unwrappedParams = use(params);
  const [experience, setExperience] = useState<Experience | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = (imageUrl: string) => {
    setSelectedImage(imageUrl);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  useEffect(() => {
    const fetchExperience = async () => {
      try {
        const data = await experienceApi.getById(parseInt(unwrappedParams.id, 10));
        setExperience(data);
      } catch (error) {
        console.error("Failed to fetch experience:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchExperience();
  }, [unwrappedParams.id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center">
        <div className="glass-panel rounded-3xl px-8 py-6 flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-[#6b8af6] border-t-transparent animate-spin" />
          <p className="text-[var(--text-secondary)] text-sm font-medium">{t("loading.data")}</p>
        </div>
      </div>
    );
  }

  if (!experience) {
    return (
      <div className="min-h-screen bg-transparent flex flex-col items-center justify-center px-4">
        <div className="glass-panel rounded-3xl p-10 text-center max-w-md w-full flex flex-col items-center gap-5">
          <p className="text-[var(--text-primary)] text-2xl font-semibold">
            {t("experience.notFound")}
          </p>
          <Link
            href="/experience"
            className="px-6 py-3 glass-button-primary rounded-full font-medium"
          >
            {t("btn.backToExperience") || t("Back to Experience")}
          </Link>
        </div>
      </div>
    );
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const locale = language === "id" ? "id-ID" : language === "de" ? "de-DE" : "en-US";
    return date.toLocaleDateString(locale, { year: "numeric", month: "long" });
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "organization":
        return "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30";
      case "work":
        return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30";
      case "volunteer":
        return "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30";
      default:
        return "bg-slate-500/15 text-[var(--text-secondary)] border-[var(--glass-border-outer)]";
    }
  };

  return (
    <>
      <div className="min-h-screen bg-transparent text-[var(--text-primary)] pt-28 pb-24">
        <Navbar />

        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
          {/* Back Button */}
          <Link
            href="/experience"
            className="inline-flex items-center gap-2 glass-pill px-4 py-2 rounded-full text-sm text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors mb-8 group"
          >
            <FaArrowLeft className="group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">{t("Back to Experience")}</span>
          </Link>

          {/* Header */}
          <header className="mb-8 glass-panel p-6 md:p-9 rounded-3xl">
            <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
              {/* Main Image */}
              <div className="w-32 h-32 md:w-44 md:h-44 rounded-2xl bg-white/90 border border-[var(--glass-border)] p-4 flex items-center justify-center flex-shrink-0 shadow-sm">
                {experience.image ? (
                  <div
                    className="relative w-full h-full cursor-pointer group"
                    onClick={() => openModal(experience.image!)}
                  >
                    <Image
                      src={experience.image}
                      alt={experience.organization}
                      fill
                      className="object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/15 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg flex items-center justify-center">
                      <span className="text-white text-xs font-medium bg-black/60 px-2.5 py-1 rounded-full">
                        {t("Enlarge")}
                      </span>
                    </div>
                  </div>
                ) : (
                  <span className="text-[#3c45b9] text-6xl font-bold">
                    {experience.organization.charAt(0)}
                  </span>
                )}
              </div>

              <div className="flex-grow">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <span
                    className={`px-3.5 py-1 border rounded-full text-xs font-semibold ${getTypeColor(
                      experience.type
                    )}`}
                  >
                    {t(experience.type)}
                  </span>

                  <span className="flex items-center gap-1.5 text-[var(--text-muted)] text-sm font-medium">
                    <FaCalendar className="text-[var(--accent-primary)]" />
                    {formatDate(experience.start_date)} -{" "}
                    {experience.end_date ? formatDate(experience.end_date) : t("Present")}
                  </span>

                  {experience.location && (
                    <span className="flex items-center gap-1.5 text-[var(--text-muted)] text-sm font-medium">
                      <FaMapMarkerAlt className="text-[var(--accent-primary)]" />
                      <Translate text={experience.location} />
                    </span>
                  )}
                </div>

                <h1 className="dm_serif_text text-3xl md:text-5xl text-[var(--text-primary)] mb-2 leading-tight">
                  <Translate text={experience.organization} />
                </h1>

                <h2 className="text-xl md:text-2xl text-[var(--accent-deep)] dark:text-[#a5b8ff] font-medium mb-5">
                  <Translate text={experience.role} />
                </h2>

                <p className="text-[var(--text-secondary)] text-base md:text-lg leading-relaxed max-w-3xl whitespace-pre-wrap">
                  <Translate text={experience.description} />
                </p>
              </div>
            </div>
          </header>

          {/* Skills Section */}
          {experience.skills && experience.skills.length > 0 && (
            <div className="mb-8 glass-panel p-6 md:p-8 rounded-3xl">
              <h3 className="text-2xl dm_serif_text text-[var(--text-primary)] mb-5">
                {t("Skills & Technologies")}
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {experience.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-4 py-1.5 bg-[#6b8af6]/15 text-[var(--accent-deep)] dark:text-[#a5b8ff] rounded-full text-sm font-medium border border-[#6b8af6]/25"
                  >
                    {t(skill)}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Photo Gallery Section */}
          {experience.photos && experience.photos.length > 0 && (
            <div className="mb-12">
              <h3 className="text-3xl dm_serif_text text-[var(--text-primary)] mb-6 border-b border-[var(--glass-border-outer)] pb-4">
                {t("Gallery")}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {experience.photos.map((photoUrl, index) => (
                  <div
                    key={index}
                    className="relative h-64 rounded-2xl overflow-hidden group glass-card-interactive cursor-pointer"
                    onClick={() => openModal(photoUrl)}
                  >
                    <Image
                      src={photoUrl}
                      alt={`${experience.organization} photo ${index + 1}`}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-black/40 transition-colors duration-300 flex items-center justify-center">
                      <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/60 px-4 py-1.5 rounded-full text-xs font-medium">
                        {t("Click to enlarge")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      <ImageModal
        isOpen={isModalOpen}
        onClose={closeModal}
        imageUrl={selectedImage}
        altText="Experience Photo"
      />
    </>
  );
}
