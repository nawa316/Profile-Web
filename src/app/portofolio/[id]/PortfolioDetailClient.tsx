"use client";
import React, { useState } from "react";
import type { Portfolio } from "@/lib/types";
import Navbar from "@/components/Navbar";
import { FaArrowLeft, FaGithub, FaExternalLinkAlt, FaTag } from "react-icons/fa";
import Link from "next/link";
import Image from "next/image";
import ImageModal from "@/components/ImageModal";
import { useLanguage, Translate } from "@/context/LanguageContext";

interface PortfolioDetailClientProps {
  portfolio: Portfolio;
}

export default function PortfolioDetailClient({ portfolio }: PortfolioDetailClientProps) {
  const { t } = useLanguage();
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = (imageUrl: string) => {
    setSelectedImage(imageUrl);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  return (
    <>
      <div className="min-h-screen bg-transparent text-[var(--text-primary)] pt-28 pb-24">
        <Navbar />

        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
          {/* Back Button */}
          <Link
            href="/portofolio"
            className="inline-flex items-center gap-2 glass-pill px-4 py-2 rounded-full text-sm text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors mb-8 group"
          >
            <FaArrowLeft className="group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">{t("Back to Portfolio") || "Back to Portfolio"}</span>
          </Link>

          {/* Header */}
          <header className="mb-8 glass-panel p-6 md:p-9 rounded-3xl">
            <div className="flex flex-col gap-8">
              {/* Main Image */}
              <div className="w-full h-64 md:h-96 rounded-2xl bg-gradient-to-br from-[#6b8af6]/90 to-[#3c45b9]/95 p-1.5 flex items-center justify-center flex-shrink-0 relative overflow-hidden">
                {portfolio.image ? (
                  <div
                    className="relative w-full h-full cursor-pointer group rounded-xl overflow-hidden"
                    onClick={() => openModal(portfolio.image!)}
                  >
                    <Image
                      src={portfolio.image}
                      alt={portfolio.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/15 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <span className="text-white text-sm font-medium bg-black/60 px-4 py-2 rounded-full">
                        {t("Click to enlarge")}
                      </span>
                    </div>
                  </div>
                ) : (
                  <span className="text-white text-8xl font-bold opacity-30">
                    {portfolio.title.charAt(0)}
                  </span>
                )}
              </div>

              <div className="flex-grow">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <span className="px-4 py-1.5 border rounded-full text-xs font-semibold bg-[#6b8af6]/15 text-[var(--accent-deep)] dark:text-[#a5b8ff] border-[#6b8af6]/30 inline-flex items-center gap-2">
                    <FaTag className="text-[var(--accent-primary)]" />
                    <Translate text={portfolio.category} />
                  </span>
                </div>

                <h1 className="dm_serif_text text-3xl md:text-5xl text-[var(--text-primary)] mb-5 leading-tight">
                  <Translate text={portfolio.title} />
                </h1>

                <p className="text-[var(--text-secondary)] text-base md:text-lg leading-relaxed max-w-4xl whitespace-pre-wrap mb-8">
                  <Translate text={portfolio.description} />
                </p>

                {/* Links */}
                <div className="flex flex-wrap gap-3.5 pt-6 border-t border-[var(--glass-border-outer)]">
                  {portfolio.github && (
                    <a
                      href={portfolio.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 glass-button rounded-full font-semibold text-sm"
                    >
                      <FaGithub size={18} />
                      <span>{t("View Source Code")}</span>
                    </a>
                  )}
                  {portfolio.link && (
                    <a
                      href={portfolio.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 glass-button-primary rounded-full font-semibold text-sm"
                    >
                      <FaExternalLinkAlt size={15} />
                      <span>{t("Live Demo")}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </header>

          {/* Technologies Section */}
          {portfolio.technologies && portfolio.technologies.length > 0 && (
            <div className="mb-12 glass-panel p-6 md:p-8 rounded-3xl">
              <h3 className="text-2xl dm_serif_text text-[var(--text-primary)] mb-5">
                {t("Technologies Used")}
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {portfolio.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-4 py-1.5 bg-[#6b8af6]/15 text-[var(--accent-deep)] dark:text-[#a5b8ff] rounded-full text-sm font-medium border border-[#6b8af6]/25"
                  >
                    {t(tech)}
                  </span>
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
        altText="Portfolio Photo"
      />
    </>
  );
}
