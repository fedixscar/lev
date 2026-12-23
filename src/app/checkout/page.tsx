"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Lock, QrCode, Banknote, CreditCard } from "lucide-react";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useLoyalty } from "@/context/LoyaltyContext";
import { useNotification } from "@/context/NotificationContext";
import { formatTND, formatMillimes, cn } from "@/lib/utils";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { generateCertificatesForOrder, BottleCertificate } from "@/lib/certificates";
import { resolveEditorialProductImage } from "@/lib/editorialMedia";

const GOVERNORATES = [
  "Tunis", "Ariana", "Ben Arous", "Manouba", "Nabeul", "Zaghouan", "Bizerte",
  "Béja", "Jendouba", "Le Kef", "Siliana", "Sousse", "Monastir", "Mahdia",
  "Sfax", "Kairouan", "Kasserine", "Sidi Bouzid", "Gabès", "Médenine",
  "Tataouine", "Gafsa", "Tozeur", "Kébili",
];

export default function CheckoutPage() {
  const {
    items,
    subtotalTND,
    discountTND,
    deliveryFeeTND,
    totalTND,
    totalMillimes,
    projectedLuck,
    clearCart,
    recordCouponUsed,
  } = useCart();
  const { awardLuck, awardLoyaltyPoints } = useLoyalty();
  const { showToast } = useNotification();
  const { user } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [governorate, setGovernorate] = useState("Tunis");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "card">("cod");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    luckAwarded: number;
    totalTND: number;
    certificates: BottleCertificate[];
  } | null>(null);

  useEffect(() => {
    if (user) {
      if (!fullName && user.name) setFullName(user.name);
      if (!email && user.email) setEmail(user.email);
      if (!phone && user.phone) setPhone(user.phone);
    }
  }, [user]);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setIsSubmitting(true);
    try {
      const orderNum = `LEV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const orderId = `ord-${Date.now()}`;

      const luckResult = awardLuck(projectedLuck);
      awardLoyaltyPoints(Math.floor(totalTND));

      const structuredItems = items.map((it) => ({
        name: it.productName,
        size: it.formatSize,
        quantity: it.quantity,
        priceTND: it.unitPriceTND,
        image: it.image,
      }));

      const certificates = await generateCertificatesForOrder({
        id: orderId,
        number: orderNum,
        customer: fullName,
        email: email.toLowerCase(),
        phone,
        itemsList: structuredItems,
      });

      const newOrder = {
        id: orderId,
        number: orderNum,
        customer: fullName,
        email: email.toLowerCase(),
        phone,
        address: `${address}, ${city}, ${governorate}`,
        city: `${city}, ${governorate}`,
        items: items.map((it) => `${it.productName} (${it.formatSize}) x${it.quantity}`).join(" + "),
        itemsList: structuredItems,
        certificates,
        totalTND,
        paymentMethod:
          paymentMethod === "cod"
            ? "Paiement à la Livraison (Espèces)"
            : "Carte Bancaire (Flouci/Konnect)",
        status: "En Attente",
        date: new Date().toLocaleDateString("fr-FR", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        }),
        timestamp: new Date().toISOString(),
      };

      try {
        const stored = localStorage.getItem("levania_orders");
        const existing = stored ? JSON.parse(stored) : [];
        localStorage.setItem("levania_orders", JSON.stringify([newOrder, ...existing]));
      } catch {
        // ignore
      }

      if (isSupabaseConfigured()) {
        try {
          await supabase.from("orders").insert({
            order_number: orderNum,
            customer_id: user?.id || null,
            customer_name: fullName,
            customer_email: email.toLowerCase(),
            customer_phone: phone,
            shipping_street: address,
            shipping_city: city,
            shipping_governorate: governorate,
            subtotal_millimes: Math.round(subtotalTND * 1000),
            discount_millimes: Math.round(discountTND * 1000),
            delivery_fee_millimes: Math.round(deliveryFeeTND * 1000),
            total_millimes: Math.round(totalTND * 1000),
            status: "pending",
            payment_status: paymentMethod === "cod" ? "cod" : "pending",
            payment_method: paymentMethod === "cod" ? "cod" : "online",
            luck_awarded: luckResult.added,
          });
        } catch {
          // fallback persists locally
        }
      }

      setConfirmedOrder({
        orderNumber: orderNum,
        luckAwarded: luckResult.added,
        totalTND,
        certificates,
      });

      recordCouponUsed();
      clearCart();
      showToast("Commande confirmée", `Réf. ${orderNum} — +${luckResult.added} Luck`, "luxury");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <Navbar />

      <main className="flex-1 pt-32 sm:pt-40 pb-24">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          {confirmedOrder ? (
            <div className="max-w-2xl mx-auto py-16 space-y-10 text-center">
              <p className="text-xs tracking-[0.14em] text-[var(--accent-brass)]">
                Commande enregistrée
              </p>
              <h1 className="font-display text-fluid-display font-normal">
                Merci pour votre confiance.
              </h1>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                Référence officielle :{" "}
                <strong className="font-mono text-[var(--ink-primary)]">
                  {confirmedOrder.orderNumber}
                </strong>
              </p>

              {confirmedOrder.certificates.length > 0 && (
                <div className="text-left border-y border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
                  {confirmedOrder.certificates.map((cert) => (
                    <div
                      key={cert.token}
                      className="py-5 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        {cert.qrDataUrl ? (
                          <div className="relative w-12 h-12 shrink-0 bg-white p-1">
                            <Image src={cert.qrDataUrl} alt="QR" fill className="object-contain" unoptimized />
                          </div>
                        ) : (
                          <QrCode className="w-8 h-8 text-[var(--accent-brass)] shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="font-display text-lg truncate">
                            {cert.productName} ({cert.formatSize})
                          </p>
                          <p className="text-xs font-mono text-[var(--ink-muted)]">
                            {cert.serialNumber}
                          </p>
                        </div>
                      </div>
                      <Link
                        href={`/p/${cert.token}`}
                        target="_blank"
                        className="atelier-link-underline shrink-0"
                      >
                        Certificat
                      </Link>
                    </div>
                  ))}
                </div>
              )}

              {confirmedOrder.luckAwarded > 0 && (
                <p className="text-sm text-[var(--ink-secondary)]">
                  <strong className="text-[var(--accent-brass)] font-medium">
                    +{confirmedOrder.luckAwarded} Luck
                  </strong>{" "}
                  crédités.{" "}
                  <Link href="/account/luck" className="underline underline-offset-4">
                    Accéder à La Roue du Destin
                  </Link>
                </p>
              )}

              <div className="flex flex-wrap justify-center gap-4 pt-2">
                <Link href="/shop" className="px-8 py-4 luxury-btn-primary">
                  Continuer la visite
                </Link>
                <Link href="/account" className="px-8 py-4 luxury-btn-secondary">
                  Mon espace client
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <div className="pb-10 mb-12 border-b border-[var(--border-hairline)] space-y-2">
                <p className="text-xs tracking-[0.14em] text-[var(--accent-brass)]">
                  Finalisation
                </p>
                <h1 className="font-display text-fluid-display font-normal">
                  Votre commande
                </h1>
              </div>

              <form
                onSubmit={handleSubmitOrder}
                className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16"
              >
                <div className="lg:col-span-7 space-y-12">
                  {/* 01 Contact */}
                  <section className="space-y-6">
                    <h2 className="font-display text-2xl font-normal border-b border-[var(--border-hairline)] pb-3">
                      01 — Coordonnées
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <div>
                        <label htmlFor="chk-name" className="block text-xs text-[var(--ink-muted)] mb-1">
                          Nom complet
                        </label>
                        <input
                          id="chk-name"
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Sarah Ben Salem"
                          className="atelier-input"
                        />
                      </div>
                      <div>
                        <label htmlFor="chk-phone" className="block text-xs text-[var(--ink-muted)] mb-1">
                          Téléphone (Tunisie)
                        </label>
                        <input
                          id="chk-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+216 98 000 000"
                          className="atelier-input"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="chk-email" className="block text-xs text-[var(--ink-muted)] mb-1">
                          Adresse e-mail
                        </label>
                        <input
                          id="chk-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="votre.email@domaine.tn"
                          className="atelier-input"
                        />
                      </div>
                    </div>
                  </section>

                  {/* 02 Delivery */}
                  <section className="space-y-6">
                    <h2 className="font-display text-2xl font-normal border-b border-[var(--border-hairline)] pb-3">
                      02 — Livraison en Tunisie
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <div className="sm:col-span-2">
                        <label htmlFor="chk-addr" className="block text-xs text-[var(--ink-muted)] mb-1">
                          Adresse
                        </label>
                        <input
                          id="chk-addr"
                          type="text"
                          required
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Rue, résidence, étage"
                          className="atelier-input"
                        />
                      </div>
                      <div>
                        <label htmlFor="chk-gov" className="block text-xs text-[var(--ink-muted)] mb-1">
                          Gouvernorat
                        </label>
                        <select
                          id="chk-gov"
                          value={governorate}
                          onChange={(e) => setGovernorate(e.target.value)}
                          className="atelier-input bg-transparent"
                        >
                          {GOVERNORATES.map((g) => (
                            <option key={g} value={g} className="bg-[#110F0D] text-[#F4F0E8]">
                              {g}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="chk-city" className="block text-xs text-[var(--ink-muted)] mb-1">
                          Ville / délégation
                        </label>
                        <input
                          id="chk-city"
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="La Marsa, Sousse..."
                          className="atelier-input"
                        />
                      </div>
                    </div>
                  </section>

                  {/* 03 Payment */}
                  <section className="space-y-6">
                    <h2 className="font-display text-2xl font-normal border-b border-[var(--border-hairline)] pb-3">
                      03 — Règlement
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("cod")}
                        className={cn(
                          "p-5 border text-left flex items-start gap-3.5 transition-colors cursor-pointer",
                          paymentMethod === "cod"
                            ? "border-[#C4A46A] bg-[var(--bg-surface)]"
                            : "border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
                        )}
                      >
                        <Banknote className="w-5 h-5 text-[var(--accent-brass)] shrink-0 mt-0.5" strokeWidth={1.5} />
                        <div>
                          <p className="text-sm font-medium">Paiement à la livraison</p>
                          <p className="text-xs text-[var(--ink-muted)] mt-0.5">Espèces à réception</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod("card")}
                        className={cn(
                          "p-5 border text-left flex items-start gap-3.5 transition-colors cursor-pointer",
                          paymentMethod === "card"
                            ? "border-[#C4A46A] bg-[var(--bg-surface)]"
                            : "border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
                        )}
                      >
                        <CreditCard className="w-5 h-5 text-[var(--accent-brass)] shrink-0 mt-0.5" strokeWidth={1.5} />
                        <div>
                          <p className="text-sm font-medium">Carte bancaire</p>
                          <p className="text-xs text-[var(--ink-muted)] mt-0.5">Passerelle chiffrée Flouci / Konnect</p>
                        </div>
                      </button>
                    </div>
                  </section>
                </div>

                {/* Summary Sidebar */}
                <aside className="lg:col-span-5 h-fit lg:sticky lg:top-28 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7 sm:p-9 space-y-6">
                  <h2 className="font-display text-2xl font-normal pb-4 border-b border-[var(--border-hairline)]">
                    Articles ({items.length})
                  </h2>

                  <div className="divide-y divide-[var(--border-hairline)] max-h-72 overflow-y-auto">
                    {items.map((item) => {
                      const img = resolveEditorialProductImage(item.image);
                      return (
                        <div key={item.id} className="py-3.5 flex items-center gap-4">
                          <div className="relative w-14 h-16 overflow-hidden bg-[var(--bg-elevated)] shrink-0">
                            <Image src={img} alt={item.productName} fill className="object-cover" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-display text-base truncate">{item.productName}</p>
                            <p className="text-xs text-[var(--ink-muted)]">
                              {item.formatSize} × {item.quantity}
                            </p>
                          </div>
                          <span className="text-sm tabular-nums">
                            {formatTND(item.unitPriceTND * item.quantity)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="space-y-2.5 text-sm text-[var(--ink-secondary)] pt-4 border-t border-[var(--border-hairline)]">
                    <div className="flex justify-between">
                      <span>Sous-total</span>
                      <span className="tabular-nums text-[var(--ink-primary)]">{formatTND(subtotalTND)}</span>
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
                      <span className="font-display text-xl text-[var(--ink-primary)]">Total</span>
                      <span className="font-display text-3xl text-[var(--ink-primary)] tabular-nums">
                        {formatMillimes(totalMillimes)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || items.length === 0}
                    className="w-full py-4 luxury-btn-primary disabled:opacity-40 cursor-pointer"
                  >
                    <span>{isSubmitting ? "Validation…" : "Confirmer la commande"}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
                  </button>

                  <p className="text-[11px] text-[var(--ink-muted)] flex items-center justify-center gap-1.5">
                    <Lock className="w-3 h-3" />
                    <span>Commande sécurisée — Certificats QR générés automatiquement</span>
                  </p>
                </aside>
              </form>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
