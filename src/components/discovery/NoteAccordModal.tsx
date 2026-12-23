"use client";

import React, { useEffect, useCallback } from "react";
import { X, MapPin, Droplets, Clock } from "lucide-react";
import { getOlfactoryNoteDetail, OlfactoryNoteDetail } from "@/lib/olfactoryNotes";
import { useLanguage } from "@/context/LanguageContext";

interface NoteAccordModalProps {
  note: string | null;
  layer: "tête" | "cœur" | "fond" | null;
  onClose: () => void;
}

const LOCALIZED_NOTES: Record<string, Record<"ar" | "en", Partial<OlfactoryNoteDetail>>> = {
  bergamote: {
    ar: {
      name: "برغموت كالابريا",
      family: "حمضيات مشعة",
      origin: "هضاب كالابريا المشمسة، إيطاليا",
      extraction: "عصر ميكانيكي بارد لقشور الثمار الطازجة",
      description: "انطلاقة منعشة فوارة وحمضية تمنح إشراقة شمسية فورية.",
      holdingTime: "1 إلى 2 ساعة في الافتتاحية",
      resonance: "تناغم شمسي وحيوي",
    },
    en: {
      name: "Calabrian Bergamot",
      family: "Luminous Citrus",
      origin: "Sunny plateaus of Calabria, Italy",
      extraction: "Cold mechanical expression of fresh peels",
      description: "A sparkling, zesty burst imparting immediate solar radiance.",
      holdingTime: "1 to 2 hours in head notes",
      resonance: "Solar & Lively Accord",
    },
  },
  "néroli": {
    ar: {
      name: "نيرولي الوطن القبلي النفيس",
      family: "زهري حمضي وعسلي",
      origin: "بساتين نابل العريقة، تونس",
      extraction: "تقطير لطيف ببخار الماء لزهور النارنج المقطوفة فجرًا",
      description: "زهر أبيض ناصع النقاء تداعبه نسائم البحر المتوسط.",
      holdingTime: "2 إلى 3 ساعات",
      resonance: "موجة حريرية نقية",
    },
    en: {
      name: "Precious Cap Bon Neroli",
      family: "Citrus Floral & Honeyed",
      origin: "Centenary groves of Nabeul, Tunisia",
      extraction: "Gentle steam distillation of dawn-harvested bitter orange blossom",
      description: "Pristine white blossom caressed by Mediterranean sea breezes.",
      holdingTime: "2 to 3 hours",
      resonance: "Pure Silken Wave",
    },
  },
  "fleur d'oranger": {
    ar: {
      name: "خلاصة زهر البرتقال",
      family: "زهري أبيض حسي",
      origin: "حوض نابل والوطن القبلي، تونس",
      extraction: "استخلاص نقي ثم تصفية في كحول فاخر",
      description: "قلب دافئ ومحيط يمنح البشرة راحة وجاذبية.",
      holdingTime: "4 إلى 6 ساعات في القلب",
      resonance: "تناغم ذهبي",
    },
    en: {
      name: "Orange Blossom Absolu",
      family: "Sensual White Floral",
      origin: "Nabeul & Cap Bon basin, Tunisia",
      extraction: "Solvent extraction followed by fine alcohol refinement",
      description: "Enveloping and luminous, forming a warm heart accord.",
      holdingTime: "4 to 6 hours in heart",
      resonance: "Golden Harmony",
    },
  },
  rose: {
    ar: {
      name: "ورد دمشقي ملكي",
      family: "زهري خشبي عميق",
      origin: "هضاب دمشق العريقة",
      extraction: "تقطير مزدوج في أوانٍ نحاسية تقليدية",
      description: "بتلات مخملية بنفحات عسلية وتوابل لطيفة.",
      holdingTime: "6 إلى 8 ساعات في القلب",
      resonance: "أثر إمبراطوري فاخر",
    },
    en: {
      name: "Royal Damascus Rose",
      family: "Dark Woody Floral",
      origin: "Damascus plateaus & highlands",
      extraction: "Double distillation in traditional copper alembics",
      description: "Velvety petals tinted with honeyed warmth and soft spice.",
      holdingTime: "6 to 8 hours in heart",
      resonance: "Imperial Sillage",
    },
  },
  oud: {
    ar: {
      name: "عود كمبودي نادر",
      family: "خشبي مدخن مهيب",
      origin: "غابات كمبوديا العتيقة",
      extraction: "تقطير تقليدي طويل لأخشاب العود المعمرة",
      description: "خشب أسطوري بلمسات جلدية وبخورية تمنح حضورًا لا يُنسى.",
      holdingTime: "18+ ساعة في القاعدة",
      resonance: "الموجة الداكنة",
    },
    en: {
      name: "Wild Cambodian Oud",
      family: "Majestic Smoky Woody",
      origin: "Ancient Cambodian forests",
      extraction: "Long-maceration distillation of aged agarwood",
      description: "Resinous wood faceted with leather and dark incense.",
      holdingTime: "18+ hours in base",
      resonance: "Dark Wave Signature",
    },
  },
  ambre: {
    ar: {
      name: "عنبر شمسي دافئ",
      family: "عنبري راتنجي غني",
      origin: "شواطئ البحر الأبيض المتوسط",
      extraction: "نقع وتعتيق بطيء للمواد العنبرية",
      description: "دفء مغناطيسي يندمج مع البشرة لثبات استثنائي.",
      holdingTime: "14 إلى 18 ساعة",
      resonance: "الموجة التوقيع",
    },
    en: {
      name: "Solar Amber",
      family: "Rich Resinous Amber",
      origin: "Mediterranean shores",
      extraction: "Slow infusion and aging of natural amber resins",
      description: "Magnetic radiant warmth merging intimately with the skin.",
      holdingTime: "14 to 18 hours",
      resonance: "Signature Wave",
    },
  },
  safran: {
    ar: {
      name: "زعفران شرقي نقي",
      family: "تابلي دافئ ومذهب",
      origin: "واحات الشرق وحوض المتوسط",
      extraction: "تجفيف يدوي للشعيرات الحمراء",
      description: "الذهب الأحمر الذي يضفي دفئًا ملكيًا ولمسة توابل راقية.",
      holdingTime: "3 إلى 5 ساعات",
      resonance: "بريق شرقي",
    },
    en: {
      name: "Eastern Saffron",
      family: "Warm Golden Spicy",
      origin: "Eastern oases & Mediterranean",
      extraction: "Artisanal hand-drying of red-gold stigmas",
      description: "Red gold imparting regal warmth and dry spice.",
      holdingTime: "3 to 5 hours",
      resonance: "Eastern Radiance",
    },
  },
  olivier: {
    ar: {
      name: "خشب الزيتون المعمر",
      family: "خشبي نبيل وأخضر",
      origin: "الساحل والوطن القبلي، تونس",
      extraction: "استخلاص ميكانيكي لزيوت الخشب",
      description: "تحية لأشجار الزيتون التونسية بقوام خشبي دافئ وأصيل.",
      holdingTime: "10 إلى 14 ساعة",
      resonance: "أصالة تونسية",
    },
    en: {
      name: "Centenary Olive Wood",
      family: "Noble Green Woody",
      origin: "Cap Bon & Sahel, Tunisia",
      extraction: "Mechanical extraction of resinous wood essences",
      description: "A structured, dry, warm wood honoring Tunisian heritage.",
      holdingTime: "10 to 14 hours",
      resonance: "Tunisian Heritage",
    },
  },
  vanille: {
    ar: {
      name: "فانيليا بوربون مدغشقر",
      family: "بلسمي ناعم",
      origin: "مزارع مدغشقر",
      extraction: "استخلاص بطيء لقرون الفانيليا السوداء",
      description: "حلاوة راقية تخفف من حدة الأخشاب.",
      holdingTime: "12 إلى 16 ساعة",
      resonance: "عذوبة حريرية",
    },
    en: {
      name: "Bourbon Vanilla",
      family: "Soft Balsamic",
      origin: "Madagascar plantations",
      extraction: "Slow extraction of mature black vanilla pods",
      description: "Refined darkness tempering woods and heightening allure.",
      holdingTime: "12 to 16 hours",
      resonance: "Silken Depth",
    },
  },
  musc: {
    ar: {
      name: "مسك أبيض نقي",
      family: "مسكي بودري ناعم",
      origin: "مختبرات العطور الراقية",
      extraction: "جزيئات مسكية نقية عالية الثبات",
      description: "إحساس نقي كالحرير تحت الشمس.",
      holdingTime: "14+ ساعة",
      resonance: "صفاء مستدام",
    },
    en: {
      name: "Cotton White Musk",
      family: "Soft Powdery Musky",
      origin: "Haute Parfumerie laboratories",
      extraction: "High-fixation clean musk molecules",
      description: "Linen-clean skin resonance lingering through dusk.",
      holdingTime: "14+ hours",
      resonance: "Enduring Purity",
    },
  },
};

