import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import type { Portfolio } from "@/lib/types";
import { FaGithub, FaExternalLinkAlt, FaInfoCircle } from "react-icons/fa";
import { useLanguage, Translate } from "@/context/LanguageContext";

const MAX_VISIBLE_TECHNOLOGIES = 4;

export default function PortfolioCard({ item, index }: { item: Portfolio; index: number }) {
  const { t } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.08, 0.4) }}
      className="group glass-card-interactive rounded-2xl overflow-hidden flex flex-col h-full"
    >
      {/* Image */}
      <Link href={`/portofolio/${item.id}`} className="block">
        <div className="relative h-48 bg-gradient-to-br from-[#6b8af6]/90 to-[#3c45b9]/95 flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-black/15 z-10 group-hover:opacity-80 transition-opacity duration-300" />
          {item.image ? (
            <Image
              src={item.image}
              alt={item.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <span className="text-white text-6xl font-bold opacity-30 group-hover:scale-110 transition-transform duration-300">
              {item.title.charAt(0)}
            </span>
          )}
          <div className="absolute top-3.5 right-3.5 z-20">
            <span className="px-3 py-1 bg-slate-900/55 border border-white/25 rounded-full text-white text-xs font-semibold">
              <Translate text={item.category} />
            </span>
          </div>
        </div>
      </Link>

      {/* Content */}
      <div className="p-6 flex flex-col flex-grow">
        <Link href={`/portofolio/${item.id}`}>
          <h3 className="dm_serif_text text-xl text-[var(--text-primary)] mb-2 group-hover:text-[var(--accent-primary)] transition-colors">
            <Translate text={item.title} />
          </h3>
        </Link>
        <p className="text-[var(--text-secondary)] text-sm mb-4 line-clamp-3 flex-grow leading-relaxed">
          <Translate text={item.description} />
        </p>

        {/* Technologies */}
        <div className="flex flex-wrap gap-2 mb-4">
          {(item.technologies || []).slice(0, MAX_VISIBLE_TECHNOLOGIES).map((tech) => (
            <span
              key={tech}
              className="px-2.5 py-0.5 bg-[#6b8af6]/15 text-[var(--accent-deep)] dark:text-[#a5b8ff] border border-[#6b8af6]/25 rounded-full text-xs font-medium"
            >
              {tech}
            </span>
          ))}
        </div>

        {/* Links */}
        <div className="flex flex-wrap gap-4 pt-4 border-t border-[var(--glass-border-outer)] mt-auto">
          <Link
            href={`/portofolio/${item.id}`}
            className="flex items-center gap-1.5 text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors text-xs font-semibold"
          >
            <FaInfoCircle />
            <span>{t("Details")}</span>
          </Link>
          {item.github && (
            <a
              href={item.github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors text-xs font-semibold"
            >
              <FaGithub />
              <span>{t("Code")}</span>
            </a>
          )}
          {item.link && (
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors text-xs font-semibold"
            >
              <FaExternalLinkAlt />
              <span>{t("Live Demo")}</span>
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
}
