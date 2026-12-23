"use client";

import React, { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { Check, ShoppingBag, ArrowRight, ArrowLeft } from "lucide-react";
import { getAllProducts } from "@/lib/catalogue";
import { Product } from "@/types";
import { formatTND, cn } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useNotification } from "@/context/NotificationContext";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedProduct } from "@/lib/i18n/catalogueLocale";
import { CAMPAIGN_MEDIA, resolveEditorialProductImage } from "@/lib/editorialMedia";

interface BoxType {
  id: string;
  name: string;
  capacity: number;
  priceTND: number;
  image: string;
  description: string;
}

interface Accessory {
  id: string;
  name: string;
  priceTND: number;
}

function getBoxTypes(t: (k: string, fb?: string) => string): BoxType[] {
  return [
    {
      id: "box-single-cylinder",
      name: t("compose.box1_name", "L'Écrin Cylindrique Signature (1 Flacon)"),
      capacity: 1,
      priceTND: 25.0,
      image: CAMPAIGN_MEDIA.cylindersAtelier,
      description: t(
        "compose.box1_desc",
        "Le cylindre iconique vert olive doré Lévania, doublé d'une mousse protectrice sur mesure."
      ),
    },
    {
      id: "box-dual-prestige",
      name: t("compose.box2_name", "Le Coffret Duo Prestige (2 Flacons)"),
      capacity: 2,
      priceTND: 40.0,
      image: CAMPAIGN_MEDIA.giftCoffret,
      description: t(
        "compose.box2_desc",
        "Duo de flacons 50ml ou 100ml dans leur écrin double rigide aux finitions bordeaux et laiton."
      ),
    },
    {
      id: "box-triptych-royal",
      name: t("compose.box3_name", "Le Grand Triptyque Royal (3 Flacons)"),
      capacity: 3,
      priceTND: 60.0,
      image: CAMPAIGN_MEDIA.ondeSombre,
      description: t(
        "compose.box3_desc",
        "Coffret d'apparat contenant trois élixirs au choix, scellé d'un cachet de cire monogrammé Lévania."
      ),
    },
  ];
}

function getAccessories(t: (k: string, fb?: string) => string): Accessory[] {
  return [
    {
      id: "ribbon",
      name: t("compose.acc_ribbon", "Ruban de satin bordeaux & laiton ciselé"),
      priceTND: 6.0,
    },
    {
      id: "flowers",
      name: t("compose.acc_flowers", "Fleurs séchées de néroli & lavande méditerranéenne"),
      priceTND: 9.0,
    },
    {
      id: "sealing",
      name: t("compose.acc_sealing", "Cachet de cire Lévania & écrin velours"),
      priceTND: 12.0,
    },
  ];
}

