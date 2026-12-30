"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import type { Portfolio, Experience, Profile } from "@/lib/types";
import PortfolioCard from "@/components/PortfolioCard";
import Navbar from "@/components/Navbar";
import DownloadPDFButton from "@/components/DownloadPDFButton";
import { useLanguage } from "@/context/LanguageContext";

interface PortfolioClientProps {
  initialData: Portfolio[];
  experienceData: Experience[];
  profileData: Profile | null;
}

export default function PortfolioClient({
  initialData,
  experienceData,
  profileData,
}: PortfolioClientProps) {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = ["All", ...Array.from(new Set(initialData.map((item) => item.category)))];

  const filteredPortfolio =
    selectedCategory === "All"
      ? initialData
      : initialData.filter((item) => item.category === selectedCategory);

  return (
    <div className="min-h-screen bg-transparent text-[var(--text-primary)]">
      <Navbar />

      {/* Header */}
      <div className="pt-32 pb-10 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <motion.h1
            className="dm_serif_text text-4xl md:text-6xl text-[var(--text-primary)] mb-2"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {t("section.portfolio")}
          </motion.h1>
          <div className="w-12 h-1 bg-[#6b8af6] rounded-full mx-auto mb-4" />
          <motion.p
            className="text-[var(--text-secondary)] text-base md:text-xl max-w-2xl mx-auto mb-6"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            {t("portfolio.desc")}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="flex justify-center"
          >
            <DownloadPDFButton
              portfolioData={initialData}
              experienceData={experienceData}
              profileData={profileData}
            />
          </motion.div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="max-w-7xl mx-auto px-4 mb-10 flex justify-center">
        <motion.div
          className="inline-flex flex-wrap justify-center gap-2 glass-pill rounded-full p-1.5"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`px-5 py-2 rounded-full font-medium transition-all duration-200 text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6] ${
                selectedCategory === category
                  ? "glass-button-primary"
                  : "text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:bg-white/40 dark:hover:bg-white/10"
              }`}
            >
              {category === "All" ? t("filter.all") : t(category)}
            </button>
          ))}
        </motion.div>
      </div>

      {/* Portfolio Grid */}
      <div className="max-w-7xl mx-auto px-4 pb-24">
        {filteredPortfolio.length === 0 ? (
          <div className="glass-panel rounded-3xl py-16 px-6 text-center max-w-xl mx-auto">
            <p className="text-[var(--text-secondary)] text-lg mb-4">{t("portfolio.notFound")}</p>
            {selectedCategory !== "All" && (
              <button
                type="button"
                onClick={() => setSelectedCategory("All")}
                className="glass-button px-5 py-2 rounded-full text-sm font-semibold cursor-pointer"
              >
                {t("filter.all")}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {filteredPortfolio.map((item, index) => (
              <PortfolioCard key={item.id} item={item} index={index} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
