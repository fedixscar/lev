"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { LevaniaLogo } from "@/components/brand/LevaniaLogo";
import { useLanguage } from "@/context/LanguageContext";

export function Footer() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const wordmarkWrapRef = useRef<HTMLDivElement>(null);
  const pointerWordmarkRef = useRef<HTMLSpanElement>(null);

  const handleWordmarkMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = wordmarkWrapRef.current;
    const target = pointerWordmarkRef.current;
    if (!el || !target) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    target.style.backgroundImage = `radial-gradient(240px 140px at ${x}% ${y}%, rgba(222,198,148,0.58) 0%, rgba(142,41,64,0.72) 28%, rgba(59,18,28,0.45) 56%, transparent 82%)`;
    target.style.opacity = "1";
  };

  const handleWordmarkLeave = () => {
    if (pointerWordmarkRef.current) {
      pointerWordmarkRef.current.style.opacity = "0";
    }
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim() && email.includes("@")) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer className="bg-[#0B0A09] text-[#F4F0E8] border-t border-[rgba(244,240,232,0.1)] pt-20 pb-24 sm:pb-10 relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Top Row: Newsletter & Navigation Columns */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-10 pb-16 border-b border-[rgba(244,240,232,0.1)]">
          {/* Newsletter & Editorial Voice */}
          <div className="md:col-span-5 space-y-6">
            <LevaniaLogo size="md" tone="light" />
            <p className="text-sm text-[#A49B8F] leading-relaxed max-w-sm">
              {t(
                "footer.tagline",
                "Extraits de parfum composés et scellés à la main à Nabeul, Tunisie. Livraison express 24-48h dans tout le pays."
              )}
            </p>

            <div className="pt-2 max-w-sm">
              <p className="text-xs text-[#C4A46A] mb-3 tracking-[0.06em]">
                {t("footer.newsletter_title", "Lettre privée de l'atelier")}
              </p>
              {subscribed ? (
                <div className="flex items-center gap-2.5 text-xs text-[#DEC694] py-3 border-b border-[#C4A46A]/50">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>
                    {t(
                      "footer.subscribed_msg",
                      "Inscription confirmée. Vous recevrez nos prochaines éditions privées."
                    )}
                  </span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="flex items-center border-b border-[rgba(244,240,232,0.28)] focus-within:border-[#C4A46A] transition-colors"
                >
                  <label htmlFor="footer-newsletter" className="sr-only">
                    Adresse e-mail
                  </label>
                  <input
                    id="footer-newsletter"
                    type="email"
                    required
                    placeholder={t("footer.newsletter_placeholder", "Votre adresse e-mail")}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 bg-transparent py-3 text-sm text-[#F4F0E8] placeholder:text-[#7D756C] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="p-2 text-[#C4A46A] hover:text-[#F4F0E8] transition-colors cursor-pointer"
                    aria-label={t("footer.newsletter_btn", "S'inscrire")}
                  >
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Link Columns */}
          <div className="md:col-span-2 md:col-start-7 space-y-4">
            <h3 className="text-xs text-[#C4A46A] tracking-[0.1em] uppercase">
              Maison
            </h3>
            <ul className="space-y-2.5 text-sm text-[#B8AFA2]">
              <li>
                <Link href="/shop" className="hover:text-[#F4F0E8] transition-colors">
                  {t("nav.shop", "Boutique")}
                </Link>
              </li>
              <li>
                <Link href="/collections" className="hover:text-[#F4F0E8] transition-colors">
                  {t("nav.collections", "Collections")}
                </Link>
              </li>
              <li>
                <Link href="/promotions" className="hover:text-[#F4F0E8] transition-colors">
                  {t("nav.promotions", "Offres du mois")}
                </Link>
              </li>
              <li>
                <Link href="/mystery-box" className="hover:text-[#F4F0E8] transition-colors">
                  {t("footer.mystery_box", "Mystery Box")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-4">
            <h3 className="text-xs text-[#C4A46A] tracking-[0.1em] uppercase">
              Expériences
            </h3>
            <ul className="space-y-2.5 text-sm text-[#B8AFA2]">
              <li>
                <Link href="/discover" className="hover:text-[#F4F0E8] transition-colors">
                  {t("nav.discover", "Diagnostic olfactif")}
                </Link>
              </li>
              <li>
                <Link href="/compose-box" className="hover:text-[#F4F0E8] transition-colors">
                  {t("nav.compose", "Composer un coffret")}
                </Link>
              </li>
              <li>
                <Link href="/account/luck" className="hover:text-[#F4F0E8] transition-colors">
                  {t("footer.wheel_link", "La Roue du Destin")}
                </Link>
              </li>
              <li>
                <Link href="/p/cert-2026-or" className="hover:text-[#F4F0E8] transition-colors">
                  {t("footer.authenticity_qr", "Certificat QR")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-4">
            <h3 className="text-xs text-[#C4A46A] tracking-[0.1em] uppercase">
              Clientèle
            </h3>
            <ul className="space-y-2.5 text-sm text-[#B8AFA2]">
              <li>
                <Link href="/account" className="hover:text-[#F4F0E8] transition-colors">
                  {t("nav.account", "Mon espace")}
                </Link>
              </li>
              <li>
                <Link href="/account/loyalty" className="hover:text-[#F4F0E8] transition-colors">
                  {t("footer.loyalty_program", "Fidélité & Parrainage")}
                </Link>
              </li>
              <li>
                <Link href="/reseller" className="hover:text-[#F4F0E8] transition-colors">
                  Portail revendeur
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#F4F0E8] transition-colors">
                  Administration
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Monumental Editorial Wordmark with Slow #3B121C Oxblood Light Sweep + Interactive Lantern */}
        <div
          ref={wordmarkWrapRef}
          onMouseMove={handleWordmarkMove}
          onMouseLeave={handleWordmarkLeave}
          className="relative py-12 sm:py-16 border-b border-[rgba(244,240,232,0.08)] flex items-center justify-center overflow-hidden"
        >
          {/* Traveling 1px Oxblood → Champagne Top Hairline Pulse */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 right-0 h-[1px] overflow-hidden"
          >
            <div className="levania-hairline-shimmer w-1/2 h-full will-change-transform" />
          </div>

          {/* Synchronized Ambient #3B121C Radial Pool Behind the Letters */}
          <div
            aria-hidden="true"
            className="levania-wordmark-halo pointer-events-none absolute top-1/2 left-1/2 w-[72%] max-w-[920px] h-[170%] rounded-full will-change-transform"
          />

          {/* Stacked Text Layers: Base + Slow Left-to-Right #3B121C Specular Sweep + Cursor Lantern */}
          <div className="relative select-none" aria-hidden="true">
            <span
              className="block font-display uppercase leading-[1.15] pt-2 whitespace-nowrap tracking-[0.14em] levania-wordmark-sweep will-change-[background-position]"
              style={{ fontSize: "clamp(3.6rem, 15vw, 13.5rem)" }}
            >
              Lévania
            </span>
            <span
              ref={pointerWordmarkRef}
              className="pointer-events-none absolute inset-0 block font-display uppercase leading-[1.15] pt-2 whitespace-nowrap tracking-[0.14em] opacity-0 transition-opacity duration-500"
              style={{
                fontSize: "clamp(3.6rem, 15vw, 13.5rem)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
                WebkitTextFillColor: "transparent",
              }}
            >
              Lévania
            </span>
          </div>

          {/* Subtle Bottom Oxblood Accent Hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1px] overflow-hidden opacity-60"
          >
            <div
              className="levania-hairline-shimmer w-1/2 h-full will-change-transform"
              style={{ animationDelay: "-4.25s" }}
            />
          </div>
        </div>

        {/* Bottom Legal Line */}
        <div className="pt-8 sm:pr-16 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E867C]">
          <p>© 2026 Lévania Parfums. Nabeul, Tunisie.</p>
          <p>Paiement à la livraison ou par carte. Expédition suivie 24-48h.</p>
        </div>
      </div>
    </footer>
  );
}
