"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface LevaniaLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "full" | "emblem-only" | "wordmark-only";
  href?: string;
  tone?: "default" | "light";
}

export function LevaniaLogo({
  className,
  size = "md",
  variant = "full",
  href = "/",
  tone = "default",
}: LevaniaLogoProps) {
  const sizeMap = {
    sm: {
      emblem: 28,
      emblemClass: "w-7 h-7",
      text: "text-base tracking-[0.2em]",
      sub: "text-[8px] tracking-[0.32em]",
    },
    md: {
      emblem: 34,
      emblemClass: "w-7 h-7 sm:w-[34px] sm:h-[34px]",
      text: "text-[15px] tracking-[0.15em] sm:text-xl sm:tracking-[0.24em]",
      sub: "text-[7px] tracking-[0.26em] sm:text-[8.5px] sm:tracking-[0.38em]",
    },
    lg: {
      emblem: 48,
      emblemClass: "w-11 h-11 sm:w-12 sm:h-12",
      text: "text-2xl tracking-[0.24em]",
      sub: "text-[9.5px] tracking-[0.38em]",
    },
    xl: {
      emblem: 72,
      emblemClass: "w-16 h-16 sm:w-[72px] sm:h-[72px]",
      text: "text-4xl tracking-[0.26em]",
      sub: "text-[11px] tracking-[0.42em]",
    },
  };

  const config = sizeMap[size];

  const content = (
    <div className={cn("inline-flex items-center gap-2 sm:gap-3 group shrink-0", className)}>
      {variant !== "wordmark-only" && (
        <div
          className={cn(
            "relative rounded-full overflow-hidden border transition-colors duration-300 bg-[#F4F0E8] shrink-0",
            config.emblemClass,
            tone === "light"
              ? "border-[#C4A46A]/45"
              : "border-[var(--border-brass)]"
          )}
        >
          <Image
            src="/brand/logo-emblem.jpg"
            alt="Sceau Lévania"
            width={config.emblem}
            height={config.emblem}
            className="w-full h-full object-cover"
            priority={size === "md" || size === "lg" || size === "xl"}
          />
        </div>
      )}

      {variant !== "emblem-only" && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              "font-display font-normal uppercase transition-colors duration-300",
              tone === "light"
                ? "text-[#F4F0E8] group-hover:text-[#DEC694]"
                : "text-[var(--ink-primary)] group-hover:text-[var(--accent-brass)]",
              config.text
            )}
          >
            Lévania
          </span>
          <span
            className={cn(
              "font-sans font-medium uppercase mt-1",
              tone === "light"
                ? "text-[#C4A46A]"
                : "text-[var(--ink-muted)]",
              config.sub
            )}
          >
            Parfums
          </span>
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-[#C4A46A] focus-visible:outline-offset-4"
        aria-label="Lévania Parfums — Accueil"
      >
        {content}
      </Link>
    );
  }

  return content;
}
