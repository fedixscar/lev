"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const CHAPTERS = [
  { id: "hero", label: "Ouverture" },
  { id: "atelier", label: "Atelier" },
  { id: "ondes", label: "Ondes" },
  { id: "savoir-faire", label: "Savoir-faire" },
  { id: "best-sellers", label: "Créations" },
  { id: "pyramide", label: "Pyramide" },
  { id: "coffrets", label: "Coffrets" },
  { id: "roue", label: "La Roue" },
];

export function EditorialChapterRail() {
  const [activeId, setActiveId] = useState("hero");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 180);
      const viewportMid = window.innerHeight * 0.45;
      let matched = "hero";
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= viewportMid) {
          matched = ch.id;
        }
      }
      setActiveId(matched);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const jump = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <nav
      aria-label="Chapitres de la page"
      className={cn(
        "hidden xl:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3 transition-opacity duration-500",
        visible ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      )}
    >
      {CHAPTERS.map((ch) => {
        const isActive = activeId === ch.id;
        return (
          <button
            key={ch.id}
            type="button"
            onClick={() => jump(ch.id)}
            aria-label={ch.label}
            aria-current={isActive ? "location" : undefined}
            className="group flex items-center gap-2.5 cursor-pointer py-0.5"
          >
            <span
              className={cn(
                "text-[9px] uppercase tracking-[0.18em] px-2 py-0.5 bg-[#0B0A09]/70 backdrop-blur-md border border-white/10 text-[#F4F0E8] transition-all duration-300",
                isActive
                  ? "opacity-100 translate-x-0"
                  : "opacity-0 translate-x-1 group-hover:opacity-90 group-hover:translate-x-0"
              )}
            >
              {ch.label}
            </span>
            <span
              className={cn(
                "block rounded-full transition-all duration-300",
                isActive
                  ? "w-2 h-2 bg-[#C4A46A] shadow-[0_0_10px_rgba(196,164,106,0.65)]"
                  : "w-1.5 h-1.5 bg-[var(--ink-muted)]/55 group-hover:bg-[#DEC694]"
              )}
            />
          </button>
        );
      })}
    </nav>
  );
}
