"use client";
import React from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Contact from "@/components/Contact";
import { Mail, MapPin, Phone, Github, Linkedin } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function ContactPage() {
  const { t } = useLanguage();
  const contactInfo = [
    {
      icon: <Mail className="w-5 h-5 text-[var(--accent-primary)]" />,
      title: t("form.email"),
      value: "muhammadadedzakwan@gmail.com",
      link: "mailto:muhammadadedzakwan@gmail.com",
    },
    {
      icon: <Phone className="w-5 h-5 text-[var(--accent-primary)]" />,
      title: t("Phone / WhatsApp"),
      value: "+62 895-1360-1357",
      link: "https://wa.me/6289513601357",
    },
    {
      icon: <MapPin className="w-5 h-5 text-[var(--accent-primary)]" />,
      title: t("Location"),
      value: t("Surabaya, Jawa Timur, Indonesia"),
      link: null,
    },
    {
      icon: <Github className="w-5 h-5 text-[var(--accent-primary)]" />,
      title: "GitHub",
      value: "github.com/nawa316",
      link: "https://github.com/nawa316",
    },
    {
      icon: <Linkedin className="w-5 h-5 text-[var(--accent-primary)]" />,
      title: "LinkedIn",
      value: "muhammad-ade-dzakwan",
      link: "https://www.linkedin.com/in/muhammad-ade-dzakwan/",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <div className="min-h-screen bg-transparent text-[var(--text-primary)]">
      <Navbar />

      {/* Header */}
      <div className="pt-32 pb-10 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <motion.h1
            className="dm_serif_text text-4xl md:text-6xl text-[var(--text-primary)] mb-2"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {t("contact.getInTouch")}
          </motion.h1>
          <div className="w-12 h-1 bg-[#6b8af6] rounded-full mx-auto mb-4" />
          <motion.p
            className="text-[var(--text-secondary)] text-base md:text-xl max-w-2xl mx-auto"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            {t("contact.desc")}
          </motion.p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 pb-24">
        <motion.div
          className="flex flex-col lg:flex-row gap-8 lg:gap-10 items-start justify-center"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          {/* Contact Info Cards */}
          <motion.div
            variants={itemVariants}
            className="w-full lg:w-2/5 flex flex-col gap-4"
          >
            <h2 className="dm_serif_text text-2xl text-[var(--text-primary)] mb-1">
              {t("contact.info")}
            </h2>
            {contactInfo.map((info, index) => (
              <div
                key={index}
                className="glass-card-interactive p-5 rounded-2xl flex items-center gap-4 group"
              >
                <div className="bg-[#6b8af6]/15 border border-[#6b8af6]/25 p-3 rounded-xl shrink-0 group-hover:scale-105 transition-transform">
                  {info.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-0.5">
                    {info.title}
                  </p>
                  {info.link ? (
                    <a
                      href={info.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors break-all text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6] rounded"
                    >
                      {info.value}
                    </a>
                  ) : (
                    <p className="text-[var(--text-primary)] text-sm font-medium">
                      {info.value}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </motion.div>

          {/* Contact Form */}
          <motion.div
            variants={itemVariants}
            className="w-full lg:w-3/5 glass-panel rounded-3xl p-7 md:p-10"
          >
            <h2 className="dm_serif_text text-3xl text-[var(--text-primary)] mb-1.5">
              {t("contact.send")}
            </h2>
            <div className="w-10 h-1 bg-[#6b8af6] rounded-full mb-6" />
            <Contact />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
