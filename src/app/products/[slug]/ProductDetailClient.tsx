"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  ArrowDown,
  Heart,
  Share2,
  QrCode,
  Box,
  Image as ImageIcon,
  Maximize2,
  Truck,
  Check,
  Minus,
  Plus,
} from "lucide-react";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { ProductCard } from "@/components/products/ProductCard";
import { getAllProducts, PRODUCTS_UPDATED_EVENT } from "@/lib/catalogue";
import { Product, PerfumeAtmosphere } from "@/types";
import { formatTND, cn } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useNotification } from "@/context/NotificationContext";
import { useWishlist } from "@/context/WishlistContext";
import { NoteAccordModal } from "@/components/discovery/NoteAccordModal";
import { AuthenticityCertificateModal } from "@/components/products/AuthenticityCertificateModal";
import { BottleViewerModal } from "@/components/products/BottleViewerModal";
import { StickyPurchaseBar } from "@/components/products/StickyPurchaseBar";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedProduct, getLocalizedProducts } from "@/lib/i18n/catalogueLocale";
import { CinematicAtmosphereBackground } from "@/components/products/CinematicAtmosphereBackground";
import { getAtmosphereConfig } from "@/lib/atmosphere";
import { CAMPAIGN_MEDIA, resolveEditorialProductImage } from "@/lib/editorialMedia";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const PerfumeBottle3D = dynamic(
  () => import("@/components/brand/PerfumeBottle3D").then((m) => m.PerfumeBottle3D),
  { ssr: false }
);

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ProductDetailClientProps {
  product?: Product;
  initialProduct?: Product;
  slug?: string;
}

