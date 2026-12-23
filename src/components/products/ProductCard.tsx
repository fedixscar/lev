"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart, Plus } from "lucide-react";
import { Product } from "@/types";
import { formatTND, cn } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useNotification } from "@/context/NotificationContext";
import { useWishlist } from "@/context/WishlistContext";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedProduct } from "@/lib/i18n/catalogueLocale";
import { resolveEditorialProductImage } from "@/lib/editorialMedia";

interface ProductCardProps {
  product: Product;
  className?: string;
  priority?: boolean;
}

export function ProductCard({
  product: rawProduct,
  className,
  priority = false,
}: ProductCardProps) {
  const { t, locale } = useLanguage();
  const product = getLocalizedProduct(rawProduct, locale);
  const { addItem } = useCart();
  const { showToast } = useNotification();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const formats =
    product.formats && product.formats.length > 0
      ? product.formats
      : [
          {
            size: "50ml" as const,
            priceTND: 195,
            priceMillimes: 195000,
            stock: 40,
            sku: `LEV-${product.slug}-50`,
          },
        ];

  const [selectedFormat, setSelectedFormat] = useState<"50ml" | "100ml">(
    (formats[0]?.size as "50ml" | "100ml") || "50ml"
  );

  const isWishlisted = isInWishlist(product.id) || isInWishlist(product.slug);

  const activeFormat =
    formats.find((f) => f.size === selectedFormat) || formats[0];

  const mainImg = resolveEditorialProductImage(product.images?.main, {
    collectionSlug: product.collectionSlug,
    atmosphere: product.atmosphere,
    kind: "main",
  });

  const hoverImg = product.images?.packaging
    ? resolveEditorialProductImage(product.images.packaging, {
        collectionSlug: product.collectionSlug,
        atmosphere: product.atmosphere,
        kind: "packaging",
      })
    : mainImg;

  const hasAltImage = Boolean(hoverImg && hoverImg !== mainImg);
  const previewNotes = [
    ...(product.topNotes || []).slice(0, 1),
    ...(product.heartNotes || []).slice(0, 1),
    ...(product.baseNotes || []).slice(0, 1),
  ].filter(Boolean);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    addItem({
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      image: mainImg,
      formatSize: activeFormat.size,
      unitPriceTND: activeFormat.priceTND,
      unitPriceMillimes: activeFormat.priceMillimes || Math.round(activeFormat.priceTND * 1000),
      quantity: 1,
    });

    showToast(
      t("toast.added_to_cart", "Ajouté au panier"),
      `${product.name}, ${activeFormat.size} — ${formatTND(activeFormat.priceTND)}`,
      "luxury"
    );
  };

  return (
    <article
      className={cn(
        "group relative flex flex-col h-full bg-transparent text-[var(--ink-primary)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:group-hover/gallery:opacity-[0.58] lg:group-focus-within/gallery:opacity-[0.58] lg:hover:!opacity-100 lg:focus-within:!opacity-100 lg:hover:-translate-y-1.5",
        className
      )}
    >
      {/* Editorial Portrait Image Frame with Dual-Layer Crossfade & Brass Viewfinder */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#FAF7F2] dark:bg-[var(--bg-surface)] border border-[var(--border-hairline)] group-hover:border-[#C4A46A]/70 group-hover:shadow-[0_28px_60px_-28px_rgba(196,164,106,0.28)] transition-all duration-500 rounded-[2px]">
        {/* Architectural Top-Edge Brass Sheen Line */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 right-0 h-[1.5px] z-20 bg-gradient-to-r from-transparent via-[#DEC694] to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        />
        <Link
          href={`/products/${product.slug}`}
          className="block w-full h-full relative focus-visible:outline-2 focus-visible:outline-[#C4A46A]"
          aria-label={product.name}
        >
          {/* Base Image Layer */}
          <Image
            src={mainImg}
            alt={product.name}
            fill
            priority={priority}
            unoptimized={mainImg.startsWith("data:")}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={cn(
              "object-cover transition-all duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]",
              hasAltImage && "group-hover:opacity-0"
            )}
          />

          {/* True Crossfade Secondary Image Layer */}
          {hasAltImage && (
            <Image
              src={hoverImg}
              alt={`${product.name} — détail`}
              fill
              unoptimized={hoverImg.startsWith("data:")}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-contain p-3 bg-[#FAF7F2] opacity-0 scale-[0.97] transition-all duration-[750ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 group-hover:scale-[1.0]"
            />
          )}

          {/* Soft Obsidian Hover Scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A09]/78 via-[#0B0A09]/12 to-[#0B0A09]/28 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

          {/* Architectural Brass Viewfinder Corner Brackets */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t border-l border-[#C4A46A] opacity-0 -translate-x-1 -translate-y-1 transition-all duration-500 ease-out group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t border-r border-[#C4A46A] opacity-0 translate-x-1 -translate-y-1 transition-all duration-500 ease-out group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b border-l border-[#C4A46A] opacity-0 -translate-x-1 translate-y-1 transition-all duration-500 ease-out group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b border-r border-[#C4A46A] opacity-0 translate-x-1 translate-y-1 transition-all duration-500 ease-out group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0"
          />

          {/* Top-Left Olfactory Notes Quick-Peek Pill on Hover */}
          {previewNotes.length > 0 && (
            <div className="pointer-events-none hidden lg:flex absolute top-4 left-4 right-14 z-10 items-center opacity-0 -translate-y-1.5 transition-all duration-500 ease-out group-hover:opacity-100 group-hover:translate-y-0">
              <span className="text-[10px] tracking-[0.08em] text-[#F4F0E8] bg-[#0B0A09]/72 backdrop-blur-md border border-[rgba(196,164,106,0.35)] px-2.5 py-1 truncate">
                {previewNotes.join(" · ")}
              </span>
            </div>
          )}
        </Link>

        {/* Quiet Wishlist Trigger */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id, product.name);
          }}
          className={cn(
            "absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer",
            isWishlisted
              ? "bg-[#6A1D2E] text-[#F4F0E8]"
              : "bg-black/45 text-[#F4F0E8]/90 hover:bg-[#0B0A09] hover:text-[#DEC694] backdrop-blur-md border border-transparent hover:border-[#C4A46A]/50"
          )}
          aria-label={t("aria.add_wishlist", "Ajouter aux favoris")}
          aria-pressed={isWishlisted}
        >
          <Heart
            className={cn("w-4 h-4", isWishlisted && "fill-current")}
            strokeWidth={1.5}
          />
        </button>

        {/* Dual Action Hover Dock (Quick-Add + View) */}
        <div className="absolute left-3 right-3 bottom-3 z-20 flex gap-1.5 lg:translate-y-3 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]">
          <button
            type="button"
            onClick={handleAddToCart}
            className="flex-1 py-3 px-3.5 bg-[#0B0A09]/92 text-[#F4F0E8] border border-[rgba(244,240,232,0.2)] backdrop-blur-md text-[11px] uppercase tracking-[0.1em] font-medium flex items-center justify-between hover:bg-[#C4A46A] hover:text-[#0B0A09] hover:border-[#C4A46A] transition-colors duration-300 cursor-pointer"
          >
            <span>
              {t("shop.add_short", "Ajouter")} · {activeFormat.size}
            </span>
            <Plus className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
          </button>
          <Link
            href={`/products/${product.slug}`}
            aria-label={`Découvrir ${product.name}`}
            className="group/view px-3.5 py-3 bg-[#0B0A09]/92 text-[#DEC694] border border-[rgba(196,164,106,0.38)] backdrop-blur-md flex items-center justify-center hover:bg-[#F4F0E8] hover:text-[#0B0A09] hover:border-[#F4F0E8] transition-colors duration-300"
          >
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform duration-300 group-hover/view:translate-x-0.5 rtl:group-hover/view:-translate-x-0.5" strokeWidth={1.6} />
          </Link>
        </div>
      </div>

      {/* Clean Typographic Metadata with Sliding Brass Underline */}
      <div className="pt-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)] mb-1">
            <span>
              {t(
                "family." + (product.fragranceFamily || "").toLowerCase(),
                product.fragranceFamily
              )}
            </span>
            {product.atmosphere && (
              <span className="text-[var(--accent-brass)] font-medium tracking-[0.06em]">
                {product.atmosphere}
              </span>
            )}
          </div>
          <Link href={`/products/${product.slug}`} className="inline-block max-w-full">
            <h3 className="relative font-display text-xl sm:text-[22px] font-normal leading-snug text-[var(--ink-primary)] group-hover:text-[var(--accent-brass)] transition-colors duration-300 line-clamp-1 pb-0.5">
              {product.name}
              <span
                aria-hidden="true"
                className="block h-[1px] bg-[#C4A46A] origin-left rtl:origin-right scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
            </h3>
          </Link>
          <p className="text-xs text-[var(--ink-muted)] mt-1 line-clamp-1 transition-colors duration-300 group-hover:text-[var(--ink-secondary)]">
            {(product.topNotes || []).slice(0, 2).join(", ")}
            {(product.topNotes || []).length > 0 && (product.baseNotes || []).length > 0
              ? ", "
              : ""}
            {(product.baseNotes || [])[0] || product.subtitle}
          </p>
        </div>

        {/* Inline Size & Price Hairline Footer */}
        <div className="pt-3 border-t border-[var(--border-hairline)] group-hover:border-[#C4A46A]/45 transition-colors duration-500 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {formats.map((fmt) => (
              <button
                key={fmt.size}
                type="button"
                onClick={() => setSelectedFormat(fmt.size as "50ml" | "100ml")}
                className={cn(
                  "text-xs pb-0.5 transition-colors cursor-pointer",
                  selectedFormat === fmt.size
                    ? "text-[var(--ink-primary)] font-medium border-b border-[#C4A46A]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                )}
              >
                {fmt.size}
              </button>
            ))}
          </div>

          <span className="text-sm font-medium text-[var(--ink-primary)] tabular-nums transition-colors duration-300 group-hover:text-[var(--accent-brass)]">
            {formatTND(activeFormat.priceTND)}
          </span>
        </div>
      </div>
    </article>
  );
}
