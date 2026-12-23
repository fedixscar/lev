"use client";

import React from "react";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { WheelOfChance } from "@/components/wheel/WheelOfChance";
import { useLanguage } from "@/context/LanguageContext";

export default function LuckPage() {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen flex flex-col bg-[#0B0A09] text-[#F4F0E8]">
      <Navbar />

      <main className="flex-1 pt-32 sm:pt-40 pb-24">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl pb-10 mb-14 border-b border-[rgba(244,240,232,0.12)] space-y-3">
            <p className="text-xs tracking-[0.14em] text-[#C4A46A]">
              {t("wheel.tag", "Sanctuaire des privilèges")}
            </p>
            <h1 className="font-display text-fluid-display font-normal text-[#F4F0E8]">
              {t("wheel.title", "La Roue du Destin")}
            </h1>
            <p className="text-sm sm:text-base text-[#A49B8F] leading-relaxed font-light">
              {t(
                "wheel.subtitle",
                "Chaque commande crédite 1 Luck par tranche de 10 TND. Actionnez le cadran pour révéler votre privilège selon votre palier."
              )}
            </p>
          </div>

          <WheelOfChance />
        </div>
      </main>

      <Footer />
    </div>
  );
}
