"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, X, ArrowRight } from "lucide-react";
import { getAllProducts, fetchRemoteProducts } from "@/lib/catalogue";
import { Product } from "@/types";
import { formatTND } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedProduct } from "@/lib/i18n/catalogueLocale";
import { resolveEditorialProductImage } from "@/lib/editorialMedia";

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const POPULAR_NOTES = [
  "Oud",
  "Vanille",
  "Néroli",
  "Ambre",
  "Rose",
  "Safran",
  "Bergamote",
  "Cuir",
];

export function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const { t, locale } = useLanguage();
  const [query, setQuery] = useState("");
  const [catalogue, setCatalogue] = useState<Product[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setCatalogue(getAllProducts());
    fetchRemoteProducts().then((remote) => {
      if (Array.isArray(remote) && remote.length > 0) setCatalogue(remote);
    });
    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = catalogue.map((p) => getLocalizedProduct(p, locale));
    if (!q) return list.slice(0, 6);
    return list
      .filter((p) => {
        const blob = [
          p.name,
          p.subtitle,
          p.collection,
          p.fragranceFamily,
          p.atmosphere,
          ...(p.topNotes || []),
          ...(p.heartNotes || []),
          ...(p.baseNotes || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return blob.includes(q);
      })
      .slice(0, 8);
  }, [query, catalogue, locale]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("search.aria", "Recherche dans le catalogue")}
      className="fixed inset-0 z-[75] bg-[var(--bg-canvas)]/96 backdrop-blur-2xl text-[var(--ink-primary)] flex flex-col overflow-y-auto animate-in fade-in duration-200"
    >
      <div className="max-w-[1280px] w-full mx-auto px-5 sm:px-8 lg:px-12 py-8 sm:py-12 space-y-10">
        {/* Top Row */}
        <div className="flex items-center justify-between gap-4">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--accent-brass)]">
            {t("search.eyebrow", "Atelier de recherche")}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
            aria-label={t("common.close", "Fermer")}
          >
            <span>ESC</span>
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Monumental Underline Input */}
        <div className="relative border-b border-[var(--border-strong)] focus-within:border-[#C4A46A] transition-colors pb-3 flex items-center gap-4">
          <Search className="w-6 h-6 text-[var(--accent-brass)] shrink-0" strokeWidth={1.4} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(
              "search.placeholder",
              "Rechercher un parfum, une note ou une atmosphère…"
            )}
            className="flex-1 bg-transparent font-display text-2xl sm:text-4xl lg:text-5xl font-normal text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/60 focus:outline-none border-0"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="p-2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
              aria-label="Effacer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Popular Note Chips */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs">
          <span className="text-[var(--ink-muted)] uppercase tracking-[0.14em] text-[10px]">
            {t("search.popular", "Notes prisées")} :
          </span>
          {POPULAR_NOTES.map((note) => (
            <button
              key={note}
              type="button"
              onClick={() => setQuery(note)}
              className="pb-0.5 border-b border-transparent hover:border-[#C4A46A] text-[var(--ink-secondary)] hover:text-[var(--accent-brass)] transition-colors cursor-pointer"
            >
              {note}
            </button>
          ))}
        </div>

        {/* Results Grid */}
        <div className="space-y-6 pt-2">
          <div className="flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-3">
            <h2 className="text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              {query.trim()
                ? `${matches.length} résultat${matches.length > 1 ? "s" : ""}`
                : t("search.featured", "Sélection de la maison")}
            </h2>
            <Link
              href="/shop"
              onClick={onClose}
              className="atelier-link-underline text-xs"
            >
              <span>{t("search.view_all", "Voir toute la boutique")}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          </div>

          {matches.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="font-display text-3xl font-normal">
                {t("search.empty", "Aucune création trouvée pour cette recherche.")}
              </p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="atelier-link-underline cursor-pointer"
              >
                {t("shop.reset_filters", "Réinitialiser")}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {matches.map((prod) => {
                const img = resolveEditorialProductImage(prod.images?.main, {
                  collectionSlug: prod.collectionSlug,
                  atmosphere: prod.atmosphere,
                });
                const price = prod.formats?.[0]?.priceTND || 195;
                return (
                  <Link
                    key={prod.id}
                    href={`/products/${prod.slug}`}
                    onClick={onClose}
                    className="group flex gap-4 p-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[#C4A46A] transition-colors"
                  >
                    <div className="relative w-20 h-24 shrink-0 overflow-hidden bg-[#FAF7F2] dark:bg-[var(--bg-elevated)]">
                      <Image
                        src={img}
                        alt={prod.name}
                        fill
                        unoptimized={img.startsWith("data:")}
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div>
                        <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--accent-brass)] block truncate">
                          {prod.atmosphere || "LUXE"} —{" "}
                          {t("family." + (prod.fragranceFamily || "").toLowerCase(), prod.fragranceFamily)}
                        </span>
                        <h3 className="font-display text-xl font-normal truncate group-hover:text-[var(--accent-brass)] transition-colors mt-0.5">
                          {prod.name}
                        </h3>
                        <p className="text-[11px] text-[var(--ink-muted)] truncate mt-0.5">
                          {(prod.topNotes || []).slice(0, 2).join(", ")}
                        </p>
                      </div>
                      <span className="text-xs font-medium tabular-nums">
                        {formatTND(price)}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
