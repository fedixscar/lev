"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import {
  PRODUCTS,
  getAllProducts,
  fetchRemoteProducts,
  saveProduct,
  saveProductAsync,
  deleteProduct,
  clearAllProducts,
  resetDefaultProducts,
  PRODUCTS_UPDATED_EVENT,
} from "@/lib/catalogue";
import { formatTND, cn } from "@/lib/utils";
import { resolveEditorialProductImage } from "@/lib/editorialMedia";
import { useAuth } from "@/context/AuthContext";
import { useNotification } from "@/context/NotificationContext";
import { Product } from "@/types";
import { ProductFormModal } from "@/components/admin/ProductFormModal";
import { DeleteProductModal } from "@/components/admin/DeleteProductModal";
import { OrderBottlesModal } from "@/components/admin/OrderBottlesModal";
import { CreateCouponModal } from "@/components/admin/CreateCouponModal";
import { PrintCouponVoucherModal } from "@/components/admin/PrintCouponVoucherModal";
import { EditEventModal } from "@/components/admin/EditEventModal";
import { DEFAULT_ACCOUNTS } from "@/context/AuthContext";
import {
  PromoCode,
  getAllCoupons,
  deleteCoupon,
  toggleCouponActive,
  getRemainingTimeLabel,
  COUPONS_UPDATED_EVENT,
} from "@/lib/coupons";
import {
  SeasonalEvent,
  getAllEvents,
  getActiveEvent,
  toggleEventActive,
  deleteEvent,
  EVENTS_UPDATED_EVENT,
} from "@/lib/events";
import {
  BottleCertificate,
  getAllCertificates,
  saveCertificate,
  CERTIFICATES_UPDATED_EVENT,
} from "@/lib/certificates";
import {
  ShieldCheck,
  TrendingUp,
  Package,
  ShoppingBag,
  Users,
  QrCode,
  Flame,
  Check,
  X,
  Plus,
  Pencil,
  Trash2,
  Film,
  ExternalLink,
  Printer,
  Search,
  Sparkles,
  Tag,
  Copy,
  Calendar,
  Snowflake,
  Power,
  Gift,
  Ticket,
  Clock,
  RotateCcw,
  Wand2,
} from "lucide-react";

