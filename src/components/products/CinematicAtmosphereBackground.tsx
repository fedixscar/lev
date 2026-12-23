"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { PerfumeAtmosphere, ProductVideoConfig } from "@/types";
import { getProductEffectiveVideo } from "@/lib/atmosphere";
import { Volume2, VolumeX } from "lucide-react";

interface CinematicAtmosphereBackgroundProps {
  atmosphere?: PerfumeAtmosphere;
  videoUrl?: string;
  videoConfig?: ProductVideoConfig;
  posterImage?: string;
  productName?: string;
  enableScrollParallax?: boolean;
}

export function CinematicAtmosphereBackground({
  atmosphere = "LUXE",
  videoUrl,
  videoConfig,
  posterImage,
  productName,
}: CinematicAtmosphereBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posterLayerRef = useRef<HTMLDivElement>(null);

  const [videoError, setVideoError] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const resolved = getProductEffectiveVideo({
    atmosphere,
    videoUrl,
    videoConfig,
  });

  const config = resolved.config;
  const overlayDarkness = videoConfig?.overlayDarkness ?? 0.58;
  const videoOpacity = videoConfig?.opacity ?? 1.0;
  const effectivePoster = config.defaultPosterUrl || posterImage || "/brand/campaign-hero-bottle.jpg";
  const hasPlayableVideo = Boolean(resolved.videoUrl) && !videoError;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !resolved.videoUrl) return;
    setVideoError(false);
    video.muted = true;
    video.play().catch(() => {
      // Autoplay blocked; campaign poster + shader remain active
    });
  }, [resolved.videoUrl]);

  // Procedural Atmospheric Shader Layer (rain/lightning, rising gold dust, light shafts, silk petals)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Skip heavy full-screen fixed canvas loop on mobile/touch (e.g. iPhone 8 Plus Safari)
    if (window.innerWidth < 1024 || window.matchMedia("(pointer: coarse)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const style = config.animationStyle;
    const count =
      style === "storm" ? 85 : style === "stardust" ? 50 : style === "sensual" ? 28 : 22;

    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size:
        style === "sensual"
          ? 5 + Math.random() * 8
          : style === "stardust"
          ? 1 + Math.random() * 2.6
          : style === "storm"
          ? 1 + Math.random() * 1.8
          : 1 + Math.random() * 1.5,
      speedX:
        style === "storm"
          ? 1.8 + Math.random() * 2.2
          : style === "sensual"
          ? -0.6 + Math.random() * 1.2
          : (Math.random() - 0.5) * 0.35,
      speedY:
        style === "storm"
          ? 9 + Math.random() * 11
          : style === "stardust"
          ? -(0.22 + Math.random() * 0.55)
          : style === "sensual"
          ? 0.35 + Math.random() * 0.9
          : 0.15 + Math.random() * 0.3,
      opacity: 0.18 + Math.random() * 0.55,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.025,
    }));

    let lightningAlpha = 0;
    let nextLightning = Date.now() + 3600 + Math.random() * 5200;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (style === "storm") {
        const now = Date.now();
        if (now > nextLightning) {
          lightningAlpha = 0.28;
          nextLightning = now + 4500 + Math.random() * 6500;
        }
        if (lightningAlpha > 0) {
          ctx.fillStyle = `rgba(186, 220, 245, ${lightningAlpha})`;
          ctx.fillRect(0, 0, width, height);
          lightningAlpha -= 0.025;
        }
      }

      if (style === "architectural") {
        const sweep = (Date.now() * 0.00018) % 1;
        const gx = width * (0.2 + sweep * 0.6);
        const grad = ctx.createLinearGradient(gx - 220, 0, gx + 220, height);
        grad.addColorStop(0, "rgba(244,240,232,0)");
        grad.addColorStop(0.5, "rgba(244,240,232,0.06)");
        grad.addColorStop(1, "rgba(244,240,232,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      for (const p of particles) {
        p.x += p.speedX;
        p.y += p.speedY;
        p.rotation += p.rotationSpeed;

        if (p.y > height + 24) {
          p.y = -20;
          p.x = Math.random() * width;
        }
        if (p.y < -24) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }
        if (p.x > width + 24) p.x = -20;
        if (p.x < -24) p.x = width + 20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (style === "storm") {
          ctx.strokeStyle = `rgba(180, 212, 236, ${p.opacity * 0.5})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(3, 14);
          ctx.stroke();
        } else if (style === "sensual") {
          ctx.fillStyle = `rgba(182, 48, 76, ${p.opacity * 0.72})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (style === "stardust") {
          ctx.fillStyle = `rgba(222, 198, 148, ${p.opacity * 0.75})`;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(244, 240, 232, ${p.opacity * 0.25})`;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, [config.animationStyle]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.innerWidth < 1024 || window.matchMedia("(pointer: coarse)").matches) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (posterLayerRef.current) {
          const y = Math.min(window.scrollY * 0.08, 110);
          const s = 1.04 + Math.min(window.scrollY / 6000, 0.08);
          posterLayerRef.current.style.transform = `translate3d(0, ${y}px, 0) scale(${s})`;
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 w-full h-full overflow-hidden pointer-events-none select-none z-0"
      style={{ backgroundColor: config.palette.background }}
    >
      {/* Bespoke Campaign Poster Backdrop with smooth scroll-linked parallax drift */}
      <div
        ref={posterLayerRef}
        className="absolute inset-0 transition-opacity duration-1000 will-change-transform"
        style={{ opacity: videoOpacity * 0.58, transform: "scale(1.04)" }}
      >
        <Image
          src={effectivePoster}
          alt={productName || config.name}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>

      {/* Priority 1: Admin-uploaded custom product video */}
      {hasPlayableVideo && (
        <video
          ref={videoRef}
          src={resolved.videoUrl}
          autoPlay
          loop
          muted={isMuted}
          playsInline
          onError={() => setVideoError(true)}
          className="absolute inset-0 w-full h-full"
          style={{
            objectFit: videoConfig?.displayMode === "contain" ? "contain" : "cover",
            objectPosition: videoConfig?.positioning || "center",
            opacity: videoOpacity,
          }}
        />
      )}

      {/* Atmospheric Particle / Shader Layer (desktop only for silky iOS scroll) */}
      <canvas ref={canvasRef} className="hidden lg:block absolute inset-0 w-full h-full" />

      {/* Readability Veil */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, rgba(11,10,9,${Math.min(0.88, overlayDarkness + 0.16)}) 0%, rgba(11,10,9,${overlayDarkness}) 50%, rgba(11,10,9,0.92) 100%)`,
        }}
      />

      {/* Audio Toggle strictly when custom video is active */}
      {hasPlayableVideo && (
        <button
          type="button"
          onClick={() => {
            if (!videoRef.current) return;
            const next = !isMuted;
            videoRef.current.muted = next;
            setIsMuted(next);
          }}
          className="pointer-events-auto fixed bottom-6 left-20 sm:left-36 z-30 p-2.5 bg-black/55 border border-[rgba(244,240,232,0.2)] text-[#F4F0E8] hover:border-[#C4A46A] transition-colors cursor-pointer backdrop-blur-md"
          aria-label={isMuted ? "Activer le son" : "Couper le son"}
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      )}
    </div>
  );
}
