"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Trash2, Plus, Minus, ArrowRight, Tag } from "lucide-react";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { useCart } from "@/context/CartContext";
import { formatTND, formatMillimes } from "@/lib/utils";
import { resolveEditorialProductImage } from "@/lib/editorialMedia";
import { useLanguage } from "@/context/LanguageContext";

export default function CartPage() {
  const { t } = useLanguage();
  const {
    items,
    removeItem,
    updateQuantity,
    subtotalTND,
    discountTND,
    deliveryFeeTND,
    totalMillimes,
    projectedLuck,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState("");
  const [couponStatus, setCouponStatus] = useState<{ message: string; error: boolean } | null>(null);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput);
    setCouponStatus({ message: res.message, error: !res.success });
    if (res.success) setCouponInput("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <Navbar />

      <main className="flex-1 pt-32 sm:pt-40 pb-24">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="pb-10 mb-12 border-b border-[var(--border-hairline)] space-y-2">
            <p className="text-xs tracking-[0.14em] text-[var(--accent-brass)]">
              Sélection
            </p>
            <h1 className="font-display text-fluid-display font-normal">
              {t("cart.drawer_title", "Votre panier")}
            </h1>
          </div>

          {items.length === 0 ? (
            <div className="py-24 text-center space-y-6">
              <p className="font-display text-3xl font-normal">
                {t("cart.empty", "Votre panier est actuellement vide.")}
              </p>
              <p className="text-sm text-[var(--ink-muted)] max-w-md mx-auto">
                {t(
                  "cart.empty_desc",
                  "Explorez nos créations olfactives ou commencez le diagnostic pour trouver votre signature."
                )}
              </p>
              <Link href="/shop" className="px-8 py-4 luxury-btn-primary">
                {t("cart.explore_btn", "Découvrir la boutique")}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
              <div className="lg:col-span-8 divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
                {items.map((item) => {
                  const img = resolveEditorialProductImage(item.image);
                  return (
                    <div
                      key={item.id}
                      className="py-7 first:pt-0 flex flex-col sm:flex-row gap-6 sm:items-center justify-between"
                    >
                      <div className="flex gap-5 items-center min-w-0">
                        <div className="relative w-24 h-28 overflow-hidden bg-[var(--bg-surface)] shrink-0">
                          <Image
                            src={img}
                            alt={item.productName}
                            fill
                            unoptimized={img.startsWith("data:")}
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <h2 className="font-display text-2xl font-normal truncate">
                            {item.productName}
                          </h2>
                          <p className="text-xs text-[var(--ink-muted)]">
                            {item.formatSize}
                            {item.giftBoxDetails ? " — Coffret cadeau" : ""}
                          </p>
                          <p className="text-xs text-[var(--ink-secondary)] tabular-nums">
                            {formatTND(item.unitPriceTND)} l&apos;unité
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-8 shrink-0">
                        <div className="flex items-center border border-[var(--border-hairline)]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-9 h-9 flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                            aria-label="Diminuer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-medium px-3 tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-9 h-9 flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                            aria-label="Augmenter"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="font-display text-2xl tabular-nums min-w-[110px] text-right">
                          {formatTND(item.unitPriceTND * item.quantity)}
                        </span>

                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="p-2 text-[var(--ink-muted)] hover:text-rose-500 transition-colors cursor-pointer"
                          aria-label="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <aside className="lg:col-span-4 space-y-6 h-fit lg:sticky lg:top-28 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7 sm:p-8">
                <h2 className="font-display text-2xl font-normal pb-4 border-b border-[var(--border-hairline)]">
                  Récapitulatif
                </h2>

                <form
                  onSubmit={handleApplyCoupon}
                  className="flex items-center gap-3 border-b border-[var(--border-strong)] focus-within:border-[#C4A46A]"
                >
                  <Tag className="w-3.5 h-3.5 text-[var(--ink-muted)]" strokeWidth={1.5} />
                  <input
                    type="text"
                    placeholder="Code privilège"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="flex-1 bg-transparent py-2.5 text-xs uppercase tracking-[0.08em] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="text-xs font-medium text-[var(--accent-brass)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    Valider
                  </button>
                </form>

                {couponStatus && (
                  <p className={`text-xs ${couponStatus.error ? "text-rose-500" : "text-emerald-500"}`}>
                    {couponStatus.message}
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
                      Retirer
                    </button>
                  </div>
                )}

                <div className="space-y-3 text-sm text-[var(--ink-secondary)]">
                  <div className="flex justify-between">
                    <span>Sous-total</span>
                    <span className="tabular-nums text-[var(--ink-primary)]">
                      {formatTND(subtotalTND)}
                    </span>
                  </div>
                  {discountTND > 0 && (
                    <div className="flex justify-between text-emerald-500">
                      <span>Remise</span>
                      <span className="tabular-nums">-{formatTND(discountTND)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Livraison</span>
                    <span className="tabular-nums text-[var(--ink-primary)]">
                      {deliveryFeeTND === 0 ? "Offerte" : formatTND(deliveryFeeTND)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-4 border-t border-[var(--border-hairline)]">
                    <span className="font-display text-xl text-[var(--ink-primary)]">
                      Total
                    </span>
                    <span className="font-display text-3xl text-[var(--ink-primary)] tabular-nums">
                      {formatMillimes(totalMillimes)}
                    </span>
                  </div>
                </div>

                {projectedLuck > 0 && (
                  <p className="text-xs text-[var(--ink-muted)]">
                    Cette commande crédite <span className="text-[var(--accent-brass)] font-medium">+{projectedLuck} Luck</span>.
                  </p>
                )}

                <Link href="/checkout" className="w-full py-4 luxury-btn-primary">
                  <span>{t("cart.checkout_btn", "Passer la commande")}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
                </Link>
              </aside>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
