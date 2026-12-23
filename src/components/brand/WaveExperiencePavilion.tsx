"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CAMPAIGN_MEDIA } from "@/lib/editorialMedia";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";

type WavePanelId = "signature" | "soyeuse" | "intense";

interface WavePanel {
  id: WavePanelId;
  title: string;
  notes: string;
  description: string;
  image: string;
  href: string;
  cta: string;
}

const PANELS_BY_LOCALE: Record<"fr" | "en" | "ar", WavePanel[]> = {
  fr: [
    {
      id: "signature",
      title: "Onde Signature",
      notes: "Safran, Rose de Damas, Ambre",
      description:
        "L'équilibre solaire de la maison. Chaleur minérale, structure boisée et tenue 14h+.",
      image: CAMPAIGN_MEDIA.heroBottle,
      href: "/collections#signature",
      cta: "Découvrir l'onde",
    },
    {
      id: "soyeuse",
      title: "Onde Soyeuse",
      notes: "Néroli, Petitgrain, Musc coton",
      description:
        "La clarté des vergers du Cap Bon au matin. Aérien, lumineux, caressant sur la peau.",
      image: CAMPAIGN_MEDIA.ondeSoyeuse,
      href: "/collections#soyeuse",
      cta: "Découvrir l'onde",
    },
    {
      id: "intense",
      title: "Onde Sombre",
      notes: "Encens, Oud, Cuir fumé",
      description:
        "Une écriture nocturne et charnelle, pensée pour les sillages d'exception.",
      image: CAMPAIGN_MEDIA.ondeSombre,
      href: "/collections#intense",
      cta: "Découvrir l'onde",
    },
  ],
  en: [
    {
      id: "signature",
      title: "Signature Wave",
      notes: "Saffron, Damascus Rose, Amber",
      description:
        "The solar balance of the house. Mineral warmth, woody architecture and 14h+ longevity.",
      image: CAMPAIGN_MEDIA.heroBottle,
      href: "/collections#signature",
      cta: "Explore wave",
    },
    {
      id: "soyeuse",
      title: "Silken Wave",
      notes: "Neroli, Petitgrain, Cotton Musk",
      description:
        "Morning light over Cap Bon groves. Airy, crystalline and effortless on skin.",
      image: CAMPAIGN_MEDIA.ondeSoyeuse,
      href: "/collections#soyeuse",
      cta: "Explore wave",
    },
    {
      id: "intense",
      title: "Dark Wave",
      notes: "Incense, Oud, Smoked Leather",
      description:
        "A nocturnal, enveloping trail sculpted for unmistakable evening presence.",
      image: CAMPAIGN_MEDIA.ondeSombre,
      href: "/collections#intense",
      cta: "Explore wave",
    },
  ],
  ar: [
    {
      id: "signature",
      title: "الموجة التوقيع",
      notes: "زعفران، ورد دمشقي، عنبر",
      description: "التوازن الشمسي للدار. دفء معدني وهيكل خشبي بثبات يتجاوز 14 ساعة.",
      image: CAMPAIGN_MEDIA.heroBottle,
      href: "/collections#signature",
      cta: "اكتشف الموجة",
    },
    {
      id: "soyeuse",
      title: "الموجة الحريرية",
      notes: "نيرولي، بتيتغرين، مسك أبيض",
      description: "صفاء بساتين الوطن القبلي عند الفجر. ناعم ومشرق على البشرة.",
      image: CAMPAIGN_MEDIA.ondeSoyeuse,
      href: "/collections#soyeuse",
      cta: "اكتشف الموجة",
    },
    {
      id: "intense",
      title: "الموجة الداكنة",
      notes: "بخور، عود، جلد مدخن",
      description: "كتابة ليلية عميقة ومهيبة لعشاق الفوحان الاستثنائي.",
      image: CAMPAIGN_MEDIA.ondeSombre,
      href: "/collections#intense",
      cta: "اكتشف الموجة",
    },
  ],
};