export function ProductDetailClient({
  product: directProduct,
  initialProduct,
  slug,
}: ProductDetailClientProps) {
  const [baseProduct, setBaseProduct] = useState<Product | null>(
    directProduct || initialProduct || null
  );
  const [catalogueList, setCatalogueList] = useState<Product[]>([]);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const bottleWrapperRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const ritualSectionRef = useRef<HTMLElement>(null);
  const pyramidSectionRef = useRef<HTMLElement>(null);
  const prevNextRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const all = getAllProducts();
    setCatalogueList(all);

    const targetSlug = slug || initialProduct?.slug || directProduct?.slug;
    if (!targetSlug) {
      setIsLoaded(true);
      return;
    }

    const found = all.find((p) => p.slug === targetSlug || p.id === targetSlug);
    if (found) setBaseProduct(found);
    setIsLoaded(true);

    try {
      const raw = localStorage.getItem("levania_recently_viewed");
      const prev: string[] = raw ? JSON.parse(raw) : [];
      const updated = [targetSlug, ...prev.filter((s) => s !== targetSlug)].slice(0, 5);
      localStorage.setItem("levania_recently_viewed", JSON.stringify(updated));
      setRecentSlugs(prev.filter((s) => s !== targetSlug).slice(0, 4));
    } catch {
      // ignore storage errors
    }

    fetch(`/api/products?slug=${targetSlug}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.product) setBaseProduct(data.product);
      })
      .catch(() => {});

    const handleProductsUpdated = () => {
      const freshAll = getAllProducts();
      setCatalogueList(freshAll);
      const freshFound = freshAll.find(
        (p) => p.slug === targetSlug || p.id === targetSlug
      );
      if (freshFound) setBaseProduct(freshFound);
    };

    window.addEventListener(PRODUCTS_UPDATED_EVENT, handleProductsUpdated);
    return () => window.removeEventListener(PRODUCTS_UPDATED_EVENT, handleProductsUpdated);
  }, [slug, initialProduct?.slug, directProduct?.slug]);

  const router = useRouter();
  const { t, locale } = useLanguage();
  const product = baseProduct ? getLocalizedProduct(baseProduct, locale) : null;
  const { addItem, setIsCartOpen } = useCart();
  const { showToast } = useNotification();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [selectedSize, setSelectedSize] = useState<"50ml" | "100ml">("50ml");
  const [quantity, setQuantity] = useState<number>(1);
  const [stageMode, setStageMode] = useState<"photo" | "3d">("photo");
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [selectedNote, setSelectedNote] = useState<string | null>(null);
  const [selectedLayer, setSelectedLayer] = useState<"tête" | "cœur" | "fond" | null>(null);
  const [isCertOpen, setIsCertOpen] = useState(false);
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  const mainResolved = product
    ? resolveEditorialProductImage(product.images?.main, {
        collectionSlug: product.collectionSlug,
        atmosphere: product.atmosphere,
        kind: "main",
      })
    : "/brand/campaign-hero-bottle.jpg";

  const packagingResolved = product?.images?.packaging
    ? resolveEditorialProductImage(product.images.packaging, {
        collectionSlug: product.collectionSlug,
        atmosphere: product.atmosphere,
        kind: "packaging",
      })
    : CAMPAIGN_MEDIA.cylindersAtelier;

  useEffect(() => {
    if (mainResolved) {
      setSelectedImage(mainResolved);
    }
    setQuantity(1);
  }, [product?.id, mainResolved]);

  const atmosphere: PerfumeAtmosphere =
    (product?.atmosphere as PerfumeAtmosphere) || "LUXE";
  const atmConfig = getAtmosphereConfig(atmosphere);

  useEffect(() => {
    if (!product) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      if (bottleWrapperRef.current) {
        gsap.from(bottleWrapperRef.current, {
          y: 30,
          opacity: 0,
          duration: 1.0,
          ease: "power3.out",
          clearProps: "transform",
        });
      }
      if (heroTextRef.current) {
        gsap.from(heroTextRef.current.children, {
          y: 22,
          opacity: 0,
          stagger: 0.08,
          duration: 0.9,
          ease: "power3.out",
          clearProps: "transform",
        });
      }
      if (ritualSectionRef.current) {
        const curtain = ritualSectionRef.current.querySelector(".pdp-curtain-frame");
        if (curtain) {
          gsap.fromTo(
            curtain,
            { clipPath: "inset(12% 0% 0% 0%)", opacity: 0.45 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              opacity: 1,
              duration: 1.15,
              ease: "power3.out",
              scrollTrigger: {
                trigger: ritualSectionRef.current,
                start: "top 82%",
                once: true,
              },
            }
          );
        }
        gsap.from(ritualSectionRef.current.querySelectorAll(".ritual-step"), {
          y: 26,
          opacity: 0,
          stagger: 0.12,
          duration: 0.85,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ritualSectionRef.current,
            start: "top 78%",
            once: true,
          },
        });
      }
      if (pyramidSectionRef.current) {
        gsap.from(pyramidSectionRef.current.querySelectorAll(".pyramid-col"), {
          y: 28,
          opacity: 0,
          stagger: 0.14,
          duration: 0.85,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: pyramidSectionRef.current,
            start: "top 85%",
            once: true,
          },
        });
        gsap.from(pyramidSectionRef.current.querySelectorAll(".pyramid-timeline-fill"), {
          scaleX: 0,
          transformOrigin: locale === "ar" ? "right center" : "left center",
          stagger: 0.16,
          duration: 1.0,
          ease: "power3.out",
          scrollTrigger: {
            trigger: pyramidSectionRef.current,
            start: "top 80%",
            once: true,
          },
        });
      }
      if (prevNextRef.current) {
        gsap.from(prevNextRef.current.querySelectorAll(".prev-next-card"), {
          y: 20,
          opacity: 0,
          stagger: 0.12,
          duration: 0.75,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: prevNextRef.current,
            start: "top 90%",
            once: true,
          },
        });
      }
      gsap.from(".pdp-gauge-fill", {
        scaleX: 0,
        transformOrigin: locale === "ar" ? "right center" : "left center",
        duration: 1.0,
        stagger: 0.12,
        ease: "power3.out",
        delay: 0.25,
      });
    });

    const refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(refreshId);
      ctx.revert();
    };
  }, [product?.id, locale]);

  if (!product) {
    if (!isLoaded) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#0B0A09] text-[#F4F0E8]">
          <div className="w-8 h-8 border border-[#C4A46A] border-t-transparent rounded-full animate-spin" />
        </div>
      );
    }

    return (
      <div className="min-h-screen flex flex-col bg-[#0B0A09] text-[#F4F0E8]">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-6 text-center pt-32 pb-24 space-y-5">
          <h1 className="font-display text-4xl font-normal">Création introuvable</h1>
          <p className="text-sm text-[#A49B8F] max-w-md">
            Ce parfum n&apos;est plus disponible dans le catalogue actuel de la maison Lévania.
          </p>
          <Link href="/shop" className="px-8 py-3.5 luxury-btn-primary">
            Retour à la boutique
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const activeFormat =
    product.formats.find((f) => f.size === selectedSize) || product.formats[0];

  const maxStock = Math.max(1, activeFormat.stock || 99);
  const effectiveQty = Math.min(quantity, maxStock);
  const totalPriceTND = activeFormat.priceTND * effectiveQty;
  const isLowStock = activeFormat.stock > 0 && activeFormat.stock <= 10;

  const isWishlisted = isInWishlist(product.id) || isInWishlist(product.slug);

  const rawGallery = [
    mainResolved,
    product.images?.packaging
      ? resolveEditorialProductImage(product.images.packaging, {
          collectionSlug: product.collectionSlug,
          atmosphere: product.atmosphere,
          kind: "packaging",
        })
      : "",
    ...(Array.isArray(product.images?.gallery) ? product.images.gallery : []),
  ];
  const galleryImages = rawGallery.filter(
    (img, index, self): img is string => Boolean(img) && self.indexOf(img) === index
  );

  const signatureAccords: Array<{ note: string; layer: "tête" | "cœur" | "fond" }> = [
    ...((product.topNotes || []).slice(0, 1).map((note) => ({ note, layer: "tête" as const }))),
    ...((product.heartNotes || []).slice(0, 1).map((note) => ({ note, layer: "cœur" as const }))),
    ...((product.baseNotes || []).slice(0, 1).map((note) => ({ note, layer: "fond" as const }))),
  ];

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      image: mainResolved,
      formatSize: activeFormat.size,
      unitPriceTND: activeFormat.priceTND,
      unitPriceMillimes:
        activeFormat.priceMillimes || Math.round(activeFormat.priceTND * 1000),
      quantity: effectiveQty,
    });
    setIsCartOpen(true);
    showToast(
      "Ajouté au panier",
      `${product.name} ×${effectiveQty}, ${activeFormat.size} — ${formatTND(totalPriceTND)}`,
      "luxury"
    );
  };

  const handleBuyNow = () => {
    addItem({
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      image: mainResolved,
      formatSize: activeFormat.size,
      unitPriceTND: activeFormat.priceTND,
      unitPriceMillimes:
        activeFormat.priceMillimes || Math.round(activeFormat.priceTND * 1000),
      quantity: effectiveQty,
    });
    setIsCartOpen(false);
    router.push("/checkout");
  };

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `LÉVANIA — ${product.name}`,
          text: `${product.name} — ${product.subtitle}`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Lien copié", "L'adresse de cette création est prête à partager.", "luxury");
    } catch {
      showToast("Lien de la création", shareUrl, "info");
    }
  };

  const relatedProducts = getLocalizedProducts(
    catalogueList.filter((p) => p.id !== product.id).slice(0, 4),
    locale
  );

  const recentlyViewedProducts = getLocalizedProducts(
    recentSlugs
      .map((rs) => catalogueList.find((p) => p.slug === rs && p.id !== product.id))
      .filter((p): p is Product => Boolean(p))
      .slice(0, 4),
    locale
  );

  // Cyclic Prev / Next creation navigation (client-only to keep SSR/CSR deterministic)
  const localizedAll = getLocalizedProducts(catalogueList, locale);
  const currentIdx = localizedAll.findIndex(
    (p) => p.id === product.id || p.slug === product.slug
  );
  const prevProduct =
    localizedAll.length > 1
      ? localizedAll[
          currentIdx >= 0
            ? (currentIdx - 1 + localizedAll.length) % localizedAll.length
            : localizedAll.length - 1
        ]
      : null;
  const nextProduct =
    localizedAll.length > 1
      ? localizedAll[currentIdx >= 0 ? (currentIdx + 1) % localizedAll.length : 0]
      : null;

  const editorialCopy =
    locale === "ar"
      ? {
          universeTag: `عالم ${atmConfig.name} · 28% خلاصة`,
          seePyramid: "الهرم العطري",
          limitedStock: `إصدار محدود (${activeFormat.stock})`,
          inStock: `متوفر (${activeFormat.stock})`,
          qtyLabel: "الكمية",
          ritualEyebrow: "القصة والطقوس",
          ritualTitle: `كيف ترتدي ${product.name}`,
          ritualCaption: "الأسطوانة الخضراء · حماية تامة من الضوء",
          ritualSteps: [
            { num: "01", title: "نقاط النبض", desc: "رشّ من مسافة 15–20 سم على العنق وخلف الأذنين والمعصمين لتنتشر الموجة مع حرارة البشرة." },
            { num: "02", title: "لا تفرك أبدًا", desc: "اترك الخلاصة تستقر طبيعيًا على الجلد؛ الاحتكاك يكسر جزيئات المقدمة ويغيّر افتتاحية العطر." },
            { num: "03", title: "الحفظ في الظل", desc: "أعد قارورتك داخل الأسطوانة الزيتونية المعتمة للحفاظ على نقاء الزيوت وثبات الرائحة." },
          ],
          specs: [
            { label: "التركيز", value: "28% خلاصة نقية" },
            { label: "التعتيق", value: "90 يومًا" },
            { label: "العلبة", value: "أسطوانة صلبة مجانية" },
            { label: "التتبع", value: "شهادة QR باسمك" },
          ],
          pyramidDurations: ["0 – 30 دقيقة", "30 دقيقة – 4 ساعات", "4 – 18+ ساعة"],
          prevLabel: "الإبداع السابق",
          nextLabel: "الإبداع التالي",
        }
      : locale === "en"
      ? {
          universeTag: `${atmConfig.name} Universe · 28% Extrait`,
          seePyramid: "Full pyramid",
          limitedStock: `Limited stock (${activeFormat.stock})`,
          inStock: `In stock (${activeFormat.stock})`,
          qtyLabel: "Quantity",
          ritualEyebrow: "Story & Ritual",
          ritualTitle: `How to wear ${product.name}`,
          ritualCaption: "Olive cylinder · Shielded from daylight",
          ritualSteps: [
            { num: "01", title: "Pulse points", desc: "Mist from 15–20 cm onto the neck, collarbone and inner wrists so skin warmth carries the sillage." },
            { num: "02", title: "Never rub", desc: "Allow the extrait to settle naturally; friction crushes top molecules and dulls the opening accord." },
            { num: "03", title: "Store in darkness", desc: "Keep the bottle inside its rigid olive cylinder to protect raw essences from light and heat." },
          ],
          specs: [
            { label: "Concentration", value: "28% Pure Extrait" },
            { label: "Maceration", value: "90 days" },
            { label: "Vessel", value: "Rigid olive cylinder" },
            { label: "Traceability", value: "Individual QR seal" },
          ],
          pyramidDurations: ["0 – 30 min", "30 min – 4 hrs", "4 – 18+ hrs"],
          prevLabel: "Previous creation",
          nextLabel: "Next creation",
        }
      : {
          universeTag: `Univers ${atmConfig.name} · 28% Extrait`,
          seePyramid: "Voir la pyramide",
          limitedStock: `Quantité limitée (${activeFormat.stock})`,
          inStock: `En stock (${activeFormat.stock})`,
          qtyLabel: "Quantité",
          ritualEyebrow: "L'Histoire & Le Rituel",
          ritualTitle: `Comment porter ${product.name}`,
          ritualCaption: "Écrin cylindrique · Protégé de la lumière",
          ritualSteps: [
            { num: "01", title: "Points de pulsation", desc: "Vaporisez à 15–20 cm sur le cou, la nuque et l'intérieur des poignets pour laisser la chaleur du corps diffuser l'onde." },
            { num: "02", title: "Ne jamais frotter", desc: "Laissez l'extrait se poser naturellement sur la peau : frotter brise les molécules de tête et altère le départ." },
            { num: "03", title: "Garde à l'abri de la lumière", desc: "Rangez votre flacon dans son cylindre vert olive opaque afin de préserver la finesse des essences." },
          ],
          specs: [
            { label: "Concentration", value: "28% Extrait Pur" },
            { label: "Macération", value: "90 jours" },
            { label: "Écrin", value: "Cylindre rigide offert" },
            { label: "Traçabilité", value: "Certificat QR nominatif" },
          ],
          pyramidDurations: ["0 – 30 min", "30 min – 4h", "4h – 18h+"],
          prevLabel: "Création précédente",
          nextLabel: "Création suivante",
        };

  // Architectural sensory gauges derived directly from real product attributes
  const intensityScore =
    product.intensity === "Monumental"
      ? 96
      : product.intensity === "Intense"
      ? 82
      : product.intensity === "Balanced"
      ? 64
      : 46;
  const longevityScore =
    product.collectionSlug === "intense" || product.intensity === "Monumental"
      ? 94
      : product.collectionSlug === "signature"
      ? 84
      : 72;
  const sillageScore =
    product.atmosphere === "SAUVAGE" || product.atmosphere === "FÉMININE & SEXY"
      ? 88
      : product.atmosphere === "LUXE"
      ? 80
      : 66;

  return (
    <div
      className="min-h-screen flex flex-col text-[#F4F0E8] relative overflow-x-hidden"
      style={{ backgroundColor: atmConfig.palette.background }}
    >
      {/* Atmospheric Backdrop (Custom video OR bespoke shader over campaign photo) */}
      <CinematicAtmosphereBackground
        atmosphere={atmosphere}
        videoUrl={product.videoUrl}
        videoConfig={product.videoConfig}
        posterImage={mainResolved}
        productName={product.name}
      />

      <Navbar />

      <main className="flex-1 pt-36 sm:pt-44 pb-28 relative z-10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          {/* Quiet Breadcrumb & Atmosphere Label */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-8 mb-10 border-b border-[rgba(244,240,232,0.12)] text-xs text-[#B8AFA2]">
            <nav aria-label="Fil d'Ariane" className="flex items-center gap-2.5">
              <Link href="/" className="hover:text-[#F4F0E8] transition-colors">
                {t("nav.home", "Accueil")}
              </Link>
              <span className="opacity-40">/</span>
              <Link href="/shop" className="hover:text-[#F4F0E8] transition-colors">
                {t("nav.shop", "Boutique")}
              </Link>
              <span className="opacity-40">/</span>
              <span className="text-[#F4F0E8]">{product.name}</span>
            </nav>

            <span style={{ color: atmConfig.palette.primary }} className="tracking-[0.12em]">
              Univers {atmConfig.name}
            </span>
          </div>

          {/* Main Product Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 mb-28 items-start">
            {/* Left: Visual Stage (Photo / 3D Switchable) */}
            <div ref={bottleWrapperRef} className="lg:col-span-7 space-y-4">
              <div
                className="group/stage relative aspect-[4/5] sm:aspect-[5/5] lg:aspect-[4/4] overflow-hidden bg-black/45 border backdrop-blur-sm rounded-[2px]"
                style={{ borderColor: atmConfig.palette.border }}
              >
                {/* Architectural Brass Viewfinder Corner Brackets */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 left-3 z-20 w-4 h-4 border-t border-l transition-opacity duration-500 opacity-70 group-hover/stage:opacity-100"
                  style={{ borderColor: atmConfig.palette.primary }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 right-3 z-20 w-4 h-4 border-t border-r transition-opacity duration-500 opacity-70 group-hover/stage:opacity-100"
                  style={{ borderColor: atmConfig.palette.primary }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 left-3 z-20 w-4 h-4 border-b border-l transition-opacity duration-500 opacity-70 group-hover/stage:opacity-100"
                  style={{ borderColor: atmConfig.palette.primary }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 right-3 z-20 w-4 h-4 border-b border-r transition-opacity duration-500 opacity-70 group-hover/stage:opacity-100"
                  style={{ borderColor: atmConfig.palette.primary }}
                />

                {/* Top-Left Quiet Atmosphere Pill */}
                <div className="pointer-events-none absolute top-5 left-5 z-20 hidden sm:inline-flex items-center gap-2 px-3 py-1.5 bg-[#0B0A09]/70 backdrop-blur-md border border-[rgba(244,240,232,0.16)] text-[10px] uppercase tracking-[0.16em] text-[#F4F0E8]">
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: atmConfig.palette.primary }}
                  />
                  <span>{editorialCopy.universeTag}</span>
                </div>

                {stageMode === "3d" ? (
                  <div
                    key="stage-3d"
                    className="w-full h-full animate-in fade-in duration-500"
                  >
                    <PerfumeBottle3D
                      name={product.name}
                      subtitle={product.subtitle}
                      volume={activeFormat.size}
                      atmosphere={atmosphere}
                      collectionSlug={product.collectionSlug}
                      interactive={true}
                      labelVariant="ivory"
                    />
                  </div>
                ) : (
                  <div
                    key={selectedImage || mainResolved}
                    className="relative w-full h-full animate-in fade-in zoom-in-[1.02] duration-500"
                  >
                    <Image
                      src={selectedImage || mainResolved}
                      alt={product.name}
                      fill
                      priority
                      unoptimized={(selectedImage || mainResolved).startsWith("data:")}
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover"
                    />
                  </div>
                )}

                {/* Minimal Mode Toggle & Loupe Trigger */}
                <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between gap-2">
                  <div className="inline-flex items-center bg-[#0B0A09]/80 border border-[rgba(244,240,232,0.18)] backdrop-blur-md">
                    <button
                      type="button"
                      onClick={() => setStageMode("photo")}
                      className={cn(
                        "px-3.5 py-2 text-xs flex items-center gap-1.5 transition-colors cursor-pointer",
                        stageMode === "photo"
                          ? "bg-[#F4F0E8] text-[#0B0A09] font-medium"
                          : "text-[#B8AFA2] hover:text-[#F4F0E8]"
                      )}
                    >
                      <ImageIcon className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStageMode("3d")}
                      className={cn(
                        "px-3.5 py-2 text-xs flex items-center gap-1.5 transition-colors cursor-pointer",
                        stageMode === "3d"
                          ? "bg-[#F4F0E8] text-[#0B0A09] font-medium"
                          : "text-[#B8AFA2] hover:text-[#F4F0E8]"
                      )}
                    >
                      <Box className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Flacon 3D</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsViewerOpen(true)}
                    className="px-3.5 py-2 bg-[#0B0A09]/80 border border-[rgba(244,240,232,0.18)] hover:border-[#C4A46A] text-[#F4F0E8] text-xs flex items-center gap-1.5 backdrop-blur-md transition-colors cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span className="hidden sm:inline">Loupe HD</span>
                  </button>
                </div>
              </div>

              {/* Thumbnail Strip */}
              {galleryImages.length > 1 && (
                <div className="flex gap-3 overflow-x-auto no-scrollbar">
                  {galleryImages.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setStageMode("photo");
                        setSelectedImage(img);
                      }}
                      className={cn(
                        "relative w-20 h-24 overflow-hidden border transition-all duration-300 shrink-0 cursor-pointer bg-black/40",
                        stageMode === "photo" && selectedImage === img
                          ? "border-[#C4A46A] opacity-100 scale-[1.02]"
                          : "border-[rgba(244,240,232,0.14)] opacity-60 hover:opacity-100"
                      )}
                    >
                      <Image
                        src={img}
                        alt={`${product.name} — vue ${i + 1}`}
                        fill
                        unoptimized={img.startsWith("data:")}
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Quiet Atmosphere Palette Signature Line */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#A49B8F]">
                <span className="italic font-display text-sm text-[#CBC3B6]">
                  “{atmConfig.tagline}”
                </span>
                <span className="inline-flex items-center gap-2 tracking-[0.12em] uppercase">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: atmConfig.palette.primary }}
                  />
                  <span>{atmConfig.palette.name}</span>
                </span>
              </div>
            </div>

            {/* Right: Editorial Details & Purchase Panel */}
            <div ref={heroTextRef} className="lg:col-span-5 space-y-7 lg:sticky lg:top-28">
              <div className="space-y-3">
                <p
                  className="text-xs tracking-[0.14em]"
                  style={{ color: atmConfig.palette.primary }}
                >
                  {product.collection} — {t("family." + (product.fragranceFamily || "").toLowerCase(), product.fragranceFamily)}
                </p>
                <h1 className="font-display text-4xl sm:text-6xl font-normal text-[#F4F0E8] leading-[1.02]">
                  {product.name}
                </h1>
                <p className="font-display italic text-xl text-[#CBC3B6]">
                  {product.subtitle}
                </p>

                {/* Interactive Signature Accords Quick-Strip */}
                {signatureAccords.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    {signatureAccords.map(({ note, layer }) => (
                      <button
                        key={`${layer}-${note}`}
                        type="button"
                        onClick={() => {
                          setSelectedNote(note);
                          setSelectedLayer(layer);
                        }}
                        className="inline-flex items-center gap-2 px-3 py-1.5 border border-[rgba(244,240,232,0.18)] hover:border-[#C4A46A] bg-black/25 backdrop-blur-sm text-[11px] text-[#E6DFD3] hover:text-[#DEC694] transition-colors cursor-pointer"
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: atmConfig.palette.primary }}
                        />
                        <span>{note}</span>
                      </button>
                    ))}
                    <a
                      href="#pyramide"
                      className="inline-flex items-center gap-1 px-1.5 py-1 text-[11px] text-[#A49B8F] hover:text-[#DEC694] transition-colors"
                    >
                      <span>{editorialCopy.seePyramid}</span>
                      <ArrowDown className="w-3 h-3" strokeWidth={1.5} />
                    </a>
                  </div>
                )}
              </div>

              <p className="text-[15px] text-[#CBC3B6] leading-[1.75] font-light">
                {product.description}
              </p>

              {/* Price & Stock Hairline */}
              <div className="py-5 border-y border-[rgba(244,240,232,0.14)] flex items-baseline justify-between gap-4">
                <div className="flex items-baseline gap-3">
                  <span
                    className="font-display text-4xl tabular-nums font-normal"
                    style={{ color: atmConfig.palette.accent }}
                  >
                    {formatTND(totalPriceTND)}
                  </span>
                  {effectiveQty > 1 && (
                    <span className="text-xs text-[#A49B8F] tabular-nums">
                      ({formatTND(activeFormat.priceTND)} × {effectiveQty})
                    </span>
                  )}
                </div>
                <span className="text-xs text-[#A49B8F] flex items-center gap-1.5">
                  <Check
                    className={cn(
                      "w-3.5 h-3.5",
                      isLowStock ? "text-amber-400" : "text-emerald-400"
                    )}
                  />
                  <span>
                    {isLowStock ? editorialCopy.limitedStock : editorialCopy.inStock}
                  </span>
                </span>
              </div>

              {/* Format Switcher */}
              <div className="space-y-3">
                <p className="text-xs text-[#A49B8F]">Contenance</p>
                <div className="grid grid-cols-2 gap-3">
                  {product.formats.map((fmt) => {
                    const isSelected = selectedSize === fmt.size;
                    return (
                      <button
                        key={fmt.size}
                        type="button"
                        onClick={() => setSelectedSize(fmt.size)}
                        className={cn(
                          "relative py-4 px-5 border text-left rtl:text-right transition-all duration-300 cursor-pointer",
                          isSelected
                            ? "bg-[rgba(244,240,232,0.08)] border-[#C4A46A] text-[#F4F0E8]"
                            : "bg-black/30 border-[rgba(244,240,232,0.16)] text-[#A49B8F] hover:border-[rgba(244,240,232,0.4)] hover:text-[#F4F0E8]"
                        )}
                      >
                        {isSelected && (
                          <span
                            aria-hidden="true"
                            className="absolute top-2 right-2 rtl:right-auto rtl:left-2 w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: atmConfig.palette.primary }}
                          />
                        )}
                        <span className="block text-sm font-medium">{fmt.size}</span>
                        <span className="block text-xs mt-1 tabular-nums opacity-80">
                          {formatTND(fmt.priceTND)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity Stepper & CTAs */}
              <div className="space-y-3 pt-1">
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full py-4 px-6 text-[#0B0A09] font-medium text-sm tracking-[0.05em] flex items-center justify-center gap-2.5 transition-all hover:brightness-110 cursor-pointer rounded-[2px]"
                  style={{ backgroundColor: atmConfig.palette.primary }}
                >
                  <span>{t("product.buy_now", "Acheter maintenant")}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
                </button>

                <div className="flex items-stretch gap-3">
                  {/* Minimal Architectural Quantity Stepper */}
                  <div
                    role="group"
                    aria-label={editorialCopy.qtyLabel}
                    className="inline-flex items-center border border-[rgba(244,240,232,0.24)] bg-black/30 shrink-0 rounded-[2px]"
                  >
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={effectiveQty <= 1}
                      aria-label="Diminuer la quantité"
                      className="px-3.5 py-4 text-[#CBC3B6] hover:text-[#F4F0E8] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Minus className="w-3.5 h-3.5" strokeWidth={1.6} />
                    </button>
                    <span
                      aria-live="polite"
                      className="w-8 text-center text-sm tabular-nums text-[#F4F0E8]"
                    >
                      {effectiveQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                      disabled={effectiveQty >= maxStock}
                      aria-label="Augmenter la quantité"
                      className="px-3.5 py-4 text-[#CBC3B6] hover:text-[#F4F0E8] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Plus className="w-3.5 h-3.5" strokeWidth={1.6} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="flex-1 py-4 px-5 border border-[rgba(244,240,232,0.3)] hover:border-[#C4A46A] text-[#F4F0E8] font-medium text-sm tracking-[0.05em] flex items-center justify-center gap-2.5 transition-colors cursor-pointer rounded-[2px]"
                  >
                    <ShoppingBag className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span className="truncate">{t("nav.cart", "Ajouter au panier")}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 text-xs text-[#B8AFA2]">
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id, product.name)}
                    className="inline-flex items-center gap-2 hover:text-[#F4F0E8] transition-colors cursor-pointer"
                  >
                    <Heart
                      className={cn(
                        "w-4 h-4",
                        isWishlisted && "fill-current text-rose-400"
                      )}
                      strokeWidth={1.5}
                    />
                    <span>{isWishlisted ? "Enregistré dans vos favoris" : "Ajouter aux favoris"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-2 hover:text-[#F4F0E8] transition-colors cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" strokeWidth={1.5} />
                    <span>Partager</span>
                  </button>
                </div>
              </div>

              {/* Architectural Olfactory Gauges */}
              <div className="pt-6 border-t border-[rgba(244,240,232,0.12)] space-y-3.5">
                {[
                  { label: "Intensité", value: intensityScore, detail: product.intensity || "Intense" },
                  { label: "Tenue estimée", value: longevityScore, detail: longevityScore >= 90 ? "18h+" : longevityScore >= 80 ? "14h+" : "10h+" },
                  { label: "Sillage", value: sillageScore, detail: sillageScore >= 85 ? "Puissant" : sillageScore >= 75 ? "Affirmé" : "Raffiné" },
                ].map((metric) => (
                  <div key={metric.label} className="space-y-1.5">
                    <div className="flex items-baseline justify-between text-[11px]">
                      <span className="uppercase tracking-[0.14em] text-[#A49B8F]">
                        {metric.label}
                      </span>
                      <span className="text-[#DEC694]">{metric.detail}</span>
                    </div>
                    <div className="w-full h-[1.5px] bg-[rgba(244,240,232,0.14)] overflow-hidden">
                      <div
                        className="pdp-gauge-fill h-full will-change-transform"
                        style={{
                          width: `${metric.value}%`,
                          backgroundColor: atmConfig.palette.primary,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Minimal Reassurance & QR */}
              <div className="pt-6 border-t border-[rgba(244,240,232,0.12)] space-y-3 text-xs text-[#B8AFA2]">
                <div className="flex items-center gap-2.5">
                  <Truck className="w-4 h-4 text-[#C4A46A] shrink-0" strokeWidth={1.5} />
                  <span>Livraison express 24–48h en Tunisie (offerte dès 200 TND)</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCertOpen(true)}
                  className="flex items-center gap-2.5 hover:text-[#F4F0E8] transition-colors cursor-pointer"
                >
                  <QrCode className="w-4 h-4 text-[#C4A46A] shrink-0" strokeWidth={1.5} />
                  <span className="underline underline-offset-4">
                    Consulter le certificat d&apos;authenticité QR
                  </span>
                </button>
                <p className="text-[11px] text-[#A49B8F]">
                  Crédite +{Math.floor(totalPriceTND / 10)} Luck sur La Roue du Destin.
                </p>
              </div>
            </div>
          </div>

          {/* Editorial Split Chapter — Story, Ritual & Signature Specs */}
          <section
            ref={ritualSectionRef}
            className="py-20 border-t border-[rgba(244,240,232,0.14)] mb-4"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
              <div className="lg:col-span-5">
                <div className="pdp-curtain-frame relative aspect-[4/5] overflow-hidden border border-[rgba(244,240,232,0.14)] bg-black/45 rounded-[2px]">
                  <Image
                    src={packagingResolved}
                    alt={`${product.name} — ${editorialCopy.ritualCaption}`}
                    fill
                    unoptimized={packagingResolved.startsWith("data:")}
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A09]/70 via-transparent to-transparent pointer-events-none" />
                  <span className="absolute bottom-4 left-4 right-4 text-[10px] uppercase tracking-[0.18em] text-[#F4F0E8]/90">
                    {editorialCopy.ritualCaption}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-10">
                <div className="space-y-3">
                  <p
                    className="text-xs tracking-[0.16em] uppercase"
                    style={{ color: atmConfig.palette.primary }}
                  >
                    {editorialCopy.ritualEyebrow}
                  </p>
                  <h2 className="font-display text-3xl sm:text-5xl font-normal text-[#F4F0E8] leading-[1.06]">
                    {editorialCopy.ritualTitle}
                  </h2>
                </div>

                {/* 3-Step Hairline Ritual */}
                <div className="divide-y divide-[rgba(244,240,232,0.12)] border-y border-[rgba(244,240,232,0.12)]">
                  {editorialCopy.ritualSteps.map((step) => (
                    <div
                      key={step.num}
                      className="ritual-step py-6 grid grid-cols-12 gap-4 items-baseline"
                    >
                      <span
                        className="col-span-2 sm:col-span-1 font-display text-xl tabular-nums"
                        style={{ color: atmConfig.palette.primary }}
                      >
                        {step.num}
                      </span>
                      <div className="col-span-10 sm:col-span-11 space-y-1.5">
                        <h3 className="font-display text-2xl font-normal text-[#F4F0E8]">
                          {step.title}
                        </h3>
                        <p className="text-sm text-[#B8AFA2] leading-[1.7] font-light max-w-xl">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Signature Specifications Strip */}
                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-2">
                  {editorialCopy.specs.map((spec) => (
                    <div key={spec.label} className="ritual-step space-y-1">
                      <dt className="text-[10px] uppercase tracking-[0.16em] text-[#A49B8F]">
                        {spec.label}
                      </dt>
                      <dd className="font-display text-lg text-[#F4F0E8] font-normal">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>

          {/* Interactive Olfactory Pyramid */}
          <section
            id="pyramide"
            ref={pyramidSectionRef}
            className="scroll-mt-28 py-20 border-t border-[rgba(244,240,232,0.14)] mb-20"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div className="space-y-2">
                <p className="text-xs tracking-[0.14em]" style={{ color: atmConfig.palette.primary }}>
                  Pyramide olfactive
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-normal text-[#F4F0E8]">
                  Les accords de {product.name}
                </h2>
              </div>
              <p className="text-xs text-[#A49B8F]">
                Touchez une note pour révéler son origine et son extraction.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse divide-[rgba(244,240,232,0.14)] border-y border-[rgba(244,240,232,0.14)]">
              {[
                { key: "tête" as const, num: "01", label: "Notes de tête", sub: "Première impression", duration: editorialCopy.pyramidDurations[0], fill: 34, notes: product.topNotes },
                { key: "cœur" as const, num: "02", label: "Notes de cœur", sub: "Signature centrale", duration: editorialCopy.pyramidDurations[1], fill: 68, notes: product.heartNotes },
                { key: "fond" as const, num: "03", label: "Notes de fond", sub: "Empreinte durable", duration: editorialCopy.pyramidDurations[2], fill: 100, notes: product.baseNotes },
              ].map((layer) => (
                <div
                  key={layer.key}
                  className="pyramid-col relative py-9 md:px-8 first:md:pl-0 last:md:pr-0 space-y-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span
                        className="block font-display text-3xl font-normal leading-none mb-2 opacity-60 tabular-nums"
                        style={{ color: atmConfig.palette.primary }}
                      >
                        {layer.num}
                      </span>
                      <h3 className="font-display text-2xl font-normal text-[#F4F0E8]">
                        {layer.label}
                      </h3>
                      <p className="text-xs text-[#A49B8F] mt-1">{layer.sub}</p>
                    </div>
                    <span className="text-[10px] uppercase tracking-[0.14em] text-[#CBC3B6] border border-[rgba(244,240,232,0.16)] px-2.5 py-1 whitespace-nowrap">
                      {layer.duration}
                    </span>
                  </div>

                  {/* Chronological Persistence Bar */}
                  <div className="w-full h-[1.5px] bg-[rgba(244,240,232,0.12)] overflow-hidden">
                    <div
                      className="pyramid-timeline-fill h-full will-change-transform"
                      style={{
                        width: `${layer.fill}%`,
                        backgroundColor: atmConfig.palette.primary,
                      }}
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {layer.notes.map((n, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setSelectedNote(n);
                          setSelectedLayer(layer.key);
                        }}
                        className="group/note px-4 py-2 border border-[rgba(244,240,232,0.22)] hover:border-[#C4A46A] text-xs text-[#F4F0E8] hover:text-[#DEC694] transition-colors cursor-pointer bg-black/25 backdrop-blur-sm inline-flex items-center gap-2"
                      >
                        <span>{n}</span>
                        <span
                          aria-hidden="true"
                          className="text-[10px] opacity-0 -translate-x-1 group-hover/note:opacity-100 group-hover/note:translate-x-0 transition-all"
                        >
                          →
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recently Viewed Creations */}
          {recentlyViewedProducts.length > 0 && (
            <section className="pt-4 mb-20">
              <div className="flex items-end justify-between gap-4 pb-6 mb-10 border-b border-[rgba(244,240,232,0.14)]">
                <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#F4F0E8]">
                  Récemment consultés
                </h2>
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#A49B8F]">
                  Votre parcours
                </span>
              </div>
              <div className="dark group/gallery grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
                {recentlyViewedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}

          {/* Related Creations */}
          {relatedProducts.length > 0 && (
            <section className="pt-4 mb-20">
              <div className="flex items-end justify-between gap-4 pb-6 mb-10 border-b border-[rgba(244,240,232,0.14)]">
                <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#F4F0E8]">
                  Vous aimerez aussi
                </h2>
                <Link href="/shop" className="text-xs text-[#DEC694] underline underline-offset-4">
                  Tout voir
                </Link>
              </div>
              <div className="dark group/gallery grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
                {relatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}

          {/* Prev / Next Creation Gallery Navigation */}
          {prevProduct && nextProduct && (
            <nav
              ref={prevNextRef}
              aria-label="Navigation entre les créations"
              className="grid grid-cols-1 sm:grid-cols-2 border-y border-[rgba(244,240,232,0.14)] divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-[rgba(244,240,232,0.14)]"
            >
              <Link
                href={`/products/${prevProduct.slug}`}
                className="prev-next-card group flex items-center gap-5 py-8 sm:pr-8 transition-colors hover:bg-white/[0.02]"
              >
                <div className="relative w-16 h-20 overflow-hidden bg-black/45 border border-[rgba(244,240,232,0.14)] shrink-0 rounded-[2px]">
                  <Image
                    src={resolveEditorialProductImage(prevProduct.images?.main, {
                      collectionSlug: prevProduct.collectionSlug,
                      atmosphere: prevProduct.atmosphere,
                      kind: "main",
                    })}
                    alt={prevProduct.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-[#A49B8F] group-hover:text-[#DEC694] transition-colors">
                    <ArrowLeft className="w-3 h-3 rtl:rotate-180 transition-transform group-hover:-translate-x-0.5 rtl:group-hover:translate-x-0.5" strokeWidth={1.6} />
                    <span>{editorialCopy.prevLabel}</span>
                  </span>
                  <p className="font-display text-2xl font-normal text-[#F4F0E8] truncate">
                    {prevProduct.name}
                  </p>
                  <p className="text-xs text-[#A49B8F] truncate">
                    {t(
                      "family." + (prevProduct.fragranceFamily || "").toLowerCase(),
                      prevProduct.fragranceFamily
                    )}
                  </p>
                </div>
              </Link>

              <Link
                href={`/products/${nextProduct.slug}`}
                className="prev-next-card group flex items-center justify-end gap-5 py-8 sm:pl-8 text-right rtl:text-left transition-colors hover:bg-white/[0.02]"
              >
                <div className="min-w-0 space-y-1">
                  <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-[#A49B8F] group-hover:text-[#DEC694] transition-colors">
                    <span>{editorialCopy.nextLabel}</span>
                    <ArrowRight className="w-3 h-3 rtl:rotate-180 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" strokeWidth={1.6} />
                  </span>
                  <p className="font-display text-2xl font-normal text-[#F4F0E8] truncate">
                    {nextProduct.name}
                  </p>
                  <p className="text-xs text-[#A49B8F] truncate">
                    {t(
                      "family." + (nextProduct.fragranceFamily || "").toLowerCase(),
                      nextProduct.fragranceFamily
                    )}
                  </p>
                </div>
                <div className="relative w-16 h-20 overflow-hidden bg-black/45 border border-[rgba(244,240,232,0.14)] shrink-0 rounded-[2px]">
                  <Image
                    src={resolveEditorialProductImage(nextProduct.images?.main, {
                      collectionSlug: nextProduct.collectionSlug,
                      atmosphere: nextProduct.atmosphere,
                      kind: "main",
                    })}
                    alt={nextProduct.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              </Link>
            </nav>
          )}
        </div>
      </main>

      <NoteAccordModal
        note={selectedNote}
        layer={selectedLayer}
        onClose={() => setSelectedNote(null)}
      />
      <BottleViewerModal
        product={product}
        isOpen={isViewerOpen}
        onClose={() => setIsViewerOpen(false)}
      />
      <AuthenticityCertificateModal
        product={product}
        isOpen={isCertOpen}
        onClose={() => setIsCertOpen(false)}
      />
      <StickyPurchaseBar
        product={product}
        selectedSize={selectedSize}
        quantity={effectiveQty}
        onSelectSize={setSelectedSize}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
      />

      <Footer />
    </div>
  );
}
