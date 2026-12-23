"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CAMPAIGN_MEDIA } from "@/lib/editorialMedia";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface PyramidAct {
  id: "head" | "heart" | "base";
  num: string;
  label: string;
  timeframe: string;
  title: string;
  description: string;
  ingredients: { name: string; origin: string; role: string }[];
}

const ACTS_BY_LOCALE: Record<"fr" | "en" | "ar", PyramidAct[]> = {
  fr: [
    {
      id: "head",
      num: "01",
      label: "Notes de tête",
      timeframe: "0 à 30 minutes",
      title: "L'éclat premier",
      description:
        "La première respiration au contact de la peau. Hespéridée, incisive et lumineuse, elle ouvre le sillage avec netteté.",
      ingredients: [
        { name: "Néroli distillé", origin: "Nabeul", role: "Clarté florale vive" },
        { name: "Bergamote", origin: "Calabre", role: "Zeste solaire" },
        { name: "Safran pur", origin: "Orient", role: "Vibration dorée" },
      ],
    },
    {
      id: "heart",
      num: "02",
      label: "Notes de cœur",
      timeframe: "30 min à 4 heures",
      title: "La signature vivante",
      description:
        "L'architecture intime de la composition. Réchauffées par la peau, les matières nobles affirment leur texture et leur caractère.",
      ingredients: [
        { name: "Bois d'olivier", origin: "Cap Bon", role: "Structure boisée" },
        { name: "Rose Centifolia", origin: "Damas", role: "Profondeur veloutée" },
        { name: "Fleur d'oranger", origin: "Tunisie", role: "Chaleur solaire" },
      ],
    },
    {
      id: "base",
      num: "03",
      label: "Notes de fond",
      timeframe: "4h à 18 heures+",
      title: "La persistance",
      description:
        "L'empreinte finale façonnée par quatre-vingt-dix jours de macération. Dense, enveloppante et fidèle jusqu'au lendemain.",
      ingredients: [
        { name: "Oud résineux", origin: "Orient rare", role: "Intensité fumée" },
        { name: "Ambre gris", origin: "Méditerranée", role: "Tenue prolongée" },
        { name: "Vanille Bourbon", origin: "Madagascar", role: "Rondeur sombre" },
      ],
    },
  ],
  en: [
    {
      id: "head",
      num: "01",
      label: "Top notes",
      timeframe: "0 to 30 minutes",
      title: "The first spark",
      description:
        "The initial breath on skin. Zesty, luminous and crisp, opening the trail with architectural clarity.",
      ingredients: [
        { name: "Distilled Neroli", origin: "Nabeul", role: "Crisp floral brightness" },
        { name: "Bergamot", origin: "Calabria", role: "Solar peel lift" },
        { name: "Pure Saffron", origin: "Orient", role: "Golden warmth" },
      ],
    },
    {
      id: "heart",
      num: "02",
      label: "Heart notes",
      timeframe: "30 min to 4 hours",
      title: "The living signature",
      description:
        "The core architecture of the composition. Warmed by skin, raw botanicals reveal their texture and poise.",
      ingredients: [
        { name: "Olive Wood", origin: "Cap Bon", role: "Woody backbone" },
        { name: "Centifolia Rose", origin: "Damascus", role: "Velvet depth" },
        { name: "Orange Blossom", origin: "Tunisia", role: "Radiant glow" },
      ],
    },
    {
      id: "base",
      num: "03",
      label: "Base notes",
      timeframe: "4h to 18+ hours",
      title: "The lasting imprint",
      description:
        "Shaped by ninety days of cold maceration. Resinous, enveloping and unmistakably present through dawn.",
      ingredients: [
        { name: "Resinous Oud", origin: "Rare East", role: "Smoky authority" },
        { name: "Ambergris", origin: "Mediterranean", role: "Extended hold" },
        { name: "Bourbon Vanilla", origin: "Madagascar", role: "Dark roundness" },
      ],
    },
  ],
  ar: [
    {
      id: "head",
      num: "01",
      label: "نفحات القمة",
      timeframe: "0 إلى 30 دقيقة",
      title: "البريق الأول",
      description: "أول نفس على البشرة. مشرقة ومنعشة، تفتح الأثر العطري بوضوح راقٍ.",
      ingredients: [
        { name: "نيرولي مقطر", origin: "نابل", role: "إشراقة زهرية" },
        { name: "برغموت", origin: "كالابريا", role: "حيوية شمسية" },
        { name: "زعفران نقي", origin: "الشرق", role: "دفء ذهبي" },
      ],
    },
    {
      id: "heart",
      num: "02",
      label: "نفحات القلب",
      timeframe: "30 د إلى 4 ساعات",
      title: "التوقيع الحي",
      description: "بنية العطر الحميمة حيث تكشف المواد النبيلة عن ملمسها وشخصيتها.",
      ingredients: [
        { name: "خشب الزيتون", origin: "الوطن القبلي", role: "عمود خشبي" },
        { name: "ورد دمشقي", origin: "دمشق", role: "عمق مخملي" },
        { name: "زهر البرتقال", origin: "تونس", role: "وهج متوسطي" },
      ],
    },
    {
      id: "base",
      num: "03",
      label: "نفحات القاعدة",
      timeframe: "4 إلى 18+ ساعة",
      title: "الأثر الخالد",
      description: "بصمة الختام بعد 90 يومًا من التعتيق. كثيفة ومحيطة وثابتة حتى الصباح.",
      ingredients: [
        { name: "عود نادر", origin: "الشرق", role: "فخامة مدخنة" },
        { name: "عنبر", origin: "المتوسط", role: "ثبات طويل" },
        { name: "فانيليا بوربون", origin: "مدغشقر", role: "استدارة دافئة" },
      ],
    },
  ],
};

