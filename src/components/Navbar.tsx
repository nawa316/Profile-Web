"use client";
import React, { useState, useRef, useEffect } from "react";
import HamburgerMenu from "@/components/HamburgerMenu";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { Globe, ChevronDown, Sun, Moon } from "lucide-react";

export default function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const navLinks = [
    { name: t("nav.home"), href: "/" },
    { name: t("nav.about"), href: "/about" },
    { name: t("nav.experience"), href: "/experience" },
    { name: t("nav.portfolio"), href: "/portofolio" },
    { name: t("nav.blog"), href: "/blog" },
    { name: t("nav.contact"), href: "/contact" },
  ];

  const languages = [
    { code: "id", name: "Indonesia", label: "ID 🇮🇩" },
    { code: "en", name: "English", label: "EN 🇬🇧" },
    { code: "de", name: "Deutsch", label: "DE 🇩🇪" },
  ] as const;

  const currentLang = languages.find((lang) => lang.code === language) || languages[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname?.startsWith(href);
  };

  return (
    <header className="fixed top-3 md:top-4 inset-x-3 md:inset-x-6 z-50 pointer-events-none no-print">
      <nav
        aria-label="Primary Navigation"
        className="pointer-events-auto max-w-7xl mx-auto flex items-center justify-between glass-nav rounded-full px-5 md:px-7 py-2.5 md:py-3"
      >
        {/* Left: Logo */}
        <div className="flex-1 flex justify-start">
          <Link
            href="/"
            className="text-2xl md:text-3xl font-bold dm_serif_text text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6] rounded-full px-2"
          >
            Awan<span className="text-[var(--accent-primary)]">.</span>
          </Link>
        </div>

        {/* Center: Desktop Navigation Links */}
        <div className="hidden md:flex flex-initial justify-center items-center gap-1 lg:gap-2 mx-auto">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-1.5 rounded-full text-sm lg:text-base dm_serif_text transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6] ${
                  active
                    ? "bg-[#6b8af6]/15 text-[var(--accent-deep)] dark:text-[#a5b8ff] border border-[#6b8af6]/35 font-medium shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:bg-white/40 dark:hover:bg-white/10 border border-transparent"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Right: Desktop Action Buttons */}
        <div className="hidden md:flex flex-1 justify-end items-center gap-2.5">
          {/* Theme Toggle button */}
          <button
            type="button"
            onClick={toggleTheme}
            className="w-9 h-9 rounded-full glass-pill-nested flex items-center justify-center text-[var(--text-primary)] hover:text-[var(--accent-primary)] hover:border-[#6b8af6]/40 cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
            title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
            aria-label={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
          >
            {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {/* Custom Language Dropdown Switcher */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              aria-expanded={dropdownOpen}
              aria-haspopup="listbox"
              aria-label="Select language"
              className="flex items-center gap-2 glass-pill-nested hover:border-[#6b8af6]/40 px-3.5 py-1.5 rounded-full text-[var(--text-primary)] text-xs font-semibold transition-all select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
            >
              <Globe className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              <span>{currentLang.label}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[var(--text-muted)] transition-transform duration-200 ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {dropdownOpen && (
              <div
                role="listbox"
                className="absolute right-0 mt-3 w-44 glass-elevated rounded-2xl py-2 flex flex-col z-50 overflow-hidden"
              >
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    role="option"
                    aria-selected={language === lang.code}
                    onClick={() => {
                      setLanguage(lang.code);
                      setDropdownOpen(false);
                    }}
                    className={`flex items-center justify-between px-4 py-2 text-sm transition-colors text-left cursor-pointer ${
                      language === lang.code
                        ? "text-[var(--accent-deep)] dark:text-[#a5b8ff] font-semibold bg-[#6b8af6]/15"
                        : "text-[var(--text-secondary)] hover:bg-white/40 dark:hover:bg-white/10 font-medium"
                    }`}
                  >
                    <span>{lang.name}</span>
                    <span className="text-base">{lang.label.split(" ")[1]}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Hamburger Menu */}
        <div className="md:hidden flex items-center">
          <HamburgerMenu />
        </div>
      </nav>
    </header>
  );
}
