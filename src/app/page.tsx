"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { EditorialChapterRail } from "@/components/navigation/EditorialChapterRail";
import { HeroFragranceStage } from "@/components/brand/HeroFragranceStage";
import { AtelierRibbon } from "@/components/brand/AtelierRibbon";
import { MaisonHeritageSection } from "@/components/brand/MaisonHeritageSection";
import { WaveExperiencePavilion } from "@/components/brand/WaveExperiencePavilion";
import { SavoirFaireScrollReel } from "@/components/brand/SavoirFaireScrollReel";
import { OlfactoryPyramidStage } from "@/components/discovery/OlfactoryPyramidStage";
import { BestSellerPodium } from "@/components/products/BestSellerPodium";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { CAMPAIGN_MEDIA } from "@/lib/editorialMedia";
import { useLanguage } from "@/context/LanguageContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function HomePage() {
  const { t } = useLanguage();
  const mainRef = useRef<HTMLElement>(null);
  const [quoteIdx, setQuoteIdx] = useState(0);

  const quotes = [
    {
      text: t(
        "reviews.r1_comment",
        "Une tenue remarquable du matin jusqu'au soir. Le cylindre vert olive est d'une sobriété et d'une élégance rares."
      ),
      author: t("reviews.r1_name", "Sarra M."),
      location: t("reviews.r1_city", "Tunis"),
      fragrance: t("reviews.r1_perfume", "Onde d'Or, 100ml"),
    },
    {
      text: t(
        "reviews.r2_comment",
        "Le certificat QR au nom de mon père a transformé ce cadeau en un souvenir précieux. Livraison reçue en 24h."
      ),
      author: t("reviews.r2_name", "Karim B."),
      location: t("reviews.r2_city", "Sousse"),
      fragrance: t("reviews.r2_perfume", "Oud Impérial, 100ml"),
    },
    {
      text: t(
        "reviews.r3_comment",
        "Une fleur d'oranger pure et lumineuse qui évoque immédiatement Nabeul. Raffinée, jamais entêtante."
      ),
      author: t("reviews.r3_name", "Amira K."),
      location: t("reviews.r3_city", "Sfax"),
      fragrance: t("reviews.r3_perfume", "Néroli Flottant, 50ml"),
    },
  ];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const isMobile =
      window.innerWidth < 1024 || window.matchMedia("(pointer: coarse)").matches;

    const ctx = gsap.context(() => {
      // Staggered editorial rises (snappier on mobile, zero heavy transforms)
      gsap.utils.toArray<HTMLElement>(".reveal-section").forEach((el) => {
        gsap.from(el, {
          y: isMobile ? 18 : 42,
          opacity: 0,
          duration: isMobile ? 0.55 : 1.0,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: isMobile ? "top 92%" : "top 86%",
            once: true,
          },
        });
      });

      // Architectural curtain unveils & scrubbed horology dial on desktop only
      if (!isMobile) {
        gsap.utils.toArray<HTMLElement>(".curtain-reveal").forEach((frame) => {
          gsap.fromTo(
            frame,
            { clipPath: "inset(12% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.15,
              ease: "power3.out",
              scrollTrigger: {
                trigger: frame,
                start: "top 84%",
                once: true,
              },
            }
          );
        });

        const dial = mainRef.current?.querySelector(".roue-ambient-dial");
        if (dial) {
          gsap.to(dial, {
            rotation: 120,
            ease: "none",
            scrollTrigger: {
              trigger: dial.parentElement as HTMLElement,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.7,
            },
          });
        }
      }
      // Ensure triggers below pinned SavoirFaireScrollReel compute accurate positions
    }, mainRef);
    const refreshTimer = isMobile ? 0 : window.setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => {
      if (refreshTimer) window.clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, []);

  const currentQuote = quotes[quoteIdx];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] overflow-x-clip">
      <Navbar />
      <EditorialChapterRail />

      <main ref={mainRef} className="flex-1">
        {/* Chapter 1 — Cinematic 3D Hero */}
        <HeroFragranceStage />

        {/* Subtle Atelier Signature Ribbon */}
        <AtelierRibbon />

        {/* Chapter 2 — Editorial Atelier Manifesto & Packaging */}
        <MaisonHeritageSection />

        {/* Chapter 3 — Expanding Triptych: Les Trois Ondes */}
        <WaveExperiencePavilion />

        {/* Chapter 3.5 — Pinned Horizontal Craftsmanship Cinema Reel */}
        <SavoirFaireScrollReel />

        {/* Chapter 4 — Flagship Showcase & Gallery Grid */}
        <BestSellerPodium />

        {/* Chapter 5 — Raw Material Architecture */}
        <OlfactoryPyramidStage />

        {/* Chapter 6 — Split Bespoke Atelier & Consultation */}
        <section id="coffrets" className="w-full bg-[var(--bg-surface)] border-t border-[var(--border-hairline)]">
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-2">
            {/* Gift Box Atelier */}
            <Link
              href="/compose-box"
              className="curtain-reveal group relative aspect-[4/3] lg:aspect-auto lg:min-h-[600px] overflow-hidden bg-[#141210] border-b lg:border-b-0 lg:border-r border-[var(--border-hairline)] flex items-end"
            >
              <Image
                src={CAMPAIGN_MEDIA.giftCoffret}
                alt="Coffret cylindrique vert olive avec ruban satin bordeaux et sceau en cire"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A09]/95 via-[#0B0A09]/65 to-[#0B0A09]/10" />
              <div className="relative z-10 p-8 sm:p-14 space-y-4 text-[#F4F0E8] max-w-lg">
                <p className="text-xs tracking-[0.14em] text-[#DEC694] font-medium">
                  {t("gift_section.tag", "Atelier cadeau")}
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-normal leading-[1.06]">
                  {t("gift_section.title", "Composer un coffret")}
                </h2>
                <p className="text-sm text-[#CBC3B6] leading-relaxed font-light">
                  {t(
                    "gift_section.desc",
                    "Écrin cylindrique olive et laiton, ruban de satin oxblood et dédicace manuscrite scellée à la cire."
                  )}
                </p>
                <span className="inline-flex items-center gap-2.5 text-xs tracking-[0.06em] font-medium border-b border-[#C4A46A] pb-1 pt-2 group-hover:text-[#DEC694] transition-colors">
                  <span>{t("gift_section.btn", "Personnaliser")}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" strokeWidth={1.5} />
                </span>
              </div>
            </Link>

            {/* Fragrance Consultation Quiz */}
            <Link
              href="/discover"
              className="curtain-reveal group relative aspect-[4/3] lg:aspect-auto lg:min-h-[600px] overflow-hidden bg-[#141210] flex items-end"
            >
              <Image
                src={CAMPAIGN_MEDIA.quizStudio}
                alt="Flacons d'échantillons en verre sur plateau en chêne fumé et mouillettes"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A09]/92 via-[#0B0A09]/40 to-transparent" />
              <div className="relative z-10 p-8 sm:p-14 space-y-4 text-[#F4F0E8] max-w-lg">
                <p className="text-xs tracking-[0.14em] text-[#C4A46A]">
                  {t("quiz_section.tag", "Consultation privée")}
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-normal leading-[1.06]">
                  {t("quiz_section.title", "Trouver votre signature")}
                </h2>
                <p className="text-sm text-[#CBC3B6] leading-relaxed font-light">
                  {t(
                    "quiz_section.desc",
                    "Cinq questions visuelles pour identifier les extraits et atmosphères qui correspondent à votre peau."
                  )}
                </p>
                <span className="inline-flex items-center gap-2.5 text-xs tracking-[0.06em] font-medium border-b border-[#C4A46A] pb-1 pt-2 group-hover:text-[#DEC694] transition-colors">
                  <span>{t("quiz_section.btn", "Commencer le diagnostic")}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" strokeWidth={1.5} />
                </span>
              </div>
            </Link>
          </div>
        </section>

        {/* Chapter 7 — Dignified Client Voice */}
        <section className="w-full bg-[var(--bg-canvas)] py-24 sm:py-32 border-t border-[var(--border-hairline)]">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center space-y-10 reveal-section">
            <div className="flex flex-col items-center gap-4">
              <span
                aria-hidden="true"
                className="block w-[1px] h-10 bg-gradient-to-b from-transparent via-[#3B121C] to-[#C4A46A]"
              />
              <p className="text-xs tracking-[0.14em] text-[var(--accent-brass)]">
                {t("reviews.tag", "Paroles de clients")}
              </p>
            </div>
            <blockquote
              key={quoteIdx}
              className="font-display italic text-2xl sm:text-4xl leading-[1.3] text-[var(--ink-primary)] font-normal animate-in fade-in duration-500"
            >
              « {currentQuote.text} »
            </blockquote>
            <div className="space-y-1 text-sm">
              <p className="font-medium text-[var(--ink-primary)]">
                {currentQuote.author}, {currentQuote.location}
              </p>
              <p className="text-xs text-[var(--ink-muted)]">
                {currentQuote.fragrance}
              </p>
            </div>
            <div className="flex items-center justify-center gap-4 pt-2">
              <button
                type="button"
                onClick={() =>
                  setQuoteIdx((prev) => (prev === 0 ? quotes.length - 1 : prev - 1))
                }
                className="p-2.5 border border-[var(--border-hairline)] hover:border-[#C4A46A] text-[var(--ink-primary)] transition-colors cursor-pointer"
                aria-label="Avis précédent"
              >
                <ChevronLeft className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
              </button>
              <div className="flex items-center gap-2.5" role="tablist" aria-label="Sélectionner un avis">
                {quotes.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={quoteIdx === idx}
                    aria-label={`Avis ${idx + 1}`}
                    onClick={() => setQuoteIdx(idx)}
                    className={`h-[2px] transition-all duration-500 cursor-pointer ${
                      quoteIdx === idx
                        ? "w-10 bg-gradient-to-r from-[#3B121C] via-[#8E2940] to-[#C4A46A]"
                        : "w-4 bg-[var(--border-strong)] hover:bg-[#C4A46A]/70"
                    }`}
                  />
                ))}
              </div>
              <span className="sr-only tabular-nums">
                {String(quoteIdx + 1).padStart(2, "0")} / {String(quotes.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() => setQuoteIdx((prev) => (prev + 1) % quotes.length)}
                className="p-2.5 border border-[var(--border-hairline)] hover:border-[#C4A46A] text-[var(--ink-primary)] transition-colors cursor-pointer"
                aria-label="Avis suivant"
              >
                <ChevronRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </section>

        {/* Chapter 8 — Oxblood Loyalty Band: La Roue du Destin */}
        <section id="roue" className="w-full bg-[#3A101A] text-[#F4F0E8] py-20 sm:py-28 border-t border-[rgba(196,164,106,0.25)] relative overflow-hidden">
          {/* Slow Cinematic Specular Sweep echoing the Footer LÉVANIA Wordmark */}
          <div
            aria-hidden="true"
            className="roue-sheen-sweep pointer-events-none absolute inset-y-0 left-0 w-1/2 will-change-transform"
          />
          {/* Scroll-scrubbed concentric horology dial */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 400"
            className="roue-ambient-dial pointer-events-none absolute -right-32 top-1/2 -translate-y-1/2 w-[520px] h-[520px] opacity-[0.14] text-[#DEC694] will-change-transform"
          >
            <circle cx="200" cy="200" r="190" fill="none" stroke="currentColor" strokeWidth="0.7" />
            <circle cx="200" cy="200" r="154" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="4 6" />
            <circle cx="200" cy="200" r="112" fill="none" stroke="currentColor" strokeWidth="0.7" />
            {Array.from({ length: 24 }).map((_, i) => (
              <line
                key={i}
                x1="200"
                y1="10"
                x2="200"
                y2={i % 3 === 0 ? "32" : "22"}
                stroke="currentColor"
                strokeWidth={i % 3 === 0 ? "1.1" : "0.6"}
                transform={`rotate(${i * 15} 200 200)`}
              />
            ))}
          </svg>

          <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="space-y-4 max-w-2xl reveal-section">
              <p className="text-xs tracking-[0.14em] text-[#DEC694]">
                {t("wheel_promo.tag", "Programme de privilèges")}
              </p>
              <h2 className="font-display text-fluid-section font-normal text-[#F4F0E8]">
                {t("wheel_promo.title", "La Roue du Destin")}
              </h2>
              <p className="text-sm sm:text-base text-[#E2CFD3] leading-relaxed font-light max-w-xl">
                {t(
                  "wheel_promo.desc",
                  "Chaque tranche de 10 TND d'achat crédite 1 point de Luck. Tournez la roue selon votre palier pour débloquer remises exclusives ou flacons offerts."
                )}
              </p>
            </div>

            <div className="shrink-0">
              <MagneticButton strength={0.2}>
                <Link
                  href="/account/luck"
                  className="px-9 py-4 bg-[#C4A46A] text-[#0B0A09] hover:bg-[#DEC694] transition-colors text-[13px] font-medium tracking-[0.06em] inline-flex items-center gap-3 rounded-[2px]"
                >
                  <span>{t("wheel_promo.btn", "Accéder à la roue")}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
                </Link>
              </MagneticButton>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
