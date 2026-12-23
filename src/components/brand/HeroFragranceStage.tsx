"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  PRODUCTS,
  getAllProducts,
  fetchRemoteProducts,
  PRODUCTS_UPDATED_EVENT,
} from "@/lib/catalogue";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}
import { Product } from "@/types";
import { formatTND, cn } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useNotification } from "@/context/NotificationContext";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedProduct } from "@/lib/i18n/catalogueLocale";
import { resolveEditorialProductImage } from "@/lib/editorialMedia";
import { MagneticButton } from "@/components/ui/MagneticButton";

const PerfumeBottle3D = dynamic(
  () => import("./PerfumeBottle3D").then((m) => m.PerfumeBottle3D),
  { ssr: false }
);

export function HeroFragranceStage() {
  const { t, locale } = useLanguage();
  const { addItem } = useCart();
  const { showToast } = useNotification();
  const heroRef = useRef<HTMLElement>(null);

  const [catalogue, setCatalogue] = useState<Product[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setCatalogue(getAllProducts());
    fetchRemoteProducts().then((p) => {
      if (Array.isArray(p) && p.length > 0) setCatalogue(p);
    });
    const onUpdate = () => setCatalogue(getAllProducts());
    window.addEventListener(PRODUCTS_UPDATED_EVENT, onUpdate);
    return () => window.removeEventListener(PRODUCTS_UPDATED_EVENT, onUpdate);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 26,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });

      // Scroll-scrubbed cinematic depth exit on desktop only (keeps mobile/iOS momentum scroll silky)
      mm.add("(min-width: 1024px)", () => {
        if (!heroRef.current) return;
        gsap.to(".hero-copy-col", {
          y: -64,
          opacity: 0.18,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });
        gsap.to(".hero-bottle-col", {
          y: 52,
          scale: 0.91,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });
        gsap.to(".hero-aura-glow", {
          scale: 1.28,
          y: -40,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.8,
          },
        });
      });
    }, heroRef);
    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  const rawList = catalogue.length > 0 ? catalogue : PRODUCTS;
  const featuredList = rawList
    .slice(0, 4)
    .map((p) => getLocalizedProduct(p, locale));

  const safeIndex = activeIndex % Math.max(1, featuredList.length);
  const activeProduct = featuredList[safeIndex] || featuredList[0];

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? featuredList.length - 1 : prev - 1
    );
  };
  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % featuredList.length);
  };

  const handleQuickAdd = () => {
    if (!activeProduct) return;
    const fmt =
      activeProduct.formats.find((f) => f.size === "100ml") ||
      activeProduct.formats[0];
    const img = resolveEditorialProductImage(activeProduct.images?.main, {
      collectionSlug: activeProduct.collectionSlug,
      atmosphere: activeProduct.atmosphere,
    });
    addItem({
      productId: activeProduct.id,
      productName: activeProduct.name,
      productSlug: activeProduct.slug,
      image: img,
      formatSize: fmt.size,
      unitPriceTND: fmt.priceTND,
      unitPriceMillimes: fmt.priceMillimes || Math.round(fmt.priceTND * 1000),
      quantity: 1,
    });
    showToast(
      t("hero.added_toast", "Ajouté au panier"),
      `${activeProduct.name}, ${fmt.size} — ${formatTND(fmt.priceTND)}`,
      "luxury"
    );
  };

  const activeFormat = activeProduct
    ? activeProduct.formats.find((f) => f.size === "100ml") ||
      activeProduct.formats[0]
    : null;

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative min-h-[100svh] w-full bg-[var(--bg-canvas)] text-[var(--ink-primary)] flex flex-col justify-between pt-28 sm:pt-36 pb-8 overflow-x-clip transition-colors duration-300"
    >
      {/* Subtle chiaroscuro studio glow behind the 3D bottle (desktop blur, zero-blur radial on mobile) */}
      <div
        aria-hidden="true"
        className="hero-aura-glow pointer-events-none absolute top-[18%] right-[-8%] lg:right-[6%] w-[70vw] lg:w-[56vw] max-w-[760px] h-[70vw] lg:h-[56vw] max-h-[760px] rounded-full opacity-30 lg:opacity-35 lg:blur-[130px] transition-colors duration-1000 lg:will-change-transform"
        style={{
          background:
            activeProduct?.atmosphere === "SAUVAGE"
              ? "radial-gradient(circle, rgba(91,143,178,0.45) 0%, transparent 68%)"
              : activeProduct?.atmosphere === "FÉMININE & SEXY"
              ? "radial-gradient(circle, rgba(138,34,58,0.42) 0%, transparent 68%)"
              : "radial-gradient(circle, rgba(196,164,106,0.38) 0%, transparent 68%)",
        }}
      />

      {/* Main Split Composition */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-6 items-center">
        {/* Left: Monumental Editorial Copy */}
        <div className="hero-copy-col lg:col-span-6 space-y-5 sm:space-y-8 py-2 lg:py-0 order-2 lg:order-1 lg:will-change-transform">
          <p className="hero-stagger text-xs sm:text-[13px] tracking-[0.14em] text-[var(--accent-brass)]">
            {t("hero.badge", "Haute Parfumerie — Nabeul, Tunisie")}
          </p>

          <h1 className="hero-stagger font-display text-fluid-hero font-normal text-[var(--ink-primary)] max-w-[12ch]">
            {t("hero.title_minimal", "L’architecture du sillage.")}
          </h1>

          <p className="hero-stagger text-base sm:text-[17px] text-[var(--ink-secondary)] leading-relaxed max-w-md font-light">
            {t(
              "hero.subtitle_minimal",
              "Extraits de parfum à 28%, façonnés à la main en Tunisie et scellés dans leur écrin cylindrique vert olive."
            )}
          </p>

          <div className="hero-stagger flex flex-wrap items-center gap-4 pt-2">
            <MagneticButton strength={0.18}>
              <Link
                href="/shop"
                className="px-8 py-4 luxury-btn-primary text-[13px] rounded-[2px]"
              >
                <span>{t("hero.cta_explore", "Explorer la maison")}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
              </Link>
            </MagneticButton>

            <Link
              href="/discover"
              className="px-7 py-4 luxury-btn-secondary text-[13px] rounded-[2px]"
            >
              {t("hero.cta_finder", "Diagnostic olfactif")}
            </Link>
          </div>
        </div>

        {/* Right: Interactive 3D Glass Perfume Bottle */}
        <div className="hero-bottle-col lg:col-span-6 flex flex-col items-center order-1 lg:order-2 gap-3 lg:will-change-transform">
          <div className="relative w-full h-[290px] sm:h-[440px] lg:h-[63vh] lg:min-h-[460px] lg:max-h-[660px]">
            <PerfumeBottle3D
              name={activeProduct?.name || "Onde d'Or"}
              subtitle={activeProduct?.subtitle || "Extrait de Parfum"}
              volume={activeFormat?.size || "100ml"}
              atmosphere={activeProduct?.atmosphere}
              collectionSlug={activeProduct?.collectionSlug}
              interactive={true}
              labelVariant="ivory"
            />
          </div>

          <p className="hidden sm:block text-[11px] tracking-[0.14em] text-[var(--ink-muted)]">
            Glissez pour orienter · Double-cliquez pour vaporiser
          </p>
        </div>
      </div>

      {/* Bottom Hairline Creation Switcher */}
      {activeProduct && activeFormat && (
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 pt-6 pb-10 sm:pb-4 sm:pr-20 rtl:sm:pr-8 rtl:sm:pl-20">
          <div className="border-t border-[var(--border-hairline)] pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-6 min-w-0">
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="p-2 border border-[var(--border-strong)] hover:border-[#C4A46A] text-[var(--ink-primary)] transition-colors cursor-pointer"
                  aria-label="Création précédente"
                >
                  <ChevronLeft className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="p-2 border border-[var(--border-strong)] hover:border-[#C4A46A] text-[var(--ink-primary)] transition-colors cursor-pointer"
                  aria-label="Création suivante"
                >
                  <ChevronRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
                </button>
              </div>

              <div className="min-w-0">
                <div className="flex items-baseline gap-3">
                  <Link
                    href={`/products/${activeProduct.slug}`}
                    className="font-display text-xl sm:text-2xl text-[var(--ink-primary)] hover:text-[var(--accent-brass)] transition-colors truncate"
                  >
                    {activeProduct.name}
                  </Link>
                  <span className="text-xs text-[var(--ink-muted)] tabular-nums shrink-0">
                    {String(safeIndex + 1).padStart(2, "0")} /{" "}
                    {String(featuredList.length).padStart(2, "0")}
                  </span>
                </div>
                <p className="text-xs text-[var(--ink-muted)] truncate">
                  {activeProduct.collection} — {activeFormat.size},{" "}
                  {formatTND(activeFormat.priceTND)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="hidden md:flex items-center gap-2">
                {featuredList.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={cn(
                      "h-[2px] transition-all duration-300 cursor-pointer",
                      idx === safeIndex
                        ? "w-10 bg-[#C4A46A]"
                        : "w-5 bg-[var(--border-strong)] hover:bg-[#C4A46A]/60"
                    )}
                    aria-label={item.name}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleQuickAdd}
                className="atelier-link-underline text-[var(--accent-brass)] border-[var(--accent-brass)]/60 cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{t("hero.add_btn", "Ajouter au panier")}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
