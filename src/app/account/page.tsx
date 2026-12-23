"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { useAuth } from "@/context/AuthContext";
import { useLoyalty } from "@/context/LoyaltyContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { useNotification } from "@/context/NotificationContext";
import { getAllProducts } from "@/lib/catalogue";
import { getLocalizedProduct } from "@/lib/i18n/catalogueLocale";
import { resolveEditorialProductImage } from "@/lib/editorialMedia";
import { formatTND } from "@/lib/utils";
import { ShoppingBag, Heart, Trash2, ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { Product } from "@/types";

interface RealOrder {
  id: string;
  number: string;
  customer: string;
  email?: string;
  items: string;
  totalTND: number;
  status: string;
  date: string;
}

export default function AccountPage() {
  const { user } = useAuth();
  const { luckBalance, currentTier, loyaltyPoints, xpLevel } = useLoyalty();
  const { t, locale } = useLanguage();
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addItem, setIsCartOpen } = useCart();
  const { showToast } = useNotification();
  const [orders, setOrders] = useState<RealOrder[]>([]);
  const [catalogue, setCatalogue] = useState<Product[]>([]);

  useEffect(() => {
    setCatalogue(getAllProducts());
  }, []);

  const wishlistedProducts = catalogue
    .filter((p) => wishlist.includes(p.id) || wishlist.includes(p.slug))
    .map((p) => getLocalizedProduct(p, locale));

  const handleAddWishlistToCart = (prod: Product) => {
    const fmt = prod.formats[0];
    const img = resolveEditorialProductImage(prod.images?.main, {
      collectionSlug: prod.collectionSlug,
      atmosphere: prod.atmosphere,
    });
    addItem({
      productId: prod.id,
      productName: prod.name,
      productSlug: prod.slug,
      image: img,
      formatSize: fmt.size,
      unitPriceTND: fmt.priceTND,
      unitPriceMillimes: fmt.priceMillimes,
      quantity: 1,
    });
    setIsCartOpen(true);
    showToast(
      "Ajouté au panier",
      `${prod.name} (${fmt.size})`,
      "luxury"
    );
  };

  useEffect(() => {
    try {
      const stored = localStorage.getItem("levania_orders");
      if (stored) {
        const allOrders: RealOrder[] = JSON.parse(stored);
        if (user?.email) {
          const userOrders = allOrders.filter(
            (o) => !o.email || o.email.toLowerCase() === user.email.toLowerCase()
          );
          setOrders(userOrders.length > 0 ? userOrders : allOrders);
        } else {
          setOrders(allOrders);
        }
      } else {
        setOrders([]);
      }
    } catch {
      setOrders([]);
    }
  }, [user]);

  const referralCode = user
    ? `LEV-${(user.name || "MEMBRE").split(" ")[0].toUpperCase()}`
    : "LEVANIA-VIP";

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <Navbar />

      <main className="flex-1 pt-32 sm:pt-40 pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-16">
          {/* Header */}
          <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-[var(--border-hairline)]">
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--accent-brass)]">
                {t("account.privilege_badge", "Espace membre")}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-normal">
                {t("account.welcome", "Bienvenue, {name}").replace(
                  "{name}",
                  user?.name || t("account.default_name", "Cher Connaisseur")
                )}
              </h1>
              <p className="text-sm text-[var(--ink-muted)]">
                {user?.email ? (
                  t("account.certified_account", "Compte certifié — {email}").replace(
                    "{email}",
                    user.email
                  )
                ) : (
                  <Link
                    href="/login?redirect=/account"
                    className="underline underline-offset-4 hover:text-[var(--ink-primary)]"
                  >
                    {t(
                      "account.connect_sync",
                      "Connectez-vous pour synchroniser vos flacons et points"
                    )}
                  </Link>
                )}
              </p>
            </div>

            <Link href="/account/luck" className="px-7 py-3.5 luxury-btn-primary w-fit">
              <span>{t("account.spin_wheel_btn", "La Roue")}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
            </Link>
          </header>

          {/* Clean Hairline Metrics Grid */}
          <section
            aria-label="Synthèse du compte"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]"
          >
            <div className="bg-[var(--bg-canvas)] p-7 flex flex-col justify-between gap-4">
              <span className="text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                {t("account.luck_balance_title", "Solde de Luck")}
              </span>
              <div>
                <p className="font-display text-4xl font-normal tabular-nums">
                  {luckBalance}
                </p>
                <p className="text-xs text-[var(--ink-secondary)] mt-1">
                  {t("account.wave_label", "Vague :")} {currentTier || t("account.none_wave", "Aucune")}
                </p>
              </div>
              <Link href="/account/luck" className="atelier-link-underline w-fit">
                {t("account.tour_wheel", "Tourner la Roue")}
              </Link>
            </div>

            <div className="bg-[var(--bg-canvas)] p-7 flex flex-col justify-between gap-4">
              <span className="text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                {t("account.loyalty_points_title", "Points fidélité")}
              </span>
              <div>
                <p className="font-display text-4xl font-normal tabular-nums">
                  {loyaltyPoints}
                </p>
                <p className="text-xs text-[var(--ink-secondary)] mt-1">
                  {t("account.convert_discount", "Remise : {val} TND").replace(
                    "{val}",
                    (loyaltyPoints * 0.1).toFixed(3)
                  )}
                </p>
              </div>
              <Link href="/account/loyalty" className="atelier-link-underline w-fit">
                {t("account.convert_btn", "Convertir")}
              </Link>
            </div>

            <div className="bg-[var(--bg-canvas)] p-7 flex flex-col justify-between gap-4">
              <span className="text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                {t("account.xp_level_title", "Expérience")}
              </span>
              <div>
                <p className="font-display text-4xl font-normal tabular-nums">
                  {t("account.level_prefix", "Niveau {n}").replace("{n}", String(xpLevel))}
                </p>
                <p className="text-xs text-[var(--ink-secondary)] mt-1">
                  {t("account.title_connoisseur", "Connaisseur averti")}
                </p>
              </div>
              <Link href="/account/loyalty" className="atelier-link-underline w-fit">
                {t("account.progress_details", "Détails")}
              </Link>
            </div>

            <div className="bg-[var(--bg-canvas)] p-7 flex flex-col justify-between gap-4">
              <span className="text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                {t("account.referral_title", "Parrainage")}
              </span>
              <div>
                <p className="font-display text-4xl font-normal tabular-nums">0</p>
                <p className="text-xs font-mono text-[var(--ink-secondary)] mt-1">
                  {referralCode}
                </p>
              </div>
              <Link href="/account/loyalty" className="atelier-link-underline w-fit">
                {t("account.share_link", "Partager mon lien")}
              </Link>
            </div>
          </section>

          {/* Wishlist Section */}
          <section className="space-y-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
              <div className="flex items-baseline gap-3">
                <h2 className="font-display text-3xl font-normal">
                  {t("account.wishlist_title", "Vestiaire olfactif favori")}
                </h2>
                <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                  ({wishlistedProducts.length})
                </span>
              </div>
              <Link href="/shop" className="atelier-link-underline">
                {t("nav.shop", "Explorer le catalogue")}
              </Link>
            </div>

            {wishlistedProducts.length === 0 ? (
              <div className="py-16 border border-dashed border-[var(--border-hairline)] text-center space-y-4">
                <Heart className="w-7 h-7 text-[var(--ink-muted)] mx-auto" strokeWidth={1.25} />
                <p className="font-display text-2xl font-normal">
                  {t("account.empty_wishlist_title", "Aucun flacon favori pour le moment")}
                </p>
                <p className="text-xs text-[var(--ink-muted)] max-w-md mx-auto">
                  {t(
                    "account.empty_wishlist_desc",
                    "Sélectionnez le cœur sur un flacon de la boutique pour composer votre vestiaire privé."
                  )}
                </p>
                <div className="pt-2">
                  <Link href="/shop" className="px-7 py-3 luxury-btn-secondary inline-flex">
                    {t("account.explore_collections", "Découvrir les flacons")}
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {wishlistedProducts.map((prod) => {
                  const img = resolveEditorialProductImage(prod.images?.main, {
                    collectionSlug: prod.collectionSlug,
                    atmosphere: prod.atmosphere,
                  });
                  return (
                    <div
                      key={prod.id}
                      className="p-5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex flex-col justify-between gap-5"
                    >
                      <div className="flex gap-4">
                        <div className="relative w-20 h-24 shrink-0 overflow-hidden bg-[var(--bg-elevated)]">
                          <Image
                            src={img}
                            alt={prod.name}
                            fill
                            unoptimized={img.startsWith("data:")}
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] block truncate">
                            {prod.collection}
                          </span>
                          <Link
                            href={`/products/${prod.slug}`}
                            className="font-display text-2xl font-normal hover:text-[var(--accent-brass)] transition-colors block truncate"
                          >
                            {prod.name}
                          </Link>
                          <p className="text-sm tabular-nums text-[var(--ink-primary)]">
                            {formatTND(prod.formats[0]?.priceTND || 0)}
                          </p>
                          <p className="text-[11px] text-[var(--ink-muted)]">
                            En stock ({prod.formats[0]?.stock ?? 0} ex.)
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 pt-4 border-t border-[var(--border-hairline)]">
                        <button
                          type="button"
                          onClick={() => handleAddWishlistToCart(prod)}
                          className="flex-1 py-2.5 luxury-btn-primary text-[11px] cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>{t("nav.cart", "Ajouter au panier")}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromWishlist(prod.id)}
                          aria-label="Retirer des favoris"
                          className="p-2.5 border border-[var(--border-hairline)] hover:border-rose-500 text-[var(--ink-muted)] hover:text-rose-500 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Orders Ledger */}
          <section className="space-y-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
              <h2 className="font-display text-3xl font-normal">
                {t("account.recent_orders_title", "Commandes récentes")}
              </h2>
              <Link href="/shop" className="atelier-link-underline">
                {t("account.order_again", "Commander à nouveau")}
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="py-16 border border-dashed border-[var(--border-hairline)] text-center space-y-4">
                <ShoppingBag className="w-7 h-7 text-[var(--ink-muted)] mx-auto" strokeWidth={1.25} />
                <p className="font-display text-2xl font-normal">
                  {t("account.no_orders_title", "Aucune commande enregistrée")}
                </p>
                <p className="text-xs text-[var(--ink-muted)] max-w-md mx-auto">
                  {t(
                    "account.no_orders_desc",
                    "Vos commandes et leur suivi apparaîtront ici dès votre première acquisition."
                  )}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto border border-[var(--border-hairline)]">
                <table className="w-full text-left rtl:text-right text-sm">
                  <thead className="bg-[var(--bg-surface)] text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)] border-b border-[var(--border-hairline)]">
                    <tr>
                      <th className="py-3.5 px-5 font-medium">Référence</th>
                      <th className="py-3.5 px-5 font-medium">Créations</th>
                      <th className="py-3.5 px-5 font-medium">Date</th>
                      <th className="py-3.5 px-5 font-medium">Statut</th>
                      <th className="py-3.5 px-5 font-medium text-right rtl:text-left">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)]">
                    {orders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-[var(--bg-surface)]/50 transition-colors">
                        <td className="py-4 px-5 font-mono text-xs text-[var(--accent-brass)]">
                          {ord.number}
                        </td>
                        <td className="py-4 px-5 text-xs sm:text-sm">{ord.items}</td>
                        <td className="py-4 px-5 text-xs text-[var(--ink-muted)] whitespace-nowrap">
                          {ord.date}
                        </td>
                        <td className="py-4 px-5">
                          <span className="inline-block px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] border border-[var(--border-strong)] text-[var(--ink-secondary)]">
                            {ord.status}
                          </span>
                        </td>
                        <td className="py-4 px-5 text-right rtl:text-left font-medium tabular-nums whitespace-nowrap">
                          {formatTND(ord.totalTND)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
