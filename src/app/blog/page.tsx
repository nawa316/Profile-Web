"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { blogApi } from "@/lib/api";
import type { Blog } from "@/lib/types";
import BlogCard, { FeaturedBlogCard } from "@/components/BlogCard";
import Navbar from "@/components/Navbar";
import { BlogCardSkeleton } from "@/components/Skeleton";
import { useLanguage } from "@/context/LanguageContext";
import { Search, X } from "lucide-react";

export default function BlogPage() {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [blogData, setBlogData] = useState<Blog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const data = await blogApi.getAll();
        setBlogData(data || []);
      } catch (error) {
        console.error("Failed to fetch blogs:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  const categories = ["All", ...Array.from(new Set(blogData.map((post) => post.category)))];

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredPosts = blogData.filter((post) => {
    const matchesCategory =
      selectedCategory === "All" || post.category === selectedCategory;
    const matchesSearch =
      !normalizedQuery ||
      post.title.toLowerCase().includes(normalizedQuery) ||
      (post.excerpt || "").toLowerCase().includes(normalizedQuery) ||
      (post.tags || []).some((tag) => tag.toLowerCase().includes(normalizedQuery));
    return matchesCategory && matchesSearch;
  });

  const hasActiveFilters = selectedCategory !== "All" || normalizedQuery.length > 0;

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
            {t("nav.blog")}
          </motion.h1>
          <div className="w-12 h-1 bg-[#6b8af6] rounded-full mx-auto mb-4" />
          <motion.p
            className="text-[var(--text-secondary)] text-base md:text-xl max-w-2xl mx-auto"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            {t("blog.desc")}
          </motion.p>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="max-w-7xl mx-auto px-4 mb-10 flex flex-col items-center gap-4">
        {/* Search Input */}
        <motion.div
          className="relative w-full max-w-md"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Search
            className="w-4 h-4 text-[var(--text-muted)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles or tags..."
            aria-label="Search blog articles"
            className="w-full glass-input rounded-full pl-11 pr-10 py-2.5 text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </motion.div>

        {/* Category Filter Pills */}
        <motion.div
          className="inline-flex flex-wrap justify-center gap-2 glass-pill rounded-full p-1.5"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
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

      {/* Loading State */}
      {isLoading ? (
        <div className="max-w-7xl mx-auto px-4 pb-24">
          <div className="glass-card rounded-3xl h-72 animate-pulse mb-10" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <BlogCardSkeleton key={i} />
            ))}
          </div>
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="max-w-7xl mx-auto px-4 pb-24">
          <div className="glass-panel rounded-3xl py-16 px-6 text-center max-w-xl mx-auto">
            <p className="text-[var(--text-secondary)] text-lg mb-4">{t("blog.notFound")}</p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchQuery("");
                }}
                className="glass-button px-5 py-2 rounded-full text-sm font-semibold cursor-pointer"
              >
                {t("filter.all")}
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Featured Post */}
          <div className="max-w-7xl mx-auto px-4 mb-10">
            <FeaturedBlogCard post={filteredPosts[0]} />
          </div>

          {/* Blog Grid */}
          {filteredPosts.length > 1 && (
            <div className="max-w-7xl mx-auto px-4 pb-24">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                {filteredPosts.slice(1).map((post, index) => (
                  <BlogCard key={post.id} post={post} index={index} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
