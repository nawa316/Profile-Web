"use client";

import React, { useState, useRef } from "react";
import { Download, Loader2 } from "lucide-react";
import { useReactToPrint } from "react-to-print";
import { PDFTemplate } from "./pdf/PDFTemplate";
import { Portfolio, Experience, Profile } from "@/lib/types";
import { useLanguage } from "@/context/LanguageContext";

interface DownloadPDFButtonProps {
  portfolioData: Portfolio[];
  experienceData: Experience[];
  profileData: Profile | null;
}

export default function DownloadPDFButton({
  portfolioData,
  experienceData,
  profileData,
}: DownloadPDFButtonProps) {
  const { t } = useLanguage();
  const [isGenerating, setIsGenerating] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef,
    documentTitle: "Awan_Portfolio",
    pageStyle: `
      @page {
        size: A4 portrait;
        margin: 12mm 0;
      }
      @media print {
        body {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
      }
    `,
    onBeforePrint: () => {
      setIsGenerating(true);
      return Promise.resolve();
    },
    onAfterPrint: () => {
      setIsGenerating(false);
    },
    onPrintError: () => {
      setIsGenerating(false);
      alert(t("Failed to generate PDF. Please try again later."));
    },
  });

  return (
    <>
      <button
        type="button"
        onClick={() => handlePrint()}
        disabled={isGenerating}
        className="inline-flex items-center gap-2 px-6 py-3 glass-button-primary rounded-full font-semibold text-sm md:text-base cursor-pointer active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b8af6]"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>{t("Generating PDF...")}</span>
          </>
        ) : (
          <>
            <Download className="w-5 h-5" />
            <span>{t("Download Portfolio (PDF)")}</span>
          </>
        )}
      </button>

      {/* Hidden PDF Template Container */}
      <div className="hidden">
        <PDFTemplate
          ref={contentRef}
          portfolioData={portfolioData}
          experienceData={experienceData}
          profileData={profileData}
        />
      </div>
    </>
  );
}
