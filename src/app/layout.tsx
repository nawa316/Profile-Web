import type { Metadata } from "next";
import { DM_Serif_Text, Playfair_Display } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeProvider } from "@/context/ThemeContext";
import ScrollProgressBar from "@/components/ScrollProgressBar";
import ScrollToTop from "@/components/ScrollToTop";

const dmSerifText = DM_Serif_Text({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dm-serif-text",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Muhammad Ade Dzakwan",
  description: "Profile Web",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSerifText.variable} ${playfairDisplay.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-[#6b8af6]/25 selection:text-[var(--text-primary)]">
        {/* Global Ambient Liquid Mesh Canvas */}
        <div className="ambient-mesh" aria-hidden="true">
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#6b8af6]/25 dark:bg-[#6b8af6]/20 blur-3xl animate-ambient-float" />
          <div className="absolute top-1/3 -right-24 w-80 h-80 rounded-full bg-sky-400/20 dark:bg-sky-400/15 blur-3xl animate-ambient-float-slow" />
          <div className="absolute -bottom-24 left-1/3 w-96 h-96 rounded-full bg-indigo-400/20 dark:bg-violet-500/15 blur-3xl animate-ambient-float" />
        </div>

        <ThemeProvider>
          <LanguageProvider>
            <ScrollProgressBar />
            {children}
            <ScrollToTop />
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
