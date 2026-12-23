"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { formatTND } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useNotification } from "@/context/NotificationContext";
import { CAMPAIGN_MEDIA } from "@/lib/editorialMedia";
import { useLanguage } from "@/context/LanguageContext";

export default function PromotionsPage() {
  const { t } = useLanguage();
  const { addItem } = useCart();
  const { showToast } = useNotification();

  const offers = [
    {
      id: "pack-mariage-royal",
      theme: "Mariage",
      title: "Le Coffret des Mariés",
      tagline: "Deux flacons 100ml dans leur écrin duo olive et laiton",
      description:
        "Onde d'Or et Néroli Flottant réunis dans un coffret rigide avec ruban satin oxblood et dédicace calligraphiée.",
      originalPriceTND: 555,
      promoPriceTND: 440,
      image: CAMPAIGN_MEDIA.giftCoffret,
      contents: [
        "1x Onde d'Or (100ml)",
        "1x Néroli Flottant (100ml)",
        "Écrin duo rigide & ruban satin",
        "Livraison express offerte",
      ],
    },
    {
      id: "pack-omra-serenite",
      theme: "Célébration",
      title: "Pack Sillage Sacré",
      tagline: "Accords boisés et ambrés sans compromis",
      description:
        "Oud Impérial 100ml accompagné d'Ambre Méditerranéen 50ml et d'un étui de voyage.",
      originalPriceTND: 535,
      promoPriceTND: 425,
      image: CAMPAIGN_MEDIA.ondeSombre,
      contents: [
        "1x Oud Impérial (100ml)",
        "1x Ambre Méditerranéen (50ml)",
        "Étui nomade de voyage",
        "Certificat d'authenticité QR",
      ],
    },
    {
      id: "pack-anniversaire-prestige",
      theme: "Anniversaire",
      title: "Coffret Sillage d'Olivier",
      tagline: "Une composition boisée fraîche pour marquer une date",
      description:
        "Sillage d'Olivier 100ml dans son cylindre vert olive, accompagné d'un flacon de sac 10ml offert.",
      originalPriceTND: 310,
      promoPriceTND: 250,
      image: CAMPAIGN_MEDIA.cylindersAtelier,
      contents: [
        "1x Sillage d'Olivier (100ml)",
        "1x Flacon nomade 10ml offert",
        "Cylindre scellé vert olive",
        "Carte de vœux sur coton",
      ],
    },
  ];

  const handleAddPack = (pack: (typeof offers)[number]) => {
    addItem({
      productId: pack.id,
      productName: pack.title,
      productSlug: "promotions",
      image: pack.image,
      formatSize: "100ml",
      unitPriceTND: pack.promoPriceTND,
      unitPriceMillimes: Math.round(pack.promoPriceTND * 1000),
      quantity: 1,
    });
    showToast("Ajouté au panier", `${pack.title} — ${formatTND(pack.promoPriceTND)}`, "luxury");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <Navbar />

      <main className="flex-1 pt-32 sm:pt-40 pb-24">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-16">
          {/* Header */}
          <div className="max-w-2xl pb-10 border-b border-[var(--border-hairline)] space-y-3">
            <p className="text-xs tracking-[0.14em] text-[var(--accent-brass)]">
              {t("promotions.pill", "Éditions & coffrets du mois")}
            </p>
            <h1 className="font-display text-fluid-display font-normal">
              {t("promotions.title", "Offres privées")}
            </h1>
            <p className="text-sm sm:text-base text-[var(--ink-muted)] font-light leading-relaxed">
              {t(
                "promotions.subtitle",
                "Sélections thématiques pour mariages, anniversaires et présents de maison."
              )}
            </p>
          </div>

          {/* Minimal Privilege Code Strip */}
          <div className="py-8 px-8 bg-[#3A101A] text-[#F4F0E8] flex flex-col md:flex-row md:items-center justify-between gap-6 border border-[rgba(196,164,106,0.28)]">
            <div className="space-y-1.5">
              <p className="text-xs tracking-[0.12em] text-[#DEC694]">Vente privée 24h</p>
              <h2 className="font-display text-2xl sm:text-4xl font-normal">
                -15% supplémentaires avec le code <span className="font-mono text-[#DEC694]">WAVE20</span>
              </h2>
              <p className="text-xs text-[#E2CFD3]">Dès 250 TND d&apos;achat sur la boutique et les coffrets.</p>
            </div>
            <Link
              href="/shop"
              className="px-7 py-3.5 bg-[#C4A46A] text-[#0B0A09] hover:bg-[#DEC694] text-xs font-medium inline-flex items-center gap-2 shrink-0 self-start md:self-auto transition-colors"
            >
              <span>Accéder à la boutique</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          </div>

          {/* Editorial Horizontal Spreads */}
          <div className="divide-y divide-[var(--border-hairline)]">
            {offers.map((pack, idx) => (
              <article
                key={pack.id}
                className="py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
              >
                <div
                  className={`lg:col-span-6 relative aspect-[4/3] overflow-hidden bg-[var(--bg-surface)] ${
                    idx % 2 === 1 ? "lg:order-2" : ""
                  }`}
                >
                  <Image
                    src={pack.image}
                    alt={pack.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>

                <div className="lg:col-span-6 space-y-6">
                  <p className="text-xs tracking-[0.12em] text-[var(--accent-brass)]">
                    {pack.theme}
                  </p>
                  <h3 className="font-display text-3xl sm:text-5xl font-normal">
                    {pack.title}
                  </h3>
                  <p className="font-display italic text-lg text-[var(--ink-secondary)]">
                    {pack.tagline}
                  </p>
                  <p className="text-sm text-[var(--ink-muted)] leading-relaxed max-w-md">
                    {pack.description}
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[var(--ink-secondary)] border-y border-[var(--border-hairline)] py-4">
                    {pack.contents.map((item) => (
                      <li key={item}>— {item}</li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap items-center justify-between gap-6 pt-2">
                    <div className="flex items-baseline gap-4">
                      <span className="font-display text-3xl tabular-nums">
                        {formatTND(pack.promoPriceTND)}
                      </span>
                      <span className="text-xs text-[var(--ink-muted)] line-through tabular-nums">
                        {formatTND(pack.originalPriceTND)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddPack(pack)}
                      className="px-7 py-3.5 luxury-btn-primary cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
                      <span>Commander</span>
                    </button>
                  </div>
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