export default function AdminDashboardPage() {
  const { user, isLoading, signIn } = useAuth();
  const { showToast } = useNotification();
  const [activeTab, setActiveTab] = useState<
    "overview" | "products" | "orders" | "coupons" | "events" | "resellers" | "qr" | "luck"
  >("overview");

  // Dynamic Store & Catalogue State
  const [productList, setProductList] = useState<Product[]>([]);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productModalMode, setProductModalMode] = useState<"create" | "edit">("create");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  // Quick Fragrantica AI Import
  const [quickFragranticaUrl, setQuickFragranticaUrl] = useState("");
  const [isQuickScraping, setIsQuickScraping] = useState(false);
  const [quickScrapeError, setQuickScrapeError] = useState<string | null>(null);

  const [orders, setOrders] = useState<Array<{
    id: string;
    number: string;
    customer: string;
    email?: string;
    phone?: string;
    city?: string;
    items: string;
    itemsList?: any[];
    certificates?: BottleCertificate[];
    totalTND: number;
    paymentMethod: string;
    status: string;
    date: string;
  }>>([]);

  const [selectedOrderForBottles, setSelectedOrderForBottles] = useState<any | null>(null);
  const [isOrderBottlesModalOpen, setIsOrderBottlesModalOpen] = useState(false);
  const [allCertificates, setAllCertificates] = useState<BottleCertificate[]>([]);
  const [certSearch, setCertSearch] = useState("");
  const [certFilter, setCertFilter] = useState<"all" | "with-video" | "no-video">("all");

  const [resellerSales, setResellerSales] = useState<Array<{
    id: string;
    resellerName: string;
    rank: string;
    orderRef: string;
    product: string;
    amountTND?: number;
    commissionTND: number;
    status: string;
    date: string;
  }>>([]);

  // Coupons & QR State
  const [couponsList, setCouponsList] = useState<PromoCode[]>([]);
  const [isCreateCouponModalOpen, setIsCreateCouponModalOpen] = useState(false);
  const [selectedCouponForPrint, setSelectedCouponForPrint] = useState<PromoCode | null>(null);
  const [isPrintVoucherModalOpen, setIsPrintVoucherModalOpen] = useState(false);
  const [couponSearch, setCouponSearch] = useState("");
  const [couponFilter, setCouponFilter] = useState<"all" | "active" | "expired">("all");
  const [copiedCouponCode, setCopiedCouponCode] = useState<string | null>(null);

  // Events & Visual Themes State
  const [eventsList, setEventsList] = useState<SeasonalEvent[]>([]);
  const [editingEvent, setEditingEvent] = useState<SeasonalEvent | null>(null);
  const [isEditEventModalOpen, setIsEditEventModalOpen] = useState(false);

  // Load real orders, products, certificates, coupons, events, and reseller sales on client mount
  React.useEffect(() => {
    setProductList(getAllProducts());
    fetchRemoteProducts().then((remoteProds) => {
      if (Array.isArray(remoteProds)) {
        setProductList(remoteProds);
      }
    });
    setAllCertificates(getAllCertificates());
    setCouponsList(getAllCoupons());
    setEventsList(getAllEvents());

    const handleProductsUpdated = () => setProductList(getAllProducts());
    const handleCertsUpdated = () => setAllCertificates(getAllCertificates());
    const handleCouponsUpdated = () => setCouponsList(getAllCoupons());
    const handleEventsUpdated = () => setEventsList(getAllEvents());

    window.addEventListener(PRODUCTS_UPDATED_EVENT, handleProductsUpdated);
    window.addEventListener(CERTIFICATES_UPDATED_EVENT, handleCertsUpdated);
    window.addEventListener(COUPONS_UPDATED_EVENT, handleCouponsUpdated);
    window.addEventListener(EVENTS_UPDATED_EVENT, handleEventsUpdated);

    try {
      const storedOrders = localStorage.getItem("levania_orders");
      if (storedOrders) {
        const parsed = JSON.parse(storedOrders);
        if (Array.isArray(parsed)) {
          setOrders(parsed);
        }
      }
      const storedSales = localStorage.getItem("levania_reseller_sales");
      if (storedSales) {
        const parsed = JSON.parse(storedSales);
        if (Array.isArray(parsed)) {
          setResellerSales(parsed);
        }
      }
    } catch {
      // ignore
    }

    return () => {
      window.removeEventListener(PRODUCTS_UPDATED_EVENT, handleProductsUpdated);
      window.removeEventListener(CERTIFICATES_UPDATED_EVENT, handleCertsUpdated);
      window.removeEventListener(COUPONS_UPDATED_EVENT, handleCouponsUpdated);
      window.removeEventListener(EVENTS_UPDATED_EVENT, handleEventsUpdated);
    };
  }, []);

  const handlePrintSingleLabel = (cert: BottleCertificate) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Étiquette Flacon QR - ${cert.serialNumber}</title>
          <style>
            @page { size: 70mm 100mm; margin: 0; }
            body {
              font-family: 'Cinzel', serif, system-ui;
              margin: 0;
              padding: 20px;
              background: #FAF7F2;
              color: #23181A;
              text-align: center;
              box-sizing: border-box;
            }
            .border-box {
              border: 2px solid #541B28;
              border-radius: 16px;
              padding: 16px 12px;
              background: #FFF;
            }
            .logo {
              font-size: 14px;
              font-weight: 700;
              color: #541B28;
              letter-spacing: 3px;
              text-transform: uppercase;
              margin-bottom: 4px;
            }
            .sub {
              font-size: 8px;
              color: #756B6D;
              letter-spacing: 2px;
              text-transform: uppercase;
              margin-bottom: 12px;
            }
            .qr-img {
              width: 140px;
              height: 140px;
              margin: 0 auto 10px auto;
              display: block;
              border: 1px solid #541B28;
              border-radius: 8px;
              padding: 4px;
              background: #FAF7F2;
            }
            .name {
              font-size: 13px;
              font-weight: 700;
              color: #23181A;
              margin-bottom: 2px;
            }
            .customer {
              font-size: 10px;
              color: #541B28;
              font-weight: 600;
              margin-bottom: 6px;
            }
            .serial {
              font-family: monospace;
              font-size: 9px;
              color: #5A4B4E;
              background: #FAF7F2;
              padding: 4px 8px;
              border-radius: 4px;
              display: inline-block;
              margin-bottom: 8px;
            }
            .notice {
              font-size: 7px;
              color: #756B6D;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
          </style>
        </head>
        <body>
          <div class="border-box">
            <div class="logo">LÉVANIA</div>
            <div class="sub">Haute Parfumerie &bull; Flacon Scellé</div>
            ${cert.qrDataUrl ? `<img src="${cert.qrDataUrl}" class="qr-img" />` : ""}
            <div class="name">${cert.productName} (${cert.formatSize})</div>
            <div class="customer">Dédié à ${cert.customerName}</div>
            <div class="serial">${cert.serialNumber}</div>
            <div class="notice">Scannez pour accéder au certificat numérique &amp; à la vidéo artisanale</div>
          </div>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleOpenBottleOrder = (cert: BottleCertificate) => {
    const matchingOrder = orders.find(
      (o) => o.number === cert.orderNumber || o.id === cert.orderId
    ) || {
      id: cert.orderId || `ord-${cert.token}`,
      number: cert.orderNumber || "LEV-OFFICIEL",
      customer: cert.customerName || "Client Lévania",
      email: cert.customerEmail || "",
      phone: cert.customerPhone || "",
      items: `${cert.productName} (${cert.formatSize})`,
    };
    setSelectedOrderForBottles(matchingOrder);
    setIsOrderBottlesModalOpen(true);
  };

  const handleOpenCreateProduct = () => {
    setProductModalMode("create");
    setEditingProduct(null);
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setProductModalMode("edit");
    setEditingProduct(prod);
    setIsProductModalOpen(true);
  };

  const handleOpenDeleteModal = (prod: Product) => {
    setProductToDelete(prod);
    setIsDeleteModalOpen(true);
  };

  const handleSaveProduct = async (prod: Product) => {
    try {
      const updated = await saveProductAsync(prod);
      setProductList(updated);
      setIsProductModalOpen(false);
      showToast(
        editingProduct ? "Flacon Modifié" : "Flacon Ajouté au Catalogue",
        `${prod.name} est maintenant synchronisé et disponible sur la boutique.`,
        "luxury"
      );
    } catch (err: any) {
      console.error("Save product error:", err);
      showToast(
        "Erreur de Synchronisation",
        err.message || "Impossible d'enregistrer le flacon dans la base de données.",
        "error"
      );
      throw err;
    }
  };

  const handleConfirmDelete = () => {
    if (!productToDelete) return;
    const targetId = productToDelete.id || productToDelete.slug;
    const updated = deleteProduct(targetId);
    setProductList(updated);
    setIsDeleteModalOpen(false);
    showToast(
      "Flacon Retiré du Catalogue",
      `${productToDelete.name} a été supprimé du catalogue.`,
      "info"
    );
    setProductToDelete(null);
  };

  const handleClearAllCatalogue = () => {
    if (
      window.confirm(
        "Êtes-vous sûr de vouloir supprimer tous les flacons du catalogue ? Cette action vide entièrement la boutique pour vous permettre d'ajouter vos propres parfums."
      )
    ) {
      const updated = clearAllProducts();
      setProductList(updated);
      showToast("Catalogue Vidé", "Tous les flacons ont été retirés de la boutique.", "info");
    }
  };

  const handleRestoreDefaults = () => {
    if (
      window.confirm(
        "Souhaitez-vous restaurer les 10 flacons originaux de la Maison Lévania ?"
      )
    ) {
      const updated = resetDefaultProducts();
      setProductList(updated);
      showToast(
        "Catalogue Initial Restauré",
        "Les 10 créations d'origine ont été réactivées.",
        "luxury"
      );
    }
  };

  const handleQuickFragranticaImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickFragranticaUrl.trim() || isQuickScraping) return;

    setIsQuickScraping(true);
    setQuickScrapeError(null);

    try {
      const res = await fetch("/api/admin/scrape-perfume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: quickFragranticaUrl.trim() }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Impossible d'extraire les données du parfum.");
      }

      const rawName = data.name || "Nouveau Parfum";
      const slug = rawName
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      const newProduct: Product = {
        id: `lev-${Date.now()}`,
        name: rawName,
        slug,
        frenchName: rawName,
        subtitle: data.subtitle || (data.brand ? `${data.brand} • Eau de Parfum` : "Extrait de Parfum Absolu"),
        collection: data.collection || "La Collection Signature",
        collectionSlug: "signature",
        gender: data.gender || "Unisexe",
        waveExpression: "signature",
        wavePalette: "gold",
        fragranceFamily: data.fragranceFamily || "Amber",
        intensity: data.intensity || "Intense",
        occasions: ["Signature Personnelle", "Moments d'Exception"],
        description: data.description || "",
        sensoryProfile: data.sensoryProfile || "",
        topNotes: Array.isArray(data.topNotes) && data.topNotes.length > 0 ? data.topNotes : ["Bergamote"],
        heartNotes: Array.isArray(data.heartNotes) && data.heartNotes.length > 0 ? data.heartNotes : ["Rose"],
        baseNotes: Array.isArray(data.baseNotes) && data.baseNotes.length > 0 ? data.baseNotes : ["Ambre"],
        formats: [
          {
            size: "50ml",
            priceTND: Number(data.price50) || 195,
            priceMillimes: Math.round((Number(data.price50) || 195) * 1000),
            stock: Number(data.stock50) || 40,
            sku: `LEV-${slug.slice(0, 4).toUpperCase()}-50`,
          },
          {
            size: "100ml",
            priceTND: Number(data.price100) || 295,
            priceMillimes: Math.round((Number(data.price100) || 295) * 1000),
            stock: Number(data.stock100) || 25,
            sku: `LEV-${slug.slice(0, 4).toUpperCase()}-100`,
          },
        ],
        images: {
          main: "/brand/bottle-and-cylinder.jpg",
          packaging: "/brand/cylinders-dual.jpg",
          lifestyle: "/brand/bottle-and-cylinder.jpg",
          bottleOnly: "/brand/logo-emblem.jpg",
        },
        isFeatured: false,
        isBestseller: false,
        rating: 5.0,
        reviewCount: 0,
        qrEligible: true,
        createdAt: new Date().toISOString(),
      };

      setProductModalMode("create");
      setEditingProduct(newProduct);
      setIsProductModalOpen(true);
      setQuickFragranticaUrl("");
      showToast(
        "Extraction IA Réussie !",
        `${newProduct.name} a été importé depuis Fragrantica. Toutes les notes ont été pré-remplies.`,
        "luxury"
      );
    } catch (err: any) {
      setQuickScrapeError(
        err.message || "Erreur lors de l'extraction. Vérifiez le lien ou le nom."
      );
    } finally {
      setIsQuickScraping(false);
    }
  };

  const handleUpdateOrderStatus = (orderId: string, newStatus: string) => {
    setOrders((prev) => {
      const updated = prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o));
      try {
        localStorage.setItem("levania_orders", JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
    showToast("Statut Commande Mis à Jour", `Commande passée à '${newStatus}'`, "success");
  };

  const handleApproveResellerSale = (saleId: string) => {
    setResellerSales((prev) => {
      const updated = prev.map((s) => (s.id === saleId ? { ...s, status: "Approuvée" } : s));
      try {
        localStorage.setItem("levania_reseller_sales", JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
    showToast("Vente Revendeur Approuvée", `Commission validée pour ${saleId}`, "success");
  };

  const handleRejectResellerSale = (saleId: string) => {
    setResellerSales((prev) => {
      const updated = prev.map((s) => (s.id === saleId ? { ...s, status: "Rejetée" } : s));
      try {
        localStorage.setItem("levania_reseller_sales", JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
    showToast("Vente Rejetée", "Statut mis à jour", "info");
  };

  // Coupons & QR Handlers
  const handleToggleCouponActive = (id: string) => {
    const updated = toggleCouponActive(id);
    setCouponsList(getAllCoupons());
    if (updated) {
      showToast(
        updated.isActive ? "Code Promo Activé" : "Code Promo Désactivé",
        `Le code ${updated.code} est désormais ${updated.isActive ? "utilisable" : "mis en pause"}.`,
        "info"
      );
    }
  };

  const handleDeleteCoupon = (id: string, code: string) => {
    if (window.confirm(`Confirmer la suppression définitive du code promo ${code} ?`)) {
      deleteCoupon(id);
      setCouponsList(getAllCoupons());
      showToast("Code Promo Supprimé", `Le code ${code} a été retiré.`, "info");
    }
  };

  const handleCopyCouponLink = (code: string) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://levania-parfums.com";
    const link = `${origin}/?coupon=${encodeURIComponent(code)}&autoApply=true`;
    navigator.clipboard.writeText(link);
    setCopiedCouponCode(code);
    showToast("Lien QR Copié", `Lien de scan direct pour ${code}`, "success");
    setTimeout(() => setCopiedCouponCode(null), 2500);
  };

  const handleOpenPrintCoupon = (coupon: PromoCode) => {
    setSelectedCouponForPrint(coupon);
    setIsPrintVoucherModalOpen(true);
  };

  // Seasonal Events Handlers
  const handleToggleEventActive = (id: string) => {
    const updated = toggleEventActive(id);
    setEventsList(getAllEvents());
    if (updated) {
      showToast(
        updated.isActive ? "Campagne Événementielle Activée" : "Événement Mis en Pause",
        `L'événement « ${updated.title} » avec effet « ${updated.visualEffect} » est ${updated.isActive ? "en direct sur le site" : "désactivé"}.`,
        "luxury"
      );
    }
  };

  const handleDeleteEvent = (id: string, title: string) => {
    if (window.confirm(`Confirmer la suppression de la campagne « ${title} » ?`)) {
      deleteEvent(id);
      setEventsList(getAllEvents());
      showToast("Campagne Supprimée", `L'événement ${title} a été supprimé.`, "info");
    }
  };

  const handleOpenEditEvent = (ev: SeasonalEvent) => {
    setEditingEvent(ev);
    setIsEditEventModalOpen(true);
  };

  const handleOpenCreateEvent = () => {
    setEditingEvent(null);
    setIsEditEventModalOpen(true);
  };

  // Real-time computed metrics from active orders and catalogue
  const totalRevenueTND = orders.reduce((sum, o) => sum + (Number(o.totalTND) || 0), 0);
  const totalOrdersCount = orders.length;
  const avgBasketTND = totalOrdersCount > 0 ? totalRevenueTND / totalOrdersCount : 0;
  const pendingCommissionsTND = resellerSales
    .filter((s) => s.status === "En Attente" || s.status === "En Attente de Revue")
    .reduce((sum, s) => sum + (Number(s.commissionTND) || 0), 0);
  const pendingSalesCount = resellerSales.filter(
    (s) => s.status === "En Attente" || s.status === "En Attente de Revue"
  ).length;
  const criticalStockItems = productList.flatMap((p) =>
    p.formats.filter((f) => f.stock < 20).map((f) => `${p.name} (${f.size})`)
  );

  const filteredCertificates = allCertificates.filter((cert: BottleCertificate) => {
    const query = certSearch.trim().toLowerCase();
    const matchesSearch =
      !query ||
      cert.customerName.toLowerCase().includes(query) ||
      cert.serialNumber.toLowerCase().includes(query) ||
      cert.token.toLowerCase().includes(query) ||
      cert.productName.toLowerCase().includes(query) ||
      cert.orderNumber.toLowerCase().includes(query);

    if (!matchesSearch) return false;
    if (certFilter === "with-video") return !!cert.videoUrl;
    if (certFilter === "no-video") return !cert.videoUrl;
    return true;
  });

  const filteredCoupons = couponsList.filter((coupon) => {
    const q = couponSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      coupon.code.toLowerCase().includes(q) ||
      coupon.description.toLowerCase().includes(q) ||
      (coupon.targetEventTitle && coupon.targetEventTitle.toLowerCase().includes(q));

    if (!matchesSearch) return false;

    const isExpired =
      (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) ||
      (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses);

    if (couponFilter === "active") return coupon.isActive && !isExpired;
    if (couponFilter === "expired") return isExpired || !coupon.isActive;
    return true;
  });

  const activeCouponsCount = couponsList.filter((c) => {
    const isExpired =
      (c.expiresAt && new Date(c.expiresAt).getTime() < Date.now()) ||
      (c.maxUses !== null && c.usedCount >= c.maxUses);
    return c.isActive && !isExpired;
  }).length;

  const totalCouponUses = couponsList.reduce((acc, c) => acc + (c.usedCount || 0), 0);
  const activeSeasonalEvent = eventsList.find((e) => e.isActive) || null;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border border-[#C4A46A] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
            Vérification des accréditations…
          </p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4 py-32">
          <div className="max-w-md w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center space-y-6">
            <ShieldCheck className="w-8 h-8 text-[var(--accent-brass)] mx-auto" strokeWidth={1.3} />
            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--accent-brass)]">
                Zone sécurisée
              </p>
              <h1 className="font-display text-3xl font-normal">
                Accès administration réservé
              </h1>
              <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                Cet espace est réservé à la direction générale et aux administrateurs autorisés de Lévania.
              </p>
            </div>
            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={async () => {
                  const res = await signIn(DEFAULT_ACCOUNTS.admin.email, DEFAULT_ACCOUNTS.admin.password);
                  if (res.success) {
                    showToast("Bienvenue Direction Générale", "Accréditation administrateur validée.", "luxury");
                  }
                }}
                className="w-full py-3.5 luxury-btn-primary cursor-pointer"
              >
                <Sparkles className="w-4 h-4" strokeWidth={1.5} />
                <span>Connexion démo admin</span>
              </button>

              <Link
                href="/login?redirect=/admin"
                className="w-full py-3.5 luxury-btn-secondary"
              >
                <span>S&apos;identifier manuellement</span>
              </Link>
              <Link
                href="/"
                className="block text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors"
              >
                Retourner à la boutique
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <Navbar />

      <main className="flex-1 pt-28 sm:pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
          {/* Executive Header */}
          <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
            <div className="space-y-1.5">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--accent-brass)]">
                Direction générale — panneau central
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-normal">
                Administration Lévania
              </h1>
              <p className="text-xs text-[var(--ink-muted)]">
                Catalogue, commandes, codes promo, campagnes saisonnières, réseau revendeurs et certificats QR.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveTab("products");
                handleOpenCreateProduct();
              }}
              className="px-6 py-3 luxury-btn-primary text-[11px] w-fit cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>Nouveau flacon</span>
            </button>
          </header>

          {/* Architectural Underline Tabs */}
          <nav
            aria-label="Navigation administration"
            className="flex gap-6 overflow-x-auto border-b border-[var(--border-hairline)] no-scrollbar"
          >
            {[
              { id: "overview", label: "Vue générale", icon: TrendingUp },
              { id: "products", label: "Produits", icon: Package },
              { id: "orders", label: "Commandes", icon: ShoppingBag },
              { id: "coupons", label: "Codes promo", icon: Tag },
              { id: "events", label: "Événements", icon: Snowflake },
              { id: "resellers", label: "Revendeurs", icon: Users },
              { id: "luck", label: "La Roue", icon: Flame },
              { id: "qr", label: "Certificats QR", icon: QrCode },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    "relative pb-3.5 text-xs uppercase tracking-[0.14em] flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer",
                    isActive
                      ? "text-[var(--ink-primary)] font-medium"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{tab.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-0 h-[1.5px] bg-[#C4A46A]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-10 animate-in fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
                <div className="bg-[var(--bg-canvas)] p-6 space-y-2">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] block">
                    Chiffre d&apos;affaires
                  </span>
                  <p className="font-display text-3xl font-normal tabular-nums">
                    {formatTND(totalRevenueTND)}
                  </p>
                  <span className="text-xs text-[var(--ink-muted)] block">
                    {totalOrdersCount} commande{totalOrdersCount > 1 ? "s" : ""}
                  </span>
                </div>

                <div className="bg-[var(--bg-canvas)] p-6 space-y-2">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] block">
                    Commandes confirmées
                  </span>
                  <p className="font-display text-3xl font-normal tabular-nums">
                    {totalOrdersCount}
                  </p>
                  <span className="text-xs text-[var(--ink-muted)] block">
                    Panier moyen : {formatTND(avgBasketTND)}
                  </span>
                </div>

                <div className="bg-[var(--bg-canvas)] p-6 space-y-2">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] block">
                    Commissions en attente
                  </span>
                  <p className="font-display text-3xl font-normal tabular-nums text-[var(--accent-brass)]">
                    {formatTND(pendingCommissionsTND)}
                  </p>
                  <span className="text-xs text-[var(--ink-muted)] block">
                    {pendingSalesCount} vente{pendingSalesCount > 1 ? "s" : ""} à valider
                  </span>
                </div>

                <div className="bg-[var(--bg-canvas)] p-6 space-y-2">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] block">
                    Stock critique (&lt; 20)
                  </span>
                  <p
                    className={cn(
                      "font-display text-3xl font-normal tabular-nums",
                      criticalStockItems.length > 0 ? "text-rose-400" : "text-[var(--ink-primary)]"
                    )}
                  >
                    {criticalStockItems.length}
                  </p>
                  <span className="text-xs text-[var(--ink-muted)] block truncate">
                    {criticalStockItems.length > 0
                      ? criticalStockItems.slice(0, 2).join(", ")
                      : "Stock nominal"}
                  </span>
                </div>
              </div>

              {/* Atmospheric Intelligence Overview */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
                  <div className="flex items-center gap-2.5">
                    <Film className="w-4 h-4 text-[var(--accent-brass)]" strokeWidth={1.5} />
                    <h2 className="font-display text-2xl font-normal">
                      Répartition des atmosphères
                    </h2>
                  </div>
                  <span className="text-xs text-[var(--ink-muted)] font-mono">
                    {productList.length} flacons actifs
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
                  {[
                    {
                      key: "CLASS",
                      title: "Élégance & intemporel",
                      desc: "Architecture minérale et lumière douce",
                      count: productList.filter((p) => p.atmosphere === "CLASS").length,
                      accent: "border-t-[#A49B8F]",
                    },
                    {
                      key: "LUXE",
                      title: "Royal & exclusif",
                      desc: "Particules dorées, ambre et majesté",
                      count: productList.filter((p) => p.atmosphere === "LUXE" || !p.atmosphere).length,
                      accent: "border-t-[#C4A46A]",
                    },
                    {
                      key: "SAUVAGE",
                      title: "Puissance & tempête",
                      desc: "Océan nocturne, pluie et bois sombres",
                      count: productList.filter((p) => p.atmosphere === "SAUVAGE").length,
                      accent: "border-t-sky-500",
                    },
                    {
                      key: "FÉMININE & SEXY",
                      title: "Sensualité & séduction",
                      desc: "Soie bordeaux, pétales et volutes",
                      count: productList.filter((p) => p.atmosphere === "FÉMININE & SEXY").length,
                      accent: "border-t-[#9B2D46]",
                    },
                  ].map((atm) => (
                    <div
                      key={atm.key}
                      className={cn(
                        "bg-[var(--bg-surface)] p-6 border-t-2 space-y-2",
                        atm.accent
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] uppercase tracking-[0.16em] text-[var(--accent-brass)]">
                          {atm.key}
                        </span>
                        <span className="font-mono text-xs tabular-nums text-[var(--ink-secondary)]">
                          {atm.count}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-normal">{atm.title}</h3>
                      <p className="text-xs text-[var(--ink-muted)]">{atm.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Orders quick table */}
              <div className="space-y-4">
                <div className="flex items-baseline justify-between pb-3 border-b border-[var(--border-hairline)]">
                  <h2 className="font-display text-2xl font-normal">Commandes récentes</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("orders")}
                    className="atelier-link-underline cursor-pointer"
                  >
                    Tout gérer
                  </button>
                </div>

                {orders.length === 0 ? (
                  <div className="py-14 border border-dashed border-[var(--border-hairline)] text-center space-y-2">
                    <p className="font-display text-xl font-normal">Aucune commande enregistrée</p>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Les commandes apparaîtront en direct dès validation d&apos;un panier.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-[var(--border-hairline)]">
                    <table className="w-full text-xs sm:text-sm text-left">
                      <thead className="bg-[var(--bg-surface)] text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] border-b border-[var(--border-hairline)]">
                        <tr>
                          <th className="py-3 px-4 font-medium">Réf.</th>
                          <th className="py-3 px-4 font-medium">Client</th>
                          <th className="py-3 px-4 font-medium">Ville</th>
                          <th className="py-3 px-4 font-medium">Articles</th>
                          <th className="py-3 px-4 font-medium">Total</th>
                          <th className="py-3 px-4 font-medium">Statut</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-hairline)]">
                        {orders.slice(0, 5).map((ord) => (
                          <tr key={ord.id} className="hover:bg-[var(--bg-surface)]/50">
                            <td className="py-3.5 px-4 font-mono text-xs text-[var(--accent-brass)]">
                              {ord.number}
                            </td>
                            <td className="py-3.5 px-4">{ord.customer}</td>
                            <td className="py-3.5 px-4 text-[var(--ink-muted)]">{ord.city || "—"}</td>
                            <td className="py-3.5 px-4 text-xs">{ord.items}</td>
                            <td className="py-3.5 px-4 tabular-nums font-medium">
                              {formatTND(ord.totalTND)}
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] border border-[var(--border-strong)]">
                                {ord.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTS & PODIUM */}
          {activeTab === "products" && (
            <div className="space-y-8 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-3xl font-normal">
                    Catalogue & podium
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)] mt-1">
                    {productList.length} flacon{productList.length > 1 ? "s" : ""} référencé{productList.length > 1 ? "s" : ""} — synchronisation instantanée avec la boutique.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleOpenCreateProduct}
                    className="px-5 py-2.5 luxury-btn-primary text-[11px] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" strokeWidth={1.5} />
                    <span>Nouveau flacon</span>
                  </button>

                  {productList.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearAllCatalogue}
                      className="px-4 py-2.5 border border-rose-500/40 hover:bg-rose-500/10 text-rose-400 text-[11px] uppercase tracking-[0.12em] flex items-center gap-2 transition-colors cursor-pointer"
                      title="Supprimer tous les flacons du catalogue"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Vider</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleRestoreDefaults}
                    className="px-4 py-2.5 luxury-btn-secondary text-[11px] cursor-pointer"
                    title="Restaurer les 10 créations par défaut de Lévania"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restaurer</span>
                  </button>
                </div>
              </div>

              {/* Fragrantica Quick Import Strip */}
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <Wand2 className="w-5 h-5 text-[var(--accent-brass)] shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <h3 className="font-display text-xl font-normal">
                      Import rapide Fragrantica
                    </h3>
                    <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                      Collez une URL Fragrantica (ou le nom d&apos;un parfum) pour pré-remplir la fiche et la pyramide olfactive.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleQuickFragranticaImport} className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-end">
                  <input
                    type="text"
                    value={quickFragranticaUrl}
                    onChange={(e) => setQuickFragranticaUrl(e.target.value)}
                    placeholder="https://www.fragrantica.com/perfume/Jean-Paul-Gaultier/Scandal-45651.html"
                    className="flex-1 atelier-input text-xs sm:text-sm"
                  />
                  <button
                    type="submit"
                    disabled={isQuickScraping || !quickFragranticaUrl.trim()}
                    className="px-6 py-3 luxury-btn-primary text-[11px] disabled:opacity-45 cursor-pointer shrink-0"
                  >
                    {isQuickScraping ? (
                      <>
                        <span className="w-3.5 h-3.5 border border-current border-t-transparent rounded-full animate-spin" />
                        <span>Extraction…</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Importer</span>
                      </>
                    )}
                  </button>
                </form>

                {quickScrapeError && (
                  <p className="text-xs text-rose-400 border-l-2 border-rose-500 pl-3">
                    {quickScrapeError}
                  </p>
                )}
              </div>

              {productList.length === 0 ? (
                <div className="py-16 border border-dashed border-[var(--border-hairline)] text-center space-y-4">
                  <Package className="w-8 h-8 text-[var(--ink-muted)] mx-auto" strokeWidth={1.25} />
                  <div className="space-y-1">
                    <h3 className="font-display text-2xl font-normal">Catalogue vide</h3>
                    <p className="text-xs text-[var(--ink-muted)] max-w-md mx-auto">
                      Ajoutez vos propres créations manuellement, via Fragrantica, ou restaurez les 10 créations d&apos;origine.
                    </p>
                  </div>
                  <div className="flex justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleOpenCreateProduct}
                      className="px-6 py-3 luxury-btn-primary text-[11px] cursor-pointer"
                    >
                      Ajouter un parfum
                    </button>
                    <button
                      type="button"
                      onClick={handleRestoreDefaults}
                      className="px-6 py-3 luxury-btn-secondary text-[11px] cursor-pointer"
                    >
                      Restaurer par défaut
                    </button>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto border border-[var(--border-hairline)]">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead className="bg-[var(--bg-surface)] text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] border-b border-[var(--border-hairline)]">
                      <tr>
                        <th className="py-3.5 px-4 font-medium">Visuel</th>
                        <th className="py-3.5 px-4 font-medium">Nom & univers</th>
                        <th className="py-3.5 px-4 font-medium">Genre / famille</th>
                        <th className="py-3.5 px-4 font-medium">Prix (50 / 100ml)</th>
                        <th className="py-3.5 px-4 font-medium">Stock</th>
                        <th className="py-3.5 px-4 font-medium">Rang</th>
                        <th className="py-3.5 px-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {productList.map((prod) => {
                        const thumb = resolveEditorialProductImage(prod.images?.main, {
                          collectionSlug: prod.collectionSlug,
                          atmosphere: prod.atmosphere,
                        });
                        const lowStock = (prod.formats[0]?.stock || 0) < 15;
                        return (
                          <tr key={prod.id} className="hover:bg-[var(--bg-surface)]/50 transition-colors">
                            <td className="py-3 px-4">
                              <div className="relative w-12 h-14 overflow-hidden bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                                <Image
                                  src={thumb}
                                  alt={prod.name}
                                  fill
                                  className="object-cover"
                                  unoptimized={thumb.startsWith("data:")}
                                />
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-display text-lg font-normal block leading-tight">
                                {prod.name}
                              </span>
                              <div className="flex items-center gap-2 mt-1 flex-wrap">
                                <span className="text-[11px] text-[var(--ink-muted)]">
                                  {prod.collection}
                                </span>
                                <span className="text-[10px] uppercase tracking-[0.1em] px-1.5 py-0.5 border border-[var(--border-strong)] text-[var(--accent-brass)]">
                                  {prod.atmosphere || "LUXE"}
                                </span>
                                {prod.videoUrl && (
                                  <span className="text-[10px] px-1.5 py-0.5 border border-emerald-500/40 text-emerald-400">
                                    Vidéo
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-xs">
                              <span className="block">{prod.gender || "Unisexe"}</span>
                              <span className="text-[var(--ink-muted)]">{prod.fragranceFamily}</span>
                            </td>
                            <td className="py-3 px-4 tabular-nums text-xs whitespace-nowrap">
                              {formatTND(prod.formats[0]?.priceTND || 0)} / {formatTND(prod.formats[1]?.priceTND || 0)}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={cn(
                                  "text-xs tabular-nums",
                                  lowStock ? "text-rose-400 font-medium" : "text-[var(--ink-secondary)]"
                                )}
                              >
                                {prod.formats[0]?.stock || 0} (50ml) — {prod.formats[1]?.stock || 0} (100ml)
                              </span>
                            </td>
                            <td className="py-3 px-4 font-mono text-xs text-[var(--accent-brass)]">
                              #{prod.bestsellerRank || "—"}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditProduct(prod)}
                                  className="p-2 border border-[var(--border-hairline)] hover:border-[#C4A46A] text-[var(--ink-secondary)] hover:text-[var(--accent-brass)] transition-colors cursor-pointer"
                                  title="Modifier ce flacon"
                                  aria-label={`Modifier ${prod.name}`}
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenDeleteModal(prod)}
                                  className="p-2 border border-[var(--border-hairline)] hover:border-rose-500 text-[var(--ink-muted)] hover:text-rose-400 transition-colors cursor-pointer"
                                  title="Supprimer ce flacon"
                                  aria-label={`Supprimer ${prod.name}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ORDERS MANAGEMENT */}
          {activeTab === "orders" && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="font-display text-3xl font-normal">
                Expéditions & commandes
              </h2>
              {orders.length === 0 ? (
                <div className="py-16 border border-dashed border-[var(--border-hairline)] text-center space-y-2">
                  <ShoppingBag className="w-8 h-8 text-[var(--ink-muted)] mx-auto" strokeWidth={1.25} />
                  <p className="font-display text-xl font-normal">Registre vide</p>
                  <p className="text-xs text-[var(--ink-muted)] max-w-md mx-auto">
                    Les commandes clients apparaîtront ici avec leur statut et les certificats QR associés.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-[var(--border-hairline)]">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead className="bg-[var(--bg-surface)] text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] border-b border-[var(--border-hairline)]">
                      <tr>
                        <th className="py-3.5 px-4 font-medium">Réf.</th>
                        <th className="py-3.5 px-4 font-medium">Client</th>
                        <th className="py-3.5 px-4 font-medium">Articles</th>
                        <th className="py-3.5 px-4 font-medium">Flacons QR</th>
                        <th className="py-3.5 px-4 font-medium">Paiement</th>
                        <th className="py-3.5 px-4 font-medium">Montant</th>
                        <th className="py-3.5 px-4 font-medium">Statut</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {orders.map((ord) => {
                        const orderCerts = allCertificates.filter(
                          (c) => c.orderNumber === ord.number || c.orderId === ord.id
                        );
                        const hasVideo = orderCerts.some((c) => !!c.videoUrl);

                        return (
                          <tr key={ord.id} className="hover:bg-[var(--bg-surface)]/50">
                            <td className="py-3.5 px-4 font-mono text-xs text-[var(--accent-brass)]">
                              {ord.number}
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="block">{ord.customer}</span>
                              <span className="text-[11px] text-[var(--ink-muted)]">
                                {ord.phone || "—"} • {ord.city || "—"}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-xs">{ord.items}</td>
                            <td className="py-3.5 px-4">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedOrderForBottles(ord);
                                  setIsOrderBottlesModalOpen(true);
                                }}
                                className="px-3 py-1.5 border border-[var(--border-hairline)] hover:border-[#C4A46A] text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <QrCode className="w-3.5 h-3.5 text-[var(--accent-brass)]" />
                                <span>
                                  {orderCerts.length > 0
                                    ? `${orderCerts.length} flacon${orderCerts.length > 1 ? "s" : ""}`
                                    : "Gérer QR"}
                                </span>
                                {hasVideo && (
                                  <Film className="w-3 h-3 text-emerald-400" />
                                )}
                              </button>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[var(--ink-muted)]">
                              {ord.paymentMethod}
                            </td>
                            <td className="py-3.5 px-4 tabular-nums font-medium">
                              {formatTND(ord.totalTND)}
                            </td>
                            <td className="py-3.5 px-4">
                              <select
                                aria-label={`Statut commande ${ord.number}`}
                                value={ord.status}
                                onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                                className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[#C4A46A]"
                              >
                                <option value="En Attente">En Attente</option>
                                <option value="Confirmée">Confirmée</option>
                                <option value="En Préparation">En Préparation</option>
                                <option value="Expédiée">Expédiée</option>
                                <option value="Livré">Livré</option>
                                <option value="Annulée">Annulée</option>
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB: PROMO CODES & QR CODES */}
          {activeTab === "coupons" && (
            <div className="space-y-8 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-3xl font-normal">
                    Codes promotionnels & QR
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)] mt-1">
                    Remises sur-mesure, expirations et quotas d&apos;utilisations avec bons imprimables.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCreateCouponModalOpen(true)}
                  className="px-5 py-2.5 luxury-btn-primary text-[11px] cursor-pointer"
                >
                  <Plus className="w-4 h-4" strokeWidth={1.5} />
                  <span>Nouveau code</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
                {[
                  { label: "Total codes", val: couponsList.length },
                  { label: "Actifs", val: activeCouponsCount },
                  { label: "Utilisations", val: totalCouponUses },
                  { label: "Expirés / pause", val: couponsList.length - activeCouponsCount },
                ].map((stat) => (
                  <div key={stat.label} className="bg-[var(--bg-canvas)] p-5 space-y-1">
                    <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] block">
                      {stat.label}
                    </span>
                    <span className="font-display text-3xl font-normal tabular-nums">{stat.val}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Rechercher un code ou événement…"
                    value={couponSearch}
                    onChange={(e) => setCouponSearch(e.target.value)}
                    className="atelier-input pl-7 text-xs"
                  />
                </div>
                <div className="flex gap-5">
                  {[
                    { id: "all", label: `Tous (${couponsList.length})` },
                    { id: "active", label: `Actifs (${activeCouponsCount})` },
                    { id: "expired", label: `Expirés (${couponsList.length - activeCouponsCount})` },
                  ].map((filterTab) => (
                    <button
                      key={filterTab.id}
                      type="button"
                      onClick={() => setCouponFilter(filterTab.id as any)}
                      className={cn(
                        "text-xs uppercase tracking-[0.12em] pb-1 border-b transition-colors cursor-pointer",
                        couponFilter === filterTab.id
                          ? "border-[#C4A46A] text-[var(--ink-primary)]"
                          : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                      )}
                    >
                      {filterTab.label}
                    </button>
                  ))}
                </div>
              </div>

              {couponsList.length === 0 ? (
                <div className="py-16 border border-dashed border-[var(--border-hairline)] text-center space-y-4">
                  <Tag className="w-8 h-8 text-[var(--ink-muted)] mx-auto" strokeWidth={1.25} />
                  <p className="font-display text-xl font-normal">Aucun code promo créé</p>
                  <button
                    type="button"
                    onClick={() => setIsCreateCouponModalOpen(true)}
                    className="px-6 py-3 luxury-btn-primary text-[11px] cursor-pointer"
                  >
                    Créer le premier code
                  </button>
                </div>
              ) : filteredCoupons.length === 0 ? (
                <div className="py-12 border border-dashed border-[var(--border-hairline)] text-center space-y-2">
                  <p className="text-xs text-[var(--ink-muted)]">
                    Aucun code ne correspond à &ldquo;{couponSearch}&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCouponSearch("");
                      setCouponFilter("all");
                    }}
                    className="text-xs text-[var(--accent-brass)] underline underline-offset-4 cursor-pointer"
                  >
                    Réinitialiser
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto border border-[var(--border-hairline)]">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead className="bg-[var(--bg-surface)] text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] border-b border-[var(--border-hairline)]">
                      <tr>
                        <th className="py-3.5 px-4 font-medium">QR</th>
                        <th className="py-3.5 px-4 font-medium">Code</th>
                        <th className="py-3.5 px-4 font-medium">Remise</th>
                        <th className="py-3.5 px-4 font-medium">Validité</th>
                        <th className="py-3.5 px-4 font-medium">Quota</th>
                        <th className="py-3.5 px-4 font-medium">Statut</th>
                        <th className="py-3.5 px-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {filteredCoupons.map((coupon) => {
                        const remaining = getRemainingTimeLabel(coupon);
                        const isExpired =
                          (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) ||
                          (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses);
                        const usagePercent =
                          coupon.maxUses === null ? 0 : Math.min(100, (coupon.usedCount / coupon.maxUses) * 100);

                        return (
                          <tr key={coupon.id} className="hover:bg-[var(--bg-surface)]/50">
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => handleOpenPrintCoupon(coupon)}
                                title="Voir et imprimer"
                                className="w-11 h-11 border border-[var(--border-hairline)] bg-white p-1 shrink-0 cursor-pointer"
                              >
                                {coupon.qrDataUrl ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img src={coupon.qrDataUrl} alt={`QR ${coupon.code}`} className="w-full h-full object-contain" />
                                ) : (
                                  <QrCode className="w-full h-full text-stone-400" />
                                )}
                              </button>
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-mono text-sm text-[var(--accent-brass)] tracking-[0.08em] block">
                                {coupon.code}
                              </span>
                              <span className="text-[11px] text-[var(--ink-muted)] truncate max-w-xs block">
                                {coupon.description}
                              </span>
                            </td>
                            <td className="py-3 px-4 tabular-nums">
                              {coupon.discountType === "percent"
                                ? `-${coupon.discountValue}%`
                                : `-${coupon.discountValue.toFixed(3)} TND`}
                            </td>
                            <td className="py-3 px-4 text-xs text-[var(--ink-muted)]">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {remaining}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-xs tabular-nums">
                              <span>
                                {coupon.usedCount} / {coupon.maxUses === null ? "∞" : coupon.maxUses}
                              </span>
                              {coupon.maxUses !== null && (
                                <div className="w-20 h-[2px] bg-[var(--border-hairline)] mt-1">
                                  <div className="h-full bg-[#C4A46A]" style={{ width: `${usagePercent}%` }} />
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <span className="px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] border border-[var(--border-strong)]">
                                {!coupon.isActive ? "En pause" : isExpired ? "Expiré" : "Actif"}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleCopyCouponLink(coupon.code)}
                                  className="p-2 border border-[var(--border-hairline)] hover:border-[#C4A46A] cursor-pointer"
                                  title="Copier le lien QR"
                                >
                                  {copiedCouponCode === coupon.code ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenPrintCoupon(coupon)}
                                  className="p-2 border border-[var(--border-hairline)] hover:border-[#C4A46A] cursor-pointer"
                                  title="Imprimer le bon"
                                >
                                  <Printer className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleCouponActive(coupon.id)}
                                  className="p-2 border border-[var(--border-hairline)] hover:border-[#C4A46A] cursor-pointer"
                                  title={coupon.isActive ? "Mettre en pause" : "Activer"}
                                >
                                  <Power className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCoupon(coupon.id, coupon.code)}
                                  className="p-2 border border-[var(--border-hairline)] hover:border-rose-500 hover:text-rose-400 cursor-pointer"
                                  title="Supprimer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB: SEASONAL EVENTS & VISUAL EFFECTS */}
          {activeTab === "events" && (
            <div className="space-y-8 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-3xl font-normal">
                    Campagnes saisonnières
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)] mt-1">
                    Bannières et particules atmosphériques sur l&apos;ensemble de la boutique.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenCreateEvent}
                  className="px-5 py-2.5 luxury-btn-primary text-[11px] cursor-pointer"
                >
                  <Plus className="w-4 h-4" strokeWidth={1.5} />
                  <span>Nouvel événement</span>
                </button>
              </div>

              {activeSeasonalEvent ? (
                <div className="p-8 border border-[#C4A46A]/45 bg-[#3A101A] text-[#F4F0E8] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="space-y-3 max-w-2xl">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#DEC694] block">
                      Campagne en direct — effet {activeSeasonalEvent.visualEffect} ({activeSeasonalEvent.effectIntensity})
                    </span>
                    <h3 className="font-display text-3xl sm:text-4xl font-normal">
                      {activeSeasonalEvent.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#E4DBD0] leading-relaxed">
                      {activeSeasonalEvent.description}
                    </p>
                    {activeSeasonalEvent.promoCode && (
                      <p className="font-mono text-xs text-[#DEC694]">
                        Code lié : {activeSeasonalEvent.promoCode}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleEventActive(activeSeasonalEvent.id)}
                      className="px-5 py-3 border border-white/30 hover:bg-white/10 text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer"
                    >
                      Mettre en pause
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEditEvent(activeSeasonalEvent)}
                      className="px-5 py-3 bg-[#F4F0E8] text-[#0B0A09] text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#DEC694] transition-colors cursor-pointer"
                    >
                      Modifier
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-12 border border-dashed border-[var(--border-hairline)] text-center space-y-2">
                  <Snowflake className="w-7 h-7 text-[var(--ink-muted)] mx-auto" strokeWidth={1.25} />
                  <p className="font-display text-xl font-normal">Aucune campagne active</p>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Activez un thème ci-dessous pour habiller la boutique.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {eventsList.map((ev) => (
                  <div
                    key={ev.id}
                    className={cn(
                      "p-6 border bg-[var(--bg-surface)] flex flex-col justify-between gap-6",
                      ev.isActive ? "border-[#C4A46A]" : "border-[var(--border-hairline)]"
                    )}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.14em]">
                        <span className="text-[var(--accent-brass)]">
                          {ev.visualEffect} — {ev.badgeText}
                        </span>
                        <span className="text-[var(--ink-muted)]">
                          {ev.isActive ? "Actif" : "Inactif"}
                        </span>
                      </div>
                      <h4 className="font-display text-2xl font-normal">{ev.title}</h4>
                      <p className="text-xs text-[var(--ink-muted)] line-clamp-2">{ev.description}</p>
                      {ev.promoCode && (
                        <p className="font-mono text-xs text-[var(--ink-secondary)] pt-1">
                          Code : {ev.promoCode}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 pt-4 border-t border-[var(--border-hairline)]">
                      <button
                        type="button"
                        onClick={() => handleToggleEventActive(ev.id)}
                        className="flex-1 py-2.5 luxury-btn-secondary text-[11px] cursor-pointer"
                      >
                        {ev.isActive ? "Désactiver" : "Activer"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenEditEvent(ev)}
                        aria-label={`Modifier ${ev.title}`}
                        className="p-2.5 border border-[var(--border-hairline)] hover:border-[#C4A46A] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {ev.id.startsWith("event-custom-") && (
                        <button
                          type="button"
                          onClick={() => handleDeleteEvent(ev.id, ev.title)}
                          aria-label={`Supprimer ${ev.title}`}
                          className="p-2.5 border border-[var(--border-hairline)] hover:border-rose-500 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: RESELLERS VALIDATION */}
          {activeTab === "resellers" && (
            <div className="space-y-6 animate-in fade-in">
              <div className="space-y-1">
                <h2 className="font-display text-3xl font-normal">
                  Validation revendeurs
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Les commissions ne sont payables qu&apos;après validation administrative de la preuve d&apos;achat.
                </p>
              </div>

              {resellerSales.length === 0 ? (
                <div className="py-16 border border-dashed border-[var(--border-hairline)] text-center space-y-2">
                  <Users className="w-8 h-8 text-[var(--ink-muted)] mx-auto" strokeWidth={1.25} />
                  <p className="font-display text-xl font-normal">Aucune déclaration en attente</p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-[var(--border-hairline)]">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead className="bg-[var(--bg-surface)] text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] border-b border-[var(--border-hairline)]">
                      <tr>
                        <th className="py-3.5 px-4 font-medium">Revendeur</th>
                        <th className="py-3.5 px-4 font-medium">Rang</th>
                        <th className="py-3.5 px-4 font-medium">Réf.</th>
                        <th className="py-3.5 px-4 font-medium">Produit</th>
                        <th className="py-3.5 px-4 font-medium">Commission</th>
                        <th className="py-3.5 px-4 font-medium">Statut</th>
                        <th className="py-3.5 px-4 font-medium">Décision</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {resellerSales.map((sale) => (
                        <tr key={sale.id} className="hover:bg-[var(--bg-surface)]/50">
                          <td className="py-3.5 px-4">{sale.resellerName}</td>
                          <td className="py-3.5 px-4 text-xs text-[var(--ink-muted)]">{sale.rank}</td>
                          <td className="py-3.5 px-4 font-mono text-xs text-[var(--accent-brass)]">{sale.orderRef}</td>
                          <td className="py-3.5 px-4 text-xs">{sale.product}</td>
                          <td className="py-3.5 px-4 tabular-nums font-medium">{formatTND(sale.commissionTND)}</td>
                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] border border-[var(--border-strong)]">
                              {sale.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            {sale.status === "En Attente" || sale.status === "En Attente de Revue" ? (
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleApproveResellerSale(sale.id)}
                                  className="p-1.5 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 cursor-pointer"
                                  title="Approuver"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRejectResellerSale(sale.id)}
                                  className="p-1.5 border border-rose-500/40 text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                                  title="Rejeter"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <span className="text-[11px] text-[var(--ink-muted)]">Traité</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: LUCK & WHEEL CONFIG */}
          {activeTab === "luck" && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="font-display text-3xl font-normal">
                Paliers de la Roue du Destin
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
                {[
                  { tier: "Normal Wave", range: "1 à 100 Luck", topReward: "50 à 100 points fidélité / échantillon 5ml" },
                  { tier: "Fire Wave", range: "101 à 1 000 Luck", topReward: "Coupon -20% / bon 30 TND / coffret 3 échantillons" },
                  { tier: "Royal Wave", range: "1 001 à 7 776 Luck", topReward: "Flacon 50ml offert / bon 80 TND / coupon -35%" },
                  { tier: "Admin Wave", range: "7 777 Luck (plafond)", topReward: "2 flacons 100ml + écrin cylindrique doré" },
                ].map((tier) => (
                  <div key={tier.tier} className="bg-[var(--bg-surface)] p-8 space-y-2">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[var(--accent-brass)] block">
                      {tier.tier}
                    </span>
                    <h3 className="font-display text-3xl font-normal">{tier.range}</h3>
                    <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
                      Lot phare : {tier.topReward}
                    </p>
                    <p className="text-[11px] text-[var(--ink-muted)] pt-2">
                      Pondération verrouillée côté serveur (/api/wheel).
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: QR CODE & ARTISAN VIDEO MANAGER */}
          {activeTab === "qr" && (
            <div className="space-y-8 animate-in fade-in">
              <div>
                <h2 className="font-display text-3xl font-normal">
                  Certificats QR & dédicaces vidéo
                </h2>
                <p className="text-xs text-[var(--ink-muted)] mt-1">
                  Chaque flacon scellé dispose d&apos;un jeton cryptographique unique vérifiable sur /p/[token].
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
                {[
                  { label: "Flacons certifiés", val: allCertificates.length },
                  { label: "Avec vidéo", val: allCertificates.filter((c) => !!c.videoUrl).length },
                  { label: "Sans vidéo", val: allCertificates.filter((c) => !c.videoUrl).length },
                  { label: "Commandes liées", val: new Set(allCertificates.map((c) => c.orderNumber)).size },
                ].map((s) => (
                  <div key={s.label} className="bg-[var(--bg-canvas)] p-5 space-y-1">
                    <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] block">
                      {s.label}
                    </span>
                    <span className="font-display text-3xl font-normal tabular-nums">{s.val}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Client, flacon ou n° de série…"
                    value={certSearch}
                    onChange={(e) => setCertSearch(e.target.value)}
                    className="atelier-input pl-7 text-xs"
                  />
                </div>
                <div className="flex gap-5">
                  {[
                    { id: "all", label: `Tous (${allCertificates.length})` },
                    { id: "with-video", label: `Avec vidéo (${allCertificates.filter((c) => !!c.videoUrl).length})` },
                    { id: "no-video", label: `Sans vidéo (${allCertificates.filter((c) => !c.videoUrl).length})` },
                  ].map((filterTab) => (
                    <button
                      key={filterTab.id}
                      type="button"
                      onClick={() => setCertFilter(filterTab.id as any)}
                      className={cn(
                        "text-xs uppercase tracking-[0.12em] pb-1 border-b transition-colors cursor-pointer",
                        certFilter === filterTab.id
                          ? "border-[#C4A46A] text-[var(--ink-primary)]"
                          : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                      )}
                    >
                      {filterTab.label}
                    </button>
                  ))}
                </div>
              </div>

              {allCertificates.length === 0 ? (
                <div className="py-16 border border-dashed border-[var(--border-hairline)] text-center space-y-4">
                  <QrCode className="w-8 h-8 text-[var(--ink-muted)] mx-auto" strokeWidth={1.25} />
                  <p className="font-display text-xl font-normal">Aucun certificat QR généré</p>
                  {orders.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedOrderForBottles(orders[0]);
                        setIsOrderBottlesModalOpen(true);
                      }}
                      className="px-6 py-3 luxury-btn-primary text-[11px] cursor-pointer"
                    >
                      Générer pour {orders[0].number}
                    </button>
                  )}
                </div>
              ) : filteredCertificates.length === 0 ? (
                <div className="py-12 border border-dashed border-[var(--border-hairline)] text-center space-y-2">
                  <p className="text-xs text-[var(--ink-muted)]">
                    Aucun certificat pour &ldquo;{certSearch}&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCertSearch("");
                      setCertFilter("all");
                    }}
                    className="text-xs text-[var(--accent-brass)] underline underline-offset-4 cursor-pointer"
                  >
                    Réinitialiser
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto border border-[var(--border-hairline)]">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead className="bg-[var(--bg-surface)] text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] border-b border-[var(--border-hairline)]">
                      <tr>
                        <th className="py-3.5 px-4 font-medium">QR</th>
                        <th className="py-3.5 px-4 font-medium">N° série</th>
                        <th className="py-3.5 px-4 font-medium">Client</th>
                        <th className="py-3.5 px-4 font-medium">Flacon</th>
                        <th className="py-3.5 px-4 font-medium">Commande</th>
                        <th className="py-3.5 px-4 font-medium">Vidéo</th>
                        <th className="py-3.5 px-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {filteredCertificates.map((cert) => (
                        <tr key={cert.token} className="hover:bg-[var(--bg-surface)]/50">
                          <td className="py-3 px-4">
                            <div className="w-11 h-11 border border-[var(--border-hairline)] bg-white p-0.5 relative">
                              {cert.qrDataUrl ? (
                                <Image src={cert.qrDataUrl} alt="QR Code" fill className="object-contain" unoptimized />
                              ) : (
                                <QrCode className="w-full h-full text-stone-400" />
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-mono text-xs text-[var(--accent-brass)] block">
                              {cert.serialNumber}
                            </span>
                            <span className="font-mono text-[10px] text-[var(--ink-muted)] block">
                              {cert.batchCode}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="block">{cert.customerName}</span>
                            <span className="text-[11px] text-[var(--ink-muted)]">
                              {cert.customerEmail || cert.customerPhone || "Nominatif"}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-xs">
                            <span className="block">{cert.productName}</span>
                            <span className="text-[var(--ink-muted)]">{cert.formatSize}</span>
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-[var(--ink-muted)]">
                            {cert.orderNumber}
                          </td>
                          <td className="py-3 px-4 text-xs">
                            {cert.videoUrl ? (
                              <span className="text-emerald-400">Active</span>
                            ) : (
                              <span className="text-[var(--ink-muted)]">En attente</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleOpenBottleOrder(cert)}
                                className="px-2.5 py-1.5 border border-[var(--border-hairline)] hover:border-[#C4A46A] text-[11px] cursor-pointer"
                              >
                                Vidéo
                              </button>
                              <button
                                type="button"
                                onClick={() => handlePrintSingleLabel(cert)}
                                className="p-2 border border-[var(--border-hairline)] hover:border-[#C4A46A] cursor-pointer"
                                title="Imprimer l'étiquette"
                              >
                                <Printer className="w-3.5 h-3.5" />
                              </button>
                              <Link
                                href={`/p/${cert.token}`}
                                target="_blank"
                                className="p-2 border border-[#C4A46A]/50 text-[var(--accent-brass)] hover:bg-[#C4A46A] hover:text-[#0B0A09] transition-colors"
                                title="Voir le certificat"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <ProductFormModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        onSave={handleSaveProduct}
        initialProduct={editingProduct}
        mode={productModalMode}
      />

      <DeleteProductModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        productName={productToDelete?.name || "ce flacon"}
      />

      <OrderBottlesModal
        isOpen={isOrderBottlesModalOpen}
        onClose={() => setIsOrderBottlesModalOpen(false)}
        order={selectedOrderForBottles}
        onCertificatesUpdated={() => setAllCertificates(getAllCertificates())}
      />

      <CreateCouponModal
        isOpen={isCreateCouponModalOpen}
        onClose={() => setIsCreateCouponModalOpen(false)}
        onCouponCreated={(newCoupon) => {
          setCouponsList(getAllCoupons());
          showToast(
            "Code Promo & QR Créé avec Succès",
            `Le code ${newCoupon.code} est immédiatement fonctionnel en boutique.`,
            "luxury"
          );
        }}
      />

      <PrintCouponVoucherModal
        coupon={selectedCouponForPrint}
        isOpen={isPrintVoucherModalOpen}
        onClose={() => {
          setIsPrintVoucherModalOpen(false);
          setSelectedCouponForPrint(null);
        }}
      />

      <EditEventModal
        event={editingEvent}
        isOpen={isEditEventModalOpen}
        onClose={() => {
          setIsEditEventModalOpen(false);
          setEditingEvent(null);
        }}
        onSaved={(savedEv) => {
          setEventsList(getAllEvents());
          showToast(
            "Campagne Enregistrée",
            `L'événement "${savedEv.title}" a été mis à jour.`,
            "luxury"
          );
        }}
      />

      <Footer />
    </div>
  );
}
