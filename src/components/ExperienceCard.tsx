import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import Link from "next/link";
import type { Experience } from "@/lib/types";
import { FaCalendar, FaMapMarkerAlt } from "react-icons/fa";
import { useLanguage, Translate } from "@/context/LanguageContext";

const MAX_VISIBLE_SKILLS = 4;

export const formatTypeLabel = (type: string) => {
  switch (type) {
    case "organization":
      return "Organization";
    case "work":
      return "Work";
    case "volunteer":
      return "Volunteer";
    default:
      return type;
  }
};

export default function ExperienceCard({ item, index }: { item: Experience; index: number }) {
  const { t, language } = useLanguage();

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const locale = language === "id" ? "id-ID" : language === "de" ? "de-DE" : "en-US";
    return date.toLocaleDateString(locale, { year: "numeric", month: "short" });
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "organization":
        return "bg-slate-900/50 text-sky-200 border border-white/25";
      case "work":
        return "bg-slate-900/50 text-emerald-200 border border-white/25";
      case "volunteer":
        return "bg-slate-900/50 text-purple-200 border border-white/25";
      default:
        return "bg-slate-900/50 text-white border border-white/25";
    }
  };

  return (
    <Link href={`/experience/${item.id}`} className="block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6] rounded-2xl">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: Math.min(index * 0.08, 0.4) }}
        className="group glass-card-interactive rounded-2xl overflow-hidden h-full flex flex-col"
      >
        {/* Image Header */}
        <div className="relative h-48 bg-gradient-to-br from-[#6b8af6]/90 to-[#3c45b9]/95 flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-white/10 group-hover:opacity-80 transition-opacity duration-300" />
          <div className="relative w-24 h-24 md:w-28 md:h-28 bg-white/95 rounded-2xl p-2.5 shadow-lg group-hover:scale-105 transition-transform duration-300">
            {item.image ? (
              <Image
                src={item.image}
                alt={item.organization}
                fill
                className="object-contain p-2"
              />
            ) : (
              <div className="w-full h-full flex justify-center items-center text-[#3c45b9] font-bold text-2xl">
                {item.organization.charAt(0)}
              </div>
            )}
          </div>
          <div className="absolute top-3.5 right-3.5">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getTypeColor(item.type)}`}>
              {t(item.type)}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col flex-grow">
          <h3 className="dm_serif_text text-xl text-[var(--text-primary)] mb-1 group-hover:text-[var(--accent-primary)] transition-colors">
            <Translate text={item.organization} />
          </h3>
          <p className="text-[var(--accent-deep)] dark:text-[#a5b8ff] font-medium text-sm mb-3">
            <Translate text={item.role} />
          </p>
          <p className="text-[var(--text-secondary)] text-sm mb-4 line-clamp-3 flex-grow leading-relaxed">
            <Translate text={item.description} />
          </p>

          {/* Date & Location */}
          <div className="flex flex-wrap gap-3 text-[var(--text-muted)] text-xs mb-4 font-medium mt-auto">
            <span className="flex items-center gap-1.5">
              <FaCalendar className="text-[var(--accent-primary)]" />
              {formatDate(item.start_date)} - {item.end_date ? formatDate(item.end_date) : t("Present")}
            </span>
            {item.location && (
              <span className="flex items-center gap-1.5">
                <FaMapMarkerAlt className="text-[var(--accent-primary)]" />
                <Translate text={item.location} />
              </span>
            )}
          </div>

          {/* Skills */}
          <div className="flex flex-wrap gap-2 pt-4 border-t border-[var(--glass-border-outer)]">
            {(item.skills || []).slice(0, MAX_VISIBLE_SKILLS).map((skill) => (
              <span
                key={skill}
                className="px-2.5 py-0.5 bg-[#6b8af6]/15 text-[var(--accent-deep)] dark:text-[#a5b8ff] border border-[#6b8af6]/25 rounded-full text-xs font-medium"
              >
                {t(skill)}
              </span>
            ))}
            {(item.skills || []).length > MAX_VISIBLE_SKILLS && (
              <span className="px-2.5 py-0.5 glass-pill-nested text-[var(--text-muted)] rounded-full text-xs font-medium">
                +{(item.skills || []).length - MAX_VISIBLE_SKILLS} {t("more")}
              </span>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
