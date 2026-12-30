"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sun, Moon, X } from "lucide-react";

import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";

export default function HamburgerMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const toggleMenu = () => setIsOpen((prev) => !prev);
  const closeMenu = () => setIsOpen(false);

  const navLinks = [
    { name: t("nav.home"), href: "/" },
    { name: t("nav.about"), href: "/about" },
    { name: t("nav.experience"), href: "/experience" },
    { name: t("nav.portfolio"), href: "/portofolio" },
    { name: t("nav.blog"), href: "/blog" },
    { name: t("nav.contact"), href: "/contact" },
  ];

  const languages = [
    { code: "id", label: "ID 🇮🇩" },
    { code: "en", label: "EN 🇬🇧" },
    { code: "de", label: "DE 🇩🇪" },
  ] as const;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname?.startsWith(href);
  };

  return (
    <div className="relative">
      {/* Hamburger Trigger */}
      <button
        type="button"
        className="w-10 h-10 rounded-full glass-pill-nested flex flex-col items-center justify-center gap-1.5 z-[60] relative cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
        onClick={toggleMenu}
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
      >
        <motion.span
          className="w-5 h-0.5 bg-[var(--text-primary)] rounded-full block origin-center"
          animate={{ rotate: isOpen ? 45 : 0, y: isOpen ? 4 : 0 }}
          transition={{ duration: 0.25 }}
        />
        <motion.span
          className="w-5 h-0.5 bg-[var(--text-primary)] rounded-full block"
          animate={{ opacity: isOpen ? 0 : 1, scaleX: isOpen ? 0 : 1 }}
          transition={{ duration: 0.2 }}
        />
        <motion.span
          className="w-5 h-0.5 bg-[var(--text-primary)] rounded-full block origin-center"
          animate={{ rotate: isOpen ? -45 : 0, y: isOpen ? -4 : 0 }}
          transition={{ duration: 0.25 }}
        />
      </button>

      {/* Glass Sheet Menu Overlay Portal */}
      {mounted &&
        createPortal(
          <motion.div
            className="hamburger-overlay fixed inset-0 w-full h-full flex flex-col items-center justify-center gap-4 px-6"
            style={{ zIndex: 9999, pointerEvents: isOpen ? "auto" : "none" }}
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: isOpen ? "0%" : "100%", opacity: isOpen ? 1 : 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden={!isOpen}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={closeMenu}
              className="absolute top-5 right-6 w-11 h-11 rounded-full glass-pill-nested flex items-center justify-center text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center gap-2 w-full max-w-xs">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    className={`w-full text-center py-2.5 px-6 rounded-2xl text-2xl dm_serif_text transition-all border ${
                      active
                        ? "mobile-menu-active text-[var(--accent-deep)] dark:text-[#a5b8ff] font-medium"
                        : "text-[var(--text-primary)] border-transparent hover:bg-white/40 dark:hover:bg-white/10 hover:text-[var(--accent-primary)]"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </div>

            {/* Mobile Actions (Theme & Language Switcher) */}
            <div className="mt-6 w-full max-w-xs rounded-2xl p-5 border border-[var(--glass-border)] bg-white/40 dark:bg-slate-900/50 flex flex-col items-center gap-4">
              {/* Theme Toggle */}
              <div className="flex items-center justify-between w-full px-1">
                <span className="text-[var(--text-secondary)] text-sm font-medium">
                  {theme === "light" ? "Light Mode" : "Dark Mode"}
                </span>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="w-10 h-10 rounded-full glass-pill-nested flex items-center justify-center text-[var(--text-primary)] hover:text-[var(--accent-primary)] cursor-pointer transition-all"
                  aria-label={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
                >
                  {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                </button>
              </div>

              <div className="w-full h-px bg-[var(--glass-border-outer)]" />

              {/* Language Switcher */}
              <div className="flex gap-2 w-full justify-center">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      setLanguage(lang.code);
                      closeMenu();
                    }}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      language === lang.code
                        ? "glass-button-primary"
                        : "glass-pill-nested text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>,
          document.body
        )}
    </div>
  );
}
