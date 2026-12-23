"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Search, X } from "lucide-react";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { ProductCard } from "@/components/products/ProductCard";
import {
  getAllProducts,
  fetchRemoteProducts,
  PRODUCTS_UPDATED_EVENT,
} from "@/lib/catalogue";
import { Product } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

type WaveFilter = "all" | "signature" | "soyeuse" | "intense";

const WAVE_FILTERS: { id: WaveFilter; label: string; fb: string }[] = [
  { id: "all", label: "shop.tab_all", fb: "Toutes les créations" },
  { id: "signature", label: "shop.tab_sig", fb: "Onde Signature" },
  { id: "soyeuse", label: "shop.tab_soyeuse", fb: "Onde Soyeuse" },
  { id: "intense", label: "shop.tab_intense", fb: "Onde Sombre" },
];

export default function ShopPage() {
  const { t } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedWave, setSelectedWave] = useState<WaveFilter>("all");
  const [selectedFamily, setSelectedFamily] = useState<string>("all");
  const [sortBy, setSortBy] = useState<
    "featured" | "price-asc" | "price-desc" | "bestseller"
  >("featured");

  useEffect(() => {
    setProducts(getAllProducts());
    fetchRemoteProducts().then((remote) => {
      if (Array.isArray(remote)) setProducts(remote);
    });
    const handleUpdate = () => setProducts(getAllProducts());
    window.addEventListener(PRODUCTS_UPDATED_EVENT, handleUpdate);
    return () => window.removeEventListener(PRODUCTS_UPDATED_EVENT, handleUpdate);
  }, []);

  const families = ["all", "Amber", "Woody", "Floral", "Citrus", "Spicy"];

  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return products
      .filter((product) => {
        const matchesSearch =
          !q ||
          (product.name || "").toLowerCase().includes(q) ||
          (product.description || "").toLowerCase().includes(q) ||
          (product.topNotes || []).some((n) => (n || "").toLowerCase().includes(q)) ||
          (product.baseNotes || []).some((n) => (n || "").toLowerCase().includes(q));

        const matchesWave =
          selectedWave === "all" ||
          product.collectionSlug === selectedWave ||
          (!product.collectionSlug && selectedWave === "signature");

        const matchesFamily =
          selectedFamily === "all" || product.fragranceFamily === selectedFamily;

        return matchesSearch && matchesWave && matchesFamily;
      })
      .sort((a, b) => {
        if (sortBy === "bestseller") {
          return (a.bestsellerRank || 99) - (b.bestsellerRank || 99);
        }
        if (sortBy === "price-asc") {
          return (a.formats?.[0]?.priceTND || 0) - (b.formats?.[0]?.priceTND || 0);
        }
        if (sortBy === "price-desc") {
          return (b.formats?.[0]?.priceTND || 0) - (a.formats?.[0]?.priceTND || 0);
        }
        return 0;
      });
  }, [products, searchQuery, selectedWave, selectedFamily, sortBy]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <Navbar />

      <main className="flex-1 pt-36 sm:pt-44 pb-24">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          {/* Calm Editorial Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[var(--border-hairline)]">
            <div className="space-y-3 max-w-xl">
              <p className="text-xs tracking-[0.14em] text-[var(--accent-brass)]">
                {t("nav.brand_subtitle", "Catalogue Lévania")}
              </p>
              <h1 className="font-display text-fluid-display font-normal text-[var(--ink-primary)]">
                {t("shop.title", "La Boutique")}
              </h1>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed font-light">
                {t(
                  "shop.subtitle",
                  "Extraits et eaux de parfum en flacons 50ml et 100ml, livrés dans leur écrin cylindrique vert olive."
                )}
              </p>
            </div>
            <p className="text-xs text-[var(--ink-muted)] tabular-nums">
              {filteredProducts.length} {t("shop.bottles_count", "création(s)")}
            </p>
          </div>

          {/* Hairline Filter & Search Bar */}
          <div className="py-6 border-b border-[var(--border-hairline)] space-y-5 mb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              {/* Wave underline tabs */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {WAVE_FILTERS.map((wf) => {
                  const isActive = selectedWave === wf.id;
                  return (
                    <button
                      key={wf.id}
                      type="button"
                      onClick={() => setSelectedWave(wf.id)}
                      className={cn(
                        "text-sm pb-2 whitespace-nowrap transition-colors cursor-pointer border-b",
                        isActive
                          ? "text-[var(--ink-primary)] border-[#C4A46A] font-medium"
                          : "text-[var(--ink-muted)] border-transparent hover:text-[var(--ink-primary)]"
                      )}
                    >
                      {t(wf.label, wf.fb)}
                    </button>
                  );
                })}
              </div>

              {/* Minimal Underline Search */}
              <div className="relative w-full md:w-80 lg:w-96 border-b border-[var(--border-strong)] focus-within:border-[#C4A46A] transition-colors">
                <Search className="w-4 h-4 absolute left-0 rtl:left-auto rtl:right-0 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" strokeWidth={1.5} />
                <input
                  type="text"
                  placeholder="Rechercher un parfum, une note…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="atelier-input pl-7 rtl:pl-6 rtl:pr-7 pr-6 py-2 text-sm border-0"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-0 rtl:right-auto rtl:left-0 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] p-1 cursor-pointer"
                    aria-label="Effacer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Family filters & Sort */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                {families.map((fam) => {
                  const isActive = selectedFamily === fam;
                  return (
                    <button
                      key={fam}
                      type="button"
                      onClick={() => setSelectedFamily(fam)}
                      className={cn(
                        "transition-colors whitespace-nowrap cursor-pointer",
                        isActive
                          ? "text-[var(--accent-brass)] font-medium underline underline-offset-4"
                          : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                      )}
                    >
                      {fam === "all"
                        ? t("shop.all_families", "Toutes familles")
                        : t("family." + fam.toLowerCase(), fam)}
                    </button>
                  );
                })}
              </div>

              <label className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                <span>Trier :</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="bg-transparent border-b border-[var(--border-hairline)] py-1 text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[#C4A46A] cursor-pointer"
                >
                  <option value="featured">{t("shop.sort_featured", "Sélection")}</option>
                  <option value="bestseller">{t("shop.sort_bestseller", "Les plus prisés")}</option>
                  <option value="price-asc">{t("shop.sort_price_asc", "Prix croissant")}</option>
                  <option value="price-desc">{t("shop.sort_price_desc", "Prix décroissant")}</option>
                </select>
              </label>
            </div>
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="py-24 text-center space-y-5">
              <p className="font-display text-3xl text-[var(--ink-primary)] font-normal">
                {t("shop.no_results", "Aucun flacon ne correspond à votre sélection.")}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedWave("all");
                  setSelectedFamily("all");
                  setSearchQuery("");
                }}
                className="atelier-link-underline cursor-pointer"
              >
                {t("shop.reset_filters", "Réinitialiser les filtres")}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-14">
              {filteredProducts.map((prod, idx) => (
                <ProductCard key={prod.id} product={prod} priority={idx < 4} />
              ))}
            </div>
          )}

          {/* Quiet Reassurance Strip */}
          <div className="mt-24 pt-12 border-t border-[var(--border-hairline)] grid grid-cols-1 md:grid-cols-3 gap-10 text-sm">
            <div className="space-y-1.5">
              <h3 className="font-display text-xl font-normal text-[var(--ink-primary)]">
                Flacons scellés à la main
              </h3>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                Chaque flacon est contrôlé, scellé et livré dans son cylindre opaque vert olive.
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-display text-xl font-normal text-[var(--ink-primary)]">
                Certificat QR nominatif
              </h3>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                Traçabilité numérique dédiée avec numéro de lot et date de mise en flacon.
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-display text-xl font-normal text-[var(--ink-primary)]">
                Expédition 24–48h Tunisie
              </h3>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                Livraison offerte dès 200 TND. Règlement à la livraison ou par carte.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
