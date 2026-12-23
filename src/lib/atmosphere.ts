import { PerfumeAtmosphere, ProductVideoConfig } from "@/types";

export interface AtmosphereConfig {
  id: PerfumeAtmosphere;
  name: string;
  tagline: string;
  subtitle: string;
  description: string;
  visualIdentity: string;
  defaultVideoUrl: string;
  defaultPosterUrl: string;
  palette: {
    name: string;
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    cardBg: string;
    border: string;
    glow: string;
    textColor: string;
    subtextColor: string;
  };
  keywords: string[];
  animationStyle: "storm" | "stardust" | "architectural" | "sensual";
}

export const ATMOSPHERES: Record<PerfumeAtmosphere, AtmosphereConfig> = {
  SAUVAGE: {
    id: "SAUVAGE",
    name: "SAUVAGE",
    tagline: "La force brute des éléments",
    subtitle: "Orage marin, basalte humide et bois sombres",
    description:
      "Vagues nocturnes sur la roche volcanique, embruns glacés et éclairs lointains. Une présence magnétique façonnée pour les sillages profonds.",
    visualIdentity:
      "Océan nocturne, basalte sombre, pluie fine, éclairs argentés et brume d'ambre gris.",
    // No stock cartoon videos — renders bespoke procedural WebGL/Canvas storm shader over campaign photography
    defaultVideoUrl: "",
    defaultPosterUrl: "/brand/campaign-atmosphere-sauvage.jpg",
    palette: {
      name: "Basalte & Bleu Orage",
      primary: "#9CC5DF",
      secondary: "#5B8FB2",
      accent: "#DCEBF5",
      background: "#06090E",
      surface: "#0C121B",
      cardBg: "rgba(12, 18, 27, 0.72)",
      border: "rgba(156, 197, 223, 0.24)",
      glow: "rgba(91, 143, 178, 0.2)",
      textColor: "#F2F6FA",
      subtextColor: "#9BAAB8",
    },
    keywords: ["boisé", "sauvage", "cuir", "orage", "océan", "puissant", "fumé", "épicé"],
    animationStyle: "storm",
  },

  LUXE: {
    id: "LUXE",
    name: "LUXE",
    tagline: "L'or absolu de l'atelier",
    subtitle: "Ambre fondu, poussière de laiton et velours noir",
    description:
      "Particules d'or en suspension, reflets chauds sur le verre épais et calme majestueux. La signature royale de la maison Lévania.",
    visualIdentity:
      "Obsidienne profonde, laiton brossé, ambre lumineux et ondes liquides dorées.",
    defaultVideoUrl: "",
    defaultPosterUrl: "/brand/campaign-hero-bottle.jpg",
    palette: {
      name: "Obsidienne & Laiton",
      primary: "#C4A46A",
      secondary: "#947640",
      accent: "#DEC694",
      background: "#0B0A09",
      surface: "#13110F",
      cardBg: "rgba(19, 17, 15, 0.76)",
      border: "rgba(196, 164, 106, 0.28)",
      glow: "rgba(196, 164, 106, 0.2)",
      textColor: "#F4F0E8",
      subtextColor: "#B3A89A",
    },
    keywords: ["or", "ambre", "vanille", "royal", "prestige", "opulent", "gourmand"],
    animationStyle: "stardust",
  },

  CLASS: {
    id: "CLASS",
    name: "CLASS",
    tagline: "L'épure architecturale",
    subtitle: "Marbre veiné, lumière d'argent et retenue souveraine",
    description:
      "Colonnades en travertin, ombres nettes et clarté minérale. L'élégance silencieuse qui traverse les saisons sans jamais s'imposer.",
    visualIdentity:
      "Travertin clair, marbre fumé, reflets de platine et lumière rasante.",
    defaultVideoUrl: "",
    defaultPosterUrl: "/brand/campaign-atmosphere-class.jpg",
    palette: {
      name: "Travertin & Platine",
      primary: "#D6D1C7",
      secondary: "#9C968B",
      accent: "#F4F0E8",
      background: "#0C0C0B",
      surface: "#151513",
      cardBg: "rgba(21, 21, 19, 0.72)",
      border: "rgba(214, 209, 199, 0.22)",
      glow: "rgba(214, 209, 199, 0.14)",
      textColor: "#F4F0E8",
      subtextColor: "#ABA69B",
    },
    keywords: ["frais", "citrus", "élégant", "marbre", "intemporel", "minimaliste", "cristallin"],
    animationStyle: "architectural",
  },

  "FÉMININE & SEXY": {
    id: "FÉMININE & SEXY",
    name: "FÉMININE & SEXY",
    tagline: "La volupté en clair-obscur",
    subtitle: "Soie bordeaux, pétales sombres et fumée d'encens",
    description:
      "Drapé de soie pourpre en mouvement lent, pétales veloutés et lumière chaude. Une sensualité feutrée, intime et inoubliable.",
    visualIdentity:
      "Soie oxblood, pétales de rose carmin, voile d'encens et reflets cuivrés.",
    defaultVideoUrl: "",
    defaultPosterUrl: "/brand/campaign-atmosphere-feminine.jpg",
    palette: {
      name: "Oxblood & Rose Velours",
      primary: "#D47A8A",
      secondary: "#6A1D2E",
      accent: "#EBC0C8",
      background: "#0E0709",
      surface: "#180B0F",
      cardBg: "rgba(24, 11, 15, 0.78)",
      border: "rgba(212, 122, 138, 0.26)",
      glow: "rgba(106, 29, 46, 0.35)",
      textColor: "#F7EEF0",
      subtextColor: "#C5A8AE",
    },
    keywords: ["floral", "rose", "soie", "sensuel", "sexy", "bordeaux", "pourpre", "envoûtant"],
    animationStyle: "sensual",
  },
};

