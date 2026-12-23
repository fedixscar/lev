"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CAMPAIGN_MEDIA } from "@/lib/editorialMedia";
import { useLanguage } from "@/context/LanguageContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function MaisonHeritageSection() {
  const { t } = useLanguage();
  const imgWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const img = imgWrapRef.current?.querySelector(".parallax-img");
      if (img && imgWrapRef.current) {
        gsap.fromTo(
          img,
          { yPercent: -6, scale: 1.12 },
          {
            yPercent: 6,
            scale: 1.12,
            ease: "none",
            scrollTrigger: {
              trigger: imgWrapRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        );
      }
    });
    return () => mm.revert();
  }, []);

  const specs = [
    {
      label: t("heritage.spec1_label", "Concentration"),
      value: t("heritage.spec1_val", "28% extrait pur, macération 90 jours"),
    },
    {
      label: t("heritage.spec2_label", "Écrin"),
      value: t("heritage.spec2_val", "Cylindre rigide vert olive offert"),
    },
    {
      label: t("heritage.spec3_label", "Authenticité"),
      value: t("heritage.spec3_val", "Certificat numérique QR nominatif"),
    },
    {
      label: t("heritage.spec4_label", "Expédition"),
      value: t("heritage.spec4_val", "24 à 48h partout en Tunisie"),
    },
  ];

  return (
    <section id="atelier" className="w-full bg-[var(--bg-surface)] text-[var(--ink-primary)] border-t border-[var(--border-hairline)]">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Full-bleed Studio Packaging Photograph with Parallax + Curtain Reveal */}
        <div
          ref={imgWrapRef}
          className="curtain-reveal lg:col-span-6 relative aspect-[4/5] lg:aspect-auto lg:min-h-[760px] overflow-hidden bg-[#181512]"
        >
          <div className="parallax-img relative w-full h-full">
            <Image
              src={CAMPAIGN_MEDIA.cylindersAtelier}
              alt="Écrins cylindriques vert olive et flacon Lévania sur travertin"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0A09]/60 via-transparent to-transparent" />
          <span className="pointer-events-none absolute bottom-6 left-6 text-[10px] uppercase tracking-[0.2em] text-[#F4F0E8]/85 bg-[#0B0A09]/55 backdrop-blur-md border border-white/15 px-3 py-1.5">
            Cap Bon · Nabeul — Atelier Lévania
          </span>
        </div>

        {/* Right: Quiet Editorial Manifesto */}
        <div className="lg:col-span-6 px-6 sm:px-12 lg:px-20 py-20 lg:py-28 flex flex-col justify-between gap-14">
          <div className="space-y-8 reveal-section">
            <p className="text-xs tracking-[0.14em] text-[var(--accent-brass)]">
              {t("heritage.tag", "L'atelier du Cap Bon")}
            </p>

            <h2 className="font-display text-fluid-display font-normal text-[var(--ink-primary)]">
              {t("heritage.title", "La matière avant tout.")}
            </h2>

            <p className="text-[15px] sm:text-base text-[var(--ink-secondary)] leading-[1.75] max-w-lg font-light">
              {t(
                "heritage.p1",
                "Des fleurs d'oranger cueillies à l'aube à Nabeul jusqu'aux bois fumés d'Orient, chaque flacon Lévania est pensé comme un objet durable : verre épais, capot magnétique noir mat et cylindre protecteur opaque."
              )}
            </p>

            <blockquote className="border-l border-[#C4A46A] pl-6 rtl:border-l-0 rtl:border-r rtl:pl-0 rtl:pr-6 py-1 max-w-md">
              <p className="font-display italic text-xl sm:text-2xl leading-snug text-[var(--ink-primary)]">
                «{" "}
                {t(
                  "heritage.quote",
                  "Un grand parfum ne s'annonce pas : il laisse un souvenir exact."
                )}{" "}
                »
              </p>
            </blockquote>
          </div>

          <div className="space-y-10">
            <dl className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-6 text-sm"
                >
                  <dt className="text-[var(--ink-muted)] shrink-0">{spec.label}</dt>
                  <dd className="text-[var(--ink-primary)] sm:text-right rtl:sm:text-left font-normal">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap items-center gap-8">
              <Link href="/collections" className="atelier-link-underline">
                <span>{t("heritage.cta_collections", "Explorer les collections")}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" strokeWidth={1.5} />
              </Link>
              <Link href="/compose-box" className="atelier-link-underline">
                <span>{t("heritage.cta_gift", "Composer un coffret")}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
