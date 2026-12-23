"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { useLoyalty } from "@/context/LoyaltyContext";
import { useNotification } from "@/context/NotificationContext";
import { useAuth } from "@/context/AuthContext";
import { Copy, Check, ArrowLeft } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function LoyaltyPage() {
  const { user } = useAuth();
  const { loyaltyPoints, redeemPoints, xpPoints, xpLevel, doubleXpActive } = useLoyalty();
  const { showToast } = useNotification();
  const { t } = useLanguage();

  const [copiedLink, setCopiedLink] = useState(false);
  const referralCode = user ? `LEV-${user.id.slice(0, 6).toUpperCase()}` : "LEVANIA-PARRAIN";
  const referralLink = `https://levania-parfums.com/?ref=${referralCode}`;

  const copyReferral = () => {
    navigator.clipboard.writeText(referralLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
    showToast(t("loyalty.toast_copied", "Lien de parrainage copié"), referralLink, "success");
  };

  const handleRedeem = (points: number, rewardLabel: string) => {
    if (redeemPoints(points)) {
      showToast(t("loyalty.toast_redeemed", "Points convertis"), rewardLabel, "luxury");
    } else {
      showToast(
        t("loyalty.toast_insufficient", "Solde insuffisant"),
        t("wheel.insufficient_luck_desc", "Vous n'avez pas assez de points fidélité."),
        "error"
      );
    }
  };

  const redeemOffers = [
    {
      points: 200,
      reward: t("loyalty.reward1_title", "Bon d'achat 20 TND"),
      desc: t("loyalty.reward1_desc", "Valable sur toute commande"),
    },
    {
      points: 400,
      reward: t("loyalty.reward2_title", "Bon d'achat 45 TND"),
      desc: t("loyalty.reward2_desc", "Bonus +5 TND inclus"),
    },
    {
      points: 800,
      reward: t("loyalty.reward3_title", "Flacon 50ml offert"),
      desc: t("loyalty.reward3_desc", "Choix libre parmi le catalogue"),
    },
  ];

  const tierTitle =
    xpLevel >= 3 ? "Connaisseur" : xpLevel === 2 ? "Initié" : "Découvreur";

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <Navbar />

      <main className="flex-1 pt-32 sm:pt-40 pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-16">
          <header className="space-y-4 pb-8 border-b border-[var(--border-hairline)]">
            <Link
              href="/account"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span>Mon espace</span>
            </Link>
            <div className="space-y-2 max-w-2xl">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--accent-brass)]">
                {t("loyalty.tag", "Programme ambassadeur & fidélité")}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-normal">
                {t("loyalty.title", "Points & parrainages")}
              </h1>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                {t(
                  "loyalty.subtitle",
                  "Cumulez des points sur chaque acquisition et percevez 50% des points de vos filleuls dès leur première commande qualifiée."
                )}
              </p>
            </div>
          </header>

          {/* Metrics Row */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
            <div className="bg-[var(--bg-canvas)] p-8 space-y-2">
              <span className="text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)] block">
                {t("loyalty.balance_title", "Solde fidélité")}
              </span>
              <p className="font-display text-5xl font-normal tabular-nums">{loyaltyPoints}</p>
              <p className="text-xs text-[var(--ink-secondary)]">
                {t("loyalty.balance_value_desc", "Valeur convertible : {val} TND").replace(
                  "{val}",
                  (loyaltyPoints * 0.1).toFixed(3)
                )}
              </p>
            </div>

            <div className="bg-[var(--bg-canvas)] p-8 space-y-2">
              <span className="text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)] block">
                {t("loyalty.xp_title", "Rang d'expérience")}
              </span>
              <p className="font-display text-5xl font-normal">
                {t("account.level_prefix", "Niveau {n}").replace("{n}", String(xpLevel))}
              </p>
              <p className="text-xs text-[var(--ink-secondary)]">
                {tierTitle} —{" "}
                {t("loyalty.xp_accumulated", "{points} XP — {mult}")
                  .replace("{points}", String(xpPoints))
                  .replace(
                    "{mult}",
                    doubleXpActive
                      ? t("loyalty.double_xp_active", "Double XP actif")
                      : t("loyalty.normal_mult", "Multiplicateur standard")
                  )}
              </p>
            </div>

            <div className="bg-[var(--bg-canvas)] p-8 space-y-2">
              <span className="text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)] block">
                {t("loyalty.referrals_title", "Filleuls enregistrés")}
              </span>
              <p className="font-display text-5xl font-normal tabular-nums">0</p>
              <p className="text-xs text-[var(--ink-secondary)]">
                {t("loyalty.referrals_desc", "50% des points sur leurs achats éligibles.")}
              </p>
            </div>
          </section>

          {/* Referral Rule Spread */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 sm:p-12">
            <div className="lg:col-span-7 space-y-6">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--accent-brass)]">
                {t("loyalty.referral_rule_tag", "Règle officielle de parrainage")}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-normal">
                {t("loyalty.referral_rule_title", "Recevez 50% des points de vos proches")}
              </h2>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed max-w-xl">
                {t(
                  "loyalty.referral_rule_desc",
                  "Partagez votre lien exclusif. Dès que votre filleul effectue un premier achat d'au moins 100 TND, 50% de ses points fidélité sont crédités sur votre compte."
                )}
              </p>

              <div className="space-y-2 pt-2">
                <label
                  htmlFor="referral-link-input"
                  className="text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)] block"
                >
                  {t("loyalty.unique_link_label", "Votre lien unique")}
                </label>
                <div className="flex flex-col sm:flex-row gap-3 max-w-xl">
                  <input
                    id="referral-link-input"
                    type="text"
                    readOnly
                    value={referralLink}
                    className="flex-1 atelier-input font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={copyReferral}
                    className="px-6 py-3 luxury-btn-primary text-[11px] shrink-0 cursor-pointer"
                  >
                    {copiedLink ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {copiedLink
                        ? t("loyalty.copied_link", "Copié")
                        : t("loyalty.copy_link", "Copier")}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-[var(--border-hairline)] lg:pl-10 space-y-4">
              <h3 className="text-[11px] uppercase tracking-[0.18em] text-[var(--ink-secondary)]">
                {t("loyalty.transparency_title", "Conditions")}
              </h3>
              <ul className="divide-y divide-[var(--border-hairline)] text-xs sm:text-sm text-[var(--ink-muted)]">
                <li className="py-3.5">
                  {t(
                    "loyalty.rule1",
                    "S'applique sur les points de fidélité réels (hors solde Luck)."
                  )}
                </li>
                <li className="py-3.5">
                  {t(
                    "loyalty.rule2",
                    "Premier achat éligible dès 100 TND de commande livrée."
                  )}
                </li>
                <li className="py-3.5">
                  {t(
                    "loyalty.rule3",
                    "L'auto-parrainage est bloqué automatiquement."
                  )}
                </li>
              </ul>
            </div>
          </section>

          {/* Redeem Catalogue */}
          <section className="space-y-8">
            <h2 className="font-display text-3xl font-normal border-b border-[var(--border-hairline)] pb-4">
              {t("loyalty.redeem_title", "Convertir vos points")}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {redeemOffers.map((item) => {
                const canAfford = loyaltyPoints >= item.points;
                return (
                  <div
                    key={item.points}
                    className="p-8 border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex flex-col justify-between gap-8"
                  >
                    <div className="space-y-2">
                      <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--accent-brass)] tabular-nums block">
                        {t("loyalty.points_required", "{points} points requis").replace(
                          "{points}",
                          String(item.points)
                        )}
                      </span>
                      <h3 className="font-display text-2xl font-normal">{item.reward}</h3>
                      <p className="text-xs text-[var(--ink-muted)]">{item.desc}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRedeem(item.points, item.reward)}
                      disabled={!canAfford}
                      className="w-full py-3.5 luxury-btn-secondary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {canAfford
                        ? t("loyalty.redeem_btn", "Échanger mes points")
                        : t("loyalty.insufficient_points", "Points insuffisants")}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
