"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { ShoppingBag, ArrowRight } from "lucide-react";
import { Product } from "@/types";
import { formatTND, cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedProduct } from "@/lib/i18n/catalogueLocale";
import { resolveEditorialProductImage } from "@/lib/editorialMedia";

interface StickyPurchaseBarProps {
  product: Product;
  selectedSize: "50ml" | "100ml";
  quantity?: number;
  onSelectSize: (size: "50ml" | "100ml") => void;
  onAddToCart: () => void;
  onBuyNow: () => void;
}

export function StickyPurchaseBar({
  product,
  selectedSize,
  quantity = 1,
  onSelectSize,
  onAddToCart,
  onBuyNow,
}: StickyPurchaseBarProps) {
  const { t, locale } = useLanguage();
  const locProduct = getLocalizedProduct(product, locale);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsVisible(window.scrollY > 560);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!isVisible) return null;

  const activeFormat =
    product.formats.find((f) => f.size === selectedSize) || product.formats[0];

  const thumb = resolveEditorialProductImage(product.images.main, {
    collectionSlug: product.collectionSlug,
    atmosphere: product.atmosphere,
  });

  return (
    <aside
      aria-label={t("sticky.quick_bar_aria", "Barre d'achat rapide")}
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#0B0A09]/97 sm:bg-[#0B0A09]/95 sm:backdrop-blur-xl border-t border-[rgba(244,240,232,0.16)] text-[#F4F0E8] py-2.5 sm:py-3 pb-[max(0.625rem,env(safe-area-inset-bottom))] px-4 sm:px-8 animate-in slide-in-from-bottom duration-300"
    >
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3 sm:gap-4">
        {/* Left: Compact Truncated Title & Mobile Inline Price */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
          <div className="relative w-9 h-11 sm:w-10 sm:h-12 overflow-hidden bg-[#171411] shrink-0 rounded-[2px]">
            <Image src={thumb} alt={locProduct.name} fill className="object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="font-display text-[15px] sm:text-lg font-normal truncate leading-tight whitespace-nowrap">
              {locProduct.name}
            </h4>
            <p className="text-[11px] text-[#A49B8F] truncate hidden sm:block">
              {locProduct.collection}
            </p>
            <p className="text-[11px] text-[#DEC694] tabular-nums sm:hidden truncate mt-0.5">
              {activeFormat.size} · {formatTND(activeFormat.priceTND * quantity)}
              {quantity > 1 ? ` ×${quantity}` : ""}
            </p>
          </div>
        </div>

        {/* Right: Controls & Primary CTA */}
        <div className="flex items-center gap-2 sm:gap-5 shrink-0">
          <div className="hidden md:flex items-center gap-3 text-xs">
            {product.formats.map((fmt) => (
              <button
                key={fmt.size}
                type="button"
                onClick={() => onSelectSize(fmt.size)}
                className={cn(
                  "pb-0.5 transition-colors cursor-pointer",
                  selectedSize === fmt.size
                    ? "text-[#F4F0E8] border-b border-[#C4A46A] font-medium"
                    : "text-[#A49B8F] hover:text-[#F4F0E8]"
                )}
              >
                {fmt.size}
              </button>
            ))}
          </div>

          <span className="hidden sm:inline font-display text-lg sm:text-xl tabular-nums whitespace-nowrap">
            {formatTND(activeFormat.priceTND * quantity)}
            {quantity > 1 && (
              <span className="ml-1.5 text-xs text-[#A49B8F] font-sans">
                ×{quantity}
              </span>
            )}
          </span>

          <button
            type="button"
            onClick={onAddToCart}
            className="p-2.5 sm:px-4 sm:py-2.5 border border-[rgba(244,240,232,0.28)] hover:border-[#C4A46A] text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer"
            aria-label={t("shop.add_to_cart", "Ajouter au panier")}
          >
            <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
            <span className="hidden sm:inline">{t("sticky.add", "Ajouter")}</span>
          </button>

          <button
            type="button"
            onClick={onBuyNow}
            aria-label={t("sticky.order", "Commander")}
            className="px-3.5 sm:px-5 py-2.5 bg-[#C4A46A] text-[#0B0A09] hover:bg-[#DEC694] text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span className="hidden sm:inline">{t("sticky.order", "Commander")}</span>
            <ArrowRight className="w-4 h-4 sm:w-3.5 sm:h-3.5 rtl:rotate-180" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </aside>
  );
}
