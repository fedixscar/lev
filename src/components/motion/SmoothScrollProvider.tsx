"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    const progressBar = document.getElementById("levania-scroll-progress");

    const updateProgress = () => {
      if (!progressBar) return;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      progressBar.style.transform = `scaleX(${progress})`;
    };

    const isDashboard =
      pathname?.startsWith("/admin") || pathname?.startsWith("/reseller");
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isMobileOrTouch =
      window.innerWidth < 1024 ||
      window.matchMedia("(pointer: coarse)").matches ||
      "ontouchstart" in window;

    // On iOS/mobile/touch devices (e.g., iPhone 8 Plus), bypass Lenis so native 60fps momentum scrolling runs untouched
    if (isDashboard || prefersReducedMotion || isMobileOrTouch) {
      let rafPending = 0;
      const onScroll = () => {
        if (rafPending) return;
        rafPending = window.requestAnimationFrame(() => {
          rafPending = 0;
          updateProgress();
        });
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      updateProgress();
      return () => {
        if (rafPending) window.cancelAnimationFrame(rafPending);
        window.removeEventListener("scroll", onScroll);
      };
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    lenis.on("scroll", () => {
      ScrollTrigger.update();
      updateProgress();
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);
    updateProgress();

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
    };
  }, [pathname]);

  return <>{children}</>;
}
