"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { getActiveEvent, SeasonalEvent, EVENTS_UPDATED_EVENT } from "@/lib/events";
import { useCart } from "@/context/CartContext";
import { X, Copy, Check } from "lucide-react";

interface Particle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  opacity: number;
  swaySpeed: number;
  swayOffset: number;
  rotation?: number;
  rotationSpeed?: number;
  color?: string;
}

export function GlobalEventOverlay() {
  const pathname = usePathname();
  const [activeEvent, setActiveEvent] = useState<SeasonalEvent | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [appliedToast, setAppliedToast] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bannerRef = useRef<HTMLElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const { applyCoupon } = useCart();

  const isDashboard =
    pathname?.startsWith("/admin") || pathname?.startsWith("/reseller");

  useEffect(() => {
    const updateEvent = () => setActiveEvent(getActiveEvent());
    updateEvent();

    const handleStorage = (e: StorageEvent) => {
      if (e.key === "levania_seasonal_events") updateEvent();
    };

    window.addEventListener(EVENTS_UPDATED_EVENT, updateEvent);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(EVENTS_UPDATED_EVENT, updateEvent);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const showBanner = Boolean(activeEvent?.showTopBanner && !bannerDismissed && !isDashboard);

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (!showBanner || !bannerRef.current) {
      root.style.setProperty("--banner-offset", "0px");
      return;
    }

    const updateHeight = () => {
      if (bannerRef.current) {
        root.style.setProperty("--banner-offset", `${bannerRef.current.offsetHeight}px`);
      }
    };

    updateHeight();
    const ro = new ResizeObserver(updateHeight);
    ro.observe(bannerRef.current);

    return () => {
      ro.disconnect();
      root.style.setProperty("--banner-offset", "0px");
    };
  }, [showBanner]);

  useEffect(() => {
    if (!activeEvent || activeEvent.visualEffect === "none" || isDashboard) {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobileOrTouch =
      typeof window !== "undefined" &&
      (window.innerWidth < 1024 ||
        window.matchMedia("(pointer: coarse)").matches ||
        "ontouchstart" in window);
    // Skip full-screen fixed particle canvas on mobile/touch devices to keep scrolling silky at 60fps
    if (prefersReduced || isMobileOrTouch) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const multiplier =
      activeEvent.effectIntensity === "festive"
        ? 0.9
        : activeEvent.effectIntensity === "subtle"
        ? 0.4
        : 0.65;
    const baseCount = width < 768 ? 18 : 36;
    const particleCount = Math.floor(baseCount * multiplier);

    const particles: Particle[] = [];
    for (let i = 0; i < particleCount; i++) {
      if (activeEvent.visualEffect === "snow") {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 2.0 + 0.8,
          speedY: Math.random() * 0.8 + 0.35,
          speedX: Math.random() * 0.35 - 0.175,
          opacity: Math.random() * 0.35 + 0.15,
          swaySpeed: Math.random() * 0.015 + 0.006,
          swayOffset: Math.random() * Math.PI * 2,
        });
      } else if (activeEvent.visualEffect === "petals") {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 2.8 + 1.6,
          speedY: Math.random() * 0.65 + 0.3,
          speedX: Math.random() * 0.5 - 0.25,
          opacity: Math.random() * 0.36 + 0.18,
          swaySpeed: Math.random() * 0.02 + 0.008,
          swayOffset: Math.random() * Math.PI * 2,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.03,
          color: Math.random() > 0.4 ? "rgba(155, 45, 70, " : "rgba(218, 178, 185, ",
        });
      } else if (activeEvent.visualEffect === "stardust") {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 1.8 + 0.7,
          speedY: Math.random() * 0.45 + 0.2,
          speedX: Math.random() * 0.3 - 0.15,
          opacity: Math.random() * 0.45 + 0.15,
          swaySpeed: Math.random() * 0.025 + 0.012,
          swayOffset: Math.random() * Math.PI * 2,
          color: Math.random() > 0.5 ? "rgba(196, 164, 106, " : "rgba(222, 198, 148, ",
        });
      }
    }

    let isDocumentVisible = !document.hidden;
    const handleVisibilityChange = () => {
      isDocumentVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const render = () => {
      if (!isDocumentVisible) {
        animationFrameRef.current = requestAnimationFrame(render);
        return;
      }

      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.swayOffset += p.swaySpeed;
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.swayOffset) * 0.45;
        if (p.y > height + 10) {
          p.y = -10;
          p.x = Math.random() * width;
        }
        if (p.x > width + 10) p.x = -10;
        if (p.x < -10) p.x = width + 10;

        if (activeEvent.visualEffect === "snow") {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(244, 240, 232, ${p.opacity})`;
          ctx.fill();
        } else if (activeEvent.visualEffect === "petals") {
          ctx.save();
          ctx.translate(p.x, p.y);
          if (p.rotation !== undefined) {
            p.rotation += p.rotationSpeed || 0.01;
            ctx.rotate(p.rotation);
          }
          ctx.beginPath();
          ctx.ellipse(0, 0, p.radius, p.radius * 0.5, 0, 0, Math.PI * 2);
          ctx.fillStyle = `${p.color || "rgba(155, 45, 70, "}${p.opacity})`;
          ctx.fill();
          ctx.restore();
        } else if (activeEvent.visualEffect === "stardust") {
          ctx.save();
          ctx.translate(p.x, p.y);
          const alpha = p.opacity * (0.55 + 0.45 * Math.sin(p.swayOffset * 2));
          ctx.fillStyle = `${p.color || "rgba(196, 164, 106, "}${alpha})`;
          ctx.beginPath();
          ctx.moveTo(0, -p.radius * 1.3);
          ctx.lineTo(p.radius * 0.35, 0);
          ctx.lineTo(0, p.radius * 1.3);
          ctx.lineTo(-p.radius * 0.35, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();
    return () => {
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [activeEvent, isDashboard]);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleApplyCoupon = (code: string) => {
    const res = applyCoupon(code);
    if (res.valid) {
      setAppliedToast(true);
      setTimeout(() => setAppliedToast(false), 3000);
    }
  };

  if (!activeEvent || isDashboard) return null;

  return (
    <>
      {activeEvent.visualEffect !== "none" && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="hidden lg:block fixed inset-0 pointer-events-none z-[35] select-none"
        />
      )}

      {showBanner && (
        <aside
          ref={bannerRef}
          role="region"
          aria-label="Annonce événementielle"
          className="fixed top-0 left-0 right-0 z-50 w-full bg-[#3A101A] text-[#F4F0E8] border-b border-[#C4A46A]/30"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-9 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <span className="hidden sm:inline text-[10px] uppercase tracking-[0.18em] text-[#DEC694] shrink-0">
                {activeEvent.badgeText}
              </span>
              <p className="truncate text-[#F4F0E8]">
                <span className="font-medium">{activeEvent.title}</span>
                {activeEvent.discountHighlight && (
                  <span className="hidden lg:inline text-[#D6C5C9] ml-2">
                    — {activeEvent.discountHighlight}
                  </span>
                )}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {activeEvent.promoCode && (
                <div className="flex items-center gap-1.5 border border-white/20 px-2 py-0.5">
                  <span className="font-mono tracking-[0.1em] text-[#DEC694] text-[10px] sm:text-[11px]">
                    {activeEvent.promoCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(activeEvent.promoCode!)}
                    title="Copier le code"
                    aria-label="Copier le code promotionnel"
                    className="p-0.5 text-[#E5D7DA] hover:text-[#F4F0E8] transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <Check className="w-3 h-3 text-[#DEC694]" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyCoupon(activeEvent.promoCode!)}
                    className="hidden sm:inline text-[10px] uppercase tracking-[0.12em] text-[#F4F0E8] underline underline-offset-2 hover:text-[#DEC694] transition-colors cursor-pointer"
                  >
                    Appliquer
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                aria-label="Fermer la bannière"
                className="p-1 text-[#D6C5C9] hover:text-[#F4F0E8] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {appliedToast && (
            <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 bg-[#0E0D0B] text-[#F4F0E8] border border-[#C4A46A]/50 px-4 py-2 text-xs shadow-xl whitespace-nowrap">
              Privilège <strong>{activeEvent.promoCode}</strong> appliqué au panier.
            </div>
          )}
        </aside>
      )}
    </>
  );
}
