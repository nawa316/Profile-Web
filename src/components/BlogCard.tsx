import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import type { Blog } from "@/lib/types";
import { FaClock, FaUser, FaCalendar, FaTag } from "react-icons/fa";
import Link from "next/link";
import { useLanguage, Translate } from "@/context/LanguageContext";

const MAX_VISIBLE_TAGS = 3;

export function FeaturedBlogCard({ post }: { post: Blog }) {
  const { t, language } = useLanguage();
  return (
    <Link href={`/blog/${post.slug}`} className="block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6] rounded-3xl">
      <motion.article
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="group relative glass-card-interactive rounded-3xl overflow-hidden"
      >
        <div className="flex flex-col md:flex-row">
          {/* Image */}
          <div className="md:w-1/2 min-h-[260px] md:min-h-[340px] bg-gradient-to-br from-[#6b8af6]/90 to-[#3c45b9]/95 flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-black/15 z-10" />
            {post.image ? (
              <Image
                src={post.image}
                alt={post.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <span className="text-white text-8xl font-bold opacity-30">
                {post.title.charAt(0)}
              </span>
            )}
            <div className="absolute top-4 left-4 z-20">
              <span className="px-4 py-1.5 bg-slate-900/55 border border-white/25 rounded-full text-white text-xs font-semibold tracking-wide uppercase">
                {t("blog.featured")}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="md:w-1/2 p-7 md:p-9 flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-4 text-[var(--text-muted)] text-xs font-medium mb-4">
              <span className="flex items-center gap-1.5">
                <FaCalendar className="text-[var(--accent-primary)]" />
                {new Date(post.published_at).toLocaleDateString(
                  language === "id" ? "id-ID" : language === "de" ? "de-DE" : "en-US",
                  {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  }
                )}
              </span>
              <span className="flex items-center gap-1.5">
                <FaClock className="text-[var(--accent-primary)]" />
                {post.read_time} {t("min.read")}
              </span>
            </div>

            <span className="inline-block px-3 py-1 bg-[#6b8af6]/15 text-[var(--accent-deep)] dark:text-[#a5b8ff] border border-[#6b8af6]/25 rounded-full text-xs font-semibold w-fit mb-4">
              <Translate text={post.category} />
            </span>

            <h2 className="dm_serif_text text-2xl md:text-3xl text-[var(--text-primary)] mb-4 group-hover:text-[var(--accent-primary)] transition-colors">
              <Translate text={post.title} />
            </h2>

            <p className="text-[var(--text-secondary)] mb-6 line-clamp-3 leading-relaxed text-sm md:text-base">
              <Translate text={post.excerpt} />
            </p>

            <div className="flex items-center gap-3 pt-4 border-t border-[var(--glass-border-outer)]">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6b8af6] to-[#3c45b9] flex items-center justify-center shadow-sm">
                <FaUser className="text-white text-xs" />
              </div>
              <span className="text-[var(--text-primary)] text-sm font-medium">{post.author}</span>
            </div>
          </div>
        </div>
      </motion.article>
    </Link>
  );
}

export default function BlogCard({ post, index }: { post: Blog; index: number }) {
  const { t, language } = useLanguage();
  return (
    <Link href={`/blog/${post.slug}`} className="block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6] rounded-2xl">
      <motion.article
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: Math.min(index * 0.08, 0.4) }}
        className="group glass-card-interactive rounded-2xl overflow-hidden flex flex-col h-full"
      >
        {/* Image Header */}
        <div className="relative h-48 bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center overflow-hidden flex-shrink-0">
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-black/15 z-10 group-hover:opacity-80 transition-opacity duration-300" />
          {post.image ? (
            <Image
              src={post.image}
              alt={post.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <span className="text-white text-6xl font-bold opacity-20 group-hover:scale-110 transition-transform duration-300">
              {post.title.charAt(0)}
            </span>
          )}
          <div className="absolute top-3.5 right-3.5 z-20">
            <span className="px-3 py-1 bg-slate-900/55 border border-white/25 rounded-full text-white text-xs font-semibold">
              <Translate text={post.category} />
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col flex-grow">
          <div className="flex items-center gap-4 text-[var(--text-muted)] text-xs font-medium mb-3">
            <span className="flex items-center gap-1.5">
              <FaCalendar className="text-[var(--accent-primary)]" />
              {new Date(post.published_at).toLocaleDateString(
                language === "id" ? "id-ID" : language === "de" ? "de-DE" : "en-US",
                {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                }
              )}
            </span>
            <span className="flex items-center gap-1.5">
              <FaClock className="text-[var(--accent-primary)]" />
              {post.read_time} {t("min")}
            </span>
          </div>

          <h3 className="dm_serif_text text-xl text-[var(--text-primary)] mb-3 group-hover:text-[var(--accent-primary)] transition-colors line-clamp-2">
            <Translate text={post.title} />
          </h3>

          <p className="text-[var(--text-secondary)] text-sm mb-4 line-clamp-2 flex-grow leading-relaxed">
            <Translate text={post.excerpt} />
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-4">
            {(post.tags || []).slice(0, MAX_VISIBLE_TAGS).map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-1 px-2.5 py-0.5 glass-pill-nested text-[var(--text-secondary)] rounded-full text-xs font-medium"
              >
                <FaTag className="text-[10px] text-[var(--accent-primary)]" />
                {t(tag)}
              </span>
            ))}
          </div>

          {/* Author */}
          <div className="flex items-center gap-2.5 pt-4 border-t border-[var(--glass-border-outer)] mt-auto">
            <div className="w-8 h-8 rounded-full bg-[#6b8af6]/15 border border-[#6b8af6]/25 flex items-center justify-center">
              <FaUser className="text-[var(--accent-primary)] text-xs" />
            </div>
            <span className="text-[var(--text-secondary)] text-sm font-medium">{post.author}</span>
          </div>
        </div>
      </motion.article>
    </Link>
  );
}