function getLocalizedNoteDetail(
  rawNote: string,
  locale: "fr" | "ar" | "en"
): OlfactoryNoteDetail {
  const base = getOlfactoryNoteDetail(rawNote);
  if (locale === "fr") return base;

  const lower = rawNote.toLowerCase();
  for (const [key, locMap] of Object.entries(LOCALIZED_NOTES)) {
    if (lower.includes(key) && locMap[locale]) {
      return { ...base, ...locMap[locale], name: locMap[locale].name || base.name };
    }
  }

  if (locale === "ar") {
    return {
      ...base,
      family: "توليفة نادرة",
      origin: "مختارات المتوسط والشرق",
      extraction: "تقطير يدوي دقيق",
      description: "مادة أولية اختيرت لبريقها وتناغمها مع تركيبة ليفانيا.",
      holdingTime: "6 إلى 14 ساعة",
      resonance: "تناغم ليفانيا",
    };
  }

  return {
    ...base,
    family: "Rare Haute Parfumerie Accord",
    origin: "Mediterranean & Oriental terroirs",
    extraction: "Precision artisanal distillation",
    description: "Raw essence handpicked for singular radiance and harmonious depth.",
    holdingTime: "6 to 14 hours",
    resonance: "Lévania Harmony",
  };
}

export function NoteAccordModal({ note, layer, onClose }: NoteAccordModalProps) {
  const { t, locale } = useLanguage();

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (note) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [note, handleKeyDown]);

  if (!note) return null;

  const detail = getLocalizedNoteDetail(note, locale);

  const layerLabel =
    layer === "tête"
      ? t("note_modal.head_label", "Note de tête — l'éveil")
      : layer === "cœur"
      ? t("note_modal.heart_label", "Note de cœur — l'âme")
      : layer === "fond"
      ? t("note_modal.base_label", "Note de fond — l'empreinte")
      : t("note_modal.raw_material", "Matière première");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg bg-[#0E0D0B] border border-[#C4A46A]/40 p-8 sm:p-10 text-[#F4F0E8] shadow-2xl space-y-6"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t("aria.close", "Fermer")}
          className="absolute top-5 right-5 p-2 text-[#A49B8F] hover:text-[#F4F0E8] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" strokeWidth={1.5} />
        </button>

        <header className="space-y-2 pr-8 rtl:pr-0 rtl:pl-8">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#C4A46A]">
            {layerLabel}
          </p>
          <h3 id="note-modal-title" className="font-display text-3xl sm:text-4xl font-normal">
            {detail.name}
          </h3>
          <p className="text-xs text-[#A49B8F]">{detail.family}</p>
        </header>

        <p className="text-sm text-[#CBC3B6] leading-relaxed border-y border-white/10 py-5">
          {detail.description}
        </p>

        <dl className="space-y-4 text-sm">
          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-[#C4A46A] shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <dt className="text-[10px] uppercase tracking-[0.14em] text-[#A49B8F]">
                {t("note_modal.origin", "Terroir d'origine")}
              </dt>
              <dd className="text-[#F4F0E8]">{detail.origin}</dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Droplets className="w-4 h-4 text-[#C4A46A] shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <dt className="text-[10px] uppercase tracking-[0.14em] text-[#A49B8F]">
                {t("note_modal.extraction", "Extraction")}
              </dt>
              <dd className="text-[#F4F0E8]">{detail.extraction}</dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="w-4 h-4 text-[#C4A46A] shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <dt className="text-[10px] uppercase tracking-[0.14em] text-[#A49B8F]">
                {t("note_modal.holding_time", "Tenue active")}
              </dt>
              <dd className="text-[#F4F0E8]">
                {detail.holdingTime} — {detail.resonance}
              </dd>
            </div>
          </div>
        </dl>

        <footer className="pt-4 border-t border-white/10 flex items-center justify-between">
          <span className="text-[11px] text-[#A49B8F] italic">
            {t("note_modal.house_seal", "Maison Lévania — Nabeul")}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 border border-white/25 hover:border-[#C4A46A] text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer"
          >
            {t("note_modal.close", "Fermer")}
          </button>
        </footer>
      </div>
    </div>
  );
}
