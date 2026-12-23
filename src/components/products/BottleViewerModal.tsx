"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { X, ZoomIn, ZoomOut, RotateCcw, ShieldCheck, Box, Eye } from "lucide-react";
import { Product } from "@/types";
import { cn } from "@/lib/utils";
import { resolveEditorialProductImage } from "@/lib/editorialMedia";

const PerfumeBottle3D = dynamic(
  () => import("@/components/brand/PerfumeBottle3D").then((m) => m.PerfumeBottle3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center text-xs uppercase tracking-[0.16em] text-[#A49B8F]">
        Chargement du flacon 3D…
      </div>
    ),
  }
);

interface BottleViewerModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

export function BottleViewerModal({ product, isOpen, onClose }: BottleViewerModalProps) {
  const [mode, setMode] = useState<"3d" | "photo">("photo");
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [activeAngle, setActiveAngle] = useState<number>(0);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);

  const images = [
    resolveEditorialProductImage(product.images?.main, {
      collectionSlug: product.collectionSlug,
      atmosphere: product.atmosphere,
    }),
    product.images?.packaging,
    ...(Array.isArray(product.images?.gallery) ? product.images.gallery : []),
    product.images?.lifestyle,
    product.images?.bottleOnly,
  ].filter((img, idx, arr): img is string => Boolean(img) && arr.indexOf(img) === idx);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentImage = images[activeImageIndex] || images[0];

  const craftPoints = [
    {
      title: "Verre cristallin 120g",
      desc: "Poli à la flamme, transparence optique et fond de flacon épais.",
    },
    {
      title: "Capot massif aimanté",
      desc: "Finition noir mat brossé avec col en laiton et fermeture feutrée.",
    },
    {
      title: "Nébuliseur haute précision",
      desc: "Pompe micro-aérosol diffusant une brume fine de 0.08ml.",
    },
    {
      title: "Macération 90 jours",
      desc: "Vieillissement prolongé en cuve inox garantissant rondeur et sillage.",
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bottle-viewer-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/88 backdrop-blur-xl animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl bg-[#0C0B0A] border border-[#C4A46A]/35 text-[#F4F0E8] overflow-hidden flex flex-col max-h-[92vh] shadow-2xl"
      >
        <header className="px-6 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#C4A46A]">
              Atelier verrier — inspection HD & 3D
            </p>
            <h2 id="bottle-viewer-title" className="font-display text-2xl font-normal">
              {product.name}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex border border-white/15">
              <button
                type="button"
                onClick={() => setMode("photo")}
                className={cn(
                  "px-3.5 py-1.5 text-[11px] uppercase tracking-[0.12em] flex items-center gap-1.5 transition-colors cursor-pointer",
                  mode === "photo"
                    ? "bg-[#F4F0E8] text-[#0B0A09] font-medium"
                    : "text-[#A49B8F] hover:text-[#F4F0E8]"
                )}
              >
                <Eye className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Loupe</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("3d")}
                className={cn(
                  "px-3.5 py-1.5 text-[11px] uppercase tracking-[0.12em] flex items-center gap-1.5 transition-colors cursor-pointer",
                  mode === "3d"
                    ? "bg-[#F4F0E8] text-[#0B0A09] font-medium"
                    : "text-[#A49B8F] hover:text-[#F4F0E8]"
                )}
              >
                <Box className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>3D</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              className="p-2 text-[#A49B8F] hover:text-[#F4F0E8] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-6 flex flex-col items-center justify-center gap-4 border-b lg:border-b-0 lg:border-r border-white/10">
            <div className="relative w-full aspect-[4/5] max-h-[470px] bg-[#080706] border border-white/10 overflow-hidden flex items-center justify-center">
              {mode === "3d" ? (
                <PerfumeBottle3D
                  name={product.name}
                  subtitle={product.subtitle}
                  volume={product.formats?.[0]?.size || "100 ML"}
                  atmosphere={product.atmosphere}
                  collectionSlug={product.collectionSlug}
                  interactive
                  className="w-full h-full"
                />
              ) : (
                <>
                  <div
                    className="relative w-full h-full transition-transform duration-200"
                    style={{
                      transform: `scale(${zoomLevel}) rotate(${activeAngle * 0.04}deg)`,
                    }}
                  >
                    <Image
                      src={currentImage}
                      alt={product.name}
                      fill
                      priority
                      unoptimized={currentImage.startsWith("data:")}
                      className="object-contain p-4"
                    />
                  </div>

                  <div className="absolute bottom-4 right-4 z-20 flex items-center gap-1 border border-white/20 bg-[#0B0A09]/85 backdrop-blur-md px-2 py-1">
                    <button
                      type="button"
                      onClick={() => setZoomLevel((z) => Math.max(1, z - 0.25))}
                      aria-label="Dézoomer"
                      className="p-1.5 text-[#CBC3B6] hover:text-[#F4F0E8] cursor-pointer"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <span className="font-mono text-[11px] text-[#C4A46A] px-1 tabular-nums">
                      {Math.round(zoomLevel * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.25))}
                      aria-label="Zoomer"
                      className="p-1.5 text-[#CBC3B6] hover:text-[#F4F0E8] cursor-pointer"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setZoomLevel(1);
                        setActiveAngle(0);
                      }}
                      aria-label="Réinitialiser le zoom"
                      className="p-1.5 text-[#CBC3B6] hover:text-[#F4F0E8] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              )}
            </div>

            {mode === "photo" && (
              <>
                <div className="w-full flex items-center gap-3">
                  <label
                    htmlFor="bottle-angle-slider"
                    className="text-[10px] uppercase tracking-[0.14em] text-[#A49B8F] shrink-0"
                  >
                    Inclinaison
                  </label>
                  <input
                    id="bottle-angle-slider"
                    type="range"
                    min="0"
                    max="360"
                    value={activeAngle}
                    onChange={(e) => setActiveAngle(Number(e.target.value))}
                    className="w-full h-[2px] bg-white/20 appearance-none cursor-pointer accent-[#C4A46A]"
                  />
                  <span className="font-mono text-xs text-[#C4A46A] w-10 text-right tabular-nums">
                    {activeAngle}°
                  </span>
                </div>

                {images.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-1 max-w-full">
                    {images.map((img, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActiveImageIndex(i)}
                        aria-label={`Vue ${i + 1}`}
                        className={cn(
                          "relative w-14 h-16 overflow-hidden border shrink-0 cursor-pointer transition-opacity",
                          activeImageIndex === i
                            ? "border-[#C4A46A] opacity-100"
                            : "border-white/15 opacity-55 hover:opacity-100"
                        )}
                      >
                        <Image
                          src={img}
                          alt={`${product.name} vue ${i + 1}`}
                          fill
                          unoptimized={img.startsWith("data:")}
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#C4A46A]">
                  Ingénierie & savoir-faire
                </p>
                <h3 className="font-display text-3xl font-normal">
                  Anatomie du flacon
                </h3>
                <p className="text-xs sm:text-sm text-[#A49B8F] leading-relaxed">
                  Façonné pour préserver la volatilité des essences méditerranéennes et orientales.
                </p>
              </div>

              <dl className="divide-y divide-white/10 border-y border-white/10">
                {craftPoints.map((pt) => (
                  <div key={pt.title} className="py-4 space-y-1">
                    <dt className="text-xs uppercase tracking-[0.12em] text-[#F4F0E8]">
                      {pt.title}
                    </dt>
                    <dd className="text-xs text-[#A49B8F] leading-relaxed">{pt.desc}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="flex items-start gap-3 p-4 border border-[#C4A46A]/30 bg-white/[0.02]">
              <ShieldCheck className="w-5 h-5 text-[#C4A46A] shrink-0 mt-0.5" strokeWidth={1.5} />
              <div className="text-xs space-y-0.5">
                <strong className="text-[#F4F0E8] font-medium block">
                  Scellé et poinçonné à la main
                </strong>
                <span className="text-[#A49B8F]">
                  Numéro de lot gravé et certificat numérique vérifiable par QR code.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
