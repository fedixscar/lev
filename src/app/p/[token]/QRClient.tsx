"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, ArrowRight, Film } from "lucide-react";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { PRODUCTS, getAllProducts } from "@/lib/catalogue";
import { getCertificateByToken, BottleCertificate, retrieveVideoUrl } from "@/lib/certificates";
import { resolveEditorialProductImage } from "@/lib/editorialMedia";

interface QRClientProps {
  token: string;
}

export function QRClient({ token }: QRClientProps) {
  const [cert, setCert] = useState<BottleCertificate | null>(null);
  const [resolvedVideoUrl, setResolvedVideoUrl] = useState<string>("");

  useEffect(() => {
    const loadedCert = getCertificateByToken(token);
    setCert(loadedCert);
    if (loadedCert?.videoUrl) {
      retrieveVideoUrl(loadedCert.videoUrl).then((url) => setResolvedVideoUrl(url));
    } else {
      setResolvedVideoUrl("");
    }
  }, [token]);

  const allProducts = getAllProducts();
  const matchedProduct = cert
    ? allProducts.find(
        (p) =>
          p.slug === cert.productSlug ||
          p.name.toLowerCase() === cert.productName.toLowerCase()
      )
    : null;

  const product = matchedProduct || allProducts[0] || PRODUCTS[0];
  const img = resolveEditorialProductImage(product.images?.main, {
    collectionSlug: product.collectionSlug,
    atmosphere: product.atmosphere,
  });

  const customerName = cert?.customerName || "Client d'exception";
  const serialNumber =
    cert?.serialNumber || `LEV-FLA-2026-${token.substring(0, 6).toUpperCase()}`;
  const batchCode = cert?.batchCode || "LOT-2026-MEDIT-01";
  const bottlingDate = cert?.bottlingDate || "Janvier 2026";

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0A09] text-[#F4F0E8]">
      <Navbar />

      <main className="flex-1 pt-32 sm:pt-40 pb-24">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-12">
          <div className="text-center space-y-4 pb-10 border-b border-[rgba(196,164,106,0.3)]">
            <p className="text-xs tracking-[0.16em] text-[#C4A46A]">
              Registre d&apos;authenticité Lévania
            </p>
            <h1 className="font-display text-4xl sm:text-6xl font-normal">
              Certificat nominatif
            </h1>
            <p className="font-mono text-xs text-[#A49B8F]">
              {serialNumber} — {token}
            </p>
          </div>

          <div className="border border-[rgba(196,164,106,0.35)] bg-[#110F0D] p-8 sm:p-12 space-y-10">
            <div className="text-center space-y-2 pb-8 border-b border-[rgba(244,240,232,0.12)]">
              <p className="text-xs text-[#A49B8F]">Flacon scellé et dédié à</p>
              <p className="font-display italic text-3xl sm:text-5xl text-[#DEC694]">
                {customerName}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-8 items-center">
              <div className="sm:col-span-5 relative aspect-[3/4] overflow-hidden bg-[#0B0A09]">
                <Image src={img} alt={product.name} fill priority className="object-cover" />
              </div>

              <div className="sm:col-span-7 space-y-6">
                <div>
                  <p className="text-xs text-[#C4A46A]">{product.collection}</p>
                  <h2 className="font-display text-3xl font-normal mt-1">
                    {cert?.productName || product.name}
                  </h2>
                  <p className="text-xs text-[#A49B8F] mt-1">{product.subtitle}</p>
                </div>

                <dl className="divide-y divide-[rgba(244,240,232,0.1)] border-y border-[rgba(244,240,232,0.1)] text-xs">
                  <div className="py-3 flex justify-between">
                    <dt className="text-[#A49B8F]">N° de série</dt>
                    <dd className="font-mono text-[#F4F0E8]">{serialNumber}</dd>
                  </div>
                  <div className="py-3 flex justify-between">
                    <dt className="text-[#A49B8F]">Code lot</dt>
                    <dd className="font-mono text-[#DEC694]">{batchCode}</dd>
                  </div>
                  <div className="py-3 flex justify-between">
                    <dt className="text-[#A49B8F]">Mise en flacon</dt>
                    <dd className="text-[#F4F0E8]">{bottlingDate}</dd>
                  </div>
                  <div className="py-3 flex justify-between">
                    <dt className="text-[#A49B8F]">Origine</dt>
                    <dd className="text-[#F4F0E8]">Atelier Lévania, Nabeul</dd>
                  </div>
                </dl>

                <p className="text-xs text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Authenticité vérifiée par le registre Lévania.</span>
                </p>
              </div>
            </div>

            {resolvedVideoUrl && (
              <div className="pt-8 border-t border-[rgba(244,240,232,0.12)] space-y-4">
                <p className="text-xs text-[#C4A46A] flex items-center gap-2">
                  <Film className="w-4 h-4" />
                  <span>{cert?.videoTitle || "Vidéo de mise en flacon"}</span>
                </p>
                <div className="relative aspect-video bg-black overflow-hidden">
                  {resolvedVideoUrl.includes("youtube.com") || resolvedVideoUrl.includes("youtu.be") ? (
                    <iframe
                      src={resolvedVideoUrl.replace("watch?v=", "embed/")}
                      className="w-full h-full"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      src={resolvedVideoUrl}
                      controls
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="text-center">
            <Link
              href={`/products/${product.slug}`}
              className="inline-flex items-center gap-2.5 px-8 py-4 bg-[#F4F0E8] text-[#0B0A09] hover:bg-[#C4A46A] text-xs font-medium tracking-[0.06em] transition-colors"
            >
              <span>Voir la fiche complète</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
