"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, RotateCcw, ShoppingBag } from "lucide-react";
import { getAllProducts } from "@/lib/catalogue";
import { Product, PerfumeAtmosphere } from "@/types";
import { formatTND, cn } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useNotification } from "@/context/NotificationContext";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedProduct } from "@/lib/i18n/catalogueLocale";
import { CAMPAIGN_MEDIA, resolveEditorialProductImage } from "@/lib/editorialMedia";

interface OptionItem {
  label: string;
  value: string;
  desc?: string;
  image?: string;
}

interface QuestionStep {
  id: string;
  question: string;
  subtitle: string;
  visualGrid?: boolean;
  options: OptionItem[];
}

const QUESTIONS_BY_LOCALE: Record<"fr" | "ar" | "en", QuestionStep[]> = {
  fr: [
    {
      id: "atmosphere",
      question: "Quelle atmosphère vous ressemble le plus ?",
      subtitle: "Choisissez le monde visuel qui éveille immédiatement votre instinct.",
      visualGrid: true,
      options: [
        {
          label: "Class",
          value: "CLASS",
          desc: "Marbre veiné, lumière calme et élégance intemporelle",
          image: CAMPAIGN_MEDIA.atmosphereClass,
        },
        {
          label: "Luxe",
          value: "LUXE",
          desc: "Ambre doré, velours noir et prestige souverain",
          image: CAMPAIGN_MEDIA.heroBottle,
        },
        {
          label: "Sauvage",
          value: "SAUVAGE",
          desc: "Orage marin, basalte humide et bois sombres",
          image: CAMPAIGN_MEDIA.atmosphereSauvage,
        },
        {
          label: "Féminine & Sexy",
          value: "FÉMININE & SEXY",
          desc: "Soie bordeaux, pétales de rose et fumée intime",
          image: CAMPAIGN_MEDIA.atmosphereFeminine,
        },
      ],
    },
    {
      id: "family",
      question: "Vers quelles senteurs allez-vous naturellement ?",
      subtitle: "La famille olfactive dominante de votre futur extrait.",
      options: [
        { label: "Ambrée & chaude", value: "Amber", desc: "Ambre solaire, vanille noire, résines douces" },
        { label: "Boisée & profonde", value: "Woody", desc: "Oud, bois d'olivier, cèdre de l'Atlas" },
        { label: "Florale & lumineuse", value: "Floral", desc: "Néroli, fleur d'oranger, rose de Damas" },
        { label: "Agrumes & minérale", value: "Citrus", desc: "Bergamote, petitgrain, mandarine fraîche" },
        { label: "Épicée & cuirée", value: "Spicy", desc: "Safran, poivre noir, cannelle subtile" },
      ],
    },
    {
      id: "intensity",
      question: "Quelle présence souhaitez-vous laisser ?",
      subtitle: "Du sillage de peau intime à l'empreinte magistrale.",
      options: [
        { label: "Discrète", value: "Subtle", desc: "Une signature proche de la peau" },
        { label: "Équilibrée", value: "Balanced", desc: "Présente avec retenue du matin au soir" },
        { label: "Intense", value: "Intense", desc: "Un sillage affirmé qui signe votre passage" },
        { label: "Monumentale", value: "Monumental", desc: "Extrait pur à tenue 18h+" },
      ],
    },
    {
      id: "occasion",
      question: "Quand porterez-vous cette création ?",
      subtitle: "Pour adapter la chaleur et la tenue du parfum.",
      options: [
        { label: "Au quotidien", value: "daily", desc: "Votre signature personnelle de jour" },
        { label: "Soirées & galas", value: "gala", desc: "Réceptions, dîners et grandes occasions" },
        { label: "Rendez-vous", value: "romance", desc: "Charnel, magnétique et enveloppant" },
        { label: "En cadeau", value: "gift", desc: "Dans son écrin cylindrique vert olive" },
      ],
    },
    {
      id: "preferredNote",
      question: "Une matière première qui vous captive ?",
      subtitle: "L'ingrédient qui fait la différence sur votre peau.",
      options: [
        { label: "Safran & ambre doré", value: "safran", desc: "Chaleureux et lumineux" },
        { label: "Bois d'olivier", value: "olive", desc: "Noble, sec et méditerranéen" },
        { label: "Fleur d'oranger & néroli", value: "neroli", desc: "Pur et solaire, cueilli à Nabeul" },
        { label: "Oud & cuir fumé", value: "oud", desc: "Ténébreux et royal" },
        { label: "Carte blanche", value: "any", desc: "Laissez le diagnostic vous surprendre" },
      ],
    },
  ],
  en: [
    {
      id: "atmosphere",
      question: "Which atmosphere reflects you best?",
      subtitle: "Choose the visual world that immediately speaks to your instinct.",
      visualGrid: true,
      options: [
        {
          label: "Class",
          value: "CLASS",
          desc: "Veined marble, calm light and timeless elegance",
          image: CAMPAIGN_MEDIA.atmosphereClass,
        },
        {
          label: "Luxe",
          value: "LUXE",
          desc: "Golden amber, obsidian velvet and sovereign prestige",
          image: CAMPAIGN_MEDIA.heroBottle,
        },
        {
          label: "Sauvage",
          value: "SAUVAGE",
          desc: "Ocean storm, wet basalt and dark woods",
          image: CAMPAIGN_MEDIA.atmosphereSauvage,
        },
        {
          label: "Feminine & Sexy",
          value: "FÉMININE & SEXY",
          desc: "Oxblood silk, rose petals and intimate smoke",
          image: CAMPAIGN_MEDIA.atmosphereFeminine,
        },
      ],
    },
    {
      id: "family",
      question: "Which scent family draws you naturally?",
      subtitle: "The defining olfactory structure of your signature extrait.",
      options: [
        { label: "Amber & Warm", value: "Amber", desc: "Solar amber, dark vanilla, soft resins" },
        { label: "Woody & Deep", value: "Woody", desc: "Oud, olive wood, Atlas cedar" },
        { label: "Floral & Luminous", value: "Floral", desc: "Neroli, orange blossom, Damascus rose" },
        { label: "Citrus & Mineral", value: "Citrus", desc: "Bergamot, petitgrain, fresh mandarin" },
        { label: "Spicy & Leathered", value: "Spicy", desc: "Saffron, black pepper, subtle cinnamon" },
      ],
    },
    {
      id: "intensity",
      question: "What presence do you wish to leave?",
      subtitle: "From an intimate skin scent to a monumental sillage.",
      options: [
        { label: "Subtle", value: "Subtle", desc: "A whisper close to the skin" },
        { label: "Balanced", value: "Balanced", desc: "Composed presence from dawn to dusk" },
        { label: "Intense", value: "Intense", desc: "A confident trail announcing your arrival" },
        { label: "Monumental", value: "Monumental", desc: "Pure extrait lasting 18h+" },
      ],
    },
    {
      id: "occasion",
      question: "When will you wear this creation?",
      subtitle: "To calibrate warmth, projection and longevity.",
      options: [
        { label: "Daily Signature", value: "daily", desc: "Your refined daytime companion" },
        { label: "Evenings & Galas", value: "gala", desc: "Dinners, ceremonies and night air" },
        { label: "Intimate Rendezvous", value: "romance", desc: "Magnetic, enveloping and sensual" },
        { label: "As a Gift", value: "gift", desc: "Sealed in its olive cylindrical tube" },
      ],
    },
    {
      id: "preferredNote",
      question: "Which raw ingredient captivates you?",
      subtitle: "The note that truly defines a fragrance on your skin.",
      options: [
        { label: "Saffron & Golden Amber", value: "safran", desc: "Luminous and warm" },
        { label: "Olive Wood", value: "olive", desc: "Dry, noble and Mediterranean" },
        { label: "Orange Blossom & Neroli", value: "neroli", desc: "Dawn-picked in Nabeul" },
        { label: "Oud & Smoked Leather", value: "oud", desc: "Dark and regal" },
        { label: "Surprise Me", value: "any", desc: "Let the atelier guide your choice" },
      ],
    },
  ],
  ar: [
    {
      id: "atmosphere",
      question: "أي عالم يعكس شخصيتك أكثر؟",
      subtitle: "اختر الأجواء البصرية التي تخاطب حدسك مباشرة.",
      visualGrid: true,
      options: [
        {
          label: "كلاسيك",
          value: "CLASS",
          desc: "رخام فاخر، ضوء هادئ وأناقة خالدة",
          image: CAMPAIGN_MEDIA.atmosphereClass,
        },
        {
          label: "لوكس",
          value: "LUXE",
          desc: "عنبر ذهبي، مخمل أسود وفخامة ملكية",
          image: CAMPAIGN_MEDIA.heroBottle,
        },
        {
          label: "سوفاج",
          value: "SAUVAGE",
          desc: "أمواج عاصفة، حجر البازلت وأخشاب داكنة",
          image: CAMPAIGN_MEDIA.atmosphereSauvage,
        },
        {
          label: "أنوثة وجاذبية",
          value: "FÉMININE & SEXY",
          desc: "حرير قرمزي، بتلات ورد وبخور حميم",
          image: CAMPAIGN_MEDIA.atmosphereFeminine,
        },
      ],
    },
    {
      id: "family",
      question: "إلى أي عائلة عطرية تميل بطبعك؟",
      subtitle: "الطابع العطري المهيمن في خلاصتك القادمة.",
      options: [
        { label: "عنبرية ودافئة", value: "Amber", desc: "عنبر شمسي، فانيليا سوداء، راتنجات" },
        { label: "خشبية وعميقة", value: "Woody", desc: "عود، خشب الزيتون، أرز الأطلس" },
        { label: "زهرية ومضيئة", value: "Floral", desc: "نيرولي، زهر البرتقال، ورد دمشقي" },
        { label: "حمضية ومعدنية", value: "Citrus", desc: "برغموت، بتيتغرين، مندرين طازج" },
        { label: "تابلية وجلدية", value: "Spicy", desc: "زعفران، فلفل أسود، قرفة ناعمة" },
      ],
    },
    {
      id: "intensity",
      question: "ما الحضور الذي ترغب في تركه؟",
      subtitle: "من أثر قريب للبشرة إلى فوحان مهيب.",
      options: [
        { label: "هادئ", value: "Subtle", desc: "توقيع رقيق قريب من البشرة" },
        { label: "متوازن", value: "Balanced", desc: "حضور أنيق طوال اليوم" },
        { label: "قوي", value: "Intense", desc: "أثر واضح يميز حضورك" },
        { label: "أسطوري", value: "Monumental", desc: "خلاصة نقية بثبات يتجاوز 18 ساعة" },
      ],
    },
    {
      id: "occasion",
      question: "متى سترتدي هذا الإبداع؟",
      subtitle: "لضبط دفء وثبات العطر وفق مناسبتك.",
      options: [
        { label: "يوميًا", value: "daily", desc: "توقيعك الشخصي في النهار" },
        { label: "السهرات والمناسبات", value: "gala", desc: "حفلات العشاء والأمسيات الفاخرة" },
        { label: "لقاء خاص", value: "romance", desc: "عطر دافئ وجذاب ومحيط" },
        { label: "كهدية", value: "gift", desc: "في العلبة الأسطوانية بلون الزيتون" },
      ],
    },
    {
      id: "preferredNote",
      question: "ما المادة الأولية التي تأسر حواسك؟",
      subtitle: "المكون الذي يصنع الفارق على بشرتك.",
      options: [
        { label: "زعفران وعنبر ذهبي", value: "safran", desc: "دافئ ومشرق" },
        { label: "خشب الزيتون", value: "olive", desc: "نبيل ومتوسطي أصيل" },
        { label: "زهر البرتقال والنيرولي", value: "neroli", desc: "نقي ومقطوف فجرًا في نابل" },
        { label: "عود وجلد مدخن", value: "oud", desc: "عميق وملكي" },
        { label: "دع الاختيار للدار", value: "any", desc: "اكتشف مفاجأة التشخيص" },
      ],
    },
  ],
};

