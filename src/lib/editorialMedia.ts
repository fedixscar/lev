import { PerfumeAtmosphere } from "@/types";

export const CAMPAIGN_MEDIA = {
  heroBottle: "/brand/campaign-hero-bottle.jpg",
  cylindersAtelier: "/brand/campaign-cylinders-atelier.jpg",
  notesIngredients: "/brand/campaign-notes-ingredients.jpg",
  giftCoffret: "/brand/campaign-gift-coffret.jpg",
  quizStudio: "/brand/campaign-quiz-studio.jpg",
  ondeSoyeuse: "/brand/campaign-onde-soyeuse.jpg",
  ondeSombre: "/brand/campaign-onde-sombre.jpg",
  atmosphereSauvage: "/brand/campaign-atmosphere-sauvage.jpg",
  atmosphereClass: "/brand/campaign-atmosphere-class.jpg",
  atmosphereFeminine: "/brand/campaign-atmosphere-feminine.jpg",
  emblem: "/brand/logo-emblem.jpg",
} as const;

/**
 * Upgrades raw legacy placeholder image paths to bespoke studio campaign photography
 * while preserving all custom uploaded images, data URLs, and scraped external URLs.
 */
export function resolveEditorialProductImage(
  src?: string | null,
  options?: {
    collectionSlug?: string;
    atmosphere?: PerfumeAtmosphere | string;
    kind?: "main" | "packaging";
  }
): string {
  const isLegacyMain =
    !src ||
    src === "/brand/bottle-and-cylinder.jpg" ||
    src === "/brand/bottle-only.jpg" ||
    src === "/brand/hero-bottles.png";

  const isLegacyPackaging = src === "/brand/cylinders-dual.jpg";

  if (!isLegacyMain && !isLegacyPackaging) {
    return src;
  }

  if (options?.kind === "packaging" || isLegacyPackaging) {
    return CAMPAIGN_MEDIA.cylindersAtelier;
  }

  const atm = (options?.atmosphere || "").toUpperCase();
  if (atm.includes("SAUVAGE") || options?.collectionSlug === "intense") {
    return CAMPAIGN_MEDIA.ondeSombre;
  }
  if (
    atm.includes("CLASS") ||
    options?.collectionSlug === "soyeuse"
  ) {
    return CAMPAIGN_MEDIA.ondeSoyeuse;
  }
  if (atm.includes("FEMININE") || atm.includes("FÉMININE") || atm.includes("SEXY")) {
    return CAMPAIGN_MEDIA.ondeSombre;
  }

  return CAMPAIGN_MEDIA.heroBottle;
}

export function getAtmospherePoster(atmosphere?: PerfumeAtmosphere | string): string {
  const atm = (atmosphere || "").toUpperCase();
  if (atm.includes("SAUVAGE")) return CAMPAIGN_MEDIA.atmosphereSauvage;
  if (atm.includes("CLASS")) return CAMPAIGN_MEDIA.atmosphereClass;
  if (atm.includes("FEMININE") || atm.includes("FÉMININE") || atm.includes("SEXY")) {
    return CAMPAIGN_MEDIA.atmosphereFeminine;
  }
  return CAMPAIGN_MEDIA.heroBottle;
}

export function getLiquidHexForMood(
  atmosphere?: string,
  collectionSlug?: string
): { liquid: string; rim: string; cap: string } {
  const atm = (atmosphere || "").toUpperCase();
  if (atm.includes("SAUVAGE")) {
    return { liquid: "#2D4C64", rim: "#9CC5DF", cap: "#0D0E10" };
  }
  if (atm.includes("FEMININE") || atm.includes("FÉMININE") || atm.includes("SEXY")) {
    return { liquid: "#7E1F36", rim: "#EBC0C8", cap: "#14090C" };
  }
  if (atm.includes("CLASS") || collectionSlug === "soyeuse") {
    return { liquid: "#DDD3B8", rim: "#F4F0E8", cap: "#161513" };
  }
  if (collectionSlug === "intense") {
    return { liquid: "#5C2A14", rim: "#C4A46A", cap: "#0F0D0B" };
  }
  return { liquid: "#B87D2E", rim: "#DEC694", cap: "#11100E" };
}
