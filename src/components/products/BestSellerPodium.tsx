"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}
import { Product } from "@/types";
import { formatTND, cn } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useNotification } from "@/context/NotificationContext";
import {
  getAllProducts,
  fetchRemoteProducts,
  PRODUCTS_UPDATED_EVENT,
} from "@/lib/catalogue";
import { ProductCard } from "./ProductCard";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedProduct, getLocalizedProducts } from "@/lib/i18n/catalogueLocale";
import { resolveEditorialProductImage } from "@/lib/editorialMedia";

interface BestSellerPodiumProps {
  products?: Product[];
}

export function BestSellerPodium({ products: initialProducts = [] }: BestSellerPodiumProps) {
  const { t, locale } = useLanguage();
  const { addItem } = useCart();
  const { showToast } = useNotification();

  const [productsList, setProductsList] = useState<Product[]>(initialProducts);
  const [selectedSize, setSelectedSize] = useState<"50ml" | "100ml">("100ml");
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setProductsList(getAllProducts());
    fetchRemoteProducts().then((remote) => {
      if (Array.isArray(remote)) setProductsList(remote);
    });
    const handleUpdate = () => setProductsList(getAllProducts());
    window.addEventListener(PRODUCTS_UPDATED_EVENT, handleUpdate);
    return () => window.removeEventListener(PRODUCTS_UPDATED_EVENT, handleUpdate);
  }, []);

  useEffect(() => {
    if (!gridRef.current || productsList.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const cards = gridRef.current?.querySelectorAll(".podium-card-item");
      if (cards && cards.length > 0) {
        gsap.from(cards, {
          y: 34,
          opacity: 0,
          duration: 0.85,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 86%",
            once: true,
          },
        });
      }
    }, gridRef);
    return () => ctx.revert();
  }, [productsList.length]);

  if (!productsList || productsList.length === 0) return null;

  const rawFlagship =
    productsList.find((p) => p.bestsellerRank === 1) || productsList[0];
  const flagship = rawFlagship ? getLocalizedProduct(rawFlagship, locale) : null;

  const otherProducts = getLocalizedProducts(
    productsList.filter((p) => p.id !== rawFlagship?.id).slice(0, 8),
    locale
  );

  if (!flagship) return null;

  const flagshipFormats =
    flagship.formats && flagship.formats.length > 0
      ? flagship.formats
      : [{ size: "100ml" as const, priceTND: 295, priceMillimes: 295000, stock: 25, sku: "LEV-100" }];

  const activeFormat =
    flagshipFormats.find((f) => f.size === selectedSize) || flagshipFormats[0];

  const flagshipImg = resolveEditorialProductImage(flagship.images?.main, {
    collectionSlug: flagship.collectionSlug,
    atmosphere: flagship.atmosphere,
  });

  const handleQuickAdd = () => {
    addItem({
      productId: flagship.id,
      productName: flagship.name,
      productSlug: flagship.slug,
      image: flagshipImg,
      formatSize: activeFormat.size,
      unitPriceTND: activeFormat.priceTND,
      unitPriceMillimes:
        activeFormat.priceMillimes || Math.round(activeFormat.priceTND * 1000),
      quantity: 1,
    });
    showToast(
      t("toast.added_to_cart", "Ajouté au panier"),
      `${flagship.name}, ${activeFormat.size} — ${formatTND(activeFormat.priceTND)}`,
      "luxury"
    );
  };

  return (
    <section
      id="best-sellers"
      className="w-full bg-[var(--bg-canvas)] text-[var(--ink-primary)] py-24 sm:py-32 border-t border-[var(--border-hairline)]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-24">
        {/* Part 1: Asymmetric Flagship Creation Spread */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center reveal-section">
          <div className="curtain-reveal lg:col-span-7 relative aspect-[4/5] sm:aspect-[5/4] lg:aspect-[6/5] overflow-hidden bg-[var(--bg-surface)] rounded-[2px]">
            <Link href={`/products/${flagship.slug}`} className="block w-full h-full relative group">
              <Image
                src={flagshipImg}
                alt={flagship.name}
                fill
                priority
                unoptimized={flagshipImg.startsWith("data:")}
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
              />
            </Link>
          </div>

          <div className="lg:col-span-5 space-y-7">
            <p className="text-xs tracking-[0.14em] text-[var(--accent-brass)]">
              {t("bestsellers.tag", "Création phare")} — {flagship.collection}
            </p>

            <h2 className="font-display text-fluid-display font-normal text-[var(--ink-primary)]">
              {flagship.name}
            </h2>

            <p className="text-[15px] text-[var(--ink-secondary)] leading-[1.75] max-w-md font-light">
              {flagship.description || flagship.subtitle}
            </p>

            {/* Minimal Olfactory Notes List */}
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-[var(--ink-muted)] border-y border-[var(--border-hairline)] py-4">
              {flagship.topNotes?.slice(0, 2).length > 0 && (
                <span>
                  <strong className="font-medium text-[var(--ink-primary)]">Tête :</strong>{" "}
                  {flagship.topNotes.slice(0, 2).join(", ")}
                </span>
              )}
              {flagship.heartNotes?.slice(0, 2).length > 0 && (
                <span>
                  <strong className="font-medium text-[var(--ink-primary)]">Cœur :</strong>{" "}
                  {flagship.heartNotes.slice(0, 2).join(", ")}
                </span>
              )}
              {flagship.baseNotes?.slice(0, 2).length > 0 && (
                <span>
                  <strong className="font-medium text-[var(--ink-primary)]">Fond :</strong>{" "}
                  {flagship.baseNotes.slice(0, 2).join(", ")}
                </span>
              )}
            </div>

            {/* Format Switcher & Price */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-5">
                {flagshipFormats.map((fmt) => (
                  <button
                    key={fmt.size}
                    type="button"
                    onClick={() => setSelectedSize(fmt.size as "50ml" | "100ml")}
                    className={cn(
                      "text-sm pb-1 transition-colors cursor-pointer",
                      selectedSize === fmt.size
                        ? "text-[var(--ink-primary)] border-b border-[#C4A46A] font-medium"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                    )}
                  >
                    {fmt.size}
                  </button>
                ))}
              </div>
              <span className="font-display text-3xl text-[var(--ink-primary)] tabular-nums">
                {formatTND(activeFormat.priceTND)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleQuickAdd}
                className="px-8 py-4 luxury-btn-primary cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
                <span>{t("shop.add_to_cart", "Ajouter au panier")}</span>
              </button>
              <Link
                href={`/products/${flagship.slug}`}
                className="px-7 py-4 luxury-btn-secondary"
              >
                <span>{t("product.consult", "Découvrir")}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Part 2: Architectural Gallery Grid */}
        {otherProducts.length > 0 && (
          <div className="space-y-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
              <div className="space-y-2">
                <p className="text-xs tracking-[0.14em] text-[var(--accent-brass)]">
                  La collection
                </p>
                <h3 className="font-display text-3xl sm:text-4xl font-normal text-[var(--ink-primary)]">
                  {t("bestsellers.other_title", "Autres signatures")}
                </h3>
              </div>
              <Link href="/shop" className="atelier-link-underline self-start sm:self-auto">
                <span>{t("bestsellers.view_all", "Voir tout le catalogue")}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" strokeWidth={1.5} />
              </Link>
            </div>

            <div ref={gridRef} className="group/gallery grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-14">
              {otherProducts.map((prod) => (
                <div key={prod.id} className="podium-card-item">
                  <ProductCard product={prod} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
