"use client";
import React, { useState, useEffect } from "react";
import { experienceApi, portfolioApi, blogApi, profileApi, educationApi } from "@/lib/api";
import type { Experience, Portfolio, Blog, Profile, Education } from "@/lib/types";
import ExperienceCard from "@/components/ExperienceCard";
import PortfolioCard from "@/components/PortfolioCard";
import BlogCard from "@/components/BlogCard";
import Navbar from "@/components/Navbar";
import TypeWriter from "@/components/TypeWriter";
import { AiFillGithub } from "react-icons/ai";
import { FaLinkedin, FaWhatsapp } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import Image from "next/image";
import Link from "next/link";
import Contact from "@/components/Contact";
import AOS from "aos";
import "aos/dist/aos.css";
import ProfileCard from "@/components/ProfileCard";
import { useLanguage, Translate } from "@/context/LanguageContext";
import {
  CardSkeleton,
  BlogCardSkeleton,
  ProfileCardSkeleton,
  GridSkeleton,
} from "@/components/Skeleton";

export default function Home() {
  const { t } = useLanguage();
  const [experienceData, setExperienceData] = useState<Experience[]>([]);
  const [portfolioData, setPortfolioData] = useState<Portfolio[]>([]);
  const [blogData, setBlogData] = useState<Blog[]>([]);
  const [profileData, setProfileData] = useState<Profile | null>(null);
  const [educationData, setEducationData] = useState<Education[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    AOS.init({
      duration: 800,
      easing: "ease-out-cubic",
      once: true,
      offset: 80,
    });
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [exp, port, blog, profile, edu] = await Promise.all([
          experienceApi.getAll(),
          portfolioApi.getAll(),
          blogApi.getAll(),
          profileApi.get(),
          educationApi.getAll(),
        ]);
        setExperienceData(exp || []);
        setPortfolioData(port || []);
        setBlogData(blog || []);
        setProfileData(profile || null);
        setEducationData(edu || []);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="flex flex-col bg-transparent text-[var(--text-primary)]">
      <Navbar />
      <div className="section_wrapper">
        {/* ── Hero Section ── */}
        <section
          className="w-full min-h-screen flex flex-col justify-center items-center px-4 md:px-6 pt-28 pb-16 section"
          id="home"
        >
          <div className="flex flex-col justify-center items-center max-w-4xl mx-auto gap-5">
            <p
              className="dm_serif_text text-5xl md:text-8xl lg:text-9xl text-[var(--accent-primary)] text-center drop-shadow-sm"
              data-aos="fade-down"
              data-aos-delay="100"
            >
              <TypeWriter text={t("hero.greeting")} typingSpeed={150} />
              <span className="text-[var(--accent-deep)]">.</span>
            </p>
            <p
              className="text-lg md:text-2xl text-[var(--text-secondary)] text-center max-w-[620px] leading-relaxed"
              data-aos="fade-up"
              data-aos-delay="200"
            >
              {profileData?.tagline ? t(profileData.tagline) : t("hero.tagline")}
            </p>

            {/* Social Glass Pills */}
            <div
              className="flex flex-row flex-wrap gap-3.5 items-center justify-center mt-4"
              data-aos="zoom-in"
              data-aos-delay="350"
            >
              <Link
                href="/cv"
                aria-label="View CV"
                className="w-12 h-12 md:w-14 md:h-14 rounded-full glass-pill flex items-center justify-center hover:scale-110 hover:border-[#6b8af6]/50 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
              >
                <div className="relative w-6 h-6 md:w-7 md:h-7">
                  <Image
                    src="/images/curriculum-vitae.png"
                    alt="Icon CV"
                    fill
                    className="object-contain"
                  />
                </div>
              </Link>
              <Link
                href="https://github.com/nawa316"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="w-12 h-12 md:w-14 md:h-14 rounded-full glass-pill flex items-center justify-center text-[var(--accent-primary)] hover:scale-110 hover:border-[#6b8af6]/50 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
              >
                <AiFillGithub className="w-6 h-6 md:w-7 md:h-7" />
              </Link>
              <Link
                href="https://www.linkedin.com/in/muhammad-ade-dzakwan/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-12 h-12 md:w-14 md:h-14 rounded-full glass-pill flex items-center justify-center text-[var(--accent-primary)] hover:scale-110 hover:border-[#6b8af6]/50 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
              >
                <FaLinkedin className="w-6 h-6 md:w-7 md:h-7" />
              </Link>
              <Link
                href="mailto:muhammadadedzakwan@gmail.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Email"
                className="w-12 h-12 md:w-14 md:h-14 rounded-full glass-pill flex items-center justify-center text-[var(--accent-primary)] hover:scale-110 hover:border-[#6b8af6]/50 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
              >
                <MdEmail className="w-6 h-6 md:w-7 md:h-7" />
              </Link>
            </div>
          </div>
        </section>

        {/* ── About Section ── */}
        <section
          className="flex flex-col w-full min-h-screen justify-center items-center section px-4 py-16 md:py-24"
          id="about"
        >
          <div className="flex flex-col items-center mb-10 md:mb-14" data-aos="fade-down">
            <h2 className="dm_serif_text text-3xl md:text-5xl text-[var(--text-primary)] text-center">
              {t("section.about")}
            </h2>
            <div className="w-12 h-1 bg-[#6b8af6] rounded-full mt-2.5" />
          </div>

          <div className="w-full max-w-6xl mx-auto flex flex-col md:flex-row justify-center items-center gap-8 md:gap-12">
            {isLoading ? (
              <ProfileCardSkeleton />
            ) : (
              <div data-aos="fade-up" data-aos-delay="100">
                <ProfileCard photoUrl={profileData?.photo_url} name="Awan" />
              </div>
            )}

            <div
              className="w-full glass-panel rounded-3xl p-6 md:p-9 flex flex-col items-center md:items-start justify-start gap-5"
              data-aos="fade-up"
              data-aos-delay="200"
            >
              <div className="w-full flex flex-col md:flex-row justify-center md:justify-start items-center gap-3 pb-4 border-b border-[var(--glass-border-outer)]">
                <p className="text-center md:text-left">
                  <span className="text-2xl md:text-4xl font-bold text-[var(--text-primary)]">
                    {profileData?.name || "Muhammad Ade Dzakwan"}
                  </span>
                  <br />
                  <span className="text-base md:text-xl text-[var(--accent-deep)] dark:text-[#a5b8ff] font-medium">
                    <Translate text={profileData?.location || "Surabaya, Jawa Timur"} />
                  </span>
                </p>
                <Image
                  src="/images/Lambang ITS.png"
                  alt="ITS Logo"
                  width={1559}
                  height={1559}
                  className="w-16 h-16 md:w-20 md:h-20 md:ml-auto"
                />
              </div>

              <div className="text-center md:text-left w-full">
                <h3 className="text-base md:text-lg font-semibold text-[var(--text-primary)] mb-1.5">
                  {t("desc.title")}
                </h3>
                <div className="text-sm md:text-base text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                  <Translate
                    text={
                      profileData?.about_text ||
                      "Seorang mahasiswa Sistem Informasi dengan passion..."
                    }
                  />
                </div>
              </div>

              <div className="text-center md:text-left w-full">
                <h3 className="text-base md:text-lg font-semibold text-[var(--text-primary)] mb-1.5">
                  {t("edu.title")}
                </h3>
                <ul className="text-sm md:text-base text-[var(--text-secondary)] list-disc pl-6 space-y-1 text-left">
                  {educationData.length > 0 ? (
                    educationData.map((edu) => (
                      <li key={edu.id}>
                        {edu.major ? `${edu.major}, ` : ""}
                        {edu.institution} - {new Date(edu.start_date).getFullYear()}-
                        {edu.end_date ? new Date(edu.end_date).getFullYear() : "Now"}
                      </li>
                    ))
                  ) : (
                    <li>{t("loading.data")}</li>
                  )}
                </ul>
              </div>
            </div>
          </div>

          <Link
            href="/about"
            className="mt-10 py-3 px-8 glass-button-primary rounded-full hover:-translate-y-0.5 font-medium text-sm md:text-base"
            data-aos="zoom-in"
            data-aos-delay="300"
          >
            {t("btn.more")}
          </Link>
        </section>

        {/* ── Experience Section ── */}
        <section
          className="w-full min-h-screen gap-6 md:gap-10 flex flex-col justify-center items-center section py-16 md:py-24 px-4"
          id="experience"
        >
          <div className="flex flex-col items-center mb-6 md:mb-10" data-aos="fade-down">
            <h2 className="dm_serif_text text-3xl md:text-5xl text-[var(--text-primary)] text-center">
              {t("section.experience")}
            </h2>
            <div className="w-12 h-1 bg-[#6b8af6] rounded-full mt-2.5" />
          </div>
          {isLoading ? (
            <GridSkeleton count={3} Card={CardSkeleton} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 px-2 max-w-7xl mx-auto w-full">
              {experienceData.slice(0, 3).map((item, index) => (
                <div key={item.id} data-aos="fade-up" data-aos-delay={index * 100}>
                  <ExperienceCard item={item} index={index} />
                </div>
              ))}
            </div>
          )}
          <Link
            href="/experience"
            className="mt-8 py-3 px-8 glass-button-primary rounded-full hover:-translate-y-0.5 font-medium text-sm md:text-base"
            data-aos="zoom-in"
            data-aos-delay="300"
          >
            {t("btn.viewAll")}
          </Link>
        </section>

        {/* ── Portfolio Section ── */}
        <section
          className="w-full min-h-screen flex flex-col justify-center items-center gap-6 md:gap-10 section py-16 md:py-24 px-4"
          id="portofolio"
        >
          <div className="flex flex-col items-center mb-6 md:mb-10" data-aos="fade-down">
            <h2 className="dm_serif_text text-3xl md:text-5xl text-[var(--text-primary)] text-center">
              {t("section.portfolio")}
            </h2>
            <div className="w-12 h-1 bg-[#6b8af6] rounded-full mt-2.5" />
          </div>
          {isLoading ? (
            <GridSkeleton count={3} Card={CardSkeleton} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 px-2 max-w-7xl mx-auto w-full">
              {portfolioData.slice(0, 3).map((item, index) => (
                <div key={item.id} data-aos="fade-up" data-aos-delay={index * 100}>
                  <PortfolioCard item={item} index={index} />
                </div>
              ))}
            </div>
          )}
          <Link
            href="/portofolio"
            className="mt-8 py-3 px-8 glass-button-primary rounded-full hover:-translate-y-0.5 font-medium text-sm md:text-base"
            data-aos="zoom-in"
            data-aos-delay="300"
          >
            {t("btn.viewAll")}
          </Link>
        </section>

        {/* ── Blog Section ── */}
        <section
          className="w-full min-h-screen flex flex-col justify-center items-center gap-6 md:gap-10 section py-16 md:py-24 px-4"
          id="blog"
        >
          <div className="flex flex-col items-center mb-6 md:mb-10" data-aos="fade-down">
            <h2 className="dm_serif_text text-3xl md:text-5xl text-[var(--text-primary)] text-center">
              {t("section.blog")}
            </h2>
            <div className="w-12 h-1 bg-[#6b8af6] rounded-full mt-2.5" />
          </div>
          {isLoading ? (
            <GridSkeleton count={3} Card={BlogCardSkeleton} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 px-2 max-w-7xl mx-auto w-full">
              {blogData.slice(0, 3).map((item, index) => (
                <div key={item.id} data-aos="fade-up" data-aos-delay={index * 100}>
                  <BlogCard post={item} index={index} />
                </div>
              ))}
            </div>
          )}
          <Link
            href="/blog"
            className="mt-8 py-3 px-8 glass-button-primary rounded-full hover:-translate-y-0.5 font-medium text-sm md:text-base"
            data-aos="zoom-in"
            data-aos-delay="300"
          >
            {t("btn.viewAll")}
          </Link>
        </section>

        {/* ── Contact / Footer Section ── */}
        <footer className="w-full flex flex-col justify-center items-center section bg-gradient-to-b from-[#6b8af6]/85 to-[#3c45b9]/95 border-t border-white/30 gap-6 md:gap-10 py-16 md:py-24 px-4 rounded-t-[40px] md:rounded-t-[72px] mt-10 md:mt-20 shadow-[0_-16px_48px_rgba(60,69,185,0.22)]">
          <div
            className="flex flex-col gap-2 justify-center items-center text-center text-white"
            data-aos="fade-up"
          >
            <h2 className="dm_serif_text text-3xl md:text-5xl">{t("section.contact")}</h2>
            <p className="text-base md:text-lg text-white/90 mb-4 max-w-xl">
              {t("contact.desc")}
            </p>

            <div
              className="flex flex-col md:flex-row gap-3.5 mt-2 mb-6"
              data-aos="zoom-in"
              data-aos-delay="150"
            >
              <a
                href="mailto:muhammadadedzakwan@gmail.com"
                className="flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 border border-white/25 px-6 py-3 rounded-full transition-colors"
              >
                <MdEmail size={20} />
                <span className="font-medium text-sm md:text-base">
                  muhammadadedzakwan@gmail.com
                </span>
              </a>
              <a
                href="https://wa.me/6289513601357"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 border border-white/25 px-6 py-3 rounded-full transition-colors"
              >
                <FaWhatsapp size={20} />
                <span className="font-medium text-sm md:text-base">+62 895-1360-1357</span>
              </a>
            </div>
          </div>

          <div
            className="w-full max-w-[800px] h-auto flex justify-center items-center glass-elevated rounded-3xl p-6 md:p-9"
            data-aos="fade-up"
            data-aos-delay="200"
          >
            <Contact />
          </div>
        </footer>
      </div>
    </div>
  );
}