export function OlfactoryPyramidStage() {
  const { t, locale } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const acts = ACTS_BY_LOCALE[locale] || ACTS_BY_LOCALE.fr;
  const [activeId, setActiveId] = useState<"head" | "heart" | "base">("heart");
  const activeAct = acts.find((a) => a.id === activeId) || acts[1];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const bg = sectionRef.current?.querySelector(".pyramid-parallax");
      if (bg && sectionRef.current) {
        gsap.fromTo(
          bg,
          { yPercent: -8, scale: 1.15 },
          {
            yPercent: 8,
            scale: 1.15,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.7,
            },
          }
        );
      }
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      id="pyramide"
      ref={sectionRef}
      className="relative w-full bg-[#0B0A09] text-[#F4F0E8] py-24 sm:py-32 overflow-hidden border-t border-[rgba(244,240,232,0.1)]"
    >
      {/* Full-bleed dark macro raw ingredients background with parallax + mood aura */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="pyramid-parallax relative w-full h-full">
          <Image
            src={CAMPAIGN_MEDIA.notesIngredients}
            alt="Oud, safran, fleur de néroli et ambre doré sur ardoise"
            fill
            sizes="100vw"
            className="object-cover opacity-35"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 transition-opacity duration-1000 pointer-events-none"
          style={{
            background:
              activeId === "head"
                ? "radial-gradient(circle at 75% 45%, rgba(222,198,148,0.22) 0%, transparent 58%)"
                : activeId === "heart"
                ? "radial-gradient(circle at 75% 45%, rgba(163,55,78,0.22) 0%, transparent 58%)"
                : "radial-gradient(circle at 75% 45%, rgba(148,118,64,0.26) 0%, transparent 58%)",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0A09] via-[#0B0A09]/85 to-[#0B0A09]/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A09] via-transparent to-[#0B0A09]/70" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
          {/* Left: Title & Sequential 3-Act Selector */}
          <div className="lg:col-span-5 space-y-10 reveal-section">
            <div className="space-y-4">
              <p className="text-xs tracking-[0.14em] text-[#C4A46A]">
                {t("pyramid.tag", "Architecture olfactive")}
              </p>
              <h2 className="font-display text-fluid-section font-normal text-[#F4F0E8]">
                {t("pyramid.title", "Évolution en trois temps.")}
              </h2>
            </div>

            <div className="divide-y divide-[rgba(244,240,232,0.14)] border-y border-[rgba(244,240,232,0.14)]">
              {acts.map((act) => {
                const isSelected = act.id === activeId;
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => setActiveId(act.id)}
                    className={cn(
                      "w-full py-5 flex items-baseline justify-between gap-4 text-left rtl:text-right transition-colors duration-300 cursor-pointer group",
                      isSelected ? "text-[#F4F0E8]" : "text-[#8E867C] hover:text-[#CBC3B6]"
                    )}
                  >
                    <div className="flex items-baseline gap-5">
                      <span
                        className={cn(
                          "text-xs tabular-nums transition-colors",
                          isSelected ? "text-[#C4A46A]" : "opacity-50"
                        )}
                      >
                        {act.num}
                      </span>
                      <span className="font-display text-2xl sm:text-3xl font-normal">
                        {act.label}
                      </span>
                    </div>
                    <span className="text-xs shrink-0 hidden sm:inline">
                      {act.timeframe}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Active Act Content */}
          <div
            key={`${locale}-${activeAct.id}`}
            className="lg:col-span-6 lg:col-start-7 space-y-10 lg:pt-14 animate-in fade-in duration-300"
          >
            <div className="space-y-4">
              <p className="text-xs text-[#C4A46A] tracking-[0.08em]">
                {activeAct.timeframe}
              </p>
              <h3 className="font-display text-3xl sm:text-4xl font-normal text-[#F4F0E8]">
                {activeAct.title}
              </h3>
              <p className="text-[15px] text-[#CBC3B6] leading-relaxed max-w-lg font-light">
                {activeAct.description}
              </p>

              {/* Chronological Persistence Hairline Timeline */}
              <div className="pt-2 space-y-2 max-w-md">
                <div className="w-full h-[1.5px] bg-white/15 overflow-hidden">
                  <div
                    className="h-full bg-[#C4A46A] transition-all duration-700 ease-out"
                    style={{
                      width:
                        activeId === "head" ? "26%" : activeId === "heart" ? "62%" : "100%",
                    }}
                  />
                </div>
                <div className="flex justify-between text-[10px] uppercase tracking-[0.14em] text-[#8E867C] tabular-nums">
                  <span>0 min</span>
                  <span>4h</span>
                  <span>18h+</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-[rgba(244,240,232,0.14)] pt-8">
              {activeAct.ingredients.map((ing) => (
                <div key={ing.name} className="space-y-1.5">
                  <p className="font-display text-xl text-[#F4F0E8]">{ing.name}</p>
                  <p className="text-xs text-[#C4A46A]">{ing.origin}</p>
                  <p className="text-xs text-[#A49B8F] leading-relaxed">{ing.role}</p>
                </div>
              ))}
            </div>

            <div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2.5 text-xs tracking-[0.06em] font-medium text-[#F4F0E8] border-b border-[#C4A46A] pb-1 hover:text-[#DEC694] transition-colors"
              >
                <span>{t("pyramid.cta", "Explorer les créations")}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