export function getAtmosphereConfig(atmosphere?: string): AtmosphereConfig {
  if (!atmosphere) return ATMOSPHERES["LUXE"];
  const normalized = atmosphere.toUpperCase().trim();
  if (normalized.includes("SAUVAGE")) return ATMOSPHERES["SAUVAGE"];
  if (
    normalized.includes("FEMININE") ||
    normalized.includes("FÉMININE") ||
    normalized.includes("SEXY")
  )
    return ATMOSPHERES["FÉMININE & SEXY"];
  if (normalized.includes("CLASS")) return ATMOSPHERES["CLASS"];
  if (normalized.includes("LUXE")) return ATMOSPHERES["LUXE"];
  return ATMOSPHERES["LUXE"];
}

export function getProductEffectiveVideo(
  product?: {
    atmosphere?: PerfumeAtmosphere;
    videoUrl?: string;
    videoConfig?: ProductVideoConfig;
  } | null
): {
  videoUrl: string;
  isCustom: boolean;
  atmosphere: PerfumeAtmosphere;
  config: AtmosphereConfig;
  videoConfig: ProductVideoConfig;
} {
  const atmosphere = (product?.atmosphere as PerfumeAtmosphere) || "LUXE";
  const config = getAtmosphereConfig(atmosphere);

  const videoConfig: ProductVideoConfig = {
    videoUrl: product?.videoUrl || product?.videoConfig?.videoUrl || "",
    useCategoryDefault:
      product?.videoConfig?.useCategoryDefault ??
      !(product?.videoUrl || product?.videoConfig?.videoUrl),
    overlayDarkness: product?.videoConfig?.overlayDarkness ?? 0.55,
    opacity: product?.videoConfig?.opacity ?? 1.0,
    displayMode: product?.videoConfig?.displayMode || "cover",
    positioning: product?.videoConfig?.positioning || "center",
  };

  const hasCustom = Boolean(videoConfig.videoUrl && !videoConfig.useCategoryDefault);
  const effectiveUrl = hasCustom ? (videoConfig.videoUrl as string) : config.defaultVideoUrl;

  return {
    videoUrl: effectiveUrl,
    isCustom: hasCustom,
    atmosphere,
    config,
    videoConfig,
  };
}
