"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { ProductCard } from "@/components/products/ProductCard";
import {
  COLLECTIONS,
  getAllProducts,
  fetchRemoteProducts,
  PRODUCTS_UPDATED_EVENT,
} from "@/lib/catalogue";
import { Product } from "@/types";
import { CAMPAIGN_MEDIA } from "@/lib/editorialMedia";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedCollections } from "@/lib/i18n/catalogueLocale";
import { cn } from "@/lib/utils";

const COLLECTION_IMAGES: Record<string, string> = {
  signature: CAMPAIGN_MEDIA.heroBottle,
  soyeuse: CAMPAIGN_MEDIA.ondeSoyeuse,
  intense: CAMPAIGN_MEDIA.ondeSombre,
};

export default function CollectionsPage() {
  const { t, locale } = useLanguage();
  const collections = getLocalizedCollections(COLLECTIONS, locale);
  const [activeSlug, setActiveSlug] = useState<string>("signature");
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    setProducts(getAllProducts());
    fetchRemoteProducts().then((remote) => {
      if (Array.isArray(remote)) setProducts(remote);
    });
    const handleUpdate = () => setProducts(getAllProducts());
    window.addEventListener(PRODUCTS_UPDATED_EVENT, handleUpdate);
    return () => window.removeEventListener(PRODUCTS_UPDATED_EVENT, handleUpdate);
  }, []);

  const activeCollection =
    collections.find((c) => c.slug === activeSlug) || collections[0];
  const collectionProducts = products.filter(
    (p) => p.collectionSlug === activeSlug
  );
  const displayedProducts =
    collectionProducts.length > 0 ? collectionProducts : products;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <Navbar />

      <main className="flex-1 pt-32 sm:pt-40 pb-24">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-16">
          {/* Header & Selector */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-8 border-b border-[var(--border-hairline)]">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs tracking-[0.14em] text-[var(--accent-brass)]">
                {t("collections.pill", "Univers olfactifs")}
              </p>
              <h1 className="font-display text-fluid-display font-normal text-[var(--ink-primary)]">
                {t("collections.title", "Les Trois Collections")}
              </h1>
            </div>

            <div className="flex flex-wrap gap-6">
              {collections.map((col) => {
                const isActive = activeSlug === col.slug;
                return (
                  <button
                    key={col.slug}
                    type="button"
                    onClick={() => setActiveSlug(col.slug)}
                    className={cn(
                      "text-sm pb-2 border-b transition-colors cursor-pointer",
                      isActive
                        ? "text-[var(--ink-primary)] border-[#C4A46A] font-medium"
                        : "text-[var(--ink-muted)] border-transparent hover:text-[var(--ink-primary)]"
                    )}
                  >
                    {col.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Editorial Split Feature Banner */}
          <div className="grid grid-cols-1 lg:grid-cols-12 bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-hidden">
            <div className="lg:col-span-6 relative aspect-[4/3] lg:aspect-auto lg:min-h-[480px] bg-[#0B0A09]">
              <Image
                src={COLLECTION_IMAGES[activeSlug] || CAMPAIGN_MEDIA.heroBottle}
                alt={activeCollection.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            <div className="lg:col-span-6 p-8 sm:p-14 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <p className="text-xs tracking-[0.14em] text-[var(--accent-brass)]">
                  {activeCollection.waveExpression === "signature"
                    ? "Onde Signature"
                    : activeCollection.waveExpression === "soft"
                    ? "Onde Soyeuse"
                    : "Onde Sombre"}
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-normal text-[var(--ink-primary)]">
                  {activeCollection.name}
                </h2>
                <p className="font-display italic text-xl text-[var(--ink-secondary)]">
                  {activeCollection.tagline}
                </p>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed max-w-md">
                  {activeCollection.description}
                </p>
              </div>

              <div className="pt-6 border-t border-[var(--border-hairline)] flex items-center justify-between gap-4">
                <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                  {displayedProducts.length} création(s)
                </span>
                <Link href="/shop" className="atelier-link-underline">
                  <span>{t("collections.view_catalogue", "Tout le catalogue")}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" strokeWidth={1.5} />
                </Link>
              </div>
            </div>
          </div>

          {/* Collection Products */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-14">
            {displayedProducts.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
