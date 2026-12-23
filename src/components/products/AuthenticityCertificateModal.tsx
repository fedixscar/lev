"use client";

import React, { useEffect, useCallback, useState } from "react";
import { X, ShieldCheck, QrCode, Copy, Check } from "lucide-react";
import { Product } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedProduct } from "@/lib/i18n/catalogueLocale";

interface AuthenticityCertificateModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

export function AuthenticityCertificateModal({
  product: rawProduct,
  isOpen,
  onClose,
}: AuthenticityCertificateModalProps) {
  const { t, locale } = useLanguage();
  const product = getLocalizedProduct(rawProduct, locale);
  const [copied, setCopied] = useState(false);

  const batchCode = `LV-2026-${product.id.slice(0, 4).toUpperCase()}-CB71`;

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, handleKeyDown]);

  const copyBatchCode = () => {
    navigator.clipboard.writeText(batchCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  const specs = [
    {
      label: t("cert_modal.spec_concentration", "Concentration"),
      value: t("cert_modal.spec_concentration_val", "28% Extrait Pur"),
    },
    {
      label: t("cert_modal.spec_maceration", "Macération"),
      value: t("cert_modal.spec_maceration_val", "180 jours en verre obscurci"),
    },
    {
      label: t("cert_modal.spec_terroir", "Terroir clé"),
      value: "Cap Bon, Nabeul",
    },
    {
      label: t("cert_modal.spec_wax", "Scellé"),
      value: t("cert_modal.spec_wax_val", "Tampon artisanal manuel"),
    },
    {
      label: t("cert_modal.spec_vintage", "Millésime"),
      value: t("cert_modal.spec_vintage_val", "Édition 2026"),
    },
    {
      label: t("cert_modal.spec_glass", "Flaconnage"),
      value: t("cert_modal.spec_glass_val", "Verre haute densité"),
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl bg-[#0E0D0B] border border-[#C4A46A]/45 p-8 sm:p-12 text-[#F4F0E8] shadow-2xl"
      >
        <div className="pointer-events-none absolute inset-3 border border-white/10" />

        <button
          type="button"
          onClick={onClose}
          aria-label={t("aria.close", "Fermer")}
          className="absolute top-6 right-6 z-20 p-2 text-[#A49B8F] hover:text-[#F4F0E8] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" strokeWidth={1.5} />
        </button>

        <div className="relative z-10 space-y-8">
          <header className="space-y-2 border-b border-white/10 pb-6">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C4A46A]">
              {t("cert_modal.seal_title", "Maison Lévania — Nabeul & Paris")}
            </p>
            <h2 id="cert-modal-title" className="font-display text-3xl sm:text-4xl font-normal">
              {t("cert_modal.title", "Certificat d'authenticité")}
            </h2>
            <p className="text-xs text-[#A49B8F]">
              {t(
                "cert_modal.subtitle",
                "Registre officiel de haute parfumerie artisanale — traçabilité certifiée."
              )}
            </p>
          </header>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#A49B8F]">
                {t("cert_modal.creation_label", "Création olfactive")}
              </p>
              <h3 className="font-display text-3xl font-normal">{product.name}</h3>
              <p className="text-xs text-[#CBC3B6]">
                {product.subtitle} — {product.collection}
              </p>
            </div>
            <span className="inline-flex items-center gap-2 text-xs text-[#C4A46A] border border-[#C4A46A]/40 px-3.5 py-2 shrink-0 w-fit">
              <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
              {t("cert_modal.verified_compliant", "Vérifié conforme")}
            </span>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-5 border-y border-white/10 py-6">
            {specs.map((spec) => (
              <div key={spec.label} className="space-y-1">
                <dt className="text-[10px] uppercase tracking-[0.14em] text-[#A49B8F]">
                  {spec.label}
                </dt>
                <dd className="text-xs sm:text-sm text-[#F4F0E8]">{spec.value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border border-white/12 bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <QrCode className="w-6 h-6 text-[#C4A46A] shrink-0" strokeWidth={1.5} />
              <div>
                <span className="text-[10px] uppercase tracking-[0.14em] text-[#A49B8F] block">
                  {t("cert_modal.batch_label", "N° de lot sécurisé")}
                </span>
                <span className="font-mono text-sm tracking-[0.12em] text-[#F4F0E8]">
                  {batchCode}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={copyBatchCode}
              className="inline-flex items-center gap-2 px-4 py-2 border border-white/20 hover:border-[#C4A46A] text-xs uppercase tracking-[0.12em] transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#C4A46A]" />
                  <span>{t("cert_modal.copied_btn", "Copié")}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t("cert_modal.copy_btn", "Copier le n°")}</span>
                </>
              )}
            </button>
          </div>

          <footer className="flex items-center justify-between text-xs text-[#A49B8F]">
            <span>{t("cert_modal.haute_parfumerie_vow", "Formulé en haute concentration")}</span>
            <span className="font-display italic text-base text-[#F4F0E8]">
              {t("cert_modal.atelier_title", "Atelier Lévania")}
            </span>
          </footer>
        </div>
      </div>
    </div>
  );
}