export function ComposeBox() {
  const { addItem } = useCart();
  const { showToast } = useNotification();
  const { t, locale } = useLanguage();

  const [catalogue, setCatalogue] = useState<Product[]>([]);
  useEffect(() => {
    setCatalogue(getAllProducts());
  }, []);

  const boxTypes = useMemo(() => getBoxTypes(t), [t]);
  const accessories = useMemo(() => getAccessories(t), [t]);

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedBoxId, setSelectedBoxId] = useState<string>("box-single-cylinder");
  const [selectedPerfumes, setSelectedPerfumes] = useState<
    { product: Product; size: "50ml" | "100ml" }[]
  >([]);
  const [selectedAccessories, setSelectedAccessories] = useState<string[]>(["ribbon"]);
  const [customMessage, setCustomMessage] = useState("");
  const [recipientName, setRecipientName] = useState("");

  const selectedBox = boxTypes.find((b) => b.id === selectedBoxId) || boxTypes[0];

  const handleSelectBox = (box: BoxType) => {
    setSelectedBoxId(box.id);
    if (selectedPerfumes.length > box.capacity) {
      setSelectedPerfumes((prev) => prev.slice(0, box.capacity));
    }
  };

  const togglePerfume = (product: Product, size: "50ml" | "100ml" = "50ml") => {
    const existingIndex = selectedPerfumes.findIndex((p) => p.product.id === product.id);
    if (existingIndex > -1) {
      if (selectedPerfumes[existingIndex].size !== size) {
        setSelectedPerfumes((prev) =>
          prev.map((item, idx) => (idx === existingIndex ? { ...item, size } : item))
        );
      } else {
        setSelectedPerfumes((prev) => prev.filter((_, idx) => idx !== existingIndex));
      }
      return;
    }

    if (selectedPerfumes.length >= selectedBox.capacity) {
      showToast(
        t("compose.capacity_reached_title", "Capacité maximale atteinte"),
        t(
          "compose.capacity_reached_desc",
          "Ce coffret accueille au maximum {n} flacon(s)."
        ).replace("{n}", String(selectedBox.capacity)),
        "info"
      );
      return;
    }
    setSelectedPerfumes((prev) => [...prev, { product, size }]);
  };

  const toggleAccessory = (accId: string) => {
    setSelectedAccessories((prev) =>
      prev.includes(accId) ? prev.filter((id) => id !== accId) : [...prev, accId]
    );
  };

  const boxBasePrice = selectedBox.priceTND;
  const perfumesPrice = selectedPerfumes.reduce((sum, item) => {
    const fmt = item.product.formats.find((f) => f.size === item.size) || item.product.formats[0];
    return sum + (fmt?.priceTND || 0);
  }, 0);
  const accessoriesPrice = selectedAccessories.reduce((sum, accId) => {
    const acc = accessories.find((a) => a.id === accId);
    return sum + (acc ? acc.priceTND : 0);
  }, 0);

  const totalPriceTND = boxBasePrice + perfumesPrice + accessoriesPrice;

  const boxWaveExpression: "signature" | "soft" | "intense" = useMemo(() => {
    if (selectedPerfumes.length === 0) return "signature";
    const softCount = selectedPerfumes.filter(
      (p) =>
        p.product.collectionSlug === "soyeuse" ||
        p.product.fragranceFamily === "Floral" ||
        p.product.fragranceFamily === "Citrus"
    ).length;
    const intenseCount = selectedPerfumes.filter(
      (p) =>
        p.product.collectionSlug === "intense" ||
        p.product.fragranceFamily === "Woody" ||
        p.product.fragranceFamily === "Amber"
    ).length;
    if (softCount > intenseCount) return "soft";
    if (intenseCount > softCount) return "intense";
    return "signature";
  }, [selectedPerfumes]);

  const handleAddBoxToCart = () => {
    if (selectedPerfumes.length === 0) {
      showToast(
        t("compose.select_at_least_one", "Veuillez sélectionner au moins un flacon"),
        "",
        "error"
      );
      return;
    }

    const perfumeNames = selectedPerfumes
      .map((p) => {
        const lp = getLocalizedProduct(p.product, locale);
        return `${lp.name} (${p.size})`;
      })
      .join(" + ");

    addItem({
      productId: `box-custom-${selectedBox.id}-${Date.now()}`,
      productName: `${selectedBox.name}: ${perfumeNames}`,
      productSlug: "compose-box",
      image: selectedBox.image,
      formatSize: selectedPerfumes[0].size,
      unitPriceTND: totalPriceTND,
      unitPriceMillimes: Math.round(totalPriceTND * 1000),
      quantity: 1,
      giftBoxDetails: {
        boxType: selectedBox.name,
        wrapping: t("compose.wrapping_name", "Papier de Soie Nacré & Velours Lévania"),
        accessories: selectedAccessories.map(
          (id) => accessories.find((a) => a.id === id)?.name || id
        ),
        customMessage: customMessage.trim()
          ? `${t("compose.for_prefix", "Pour")} ${recipientName || t("compose.you_default", "Vous")}: "${customMessage}"`
          : undefined,
      },
    });

    showToast(
      t("compose.toast_added", "Coffret Personnalisé Ajouté au Panier"),
      `${selectedBox.name} — ${formatTND(totalPriceTND)}`,
      "luxury"
    );
  };

  const stepsList = [
    { step: 1, label: t("compose.step_box", "Écrin") },
    { step: 2, label: t("compose.step_perfumes", "Flacons") },
    { step: 3, label: t("compose.step_finishing", "Finitions") },
    { step: 4, label: t("compose.step_preview", "Aperçu") },
  ];

  const harmonyLabel =
    boxWaveExpression === "soft"
      ? t("compose.harmony_soft", "Harmonie Soyeuse")
      : boxWaveExpression === "intense"
      ? t("compose.harmony_dark", "Harmonie Sombre")
      : t("compose.harmony_signature", "Harmonie Signature");

  return (
    <div className="space-y-12">
      {/* Architectural Step Navigation */}
      <nav
        aria-label="Étapes de composition"
        className="grid grid-cols-4 border-y border-[var(--border-hairline)]"
      >
        {stepsList.map((s) => {
          const isActive = currentStep === s.step;
          const isDone = currentStep > s.step;
          return (
            <button
              key={s.step}
              type="button"
              onClick={() => setCurrentStep(s.step as 1 | 2 | 3 | 4)}
              aria-current={isActive ? "step" : undefined}
              className={cn(
                "relative py-5 px-2 sm:px-4 text-left rtl:text-right transition-colors cursor-pointer group",
                isActive ? "text-[var(--ink-primary)]" : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              )}
            >
              <span
                className={cn(
                  "block text-[10px] tracking-[0.18em] tabular-nums mb-1",
                  isActive || isDone ? "text-[var(--accent-brass)]" : "text-[var(--ink-muted)]"
                )}
              >
                {String(s.step).padStart(2, "0")}
                {isDone && " — ✓"}
              </span>
              <span className="font-display text-base sm:text-xl font-normal block truncate">
                {s.label}
              </span>
              <span
                className={cn(
                  "absolute bottom-0 inset-x-0 h-[1.5px] transition-all duration-300",
                  isActive ? "bg-[#C4A46A]" : isDone ? "bg-[var(--border-strong)]" : "bg-transparent"
                )}
              />
            </button>
          );
        })}
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Main Step Area */}
        <div className="lg:col-span-8 space-y-8">
          {/* STEP 1 */}
          {currentStep === 1 && (
            <section className="space-y-8">
              <div className="space-y-2">
                <h2 className="font-display text-3xl sm:text-4xl font-normal text-[var(--ink-primary)]">
                  {t("compose.step1_title", "Choisissez votre format d'écrin")}
                </h2>
                <p className="text-sm text-[var(--ink-muted)] max-w-xl">
                  {t(
                    "compose.step1_desc",
                    "Nos boîtes cylindriques et coffrets rigides sont façonnés en carton noble recyclé aux finitions laiton brossé."
                  )}
                </p>
              </div>

              <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                {boxTypes.map((b) => {
                  const isSelected = selectedBox.id === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => handleSelectBox(b)}
                      aria-pressed={isSelected}
                      className={cn(
                        "w-full py-6 px-2 sm:px-4 flex flex-col sm:flex-row gap-6 sm:items-center text-left rtl:text-right transition-colors cursor-pointer",
                        isSelected ? "bg-[var(--bg-surface)]" : "hover:bg-[var(--bg-surface)]/50"
                      )}
                    >
                      <div className="relative w-full h-48 sm:w-32 sm:h-36 shrink-0 overflow-hidden bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                        <Image
                          src={b.image}
                          alt={b.name}
                          fill
                          sizes="(max-width: 640px) 100vw, 140px"
                          className="object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-start justify-between gap-4">
                          <h3 className="font-display text-2xl font-normal text-[var(--ink-primary)] leading-snug">
                            {b.name}
                          </h3>
                          <span className="text-sm font-medium tabular-nums text-[var(--accent-brass)] shrink-0">
                            +{formatTND(b.priceTND)}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                          {b.description}
                        </p>
                        <div className="flex items-center justify-between pt-2">
                          <span className="text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                            {t("compose.holds_up_to", "Jusqu'à {n} flacon(s)").replace(
                              "{n}",
                              String(b.capacity)
                            )}
                          </span>
                          <span
                            className={cn(
                              "w-5 h-5 border flex items-center justify-center transition-colors",
                              isSelected
                                ? "bg-[#C4A46A] border-[#C4A46A] text-[#0B0A09]"
                                : "border-[var(--border-strong)]"
                            )}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5" strokeWidth={2.2} />}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-8 py-4 luxury-btn-primary cursor-pointer"
                >
                  <span>{t("compose.next_perfumes", "Suivant : Flacons")}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
                </button>
              </div>
            </section>
          )}

          {/* STEP 2 */}
          {currentStep === 2 && (
            <section className="space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-2">
                  <h2 className="font-display text-3xl sm:text-4xl font-normal text-[var(--ink-primary)]">
                    {t("compose.step2_title", "Choisissez vos fragrances")}
                  </h2>
                  <p className="text-sm text-[var(--ink-muted)]">
                    {t(
                      "compose.step2_desc",
                      "Sélectionnez jusqu'à {n} parfum(s) pour composer votre harmonie."
                    ).replace("{n}", String(selectedBox.capacity))}
                  </p>
                </div>
                <span className="text-xs uppercase tracking-[0.16em] text-[var(--accent-brass)] tabular-nums">
                  {selectedPerfumes.length} / {selectedBox.capacity}
                </span>
              </div>

              {catalogue.length === 0 ? (
                <div className="py-16 border-y border-[var(--border-hairline)] text-center text-sm text-[var(--ink-muted)]">
                  Chargement des créations disponibles…
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
                  {catalogue.map((prod) => {
                    const locProd = getLocalizedProduct(prod, locale);
                    const picked = selectedPerfumes.find((p) => p.product.id === prod.id);
                    const isSelected = Boolean(picked);
                    const img = resolveEditorialProductImage(prod.images?.main, {
                      collectionSlug: prod.collectionSlug,
                      atmosphere: prod.atmosphere,
                    });
                    const f50 = prod.formats.find((f) => f.size === "50ml") || prod.formats[0];
                    const f100 = prod.formats.find((f) => f.size === "100ml");

                    return (
                      <div
                        key={prod.id}
                        className={cn(
                          "p-5 flex flex-col justify-between gap-4 transition-colors",
                          isSelected ? "bg-[var(--bg-elevated)]" : "bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface)]"
                        )}
                      >
                        <div className="flex gap-4">
                          <div className="relative w-20 h-24 shrink-0 overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
                            <Image
                              src={img}
                              alt={locProd.name}
                              fill
                              unoptimized={img.startsWith("data:")}
                              sizes="80px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] block truncate">
                              {locProd.collection}
                            </span>
                            <h3 className="font-display text-xl font-normal text-[var(--ink-primary)] leading-tight">
                              {locProd.name}
                            </h3>
                            <p className="text-xs text-[var(--accent-brass)] tabular-nums pt-0.5">
                              {formatTND((picked?.size === "100ml" && f100 ? f100 : f50)?.priceTND || 0)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border-hairline)]">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => togglePerfume(prod, "50ml")}
                              className={cn(
                                "px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] border transition-colors cursor-pointer",
                                picked?.size === "50ml"
                                  ? "bg-[#C4A46A] text-[#0B0A09] border-[#C4A46A] font-medium"
                                  : "border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[var(--ink-primary)]"
                              )}
                            >
                              50ml
                            </button>
                            {f100 && (
                              <button
                                type="button"
                                onClick={() => togglePerfume(prod, "100ml")}
                                className={cn(
                                  "px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] border transition-colors cursor-pointer",
                                  picked?.size === "100ml"
                                    ? "bg-[#C4A46A] text-[#0B0A09] border-[#C4A46A] font-medium"
                                    : "border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[var(--ink-primary)]"
                                )}
                              >
                                100ml
                              </button>
                            )}
                          </div>

                          {isSelected && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-[var(--accent-brass)]">
                              <Check className="w-3.5 h-3.5" />
                              {t("compose.included", "Inclus")}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-7 py-3.5 luxury-btn-secondary cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
                  <span>{t("compose.back", "Retour")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  disabled={selectedPerfumes.length === 0}
                  className="px-8 py-4 luxury-btn-primary disabled:opacity-40 cursor-pointer"
                >
                  <span>{t("compose.next_finishes", "Suivant : Finitions")}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
                </button>
              </div>
            </section>
          )}

          {/* STEP 3 */}
          {currentStep === 3 && (
            <section className="space-y-10">
              <div className="space-y-2">
                <h2 className="font-display text-3xl sm:text-4xl font-normal text-[var(--ink-primary)]">
                  {t("compose.step3_title", "Finitions & dédicace")}
                </h2>
                <p className="text-sm text-[var(--ink-muted)] max-w-xl">
                  {t(
                    "compose.step3_desc",
                    "Chaque ruban, fleur séchée et carte calligraphiée est préparé à la main avant l'expédition."
                  )}
                </p>
              </div>

              <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                {accessories.map((acc) => {
                  const isChecked = selectedAccessories.includes(acc.id);
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => toggleAccessory(acc.id)}
                      aria-pressed={isChecked}
                      className={cn(
                        "w-full py-5 px-2 flex items-center justify-between gap-4 text-left rtl:text-right transition-colors cursor-pointer",
                        isChecked ? "bg-[var(--bg-surface)]" : "hover:bg-[var(--bg-surface)]/50"
                      )}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <span
                          className={cn(
                            "w-5 h-5 border shrink-0 flex items-center justify-center transition-colors",
                            isChecked
                              ? "bg-[#C4A46A] border-[#C4A46A] text-[#0B0A09]"
                              : "border-[var(--border-strong)]"
                          )}
                        >
                          {isChecked && <Check className="w-3.5 h-3.5" strokeWidth={2.2} />}
                        </span>
                        <span className="text-sm text-[var(--ink-primary)]">{acc.name}</span>
                      </div>
                      <span className="text-sm tabular-nums text-[var(--accent-brass)] shrink-0">
                        +{formatTND(acc.priceTND)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-6">
                <h3 className="text-xs uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
                  {t("compose.calligraphy_label", "Message calligraphié offert")}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="compose-recipient"
                      className="block text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)] mb-2"
                    >
                      Destinataire
                    </label>
                    <input
                      id="compose-recipient"
                      type="text"
                      placeholder={t("compose.recipient_placeholder", "ex: Yasmine")}
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className="atelier-input"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="compose-message"
                      className="block text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)] mb-2"
                    >
                      Votre mot
                    </label>
                    <input
                      id="compose-message"
                      type="text"
                      placeholder={t(
                        "compose.message_placeholder",
                        "Pour célébrer ton éclat…"
                      )}
                      value={customMessage}
                      onChange={(e) => setCustomMessage(e.target.value)}
                      className="atelier-input"
                    />
                  </div>
                </div>

                {customMessage.trim() && (
                  <div className="p-8 border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-center space-y-2">
                    <p className="font-display italic text-2xl text-[var(--ink-primary)]">
                      &laquo;&nbsp;{t("compose.for_prefix", "Pour")}{" "}
                      {recipientName || t("compose.you_default", "Vous")} : {customMessage}&nbsp;&raquo;
                    </p>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                      {t("compose.parchment_label", "Imprimé sur papier coton Lévania")}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-7 py-3.5 luxury-btn-secondary cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
                  <span>{t("compose.back", "Retour")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(4)}
                  className="px-8 py-4 luxury-btn-primary cursor-pointer"
                >
                  <span>{t("compose.view_preview", "Voir l'aperçu final")}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
                </button>
              </div>
            </section>
          )}

          {/* STEP 4 */}
          {currentStep === 4 && (
            <section className="space-y-8">
              <div className="space-y-2">
                <h2 className="font-display text-3xl sm:text-4xl font-normal text-[var(--ink-primary)]">
                  {t("compose.step4_title", "Aperçu de votre création")}
                </h2>
                <p className="text-sm text-[var(--ink-muted)]">
                  {t(
                    "compose.step4_desc",
                    "Votre coffret est prêt à être assemblé par nos artisans de Nabeul."
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <div className="md:col-span-5 relative aspect-[4/5] md:aspect-auto min-h-[280px] bg-[var(--bg-elevated)]">
                  <Image
                    src={selectedBox.image}
                    alt={selectedBox.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 320px"
                    className="object-cover"
                  />
                </div>
                <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--accent-brass)] block">
                      {harmonyLabel}
                    </span>
                    <h3 className="font-display text-3xl font-normal text-[var(--ink-primary)]">
                      {selectedBox.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                      {selectedBox.description}
                    </p>

                    <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                        Fragrances sélectionnées
                      </p>
                      <ul className="space-y-1.5">
                        {selectedPerfumes.map((p, i) => {
                          const lp = getLocalizedProduct(p.product, locale);
                          return (
                            <li
                              key={`${p.product.id}-${i}`}
                              className="text-sm text-[var(--ink-primary)] flex justify-between"
                            >
                              <span>
                                {lp.name} — {p.size}
                              </span>
                              <span className="tabular-nums text-[var(--ink-secondary)]">
                                {formatTND(
                                  (p.product.formats.find((f) => f.size === p.size) ||
                                    p.product.formats[0])?.priceTND || 0
                                )}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    {customMessage.trim() && (
                      <blockquote className="pt-4 border-t border-[var(--border-hairline)] font-display italic text-lg text-[var(--ink-primary)]">
                        &laquo;&nbsp;{t("compose.for_prefix", "Pour")}{" "}
                        {recipientName || t("compose.you_default", "Vous")} : {customMessage}&nbsp;&raquo;
                      </blockquote>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="px-7 py-3.5 luxury-btn-secondary cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
                  <span>{t("compose.modify", "Modifier")}</span>
                </button>
                <button
                  type="button"
                  onClick={handleAddBoxToCart}
                  className="px-8 py-4 luxury-btn-primary cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
                  <span>
                    {t("compose.add_to_cart_btn", "Ajouter au panier")} ({formatTND(totalPriceTND)})
                  </span>
                </button>
              </div>
            </section>
          )}
        </div>

        {/* Sticky Editorial Summary Ledger */}
        <aside className="lg:col-span-4 lg:sticky lg:top-28 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-6">
          <div className="pb-4 border-b border-[var(--border-hairline)] flex items-baseline justify-between">
            <h2 className="font-display text-2xl font-normal text-[var(--ink-primary)]">
              {t("compose.summary_title", "Récapitulatif")}
            </h2>
            <span className="text-[10px] uppercase tracking-[0.16em] text-[var(--accent-brass)]">
              {harmonyLabel}
            </span>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-start gap-4 text-[var(--ink-secondary)]">
              <span>{selectedBox.name}</span>
              <span className="tabular-nums text-[var(--ink-primary)] shrink-0">
                {formatTND(boxBasePrice)}
              </span>
            </div>

            {selectedPerfumes.map((p, idx) => {
              const locP = getLocalizedProduct(p.product, locale);
              const fmt = p.product.formats.find((f) => f.size === p.size) || p.product.formats[0];
              return (
                <div
                  key={`${p.product.id}-${idx}`}
                  className="flex justify-between items-start gap-4 pl-3 rtl:pl-0 rtl:pr-3 border-l border-[#C4A46A] rtl:border-l-0 rtl:border-r text-[var(--ink-primary)]"
                >
                  <span>
                    {locP.name} ({p.size})
                  </span>
                  <span className="tabular-nums shrink-0">{formatTND(fmt?.priceTND || 0)}</span>
                </div>
              );
            })}

            {selectedAccessories.map((accId) => {
              const acc = accessories.find((a) => a.id === accId);
              if (!acc) return null;
              return (
                <div
                  key={accId}
                  className="flex justify-between items-start gap-4 text-xs text-[var(--ink-muted)]"
                >
                  <span>{acc.name}</span>
                  <span className="tabular-nums shrink-0">+{formatTND(acc.priceTND)}</span>
                </div>
              );
            })}
          </div>

          <div className="pt-5 border-t border-[var(--border-hairline)] flex items-baseline justify-between">
            <span className="text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              {t("compose.box_total", "Total du coffret")}
            </span>
            <span className="font-display text-3xl font-normal tabular-nums text-[var(--ink-primary)]">
              {formatTND(totalPriceTND)}
            </span>
          </div>

          <p className="text-xs text-[var(--ink-muted)] leading-relaxed pt-4 border-t border-[var(--border-hairline)]">
            {t(
              "compose.guarantee_desc",
              "Préparation artisanale, carte scellée et livraison assurée sous 24h à 48h partout en Tunisie."
            )}
          </p>
        </aside>
      </div>
    </div>
  );
}
