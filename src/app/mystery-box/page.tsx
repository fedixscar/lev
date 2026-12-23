"use client";

import React from "react";
import Image from "next/image";
import { Check, ShoppingBag } from "lucide-react";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { formatTND } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useNotification } from "@/context/NotificationContext";
import { CAMPAIGN_MEDIA } from "@/lib/editorialMedia";
import { useLanguage } from "@/context/LanguageContext";

interface MysteryBoxTier {
  id: string;
  name: string;
  waveTitle: string;
  priceTND: number;
  guaranteedMinValueTND: number;
  description: string;
  image: string;
  possibleContents: string[];
  stockRemaining: number;
}

export default function MysteryBoxPage() {
  const { addItem } = useCart();
  const { showToast } = useNotification();
  const { t } = useLanguage();

  const boxes: MysteryBoxTier[] = [
    {
      id: "mystery-bronze",
      name: "Initiation Olfactive",
      waveTitle: "Onde Soyeuse",
      priceTND: 150,
      guaranteedMinValueTND: 195,
      description:
        "Un flacon 50ml sélectionné au hasard parmi nos signatures et deux échantillons 5ml scellés dans leur cylindre.",
      image: CAMPAIGN_MEDIA.ondeSoyeuse,
      possibleContents: [
        "1 flacon 50ml parmi la collection active",
        "2 échantillons découverte 5ml",
        "Pochette en velours scellée à la cire",
      ],
      stockRemaining: 14,
    },
    {
      id: "mystery-gold",
      name: "Or Impérial",
      waveTitle: "Onde Signature",
      priceTND: 250,
      guaranteedMinValueTND: 350,
      description:
        "Un grand flacon 100ml issu des collections Signature ou Sombre accompagné d'un écrin double rigide.",
      image: CAMPAIGN_MEDIA.cylindersAtelier,
      possibleContents: [
        "1 flacon 100ml (valeur jusqu'à 350 TND)",
        "Écrin cylindrique double olive et laiton",
        "Carte privilège & 50 points fidélité",
      ],
      stockRemaining: 8,
    },
    {
      id: "mystery-royal",
      name: "Grand Sceau Royal",
      waveTitle: "Onde Sombre",
      priceTND: 420,
      guaranteedMinValueTND: 580,
      description:
        "Deux flacons complets (100ml + 50ml) réunis dans un coffret triptyque avec le coffret découverte complet.",
      image: CAMPAIGN_MEDIA.ondeSombre,
      possibleContents: [
        "2 flacons complets (100ml + 50ml)",
        "Coffret triptyque scellé à la main",
        "Coffret découverte 2ml & bon 50 TND",
      ],
      stockRemaining: 5,
    },
  ];

  const handleAdd = (box: MysteryBoxTier) => {
    addItem({
      productId: box.id,
      productName: `Mystery Box — ${box.name}`,
      productSlug: "mystery-box",
      image: box.image,
      formatSize: "100ml",
      unitPriceTND: box.priceTND,
      unitPriceMillimes: Math.round(box.priceTND * 1000),
      quantity: 1,
    });
    showToast("Ajouté au panier", `Mystery Box ${box.name} — ${formatTND(box.priceTND)}`, "luxury");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <Navbar />

      <main className="flex-1 pt-32 sm:pt-40 pb-24">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[var(--border-hairline)]">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs tracking-[0.14em] text-[var(--accent-brass)]">
                {t("mystery.tag", "Éditions limitées")}
              </p>
              <h1 className="font-display text-fluid-display font-normal">
                {t("mystery.title", "Mystery Boxes")}
              </h1>
              <p className="text-sm sm:text-base text-[var(--ink-muted)] font-light leading-relaxed">
                {t(
                  "mystery.subtitle",
                  "Exclusivement des flacons officiels neufs et scellés, avec une valeur marchande garantie supérieure au prix du coffret."
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {boxes.map((box) => (
              <article
                key={box.id}
                className="flex flex-col justify-between border-b border-[var(--border-hairline)] pb-10 lg:border-b-0 lg:pb-0 lg:border-r lg:pr-10 last:lg:border-r-0 last:lg:pr-0"
              >
                <div className="space-y-6">
                  <div className="relative aspect-[4/5] overflow-hidden bg-[var(--bg-surface)]">
                    <Image
                      src={box.image}
                      alt={box.name}
                      fill
                      sizes="(max-width: 1024px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                    <span className="text-[var(--accent-brass)]">{box.waveTitle}</span>
                    <span className="tabular-nums">{box.stockRemaining} restants</span>
                  </div>
                  <div>
                    <h2 className="font-display text-3xl font-normal">{box.name}</h2>
                    <p className="text-sm text-[var(--ink-muted)] leading-relaxed mt-2">
                      {box.description}
                    </p>
                  </div>
                  <ul className="space-y-2 text-xs text-[var(--ink-secondary)] pt-4 border-t border-[var(--border-hairline)]">
                    {box.possibleContents.map((c) => (
                      <li key={c} className="flex items-start gap-2.5">
                        <Check className="w-3.5 h-3.5 text-[#C4A46A] shrink-0 mt-0.5" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-8 mt-8 border-t border-[var(--border-hairline)] space-y-5">
                  <div className="flex items-baseline justify-between">
                    <span className="font-display text-3xl tabular-nums">
                      {formatTND(box.priceTND)}
                    </span>
                    <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                      Valeur min. {formatTND(box.guaranteedMinValueTND)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAdd(box)}
                    className="w-full py-3.5 luxury-btn-primary cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
                    <span>Réserver ce coffret</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
