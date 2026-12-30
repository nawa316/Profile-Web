"use client";
import React, { useEffect, useState, use } from "react";
import { blogApi } from "@/lib/api";
import type { Blog } from "@/lib/types";
import Navbar from "@/components/Navbar";
import { FaClock, FaUser, FaCalendar, FaTag, FaArrowLeft } from "react-icons/fa";
import Link from "next/link";
import Image from "next/image";
import ImageModal from "@/components/ImageModal";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useLanguage, useTranslate } from "@/context/LanguageContext";

export default function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { t, language } = useLanguage();
  const unwrappedParams = use(params);
  const [blog, setBlog] = useState<Blog | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = (imageUrl: string) => {
    setSelectedImage(imageUrl);
    setIsModalOpen(true);
  };

  const translatedContent = useTranslate(blog?.content);
  const translatedTitle = useTranslate(blog?.title);
  const translatedCategory = useTranslate(blog?.category);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const data = await blogApi.getBySlug(unwrappedParams.slug);
        setBlog(data);
      } catch (error) {
        console.error("Failed to fetch blog:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBlog();
  }, [unwrappedParams.slug]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center px-4">
        <div className="glass-panel rounded-3xl px-8 py-6 flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-[#6b8af6] border-t-transparent animate-spin" />
          <p className="text-[var(--text-secondary)] text-sm font-medium">{t("blog.loading")}</p>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-transparent flex flex-col items-center justify-center px-4">
        <div className="glass-panel rounded-3xl p-10 text-center max-w-md w-full flex flex-col items-center gap-5">
          <p className="text-[var(--text-primary)] text-2xl font-semibold">{t("blog.notFound")}</p>
          <Link
            href="/blog"
            className="px-6 py-3 glass-button-primary rounded-full font-medium"
          >
            {t("btn.backToBlog")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent text-[var(--text-primary)] pt-28 pb-24">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {/* Back Button */}
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 glass-pill px-4 py-2 rounded-full text-sm text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors mb-8 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
        >
          <FaArrowLeft className="group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">{t("btn.backToBlog")}</span>
        </Link>

        {/* Article Surface */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 md:p-12">
          {/* Header */}
          <header className="mb-8">
            <div className="flex flex-wrap items-center gap-3 text-[var(--text-muted)] text-sm mb-6">
              <span className="px-4 py-1.5 bg-[#6b8af6]/15 text-[var(--accent-deep)] dark:text-[#a5b8ff] border border-[#6b8af6]/25 rounded-full text-xs font-semibold">
                {translatedCategory}
              </span>
              <span className="flex items-center gap-1.5">
                <FaCalendar className="text-[var(--accent-primary)]" />
                {new Date(blog.published_at).toLocaleDateString(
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
                {blog.read_time} {t("min.read")}
              </span>
            </div>

            <h1 className="dm_serif_text text-3xl sm:text-4xl md:text-5xl text-[var(--text-primary)] mb-8 leading-tight">
              {translatedTitle}
            </h1>

            <div className="flex items-center gap-4 border-b border-[var(--glass-border-outer)] pb-7">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#6b8af6] to-[#3c45b9] flex items-center justify-center flex-shrink-0 shadow-sm">
                <FaUser className="text-white text-lg" />
              </div>
              <div>
                <p className="text-[var(--text-primary)] font-semibold text-base">{blog.author}</p>
                <p className="text-[var(--text-muted)] text-sm">Author</p>
              </div>
            </div>
          </header>

          {/* Featured Image */}
          {blog.image && (
            <div
              className="relative w-full h-64 sm:h-80 md:h-[420px] rounded-2xl overflow-hidden mb-10 shadow-md border border-[var(--glass-border)] group cursor-pointer"
              onClick={() => openModal(blog.image!)}
            >
              <Image
                src={blog.image}
                alt={blog.title}
                fill
                priority
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 900px"
              />
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <span className="text-white text-sm font-medium bg-black/65 px-4 py-2 rounded-full">
                  {t("Click to enlarge")}
                </span>
              </div>
            </div>
          )}

          {/* Markdown Content (scoped with .glass-prose) */}
          <article
            className="
              glass-prose text-base md:text-lg leading-relaxed
              [&>h1]:text-3xl md:[&>h1]:text-4xl [&>h1]:font-bold [&>h1]:mt-10 [&>h1]:mb-4 [&>h1]:dm_serif_text
              [&>h2]:text-2xl md:[&>h2]:text-3xl [&>h2]:font-bold [&>h2]:mt-10 [&>h2]:mb-4 [&>h2]:dm_serif_text
              [&>h3]:text-xl md:[&>h3]:text-2xl [&>h3]:font-bold [&>h3]:mt-8 [&>h3]:mb-4 [&>h3]:dm_serif_text
              [&>p]:mb-6
              [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:mb-6 [&>ul>li]:mb-2
              [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:mb-6 [&>ol>li]:mb-2
              [&>blockquote]:italic [&>blockquote]:my-6
              [&>pre]:mb-6 [&>pre]:text-sm
              [&>img]:rounded-xl [&>img]:shadow-md [&>img]:my-6
              [&>hr]:my-8
            "
          >
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {translatedContent}
            </ReactMarkdown>
          </article>

          {/* Tags */}
          {(blog.tags || []).length > 0 && (
            <div className="mt-12 pt-8 border-t border-[var(--glass-border-outer)]">
              <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
                {t("blog.tags")}
              </h3>
              <div className="flex flex-wrap gap-2">
                {(blog.tags || []).map((tag) => (
                  <span
                    key={tag}
                    className="flex items-center gap-1.5 px-4 py-1.5 glass-pill-nested text-[var(--text-secondary)] rounded-full text-sm font-medium cursor-default"
                  >
                    <FaTag className="text-xs text-[var(--accent-primary)]" />
                    {t(tag)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Image Modal for full size view */}
      {selectedImage && (
        <ImageModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          imageUrl={selectedImage}
          altText={blog.title}
        />
      )}
    </div>
  );
}
