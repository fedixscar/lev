"use client";

import React from "react";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { PerfumeFinder } from "@/components/discovery/PerfumeFinder";
import { useLanguage } from "@/context/LanguageContext";

export default function DiscoverPage() {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <Navbar />

      <main className="flex-1 pt-32 sm:pt-40 pb-24">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl pb-10 mb-12 border-b border-[var(--border-hairline)] space-y-3">
            <p className="text-xs tracking-[0.14em] text-[var(--accent-brass)]">
              {t("quiz.tag", "Consultation privée")}
            </p>
            <h1 className="font-display text-fluid-display font-normal text-[var(--ink-primary)]">
              {t("quiz_section.title", "Trouvez votre signature.")}
            </h1>
            <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed font-light">
              {t(
                "quiz_section.desc",
                "Cinq étapes intuitives pour révéler les extraits Lévania accordés à votre caractère et à vos préférences."
              )}
            </p>
          </div>

          <PerfumeFinder />
        </div>
      </main>

      <Footer />
    </div>
  );
}
