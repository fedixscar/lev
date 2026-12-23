"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";

const ITEMS_BY_LOCALE = {
  fr: [
    "28% Extrait Pur",
    "Macération 90 Jours",
    "Fleur d'Oranger de Nabeul",
    "Écrin Cylindrique Vert Olive",
    "Flacon Verre Haute Densité",
    "Certificat QR Nominatif",
    "Expédition 24–48h Tunisie",
  ],
  en: [
    "28% Pure Extrait",
    "90-Day Maceration",
    "Cap Bon Orange Blossom",
    "Olive Cylindrical Vessel",
    "Heavy Optical Glass Flacon",
    "Individual QR Certificate",
    "24–48h Express Tunisia",
  ],
  ar: [
    "تركيز 28% خلاصة نقية",
    "تعتيق 90 يومًا",
    "زهر البرتقال من نابل",
    "علبة أسطوانية بلون الزيتون",
    "قارورة زجاجية فاخرة",
    "شهادة أصالة QR باسمك",
    "توصيل سريع 24–48 ساعة",
  ],
};

export function AtelierRibbon() {
  const { locale } = useLanguage();
  const items = ITEMS_BY_LOCALE[locale] || ITEMS_BY_LOCALE.fr;
  const doubled = [...items, ...items];

  return (
    <div
      aria-label="Signatures de la maison"
      className="relative w-full overflow-hidden border-y border-[var(--border-hairline)] bg-[var(--bg-surface)] py-4 group"
    >
      <div className="ribbon-edge-mask w-full overflow-hidden">
        <div className="flex w-max items-center animate-marquee-slow group-hover:[animation-play-state:paused]">
          {doubled.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center whitespace-nowrap text-xs tracking-[0.14em] uppercase text-[var(--ink-secondary)] px-7"
            >
              <span className="font-display italic normal-case tracking-normal text-base text-[var(--ink-primary)] transition-colors duration-300 hover:text-[#C4A46A]">
                {item}
              </span>
              <span
                className="ml-14 w-1.5 h-1.5 rotate-45 border border-[#C4A46A]/80 bg-[#3B121C]/60"
                aria-hidden="true"
              />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