const FAMILY_LABELS: Record<"fr" | "en" | "ar", Record<string, string>> = {
  fr: {
    amber: "ambrées",
    woody: "boisées",
    floral: "florales",
    citrus: "hespéridées",
    spicy: "épicées",
    fresh: "fraîches",
    oriental: "orientales",
    gourmand: "gourmandes",
  },
  en: {
    amber: "amber",
    woody: "woody",
    floral: "floral",
    citrus: "citrus",
    spicy: "spicy",
    fresh: "fresh",
    oriental: "oriental",
    gourmand: "gourmand",
  },
  ar: {
    amber: "العنبرية",
    woody: "الخشبية",
    floral: "الزهرية",
    citrus: "الحمضية",
    spicy: "التابلية",
    fresh: "المنعشة",
    oriental: "الشرقية",
    gourmand: "الغورماند",
  },
};

const UI_COPY = {
  fr: {
    analyzingTitle: "Composition de votre sélection…",
    analyzingSub: "Analyse de vos affinités parmi les extraits disponibles de l'atelier.",
    majorMatch: "Votre accord majeur",
    affinity: "d'affinité",
    addBtn: "Ajouter",
    viewBtn: "Voir la création",
    othersTitle: "Autres affinités",
    restart: "Recommencer",
    discover: "Découvrir",
    stepLabel: "Étape",
    ofLabel: "sur",
    prev: "Précédent",
    skip: "Passer",
    addedToast: "Ajouté au panier",
    reason: (atm: string, fam: string) =>
      `Accordé à votre univers ${atm.toLowerCase()} et à votre attrait pour les notes ${FAMILY_LABELS.fr[fam.toLowerCase()] || fam.toLowerCase()}.`,
  },
  en: {
    analyzingTitle: "Composing your selection…",
    analyzingSub: "Matching your affinities against live atelier extraits.",
    majorMatch: "Your primary accord",
    affinity: "match",
    addBtn: "Add",
    viewBtn: "View creation",
    othersTitle: "Secondary affinities",
    restart: "Start over",
    discover: "Discover",
    stepLabel: "Step",
    ofLabel: "of",
    prev: "Back",
    skip: "Skip",
    addedToast: "Added to bag",
    reason: (atm: string, fam: string) =>
      `Aligned with your ${atm.toLowerCase()} atmosphere and affinity for ${FAMILY_LABELS.en[fam.toLowerCase()] || fam.toLowerCase()} notes.`,
  },
  ar: {
    analyzingTitle: "جارٍ تكوين اختيارك…",
    analyzingSub: "تحليل تفضيلاتك مقارنة بخلاصات الدار المتوفرة حاليًا.",
    majorMatch: "توافقك الرئيسي",
    affinity: "تطابق",
    addBtn: "إضافة",
    viewBtn: "عرض الإبداع",
    othersTitle: "توافقات أخرى",
    restart: "إعادة التشخيص",
    discover: "اكتشف",
    stepLabel: "الخطوة",
    ofLabel: "من",
    prev: "السابق",
    skip: "تخطي",
    addedToast: "أُضيف إلى السلة",
    reason: (atm: string, fam: string) =>
      `متناغم مع أجوائك (${atm}) وميلك إلى النفحات ${FAMILY_LABELS.ar[fam.toLowerCase()] || fam}.`,
  },
};