export function WaveExperiencePavilion() {
  const { t, locale } = useLanguage();
  const [activeId, setActiveId] = useState<WavePanelId>("signature");
  const panels = PANELS_BY_LOCALE[locale] || PANELS_BY_LOCALE.fr;

  return (
    <section id="ondes" className="w-full bg-[#0B0A09] text-[#F4F0E8] py-20 sm:py-28 border-t border-[rgba(244,240,232,0.1)]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 reveal-section">
          <div className="space-y-3 max-w-xl">
            <p className="text-xs tracking-[0.14em] text-[#C4A46A]">
              {t("pavilion.tag", "Trois écritures olfactives")}
            </p>
            <h2 className="font-display text-fluid-section font-normal text-[#F4F0E8]">
              {t("pavilion.title", "Les Trois Ondes")}
            </h2>
          </div>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 text-xs tracking-[0.06em] text-[#DEC694] hover:text-[#F4F0E8] border-b border-[#C4A46A]/50 pb-1 self-start md:self-auto transition-colors"
          >
            <span>{t("pavilion.view_all_collections", "Voir les collections")}</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" strokeWidth={1.5} />
          </Link>
        </div>

        {/* Expanding Architectural Triptych */}
        <div className="flex flex-col lg:flex-row gap-3 lg:h-[620px]">
          {panels.map((panel, idx) => {
            const isActive = activeId === panel.id;
            return (
              <div
                key={panel.id}
                onMouseEnter={() => setActiveId(panel.id)}
                onClick={() => setActiveId(panel.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveId(panel.id);
                  }
                }}
                aria-pressed={isActive}
                className={cn(
                  "relative overflow-hidden cursor-pointer transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] min-h-[340px] lg:min-h-0 bg-[#141210] border border-[rgba(244,240,232,0.1)] rounded-[2px]",
                  isActive ? "lg:flex-[2.2]" : "lg:flex-[1]"
                )}
              >
                <Image
                  src={panel.image}
                  alt={panel.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className={cn(
                    "object-cover transition-transform duration-1000 ease-out",
                    isActive ? "scale-[1.03]" : "scale-[1.0] opacity-75"
                  )}
                />
                <div
                  className={cn(
                    "absolute inset-0 transition-opacity duration-500",
                    isActive
                      ? "bg-gradient-to-t from-[#0B0A09]/92 via-[#0B0A09]/35 to-transparent"
                      : "bg-gradient-to-t from-[#0B0A09]/88 via-[#0B0A09]/45 to-[#0B0A09]/25"
                  )}
                />

                {/* Active Architectural Corner Ticks & Oxblood-to-Brass Progress Hairline */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute top-4 left-4 w-3.5 h-3.5 border-t border-l border-[#C4A46A] transition-opacity duration-500",
                    isActive ? "opacity-90" : "opacity-0"
                  )}
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute top-4 right-4 w-3.5 h-3.5 border-t border-r border-[#C4A46A] transition-opacity duration-500",
                    isActive ? "opacity-90" : "opacity-0"
                  )}
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#3B121C] via-[#8E2940] to-[#C4A46A] origin-left rtl:origin-right transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    isActive ? "scale-x-100" : "scale-x-0"
                  )}
                />

                <div className="absolute inset-x-0 bottom-0 p-7 sm:p-9 flex flex-col justify-between h-full">
                  <span
                    className={cn(
                      "text-[11px] tabular-nums tracking-[0.2em] transition-colors duration-500",
                      isActive ? "text-[#DEC694]" : "text-[#F4F0E8]/55"
                    )}
                  >
                    0{idx + 1}
                  </span>
                  <div className="space-y-2.5 max-w-md">
                    <p className="text-[11px] tracking-[0.1em] text-[#DEC694]">
                      {panel.notes}
                    </p>
                    <h3 className="font-display text-3xl sm:text-4xl font-normal text-[#F4F0E8]">
                      {panel.title}
                    </h3>
                    <div
                      className={cn(
                        "transition-all duration-500 overflow-hidden",
                        isActive
                          ? "max-h-40 opacity-100 pt-2"
                          : "max-h-0 opacity-0 lg:max-h-0"
                      )}
                    >
                      <p className="text-sm text-[#CBC3B6] leading-relaxed mb-5">
                        {panel.description}
                      </p>
                      <Link
                        href={panel.href}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-2.5 text-xs tracking-[0.06em] font-medium text-[#F4F0E8] border-b border-[#C4A46A] pb-1 hover:text-[#DEC694] transition-colors"
                      >
                        <span>{panel.cta}</span>
                        <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" strokeWidth={1.5} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
