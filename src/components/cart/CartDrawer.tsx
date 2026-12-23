"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, Plus, Minus, Trash2, ArrowRight, Tag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatTND, formatMillimes } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import { resolveEditorialProductImage } from "@/lib/editorialMedia";

export function CartDrawer() {
  const { t } = useLanguage();
  const {
    items,
    removeItem,
    updateQuantity,
    isCartOpen,
    setIsCartOpen,
    subtotalTND,
    discountTND,
    deliveryFeeTND,
    totalMillimes,
    projectedLuck,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponCodeInput, setCouponCodeInput] = useState("");
  const [couponMessage, setCouponMessage] = useState<{ text: string; error: boolean } | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsCartOpen(false);
    };
    if (isCartOpen) {
      document.addEventListener("keydown", onKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCodeInput.trim()) return;
    const res = applyCoupon(couponCodeInput);
    setCouponMessage({ text: res.message, error: !res.success });
    if (res.success) {
      setCouponCodeInput("");
    }
  };

  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label="Panier">
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 rtl:right-auto rtl:left-0 max-w-full flex">
        <div className="w-screen max-w-[440px] bg-[var(--bg-canvas)] border-l rtl:border-l-0 rtl:border-r border-[var(--border-hairline)] shadow-2xl flex flex-col text-[var(--ink-primary)] animate-in slide-in-from-right duration-300">
          {/* Header */}
          <div className="px-7 py-6 border-b border-[var(--border-hairline)] flex items-center justify-between">
            <div className="flex items-baseline gap-3">
              <h2 className="font-display text-2xl font-normal">
                {t("cart.drawer_title", "Votre sélection")}
              </h2>
              <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                ({count})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              className="p-2 -mr-2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
              aria-label={t("common.close", "Fermer")}
            >
              <X className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>

          {/* Shipping progress hairline */}
          <div className="px-7 py-3.5 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs">
            {subtotalTND >= 200 ? (
              <p className="text-[var(--accent-brass)] font-medium">
                {t("cart.free_shipping_achieved", "Livraison express offerte partout en Tunisie.")}
              </p>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[var(--ink-secondary)]">
                  <span>
                    {t("cart.free_shipping_prefix", "Encore")}{" "}
                    <strong className="text-[var(--ink-primary)] font-medium">
                      {formatTND(200 - subtotalTND)}
                    </strong>{" "}
                    {t("cart.free_shipping_suffix", "pour la livraison offerte")}
                  </span>
                  <span className="tabular-nums text-[var(--ink-muted)]">
                    {Math.min(100, Math.round((subtotalTND / 200) * 100))}%
                  </span>
                </div>
                <div className="w-full h-[2px] bg-[var(--border-hairline)] overflow-hidden">
                  <div
                    className="h-full bg-[#C4A46A] transition-all duration-500"
                    style={{ width: `${Math.min(100, (subtotalTND / 200) * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Items */}
          <div className="flex-1 overflow-y-auto px-7 py-6 divide-y divide-[var(--border-hairline)]">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-5">
                <p className="font-display text-2xl text-[var(--ink-primary)] font-normal">
                  {t("cart.empty_title", "Votre panier est vide.")}
                </p>
                <p className="text-sm text-[var(--ink-muted)] max-w-xs leading-relaxed">
                  {t("cart.empty_desc", "Parcourez nos créations ou laissez le diagnostic olfactif vous guider.")}
                </p>
                <Link
                  href="/shop"
                  onClick={() => setIsCartOpen(false)}
                  className="px-7 py-3 luxury-btn-primary"
                >
                  {t("cart.explore_btn", "Découvrir la boutique")}
                </Link>
              </div>
            ) : (
              items.map((item) => {
                const img = resolveEditorialProductImage(item.image);
                return (
                  <div key={item.id} className="py-5 first:pt-0 last:pb-0 flex gap-4">
                    <div className="relative w-20 h-24 overflow-hidden bg-[var(--bg-surface)] shrink-0 rounded-[2px]">
                      <Image
                        src={img}
                        alt={item.productName}
                        fill
                        unoptimized={img.startsWith("data:")}
                        className="object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-lg text-[var(--ink-primary)] leading-tight truncate">
                            {item.productName}
                          </h3>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="p-1 text-[var(--ink-muted)] hover:text-rose-500 transition-colors cursor-pointer"
                            aria-label={t("cart.delete_title", "Supprimer")}
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        </div>
                        <p className="text-xs text-[var(--ink-muted)] mt-1">
                          {item.formatSize}
                          {item.giftBoxDetails ? ` — ${t("cart.order_gift_box", "Coffret cadeau")}` : ""}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center border border-[var(--border-hairline)]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-7 h-7 flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                            aria-label="Diminuer la quantité"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-medium px-2.5 tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-7 h-7 flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                            aria-label="Augmenter la quantité"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-sm font-medium tabular-nums">
                          {formatTND(item.unitPriceTND * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Summary */}
          {items.length > 0 && (
            <div className="px-7 py-6 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-5">
              <form onSubmit={handleApplyCoupon} className="flex items-center gap-3 border-b border-[var(--border-strong)] focus-within:border-[#C4A46A] transition-colors">
                <Tag className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" strokeWidth={1.5} />
                <input
                  type="text"
                  placeholder={t("cart.coupon_placeholder", "Code privilège")}
                  value={couponCodeInput}
                  onChange={(e) => setCouponCodeInput(e.target.value)}
                  className="flex-1 bg-transparent py-2.5 text-xs uppercase tracking-[0.08em] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="text-xs font-medium text-[var(--accent-brass)] hover:text-[var(--ink-primary)] py-2 cursor-pointer transition-colors"
                >
                  {t("cart.coupon_apply", "Appliquer")}
                </button>
              </form>

              {couponMessage && (
                <p className={`text-xs ${couponMessage.error ? "text-rose-500" : "text-emerald-500"}`}>
                  {couponMessage.text}
                </p>
              )}

              {appliedCoupon && (
                <div className="flex items-center justify-between text-xs text-[var(--accent-brass)]">
                  <span>
                    Code {appliedCoupon.code} (-{appliedCoupon.discountValue}
                    {appliedCoupon.discountType === "percent" ? "%" : " TND"})
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="underline text-[var(--ink-muted)] hover:text-rose-500 cursor-pointer"
                  >
                    {t("cart.coupon_remove", "Retirer")}
                  </button>
                </div>
              )}

              <div className="space-y-2 text-xs text-[var(--ink-secondary)]">
                <div className="flex justify-between">
                  <span>{t("cart.subtotal", "Sous-total")}</span>
                  <span className="tabular-nums text-[var(--ink-primary)]">{formatTND(subtotalTND)}</span>
                </div>
                {discountTND > 0 && (
                  <div className="flex justify-between text-emerald-500">
                    <span>{t("cart.coupon_discount", "Remise")}</span>
                    <span className="tabular-nums">-{formatTND(discountTND)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>{t("cart.shipping", "Livraison")}</span>
                  <span className="tabular-nums text-[var(--ink-primary)]">
                    {deliveryFeeTND === 0 ? t("cart.free", "Offerte") : formatTND(deliveryFeeTND)}
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-[var(--border-hairline)]">
                  <span className="font-display text-lg text-[var(--ink-primary)]">
                    {t("cart.total", "Total")}
                  </span>
                  <span className="font-display text-2xl text-[var(--ink-primary)] tabular-nums">
                    {formatMillimes(totalMillimes)}
                  </span>
                </div>
              </div>

              {projectedLuck > 0 && (
                <p className="text-[11px] text-[var(--ink-muted)]">
                  Cette commande crédite <span className="text-[var(--accent-brass)] font-medium">+{projectedLuck} Luck</span> pour La Roue du Destin.
                </p>
              )}

              <div className="flex gap-3 pt-1">
                <Link
                  href="/cart"
                  onClick={() => setIsCartOpen(false)}
                  className="flex-1 py-3.5 text-center luxury-btn-secondary"
                >
                  {t("nav.cart", "Voir panier")}
                </Link>
                <Link
                  href="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="flex-[1.6] py-3.5 text-center luxury-btn-primary"
                >
                  <span>{t("cart.checkout_btn", "Commander")}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" strokeWidth={1.5} />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