interface RecommendedItem {
  product: Product;
  matchScore: number;
  reason: string;
}

export function PerfumeFinder() {
  const { locale } = useLanguage();
  const { addItem } = useCart();
  const { showToast } = useNotification();

  const questions = QUESTIONS_BY_LOCALE[locale] || QUESTIONS_BY_LOCALE.fr;
  const copy = UI_COPY[locale] || UI_COPY.fr;

  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<RecommendedItem[] | null>(null);

  const currentQuestion = questions[stepIdx];
  const progress = ((stepIdx + 1) / questions.length) * 100;

  const computeRecommendations = (finalAnswers: Record<string, string>) => {
    setIsAnalyzing(true);
    setTimeout(() => {
      const products = getAllProducts();
      const scored = products.map((prod) => {
        let score = 68;
        const prodAtm = (prod.atmosphere as PerfumeAtmosphere) || "LUXE";
        if (finalAnswers.atmosphere && prodAtm === finalAnswers.atmosphere) score += 20;
        if (
          finalAnswers.family &&
          prod.fragranceFamily?.toLowerCase() === finalAnswers.family.toLowerCase()
        ) {
          score += 14;
        }
        if (finalAnswers.intensity && prod.intensity === finalAnswers.intensity) score += 8;

        const notesBlob = `${(prod.topNotes || []).join(" ")} ${(prod.heartNotes || []).join(" ")} ${(prod.baseNotes || []).join(" ")}`.toLowerCase();
        if (finalAnswers.preferredNote === "safran" && notesBlob.includes("safran")) score += 10;
        if (finalAnswers.preferredNote === "olive" && notesBlob.includes("oliv")) score += 10;
        if (
          finalAnswers.preferredNote === "neroli" &&
          (notesBlob.includes("neroli") || notesBlob.includes("néroli") || notesBlob.includes("orange"))
        ) {
          score += 10;
        }
        if (finalAnswers.preferredNote === "oud" && notesBlob.includes("oud")) score += 10;

        return {
          product: prod,
          matchScore: Math.min(99, score),
          reason: copy.reason(prodAtm, prod.fragranceFamily || ""),
        };
      });

      scored.sort((a, b) => b.matchScore - a.matchScore);
      setResults(scored.slice(0, 4));
      setIsAnalyzing(false);
    }, 850);
  };

  const handleChoose = (val: string) => {
    const next = { ...answers, [currentQuestion.id]: val };
    setAnswers(next);
    if (stepIdx < questions.length - 1) setStepIdx(stepIdx + 1);
    else computeRecommendations(next);
  };

  const handleAdd = (prod: Product) => {
    const fmt = prod.formats[0];
    const img = resolveEditorialProductImage(prod.images?.main, {
      collectionSlug: prod.collectionSlug,
      atmosphere: prod.atmosphere,
    });
    addItem({
      productId: prod.id,
      productName: prod.name,
      productSlug: prod.slug,
      image: img,
      formatSize: fmt.size,
      unitPriceTND: fmt.priceTND,
      unitPriceMillimes: fmt.priceMillimes || Math.round(fmt.priceTND * 1000),
      quantity: 1,
    });
    showToast(copy.addedToast, `${prod.name}, ${fmt.size}`, "luxury");
  };

  const handleReset = () => {
    setAnswers({});
    setStepIdx(0);
    setResults(null);
  };

  if (isAnalyzing) {
    return (
      <div className="py-32 text-center space-y-6">
        <div className="w-10 h-10 border border-[#C4A46A] border-t-transparent rounded-full animate-spin mx-auto" />
        <h2 className="font-display text-3xl sm:text-4xl font-normal text-[var(--ink-primary)]">
          {copy.analyzingTitle}
        </h2>
        <p className="text-sm text-[var(--ink-muted)] max-w-md mx-auto">
          {copy.analyzingSub}
        </p>
      </div>
    );
  }

  if (results && results.length > 0) {
    const topMatch = results[0];
    const rest = results.slice(1);
    const topProduct = getLocalizedProduct(topMatch.product, locale);
    const topImg = resolveEditorialProductImage(topProduct.images?.main, {
      collectionSlug: topProduct.collectionSlug,
      atmosphere: topProduct.atmosphere,
    });

    return (
      <div className="space-y-20 animate-in fade-in duration-500">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center pb-16 border-b border-[var(--border-hairline)]">
          <div className="lg:col-span-6 relative aspect-[4/5] sm:aspect-[5/4] overflow-hidden bg-[var(--bg-surface)]">
            <Image
              src={topImg}
              alt={topProduct.name}
              fill
              unoptimized={topImg.startsWith("data:")}
              className="object-cover"
            />
          </div>

          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs tracking-[0.14em] text-[var(--accent-brass)]">
              {copy.majorMatch} — {topMatch.matchScore}% {copy.affinity}
            </p>
            <h2 className="font-display text-fluid-display font-normal text-[var(--ink-primary)]">
              {topProduct.name}
            </h2>
            <p className="font-display italic text-xl text-[var(--ink-secondary)]">
              {topProduct.subtitle}
            </p>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed max-w-md">
              {topMatch.reason}
            </p>
            <p className="text-xs text-[var(--ink-secondary)] border-y border-[var(--border-hairline)] py-4">
              {(topProduct.topNotes || []).slice(0, 2).join(", ")} /{" "}
              {(topProduct.heartNotes || []).slice(0, 2).join(", ")} /{" "}
              {(topProduct.baseNotes || []).slice(0, 2).join(", ")}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => handleAdd(topProduct)}
                className="px-8 py-4 luxury-btn-primary cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
                <span>
                  {copy.addBtn} ({formatTND(topProduct.formats[0]?.priceTND || 195)})
                </span>
              </button>
              <Link
                href={`/products/${topProduct.slug}`}
                className="px-7 py-4 luxury-btn-secondary"
              >
                <span>{copy.viewBtn}</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="flex items-end justify-between gap-4">
            <h3 className="font-display text-3xl font-normal text-[var(--ink-primary)]">
              {copy.othersTitle}
            </h3>
            <button
              type="button"
              onClick={handleReset}
              className="atelier-link-underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{copy.restart}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {rest.map(({ product: rawProd, matchScore, reason }) => {
              const p = getLocalizedProduct(rawProd, locale);
              const img = resolveEditorialProductImage(p.images?.main, {
                collectionSlug: p.collectionSlug,
                atmosphere: p.atmosphere,
              });
              return (
                <div key={p.id} className="space-y-4 border-t border-[var(--border-hairline)] pt-6">
                  <div className="relative aspect-[4/3] overflow-hidden bg-[var(--bg-surface)]">
                    <Image
                      src={img}
                      alt={p.name}
                      fill
                      unoptimized={img.startsWith("data:")}
                      className="object-cover"
                    />
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-display text-2xl font-normal">{p.name}</h4>
                    <span className="text-xs text-[var(--accent-brass)] tabular-nums">
                      {matchScore}%
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">{reason}</p>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-sm font-medium tabular-nums">
                      {formatTND(p.formats[0]?.priceTND || 195)}
                    </span>
                    <div className="flex items-center gap-4 text-xs">
                      <Link href={`/products/${p.slug}`} className="underline underline-offset-4">
                        {copy.discover}
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleAdd(p)}
                        className="text-[var(--accent-brass)] font-medium cursor-pointer hover:underline"
                      >
                        {copy.addBtn}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-300">
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
          <span className="tabular-nums">
            {copy.stepLabel} {String(stepIdx + 1).padStart(2, "0")} {copy.ofLabel}{" "}
            {String(questions.length).padStart(2, "0")}
          </span>
          <div className="flex items-center gap-5">
            {stepIdx > 0 && (
              <button
                type="button"
                onClick={() => setStepIdx(stepIdx - 1)}
                className="inline-flex items-center gap-1.5 hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                <span>{copy.prev}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (stepIdx < questions.length - 1) setStepIdx(stepIdx + 1);
                else computeRecommendations(answers);
              }}
              className="hover:text-[var(--ink-primary)] cursor-pointer"
            >
              {copy.skip}
            </button>
          </div>
        </div>
        <div className="w-full h-[1.5px] bg-[var(--border-hairline)] overflow-hidden">
          <div
            className="h-full bg-[#C4A46A] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="max-w-2xl space-y-3">
        <h2 className="font-display text-3xl sm:text-5xl font-normal text-[var(--ink-primary)]">
          {currentQuestion.question}
        </h2>
        <p className="text-sm text-[var(--ink-muted)]">{currentQuestion.subtitle}</p>
      </div>

      {currentQuestion.visualGrid ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {currentQuestion.options.map((opt) => {
            const isSelected = answers[currentQuestion.id] === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleChoose(opt.value)}
                className={cn(
                  "group relative aspect-[3/4] overflow-hidden text-left rtl:text-right border transition-all duration-500 cursor-pointer bg-[#110F0D]",
                  isSelected
                    ? "border-[#C4A46A]"
                    : "border-[var(--border-hairline)] hover:border-[#C4A46A]"
                )}
              >
                {opt.image && (
                  <Image
                    src={opt.image}
                    alt={opt.label}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A09]/92 via-[#0B0A09]/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 space-y-1.5 text-[#F4F0E8]">
                  <p className="font-display text-3xl font-normal">{opt.label}</p>
                  <p className="text-xs text-[#CBC3B6] leading-relaxed">{opt.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
          {currentQuestion.options.map((opt) => {
            const isSelected = answers[currentQuestion.id] === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleChoose(opt.value)}
                className="w-full py-6 px-2 sm:px-4 flex items-center justify-between gap-6 text-left rtl:text-right hover:bg-[var(--bg-surface)] transition-colors cursor-pointer group"
              >
                <div className="space-y-1">
                  <span
                    className={cn(
                      "font-display text-2xl sm:text-3xl font-normal transition-colors block",
                      isSelected
                        ? "text-[var(--accent-brass)]"
                        : "text-[var(--ink-primary)] group-hover:text-[var(--accent-brass)]"
                    )}
                  >
                    {opt.label}
                  </span>
                  {opt.desc && (
                    <span className="text-xs text-[var(--ink-muted)] block">{opt.desc}</span>
                  )}
                </div>
                <ArrowRight
                  className="w-5 h-5 text-[var(--ink-muted)] group-hover:text-[var(--accent-brass)] group-hover:translate-x-1 transition-all shrink-0 rtl:rotate-180"
                  strokeWidth={1.5}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
