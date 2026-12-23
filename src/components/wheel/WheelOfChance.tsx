"use client";

import React, { useState } from "react";
import confetti from "canvas-confetti";
import { Copy, Check, X } from "lucide-react";
import { useLoyalty } from "@/context/LoyaltyContext";
import { useNotification } from "@/context/NotificationContext";
import { WheelSpinRecord } from "@/types";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";

export function WheelOfChance() {
  const { t } = useLanguage();
  const { luckBalance, currentTier, spinWheel, isSpinning, spinHistory } = useLoyalty();
  const { showToast } = useNotification();

  const [activeResult, setActiveResult] = useState<WheelSpinRecord | null>(null);
  const [rotationDegree, setRotationDegree] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [copiedCoupon, setCopiedCoupon] = useState(false);

  // Refined Haute-Horlogerie obsidian, oxblood, olive and brushed brass dial
  const slices = [
    { label: t("wheel.slice_points", "Points Fidélité"), color: "#14110E" },
    { label: t("wheel.slice_c10", "Remise -10%"), color: "#44101B" },
    { label: t("wheel.slice_sample", "Échantillon 5ml"), color: "#262C1F" },
    { label: t("wheel.slice_voucher", "Bon d'Achat"), color: "#1A1512" },
    { label: t("wheel.slice_c20", "Remise -20%"), color: "#5C1826" },
    { label: t("wheel.slice_bottle", "Flacon Offert"), color: "#947640" },
    { label: t("wheel.slice_box", "Coffret Cadeau"), color: "#14110E" },
    { label: t("wheel.slice_xp", "Double XP"), color: "#2E3526" },
  ];

  const handleLaunchSpin = async () => {
    if (luckBalance < 1) {
      showToast(
        t("wheel.insufficient_luck_title", "Solde insuffisant"),
        t("wheel.insufficient_luck_desc", "Effectuez une commande pour accumuler du Luck (1 Luck par 10 TND)."),
        "error"
      );
      return;
    }

    try {
      setAnimating(true);
      const result = await spinWheel();

      const extraRotations = 360 * 6;
      const sliceAngle = 360 / slices.length;
      const targetAngle = Math.floor(Math.random() * slices.length) * sliceAngle;
      setRotationDegree((prev) => prev + extraRotations + targetAngle);

      setTimeout(() => {
        setAnimating(false);
        setActiveResult(result);
        try {
          confetti({
            particleCount: result.tier === "Admin Wave" ? 180 : 90,
            spread: 75,
            origin: { y: 0.58 },
            colors: ["#C4A46A", "#DEC694", "#6A1D2E", "#F4F0E8"],
          });
        } catch {
          // ignore
        }
        showToast(
          t("wheel.revealed_toast", "Privilège révélé"),
          `${result.rewardLabel} (${result.tier})`,
          "luxury"
        );
      }, 4500);
    } catch (err: unknown) {
      setAnimating(false);
      showToast("Erreur", err instanceof Error ? err.message : "Erreur de tirage", "error");
    }
  };

  const copyCoupon = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCoupon(true);
    setTimeout(() => setCopiedCoupon(false), 2600);
    showToast("Code copié", code, "success");
  };

  const tierLabels: Record<string, string> = {
    "Normal Wave": "Onde Initiale (1 – 100)",
    "Fire Wave": "Onde Ardente (101 – 1 000)",
    "Royal Wave": "Onde Royale (1 001 – 7 776)",
    "Admin Wave": "Onde Impériale (7 777)",
  };

  const tiers = [
    { name: "Initiale", min: "1" },
    { name: "Ardente", min: "101" },
    { name: "Royale", min: "1 001" },
    { name: "Impériale", min: "7 777" },
  ];

  return (
    <div className="space-y-20">
      {/* Main Split: Left Engraved Dial, Right Status & Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
        {/* Haute-Horlogerie Roulette Dial */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center">
          <div className="relative w-[310px] h-[310px] sm:w-[440px] sm:h-[440px]">
            {/* Outer Brass Ring */}
            <div className="absolute inset-0 rounded-full border border-[#C4A46A]/65 shadow-[0_0_90px_rgba(196,164,106,0.12)]" />
            <div className="absolute inset-3 rounded-full border border-[rgba(244,240,232,0.14)]" />

            {/* Top Brass Pointer Needle */}
            <div
              className="absolute -top-3 left-1/2 -translate-x-1/2 z-30"
              aria-hidden="true"
            >
              <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[20px] border-t-[#C4A46A]" />
            </div>

            {/* Rotating Dial SVG */}
            <div
              className="absolute inset-4 rounded-full overflow-hidden transition-transform duration-[4500ms] ease-[cubic-bezier(0.14,0.88,0.2,1)]"
              style={{ transform: `rotate(${rotationDegree}deg)` }}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                {slices.map((slice, i) => {
                  const angle = 360 / slices.length;
                  const startAngle = i * angle;
                  const endAngle = (i + 1) * angle;

                  const x1 = 50 + 50 * Math.cos((Math.PI * (startAngle - 90)) / 180);
                  const y1 = 50 + 50 * Math.sin((Math.PI * (startAngle - 90)) / 180);
                  const x2 = 50 + 50 * Math.cos((Math.PI * (endAngle - 90)) / 180);
                  const y2 = 50 + 50 * Math.sin((Math.PI * (endAngle - 90)) / 180);

                  const midAngle = startAngle + angle / 2;
                  const isBottomHalf = midAngle > 90 && midAngle < 270;

                  return (
                    <g key={i}>
                      <path
                        d={`M50,50 L${x1},${y1} A50,50 0 0,1 ${x2},${y2} Z`}
                        fill={slice.color}
                        stroke="rgba(196,164,106,0.45)"
                        strokeWidth="0.45"
                      />
                      <g transform={`rotate(${midAngle}, 50, 50)`}>
                        <text
                          x="50"
                          y="17.5"
                          fill="#F4F0E8"
                          fontSize="3.1"
                          fontFamily="var(--font-sans), sans-serif"
                          fontWeight="500"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          letterSpacing="0.06"
                          transform={isBottomHalf ? "rotate(180, 50, 17.5)" : undefined}
                          className="select-none pointer-events-none"
                        >
                          {slice.label}
                        </text>
                      </g>
                    </g>
                  );
                })}
                {/* Inner engraved watch-ring */}
                <circle
                  cx="50"
                  cy="50"
                  r="48.5"
                  fill="none"
                  stroke="rgba(196,164,106,0.35)"
                  strokeWidth="0.5"
                />
              </svg>
            </div>

            {/* Center Brass Medallion Trigger */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <button
                type="button"
                onClick={handleLaunchSpin}
                disabled={isSpinning || animating || luckBalance < 1}
                className={cn(
                  "pointer-events-auto w-28 h-28 sm:w-32 sm:h-32 rounded-full border border-[#C4A46A] flex flex-col items-center justify-center gap-1 transition-all duration-300",
                  luckBalance >= 1
                    ? "bg-[#0B0A09] hover:bg-[#C4A46A] text-[#F4F0E8] hover:text-[#0B0A09] cursor-pointer shadow-2xl"
                    : "bg-[#110F0D] text-[#7D756C] border-[rgba(244,240,232,0.16)] cursor-not-allowed"
                )}
              >
                <span className="font-display text-lg tracking-[0.06em]">
                  {animating ? "…" : "Tourner"}
                </span>
                <span className="text-[10px] tabular-nums opacity-75">
                  {luckBalance} Luck
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Calm Status Ledger */}
        <div className="lg:col-span-5 space-y-10">
          <div className="space-y-3 border-b border-[rgba(244,240,232,0.14)] pb-8">
            <p className="text-xs tracking-[0.14em] text-[#C4A46A]">Votre solde actuel</p>
            <p className="font-display text-6xl tabular-nums font-normal text-[#F4F0E8]">
              {luckBalance}{" "}
              <span className="text-2xl text-[#A49B8F]">Luck</span>
            </p>
            <p className="text-sm text-[#CBC3B6]">
              Palier actif :{" "}
              <strong className="font-medium text-[#DEC694]">
                {currentTier ? tierLabels[currentTier] || currentTier : "En attente de premier achat"}
              </strong>
            </p>
          </div>

          {/* Progression Line */}
          <div className="space-y-3">
            <div className="flex justify-between text-[11px] text-[#A49B8F]">
              {tiers.map((ti) => (
                <div key={ti.name}>
                  <span className="block text-[#F4F0E8]">{ti.name}</span>
                  <span className="tabular-nums opacity-70">{ti.min}</span>
                </div>
              ))}
            </div>
            <div className="w-full h-[2px] bg-[rgba(244,240,232,0.14)] overflow-hidden">
              <div
                className="h-full bg-[#C4A46A] transition-all duration-700"
                style={{ width: `${Math.min(100, (luckBalance / 7777) * 100)}%` }}
              />
            </div>
            <p className="text-xs text-[#A49B8F] tabular-nums">
              {luckBalance >= 7777
                ? "Palier suprême atteint."
                : `${7777 - luckBalance} Luck avant l'Onde Impériale.`}
            </p>
          </div>

          <div className="space-y-2.5 text-xs text-[#A49B8F] leading-relaxed border-t border-[rgba(244,240,232,0.14)] pt-6">
            <p>• 10 TND dépensés = 1 Luck (100 TND = 10 Luck).</p>
            <p>• Chaque lancer consomme le solde disponible et applique la table de récompenses du palier.</p>
            <p>• Tous les tirages et codes générés sont validés côté serveur.</p>
          </div>
        </div>
      </div>

      {/* Spin Ledger History */}
      {spinHistory.length > 0 && (
        <section className="pt-12 border-t border-[rgba(244,240,232,0.14)] space-y-6">
          <h3 className="font-display text-3xl font-normal text-[#F4F0E8]">
            Historique des tirages
          </h3>
          <div className="divide-y divide-[rgba(244,240,232,0.1)] border-y border-[rgba(244,240,232,0.1)]">
            {spinHistory.slice(0, 8).map((spin) => (
              <div
                key={spin.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
              >
                <div>
                  <p className="font-display text-xl text-[#F4F0E8]">{spin.rewardLabel}</p>
                  <p className="text-xs text-[#A49B8F]">
                    {new Date(spin.timestamp).toLocaleDateString("fr-FR")} — {spin.tier} ({spin.luckConsumed} Luck)
                  </p>
                </div>
                {spin.couponCodeGenerated && (
                  <button
                    type="button"
                    onClick={() => copyCoupon(spin.couponCodeGenerated!)}
                    className="inline-flex items-center gap-2 text-xs font-mono text-[#DEC694] hover:text-[#F4F0E8] cursor-pointer"
                  >
                    <span>{spin.couponCodeGenerated}</span>
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Result Modal */}
      {activeResult && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative max-w-md w-full bg-[#110F0D] border border-[#C4A46A]/60 p-8 sm:p-10 text-center space-y-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setActiveResult(null)}
              className="absolute top-4 right-4 p-1.5 text-[#A49B8F] hover:text-[#F4F0E8] cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
            <p className="text-xs tracking-[0.14em] text-[#C4A46A]">{activeResult.tier}</p>
            <h3 className="font-display text-3xl sm:text-4xl font-normal text-[#F4F0E8]">
              {activeResult.rewardLabel}
            </h3>
            <p className="text-sm text-[#A49B8F]">
              Votre récompense est enregistrée et prête à être appliquée.
            </p>
            {activeResult.couponCodeGenerated && (
              <div className="py-4 px-5 border border-[rgba(244,240,232,0.16)] bg-[#0B0A09] flex items-center justify-between gap-3">
                <span className="font-mono text-base text-[#DEC694]">
                  {activeResult.couponCodeGenerated}
                </span>
                <button
                  type="button"
                  onClick={() => copyCoupon(activeResult.couponCodeGenerated!)}
                  className="text-xs text-[#F4F0E8] hover:text-[#C4A46A] cursor-pointer"
                >
                  {copiedCoupon ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => setActiveResult(null)}
              className="w-full py-3.5 bg-[#C4A46A] text-[#0B0A09] hover:bg-[#DEC694] text-xs font-medium tracking-[0.06em] cursor-pointer transition-colors"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
