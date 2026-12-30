"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { experienceApi } from "@/lib/api";
import type { Experience } from "@/lib/types";
import ExperienceCard from "@/components/ExperienceCard";
import Navbar from "@/components/Navbar";
import { CardSkeleton } from "@/components/Skeleton";
import { useLanguage } from "@/context/LanguageContext";

export default function ExperiencePage() {
  const { t } = useLanguage();
  const [selectedType, setSelectedType] = useState<string>("All");
  const [experienceData, setExperienceData] = useState<Experience[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchExperience = async () => {
      try {
        const data = await experienceApi.getAll();
        setExperienceData(data || []);
      } catch (error) {
        console.error("Failed to fetch experience:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchExperience();
  }, []);

  const types = ["All", ...Array.from(new Set(experienceData.map((item) => item.type)))];

  const filteredExperience =
    selectedType === "All"
      ? experienceData
      : experienceData.filter((item) => item.type === selectedType);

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
            {t("section.experience")}
          </motion.h1>
          <div className="w-12 h-1 bg-[#6b8af6] rounded-full mx-auto mb-4" />
          <motion.p
            className="text-[var(--text-secondary)] text-base md:text-xl max-w-2xl mx-auto"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            {t("experience.desc")}
          </motion.p>
        </div>
      </div>

      {/* Type Filter */}
      <div className="max-w-7xl mx-auto px-4 mb-10 flex justify-center">
        <motion.div
          className="inline-flex flex-wrap justify-center gap-2 glass-pill rounded-full p-1.5"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
        >
          {types.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
              className={`px-5 py-2 rounded-full font-medium transition-all duration-200 text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6] ${
                selectedType === type
                  ? "glass-button-primary"
                  : "text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:bg-white/40 dark:hover:bg-white/10"
              }`}
            >
              {type === "All" ? t("filter.all") : t(type)}
            </button>
          ))}
        </motion.div>
      </div>

      {/* Experience Grid */}
      <div className="max-w-7xl mx-auto px-4 pb-24">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : filteredExperience.length === 0 ? (
          <div className="glass-panel rounded-3xl py-16 px-6 text-center max-w-xl mx-auto">
            <p className="text-[var(--text-secondary)] text-lg mb-4">{t("experience.notFound")}</p>
            {selectedType !== "All" && (
              <button
                type="button"
                onClick={() => setSelectedType("All")}
                className="glass-button px-5 py-2 rounded-full text-sm font-semibold cursor-pointer"
              >
                {t("filter.all")}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {filteredExperience.map((item, index) => (
              <ExperienceCard key={item.id} item={item} index={index} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
