import React from "react";
import { Snowflake } from "lucide-react";
import { GameTheme } from "../types";

// Karo görsellerini ilk çizildiklerinde belleğe alıp sakla (açılışta toplu istek fırtınasını önler)
const PRELOADED_TILE_IMAGES = new Map<string, HTMLImageElement>();

interface BlockTileProps {
  color: string;
  className?: string;
  isGhost?: boolean;
  isFrozen?: boolean;
  frozenRemaining?: number;
  glow?: boolean;
  isExploding?: boolean;
  isClearingPreview?: boolean;
  clearPreviewDirection?: "right-first" | "left-first" | null;
  theme?: GameTheme;
  hasBottomNeighbor?: boolean;
  isBottomRow?: boolean;
  hasLike?: boolean;
  previewGlowColor?: string;
}

interface ShadedColors {
  center: string;
  top: string;
  left: string;
  right: string;
  bottom: string;
}

// Block Blast! exact 3D color presets:
const BLOCK_BLAST_PRESETS: Record<string, ShadedColors> = {
  // 3. GÖRSEL: KOZMETİK AMETİST (Mor, Açık Mor, Toz Pembe)
  "#7e22ce": {
    center: "#7e22ce",
    top: "#e9d5ff",
    left: "#a855f7",
    right: "#6b21a8",
    bottom: "#4c1d95",
  },
  "#8535d4": {
    center: "#7e22ce",
    top: "#e9d5ff",
    left: "#a855f7",
    right: "#6b21a8",
    bottom: "#4c1d95",
  },
  "#c084fc": {
    center: "#c084fc",
    top: "#faf5ff",
    left: "#d8b4fe",
    right: "#9333ea",
    bottom: "#6b21a8",
  },
  "#f497b6": {
    center: "#f8a5c2",
    top: "#fff5f8",
    left: "#fbcfe8",
    right: "#f472b6",
    bottom: "#e06b99",
  },
  "#f8a5c2": {
    center: "#f8a5c2",
    top: "#fff5f8",
    left: "#fbcfe8",
    right: "#f472b6",
    bottom: "#e06b99",
  },
  "#ec4899": {
    center: "#ff4d88",
    top: "#ffcfe0",
    left: "#ff80ac",
    right: "#db2868",
    bottom: "#ad134c",
  },

  // 5. GÖRSEL: NANE YEŞİLİ (Tek Renk Yeşim Taşı / Monochrome Jade Seafoam Mint)
  "#14b8a6": {
    center: "#14b8a6",
    top: "#a7f3d0",
    left: "#2dd4bf",
    right: "#0f766e",
    bottom: "#042f2e",
  },

  // 1. GÖRSEL: Canlı Turuncu, Neon Pembe, Elektrik Camgöbeği, Limon Yeşili
  "#ff9800": {
    center: "#ff9800",
    top: "#ffe082",
    left: "#ffb74d",
    right: "#f57c00",
    bottom: "#e65100",
  },
  "#f43f5e": {
    center: "#f43f5e",
    top: "#fecdd3",
    left: "#fb7185",
    right: "#e11d48",
    bottom: "#9f1239",
  },
  "#00d2d3": {
    center: "#00d2d3",
    top: "#cffafe",
    left: "#22d3ee",
    right: "#0891b2",
    bottom: "#164e63",
  },
  "#00e676": {
    center: "#00e676",
    top: "#dcfce7",
    left: "#4ade80",
    right: "#16a34a",
    bottom: "#14532d",
  },

  // 2. GÖRSEL: Somon Mercan, Sıcak Altın Sarısı, Pastel Açık Mavi
  "#fa5252": {
    center: "#fa5252",
    top: "#ffe3e3",
    left: "#ff8787",
    right: "#e03131",
    bottom: "#c92a2a",
  },
  "#f59f00": {
    center: "#f59f00",
    top: "#fff3bf",
    left: "#ffd43b",
    right: "#e67700",
    bottom: "#d9480f",
  },
  "#22b8cf": {
    center: "#22b8cf",
    top: "#e3fafc",
    left: "#66d9e8",
    right: "#1098ad",
    bottom: "#0c8599",
  },

  // 4. GÖRSEL: Neon Camgöbeği, Neon Pembe, Limon Sarısı, Turuncu, Kırmızı, Kraliyet Mavisi
  "#00e5ff": {
    center: "#00e5ff",
    top: "#e0f7fa",
    left: "#18ffff",
    right: "#00b0ff",
    bottom: "#0091ea",
  },
  "#ff4081": {
    center: "#ff4081",
    top: "#fce4ec",
    left: "#ff80ab",
    right: "#f50057",
    bottom: "#c51162",
  },
  "#d4ff00": {
    center: "#d4ff00",
    top: "#f9fbe7",
    left: "#eeff41",
    right: "#c0ca33",
    bottom: "#9e9d24",
  },
  "#ff7a00": {
    center: "#ff7a00",
    top: "#fff3e0",
    left: "#ffab40",
    right: "#ff6d00",
    bottom: "#e65100",
  },
  "#ff3b30": {
    center: "#ff3b30",
    top: "#ffebee",
    left: "#ef5350",
    right: "#e53935",
    bottom: "#b71c1c",
  },
  "#2979ff": {
    center: "#2979ff",
    top: "#e3f2fd",
    left: "#64b5f6",
    right: "#1e88e5",
    bottom: "#0d47a1",
  },
  // 1. Canlı Aydınlık Turuncu (Şimdiki hali ile beyaz arasında dengeli açık üst yamuk)
  "#ff8500": {
    center: "#ff8500",
    top: "#ffdea0", // Şimdiki hali (#ffbd40) ile beyaz (#ffffff) arasında
    left: "#ffaa47",
    right: "#df6500",
    bottom: "#b34700",
  },
  "#ff841f": {
    center: "#ff8500",
    top: "#ffdea0",
    left: "#ffaa47",
    right: "#df6500",
    bottom: "#b34700",
  },
  "#ffa24c": {
    center: "#ff8500",
    top: "#ffdea0",
    left: "#ffaa47",
    right: "#df6500",
    bottom: "#b34700",
  },
  "#ff7300": {
    center: "#ff8500",
    top: "#ffdea0",
    left: "#ffaa47",
    right: "#df6500",
    bottom: "#b34700",
  },
  "#f57715": {
    center: "#ff8500",
    top: "#ffdea0",
    left: "#ffaa47",
    right: "#df6500",
    bottom: "#b34700",
  },

  // 2. Canlı Aydınlık Pembe (Şimdiki hali ile beyaz arasında)
  "#ff4d88": {
    center: "#ff4d88",
    top: "#ffcfe0", // Şimdiki hali (#ff9ec0) ile beyaz arasında
    left: "#ff80ac",
    right: "#db2868",
    bottom: "#ad134c",
  },
  "#ff548d": {
    center: "#ff4d88",
    top: "#ffcfe0",
    left: "#ff80ac",
    right: "#db2868",
    bottom: "#ad134c",
  },
  "#ff4d79": {
    center: "#ff4d88",
    top: "#ffcfe0",
    left: "#ff80ac",
    right: "#db2868",
    bottom: "#ad134c",
  },

  // 3. Ten Rengi / Somon Açık Pembe (Şimdiki hali ile beyaz arasında)
  "#e8788e": {
    center: "#e8788e",
    top: "#fbd4dc", // Şimdiki hali (#f7a8b9) ile beyaz arasında
    left: "#f19aab",
    right: "#ca586e",
    bottom: "#9e384c",
  },
  "#ff8eaf": {
    center: "#e8788e",
    top: "#fbd4dc",
    left: "#f19aab",
    right: "#ca586e",
    bottom: "#9e384c",
  },
  "#ffaec9": {
    center: "#e8788e",
    top: "#fbd4dc",
    left: "#f19aab",
    right: "#ca586e",
    bottom: "#9e384c",
  },

  // 4. İstenen Kırmızı Blok (Görseldeki sol üstteki canlı kırmızı, koyu blok olduğu için üst yamuk daha beyaz)
  "#d13a40": {
    center: "#d81e28",
    top: "#fedbde", // Koyu renkli blok için daha beyaz (parlak beyaz-kırmızı ışık)
    left: "#eb2f38",
    right: "#9a0d14",
    bottom: "#6d060a",
  },
  "#D13A40": {
    center: "#d81e28",
    top: "#fedbde",
    left: "#eb2f38",
    right: "#9a0d14",
    bottom: "#6d060a",
  },
  "#d81e28": {
    center: "#d81e28",
    top: "#fedbde",
    left: "#eb2f38",
    right: "#9a0d14",
    bottom: "#6d060a",
  },
  "#D81E28": {
    center: "#d81e28",
    top: "#fedbde",
    left: "#eb2f38",
    right: "#9a0d14",
    bottom: "#6d060a",
  },
  "#c22c33": {
    center: "#d81e28",
    top: "#fedbde",
    left: "#eb2f38",
    right: "#9a0d14",
    bottom: "#6d060a",
  },
  "#C22C33": {
    center: "#d81e28",
    top: "#fedbde",
    left: "#eb2f38",
    right: "#9a0d14",
    bottom: "#6d060a",
  },
  "#C92E35": {
    center: "#d81e28",
    top: "#fedbde",
    left: "#eb2f38",
    right: "#9a0d14",
    bottom: "#6d060a",
  },
  "#c92e35": {
    center: "#d81e28",
    top: "#fedbde",
    left: "#eb2f38",
    right: "#9a0d14",
    bottom: "#6d060a",
  },
  "#bd232b": {
    center: "#d81e28",
    top: "#fedbde",
    left: "#eb2f38",
    right: "#9a0d14",
    bottom: "#6d060a",
  },
  "#ba2026": {
    center: "#d81e28",
    top: "#fedbde",
    left: "#eb2f38",
    right: "#9a0d14",
    bottom: "#6d060a",
  },
  "#cc1822": {
    center: "#d81e28",
    top: "#fedbde",
    left: "#eb2f38",
    right: "#9a0d14",
    bottom: "#6d060a",
  },
  "#d61a22": {
    center: "#d81e28",
    top: "#fedbde",
    left: "#eb2f38",
    right: "#9a0d14",
    bottom: "#6d060a",
  },
  "#e62020": {
    center: "#d81e28",
    top: "#fedbde",
    left: "#eb2f38",
    right: "#9a0d14",
    bottom: "#6d060a",
  },
  "#ef233c": {
    center: "#d81e28",
    top: "#fedbde",
    left: "#eb2f38",
    right: "#9a0d14",
    bottom: "#6d060a",
  },
  "#e52521": {
    center: "#d81e28",
    top: "#fedbde",
    left: "#eb2f38",
    right: "#9a0d14",
    bottom: "#6d060a",
  },
  "#dc2626": {
    center: "#d81e28",
    top: "#fedbde",
    left: "#eb2f38",
    right: "#9a0d14",
    bottom: "#6d060a",
  },

  // 5. Canlı Aydınlık Mavi / Kobalt (Koyu blok olduğu için üst yamuk daha beyaz)
  "#2f7eff": {
    center: "#2f7eff",
    top: "#e2efff", // Koyu mavi için daha beyaz (parlak beyaz-mavi ışık)
    left: "#6ba5ff",
    right: "#1d5ad8",
    bottom: "#103b9e",
  },
  "#3b82f6": {
    center: "#2f7eff",
    top: "#e2efff",
    left: "#6ba5ff",
    right: "#1d5ad8",
    bottom: "#103b9e",
  },
  "#3b66cf": {
    center: "#2f7eff",
    top: "#e2efff",
    left: "#6ba5ff",
    right: "#1d5ad8",
    bottom: "#103b9e",
  },
  "#4f78d8": {
    center: "#2f7eff",
    top: "#e2efff",
    left: "#6ba5ff",
    right: "#1d5ad8",
    bottom: "#103b9e",
  },
  "#2667ff": {
    center: "#2f7eff",
    top: "#e2efff",
    left: "#6ba5ff",
    right: "#1d5ad8",
    bottom: "#103b9e",
  },
  "#2f6af5": {
    center: "#2f7eff",
    top: "#e2efff",
    left: "#6ba5ff",
    right: "#1d5ad8",
    bottom: "#103b9e",
  },
  "#4f46e5": {
    center: "#2f7eff",
    top: "#e2efff",
    left: "#6ba5ff",
    right: "#1d5ad8",
    bottom: "#103b9e",
  },

  // 6. Canlı Aydınlık Turkuaz (Şimdiki hali ile beyaz arasında)
  "#00c5d6": {
    center: "#00c5d6",
    top: "#abf4f8", // Şimdiki hali (#56e9f0) ile beyaz arasında
    left: "#3ae0e8",
    right: "#009ea8",
    bottom: "#00737a",
  },
  "#00d2ff": {
    center: "#00c5d6",
    top: "#abf4f8",
    left: "#3ae0e8",
    right: "#009ea8",
    bottom: "#00737a",
  },
  "#00c2cb": {
    center: "#00c5d6",
    top: "#abf4f8",
    left: "#3ae0e8",
    right: "#009ea8",
    bottom: "#00737a",
  },
  "#00b8e6": {
    center: "#00c5d6",
    top: "#abf4f8",
    left: "#3ae0e8",
    right: "#009ea8",
    bottom: "#00737a",
  },
  "#06b6d4": {
    center: "#00c5d6",
    top: "#abf4f8",
    left: "#3ae0e8",
    right: "#009ea8",
    bottom: "#00737a",
  },
  "#00b4d8": {
    center: "#00c5d6",
    top: "#abf4f8",
    left: "#3ae0e8",
    right: "#009ea8",
    bottom: "#00737a",
  },

  // 7. Canlı Aydınlık Mor (Koyu blok olduğu için üst yamuk daha beyaz)
  "#a855f7": {
    center: "#a855f7",
    top: "#f4e8ff", // Koyu mor için daha beyaz (parlak beyaz-leylak ışık)
    left: "#c084fc",
    right: "#7e22ce",
    bottom: "#581c87",
  },
  "#9c4eed": {
    center: "#a855f7",
    top: "#f4e8ff",
    left: "#c084fc",
    right: "#7e22ce",
    bottom: "#581c87",
  },
  "#b574ff": {
    center: "#a855f7",
    top: "#f4e8ff",
    left: "#c084fc",
    right: "#7e22ce",
    bottom: "#581c87",
  },
  "#8b4afc": {
    center: "#a855f7",
    top: "#f4e8ff",
    left: "#c084fc",
    right: "#7e22ce",
    bottom: "#581c87",
  },
  "#7654c6": {
    center: "#a855f7",
    top: "#f4e8ff",
    left: "#c084fc",
    right: "#7e22ce",
    bottom: "#581c87",
  },
  "#855bcf": {
    center: "#a855f7",
    top: "#f4e8ff",
    left: "#c084fc",
    right: "#7e22ce",
    bottom: "#581c87",
  },
  "#9333ea": {
    center: "#a855f7",
    top: "#f4e8ff",
    left: "#c084fc",
    right: "#7e22ce",
    bottom: "#581c87",
  },

  // 8. Canlı Aydınlık Yeşil (Koyu tonlu blok için üst yamuk daha beyaz)
  "#22c55e": {
    center: "#22c55e",
    top: "#d5fae3", // Koyu yeşil için daha beyaz (parlak nane-beyaz ışık)
    left: "#4ade80",
    right: "#16a34a",
    bottom: "#14532d",
  },
  "#26c25e": {
    center: "#22c55e",
    top: "#d5fae3",
    left: "#4ade80",
    right: "#16a34a",
    bottom: "#14532d",
  },
  "#46d97a": {
    center: "#22c55e",
    top: "#d5fae3",
    left: "#4ade80",
    right: "#16a34a",
    bottom: "#14532d",
  },
  "#16c653": {
    center: "#22c55e",
    top: "#d5fae3",
    left: "#4ade80",
    right: "#16a34a",
    bottom: "#14532d",
  },
  "#10b981": {
    center: "#22c55e",
    top: "#d5fae3",
    left: "#4ade80",
    right: "#16a34a",
    bottom: "#14532d",
  },

  // 9. Canlı Aydınlık Sarı (Şimdiki hali ile beyaz arasında)
  "#ffc700": {
    center: "#ffc700",
    top: "#ffefa9", // Şimdiki hali (#ffde52) ile beyaz arasında
    left: "#ffd53d",
    right: "#d99b00",
    bottom: "#996d00",
  },
  "#ffc719": {
    center: "#ffc700",
    top: "#ffefa9",
    left: "#ffd53d",
    right: "#d99b00",
    bottom: "#996d00",
  },
  "#ffd747": {
    center: "#ffc700",
    top: "#ffefa9",
    left: "#ffd53d",
    right: "#d99b00",
    bottom: "#996d00",
  },
  "#ffb200": {
    center: "#ffc700",
    top: "#ffefa9",
    left: "#ffd53d",
    right: "#d99b00",
    bottom: "#996d00",
  },
  "#f5a623": {
    center: "#ffc700",
    top: "#ffefa9",
    left: "#ffd53d",
    right: "#d99b00",
    bottom: "#996d00",
  },
  "#f59e0b": {
    center: "#ffc700",
    top: "#ffefa9",
    left: "#ffd53d",
    right: "#d99b00",
    bottom: "#996d00",
  },

  // 10. Kuzey Işıkları (CYAN - Görseldeki 3 Özel 3D Blok Rengi)
  "#ef7878": {
    center: "#ef7878",
    top: "#fca5a5",
    left: "#f89797",
    right: "#d95353",
    bottom: "#c24242",
  },
  "#f5ad26": {
    center: "#f5ad26",
    top: "#fed558",
    left: "#fbb730",
    right: "#d98502",
    bottom: "#be6e00",
  },
  "#4ec3e0": {
    center: "#4ec3e0",
    top: "#a5f3fc",
    left: "#67d5ee",
    right: "#229ec0",
    bottom: "#1083a2",
  },

  // 11. Orman Yeşili (GREEN - Ana Tema gibi parlak 3D yansımalı Canlı Mavi & Canlı Açık Lacivert)
  "#1269f0": {
    center: "#1e7eff",
    top: "#dcf0ff",
    left: "#6ab3ff",
    right: "#0d5ae0",
    bottom: "#063ba8",
  },
  "#0f48df": {
    center: "#1646df",
    top: "#cddcff",
    left: "#4f7cff",
    right: "#0e31b3",
    bottom: "#071d80",
  },

  // Fallback legacy mappings to the palette colors
  "#f52b41": {
    center: "#d81e28",
    top: "#fedbde",
    left: "#eb2f38",
    right: "#9a0d14",
    bottom: "#6d060a",
  },
  "#ef4444": {
    center: "#d81e28",
    top: "#fedbde",
    left: "#eb2f38",
    right: "#9a0d14",
    bottom: "#6d060a",
  },
};

function shadeColor(color: string, percent: number): string {
  let num = parseInt(color.replace("#", ""), 16);
  if (isNaN(num)) return color;
  let r = (num >> 16) + Math.round(255 * percent);
  let g = ((num >> 8) & 0x00ff) + Math.round(255 * percent);
  let b = (num & 0x0000ff) + Math.round(255 * percent);

  r = Math.min(255, Math.max(0, r));
  g = Math.min(255, Math.max(0, g));
  b = Math.min(255, Math.max(0, b));

  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function makeLighterFacetColor(color: string): string {
  const num = parseInt(color.replace("#", ""), 16);
  if (isNaN(num)) return "#fedbde";
  const r = (num >> 16);
  const g = ((num >> 8) & 0x00ff);
  const b = (num & 0x0000ff);

  // Koyu renkli bloklar için daha beyaz (%72 beyaz harmanı), açık renkler için %50:
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const whiteRatio = lum < 140 ? 0.72 : 0.50;

  const dr = Math.min(255, Math.round(r * (1 - whiteRatio) + 255 * whiteRatio));
  const dg = Math.min(255, Math.round(g * (1 - whiteRatio) + 255 * whiteRatio));
  const db = Math.min(255, Math.round(b * (1 - whiteRatio) + 255 * whiteRatio));

  return `#${((1 << 24) + (dr << 16) + (dg << 8) + db).toString(16).slice(1)}`;
}

function resolveFacetColors(color: string, isFrozen: boolean, isClearing: boolean = false, isGreenTheme: boolean = false): ShadedColors {
  // Patlama ön izlemesinde (isClearing) buz blokları patlama yapan bloğun rengine dönüşür
  if (isFrozen && !isClearing) {
    if (isGreenTheme) {
      return {
        center: "#38bdf8",
        top: "#e0f7ff",
        left: "#7dd3fc",
        right: "#0284c7",
        bottom: "#0369a1",
      };
    }
    return {
      center: "#2f7eff",
      top: "#e2efff", // Koyu mavi için daha beyaz
      left: "#6ba5ff",
      right: "#1d5ad8",
      bottom: "#103b9e",
    };
  }

  const normalized = color.toLowerCase();
  if (BLOCK_BLAST_PRESETS[normalized]) {
    return BLOCK_BLAST_PRESETS[normalized];
  }

  return {
    center: color,
    top: makeLighterFacetColor(color), // Sol yamuğa göre açık, ama beyaz değil
    left: shadeColor(color, 0.20),
    right: shadeColor(color, -0.22),
    bottom: shadeColor(color, -0.38),
  };
}

function getDarkToneOfColor(color: string, factor = 0.44): string {
  const num = parseInt(color.replace("#", ""), 16);
  if (isNaN(num)) return "#083b12";
  const r = Math.max(0, Math.min(255, Math.round(((num >> 16) & 0xff) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((num >> 8) & 0xff) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((num & 0xff) * factor)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function getDeepToneOfColor(color: string, factor = 0.28): string {
  const num = parseInt(color.replace("#", ""), 16);
  if (isNaN(num)) return "#041f0a";
  const r = Math.max(0, Math.min(255, Math.round(((num >> 16) & 0xff) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((num >> 8) & 0xff) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((num & 0xff) * factor)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function getThemeColor(baseColor: string, theme: string): string {
  if (theme === "BLUE") {
    // Gece Mavisi (Yakın çekim Block Blast! görseliyle 1'e 1 uyumlu 7 canlı renk):
    if (baseColor === "#22c55e" || baseColor === "#16a34a" || baseColor === "#46d97a" || baseColor === "#1fa23f" || baseColor === "#2fb422" || baseColor === "#18c010" || baseColor === "#0fd00d" || baseColor.includes("green")) return "#0fd00d";
    if (baseColor === "#ff8500" || baseColor === "#ffa24c" || baseColor === "#e76b0b" || baseColor === "#f57715" || baseColor === "#ff5d2b" || baseColor === "#f67434" || baseColor === "#f8742b" || baseColor.includes("orange")) return "#f8742b";
    if (baseColor === "#00b4d8" || baseColor === "#00c5d6" || baseColor === "#0996bb" || baseColor === "#38bdf8" || baseColor === "#2fd3f8" || baseColor === "#15beff" || baseColor === "#24abde" || baseColor === "#19c3f0" || baseColor.includes("cyan") || baseColor.includes("sky")) return "#19c3f0";
    if (baseColor === "#2f7eff" || baseColor === "#4f78d8" || baseColor === "#2965d8" || baseColor === "#2f6af5" || baseColor === "#2279ff" || baseColor === "#527cfc" || baseColor === "#407dfd" || baseColor.includes("blue")) return "#407dfd";
    if (baseColor === "#ffc700" || baseColor === "#ffd747" || baseColor === "#edab14" || baseColor === "#f5a623" || baseColor === "#f59e0b" || baseColor === "#ff8b00" || baseColor === "#ecb30e" || baseColor === "#f3c40c" || baseColor.includes("yellow") || baseColor === "#fbbf24") return "#f3c40c";
    if (baseColor === "#d81e28" || baseColor === "#d1272b" || baseColor === "#ef4444" || baseColor === "#de403e" || baseColor === "#ec2e35" || baseColor.includes("red")) return "#ec2e35";
    if (baseColor === "#a855f7" || baseColor === "#b574ff" || baseColor === "#9336b7" || baseColor === "#7654c6" || baseColor === "#7e22ce" || baseColor === "#c084fc" || baseColor === "#d34df8" || baseColor === "#e235fd" || baseColor.includes("purple") || baseColor.includes("pink")) return "#e235fd";
    return "#407dfd";
  } else if (theme === "ORANGE") {
    // Gün Batımı Orijinal Ahşap/Sıcak Renk Paleti:
    // KULLANICI İSTEĞİ: Görseldeki yeşil bloklar kaldırıldı, yerine Altın Sarısı veriliyor
    if (baseColor === "#22c55e" || baseColor === "#16a34a" || baseColor === "#46d97a" || baseColor === "#1fa23f" || baseColor.includes("green")) return "#edab14";
    if (baseColor === "#ffc700" || baseColor === "#ffd747" || baseColor === "#edab14" || baseColor === "#f5a623" || baseColor.includes("yellow") || baseColor === "#fbbf24") return "#edab14"; // Ahşap Altın Sarısı
    if (baseColor === "#ff8500" || baseColor === "#ffa24c" || baseColor === "#e76b0b" || baseColor === "#f57715" || baseColor.includes("orange")) return "#e76b0b"; // Ahşap Mandalin Turuncusu
    if (baseColor === "#d81e28" || baseColor === "#d1272b" || baseColor === "#ef4444" || baseColor.includes("red")) return "#d1272b"; // Ahşap Yakut Kırmızısı
    if (baseColor === "#2f7eff" || baseColor === "#4f78d8" || baseColor === "#2965d8" || baseColor === "#2f6af5" || baseColor.includes("blue") || baseColor.includes("cyan") || baseColor.includes("sky") || baseColor === "#00c5d6" || baseColor === "#0996bb" || baseColor === "#00b4d8" || baseColor === "#38bdf8") return "#2965d8"; // Ahşap Derin Mavi
    if (baseColor === "#a855f7" || baseColor === "#b574ff" || baseColor === "#9336b7" || baseColor === "#7654c6" || baseColor === "#7e22ce" || baseColor === "#c084fc" || baseColor.includes("purple") || baseColor.includes("pink")) return "#9336b7"; // Ahşap Ametist Moru
    return "#edab14";
  } else if (theme === "GREEN") {
    // Orman Yeşili: Canlı Açık Lacivert (#0f48df) ve Canlı Mavi (#1269f0) 2 renk paleti
    const norm = (baseColor || "").toLowerCase();
    if (
      norm === "#1269f0" || norm === "#1e7eff" || norm === "#2f6af5" || norm === "#2f7eff" || norm === "#407dfd" ||
      norm === "#22c55e" || norm === "#46d97a" || norm === "#0fd00d" || norm === "#00e676" ||
      norm === "#00c5d6" || norm === "#00b4d8" || norm === "#19c3f0" || norm === "#38bdf8" ||
      norm === "#4ec3e0" || norm === "#f5a623" || norm === "#ffd747" || norm === "#ffc700" ||
      norm === "#edab14" || norm === "#f5ad26" || norm === "#f3c40c" ||
      norm.includes("cyan") || norm.includes("sky") || norm.includes("green") || norm.includes("yellow")
    ) {
      return "#1269f0";
    }
    return "#0f48df";
  } else if (theme === "CYAN") {
    // 2. GÖRSEL: Kuzey Işıkları (Somon Mercan Pembe, Sıcak Altın Sarısı, Buz Açık Mavi)
    const norm = (baseColor || "").toLowerCase();
    // 1. Somon Mercan Pembe: Kırmızılar, pembeler, morlar
    if (
      norm === "#d81e28" || norm === "#ef4444" || norm === "#dc2626" || norm === "#e97089" ||
      norm === "#f43f5e" || norm === "#ff4081" || norm === "#e8788e" || norm === "#ff8eaf" ||
      norm === "#a855f7" || norm === "#b574ff" || norm === "#7654c6" || norm === "#c026d3" ||
      norm === "#d946ef" || norm === "#ef7878" || norm === "#fa5252" || norm === "#ff3b30" ||
      norm === "#e11d48" || norm === "#be123c" || norm.includes("red") || norm.includes("pink") ||
      norm.includes("purple") || norm.includes("coral") || norm.includes("rose")
    ) {
      return "#ef7878";
    }
    // 2. Sıcak Altın Sarısı: Sarılar, turuncular, amberler
    if (
      norm === "#ffc700" || norm === "#ffd747" || norm === "#ff8500" || norm === "#ffa24c" ||
      norm === "#f57715" || norm === "#f5a623" || norm === "#f59e0b" || norm === "#ff9800" ||
      norm === "#ff7a00" || norm === "#d4ff00" || norm === "#f5ad26" || norm === "#f59f00" ||
      norm === "#eab308" || norm === "#f59e0b" || norm.includes("yellow") || norm.includes("orange") ||
      norm.includes("amber") || norm.includes("gold")
    ) {
      return "#f5ad26";
    }
    // 3. Buz Açık Mavi: Maviler, turkuazlar, akualar, yeşiller
    return "#4ec3e0";
  } else if (theme === "PURPLE") {
    // 3. GÖRSEL: Kozmetik Ametist (KULLANICI İSTEĞİ: Mor, Açık Mor ve Pembe olarak 3 renk)
    const norm = (baseColor || "").toLowerCase();
    // 1. Mor (#7e22ce / #8535d4): Koyu mor, lacivert, koyu mavi
    if (
      norm === "#7e22ce" || norm === "#8535d4" || norm === "#8b2fc9" || norm === "#7c3aed" ||
      norm === "#6b21a8" || norm === "#581c87" || norm === "#4f78d8" || norm === "#2f7eff" ||
      norm === "#2575fc" || norm === "#7654c6" || norm === "#6366f1" ||
      norm.includes("purple") || norm.includes("violet") || norm.includes("indigo")
    ) {
      return "#7e22ce";
    }
    // 2. Açık Mor (#c084fc): Lila, lavanta, açık gök mavisi, camgöbeği, açık yeşil
    if (
      norm === "#c084fc" || norm === "#b57edc" || norm === "#d8b4fe" || norm === "#a855f7" ||
      norm === "#4ea8ff" || norm === "#00c5d6" || norm === "#38bdf8" || norm === "#46d97a" ||
      norm === "#05e042" || norm === "#22c55e" || norm === "#00e676" || norm === "#4ec3e0" ||
      norm.includes("lavender") || norm.includes("lilac") || norm.includes("cyan") || norm.includes("sky") ||
      norm.includes("green")
    ) {
      return "#c084fc";
    }
    // 3. Toz Pembe (#f497b6): KULLANICI İSTEĞİ: Pembe blok TOZ PEMBE olacak
    if (
      norm === "#f497b6" || norm === "#ec4899" || norm === "#f43f8e" || norm === "#f472b6" ||
      norm === "#ff4d88" || norm === "#e8788e" || norm === "#d81e28" || norm === "#ff8500" ||
      norm === "#ffd747" || norm === "#ffd200" || norm === "#ff7a00" || norm === "#ff4136" ||
      norm === "#ef4444" || norm.includes("pink") || norm.includes("rose") || norm.includes("red") ||
      norm.includes("orange") || norm.includes("yellow")
    ) {
      return "#f497b6";
    }
    return "#7e22ce";
  } else if (theme === "MINT") {
    // 5. GÖRSEL: Nane Yeşili (Tek Renk Yeşim Taşı / Monochrome Jade Seafoam Mint)
    return "#14b8a6";
  }
  return baseColor;
}

interface CushionShades {
  faceTop: string;
  faceMid: string;
  faceBottom: string;
  highlightRim: string;
  shadowRim: string;
  brushStroke: string;
  brushHighlight: string;
  shelfBase: string;
  shelfDarkest: string;
  shelfCrease: string;
}

// Block Blast! exact cushion palettes sampled from image_aeaedab9.png & image_b8c80ad2.png:
const CUSHION_PALETTES: Record<string, CushionShades> = {
  // Sarı (Yellow - image_aeaedab9.png ile birebir aynı renk ve ahşap/fırça dokusu)
  yellow: {
    faceTop: "#fed21a",
    faceMid: "#face13",
    faceBottom: "#f8be0f",
    highlightRim: "rgba(255, 248, 180, 0.75)",
    shadowRim: "rgba(180, 95, 0, 0.35)",
    brushStroke: "#e59604",
    brushHighlight: "rgba(255, 248, 180, 0.38)",
    shelfBase: "#b06b03",
    shelfDarkest: "#7c4100",
    shelfCrease: "#542800",
  },
  // Canlı Mandalin Turuncusu (Orange)
  orange: {
    faceTop: "#ff7d30",
    faceMid: "#f85a15",
    faceBottom: "#ee4c08",
    highlightRim: "rgba(255, 225, 195, 0.70)",
    shadowRim: "rgba(140, 30, 0, 0.38)",
    brushStroke: "#cc3a00",
    brushHighlight: "rgba(255, 205, 170, 0.32)",
    shelfBase: "#a32d00",
    shelfDarkest: "#681b00",
    shelfCrease: "#441000",
  },
  // Kraliyet Mavisi (Blue)
  blue: {
    faceTop: "#4a92fd",
    faceMid: "#2c73f0",
    faceBottom: "#1d5fe6",
    highlightRim: "rgba(220, 238, 255, 0.75)",
    shadowRim: "rgba(10, 40, 120, 0.40)",
    brushStroke: "#1347b8",
    brushHighlight: "rgba(195, 228, 255, 0.34)",
    shelfBase: "#113d94",
    shelfDarkest: "#082766",
    shelfCrease: "#041740",
  },
  // Gök Mavisi (Sky Blue / Cyan)
  cyan: {
    faceTop: "#32d9fc",
    faceMid: "#12bbdf",
    faceBottom: "#009ec5",
    highlightRim: "rgba(220, 252, 255, 0.75)",
    shadowRim: "rgba(0, 75, 100, 0.38)",
    brushStroke: "#007d9e",
    brushHighlight: "rgba(200, 248, 255, 0.34)",
    shelfBase: "#005d7a",
    shelfDarkest: "#003d52",
    shelfCrease: "#002736",
  },
  // Zümrüt Yeşili (Green)
  green: {
    faceTop: "#45dc72",
    faceMid: "#2bd05c",
    faceBottom: "#1cb34d",
    highlightRim: "rgba(225, 255, 235, 0.70)",
    shadowRim: "rgba(10, 80, 25, 0.38)",
    brushStroke: "#138536",
    brushHighlight: "rgba(205, 255, 220, 0.32)",
    shelfBase: "#116928",
    shelfDarkest: "#084518",
    shelfCrease: "#042c0f",
  },
  // Canlı Yakut Kırmızısı (Red)
  red: {
    faceTop: "#ff5e52",
    faceMid: "#ee3838",
    faceBottom: "#d92222",
    highlightRim: "rgba(255, 220, 220, 0.70)",
    shadowRim: "rgba(120, 10, 10, 0.42)",
    brushStroke: "#b51515",
    brushHighlight: "rgba(255, 185, 185, 0.32)",
    shelfBase: "#841414",
    shelfDarkest: "#520808",
    shelfCrease: "#350404",
  },
  // Ametist Moru (Purple)
  purple: {
    faceTop: "#a377fc",
    faceMid: "#885fd6",
    faceBottom: "#7652c7",
    highlightRim: "rgba(242, 228, 255, 0.72)",
    shadowRim: "rgba(50, 20, 100, 0.40)",
    brushStroke: "#5835a6",
    brushHighlight: "rgba(235, 215, 255, 0.32)",
    shelfBase: "#422684",
    shelfDarkest: "#271357",
    shelfCrease: "#180a38",
  },
};

function getTileColorName(color: string): string {
  const norm = (color || "").trim().toLowerCase();
  if (norm === "#edab14" || norm === "#ffc700" || norm === "#ffd747" || norm === "#eca810" || norm === "#f5a623" || norm === "#ff8b00" || norm === "#ecb30e" || norm === "#f3c40c" || norm.includes("yellow") || norm === "#fbbf24") return "yellow";
  if (norm === "#e76b0b" || norm === "#ff8500" || norm === "#ffa24c" || norm === "#e66808" || norm === "#f57715" || norm === "#ff5d2b" || norm === "#f67434" || norm === "#f8742b" || norm.includes("orange")) return "orange";
  if (norm === "#d1272b" || norm === "#cf2428" || norm === "#ef4444" || norm === "#d81e28" || norm === "#de403e" || norm === "#ec2e35" || norm.includes("red")) return "red";
  if (norm === "#1fa23f" || norm === "#22c55e" || norm === "#16a34a" || norm === "#46d97a" || norm === "#2fb422" || norm === "#18c010" || norm === "#0fd00d" || norm.includes("green")) return "green";
  if (norm === "#00b4d8" || norm === "#00c5d6" || norm === "#0996bb" || norm === "#38bdf8" || norm === "#2fd3f8" || norm === "#15beff" || norm === "#24abde" || norm === "#19c3f0" || norm.includes("cyan") || norm.includes("sky")) return "cyan";
  if (norm === "#2965d8" || norm === "#2f7eff" || norm === "#4f78d8" || norm === "#2562d6" || norm === "#2f6af5" || norm === "#2279ff" || norm === "#527cfc" || norm === "#407dfd" || norm.includes("blue")) return "blue";
  if (norm === "#9336b7" || norm === "#a855f7" || norm === "#b574ff" || norm === "#7654c6" || norm === "#7e22ce" || norm === "#c084fc" || norm === "#d34df8" || norm === "#e235fd" || norm.includes("purple") || norm.includes("pink")) return "purple";
  return "blue";
}

interface BlueClassicShades {
  topEdge: string;
  faceTop: string;
  faceMid: string;
  faceBottom: string;
  bottomBevel: string;
  leftRim: string;
  rightRim: string;
  specular: string;
  domeGlow: string;
  shelfTop: string;
  shelfBottom: string;
  outline: string;
}

const BLUE_CLASSIC_PALETTES: Record<string, BlueClassicShades> = {
  orange: {
    topEdge: "#ffa454",
    faceTop: "#f98332",
    faceMid: "#f8742b",
    faceBottom: "#f4641f",
    bottomBevel: "#d84312",
    leftRim: "#fb983e",
    rightRim: "#e24719",
    specular: "#ffd9a8",
    domeGlow: "#ffa966",
    shelfTop: "#b52c0e",
    shelfBottom: "#932007",
    outline: "rgba(96, 20, 4, 0.72)",
  },
  purple: {
    topEdge: "#f56eff",
    faceTop: "#e640ff",
    faceMid: "#e235fd",
    faceBottom: "#da2cf7",
    bottomBevel: "#950ac9",
    leftRim: "#ee50ff",
    rightRim: "#c220ea",
    specular: "#fcc8ff",
    domeGlow: "#f57eff",
    shelfTop: "#6910cc",
    shelfBottom: "#510aa6",
    outline: "rgba(54, 6, 108, 0.74)",
  },
  green: {
    topEdge: "#3df530",
    faceTop: "#14e210",
    faceMid: "#0fd00d",
    faceBottom: "#0fc20c",
    bottomBevel: "#078b03",
    leftRim: "#22ea1c",
    rightRim: "#0da807",
    specular: "#a5ff96",
    domeGlow: "#45f238",
    shelfTop: "#056f02",
    shelfBottom: "#034f01",
    outline: "rgba(3, 52, 2, 0.75)",
  },
  blue: {
    topEdge: "#68b2ff",
    faceTop: "#4d8eff",
    faceMid: "#407dfd",
    faceBottom: "#3a73fc",
    bottomBevel: "#2848ea",
    leftRim: "#5394ff",
    rightRim: "#325cf4",
    specular: "#c8e8ff",
    domeGlow: "#6fa6ff",
    shelfTop: "#1c2ec8",
    shelfBottom: "#1521a3",
    outline: "rgba(14, 18, 92, 0.78)",
  },
  yellow: {
    topEdge: "#ffea38",
    faceTop: "#f7d10e",
    faceMid: "#f3c40c",
    faceBottom: "#edb50b",
    bottomBevel: "#c67e04",
    leftRim: "#fad61c",
    rightRim: "#d69409",
    specular: "#fff6a8",
    domeGlow: "#ffe24a",
    shelfTop: "#904706",
    shelfBottom: "#743503",
    outline: "rgba(74, 32, 2, 0.72)",
  },
  red: {
    topEdge: "#ff5c64",
    faceTop: "#f43840",
    faceMid: "#ec2e35",
    faceBottom: "#e4272d",
    bottomBevel: "#b91417",
    leftRim: "#fa4249",
    rightRim: "#cf1d23",
    specular: "#ffb8bb",
    domeGlow: "#ff666d",
    shelfTop: "#991015",
    shelfBottom: "#78090d",
    outline: "rgba(76, 6, 8, 0.74)",
  },
  cyan: {
    topEdge: "#4ce2ff",
    faceTop: "#22cef8",
    faceMid: "#19c3f0",
    faceBottom: "#14b6e8",
    bottomBevel: "#0b7fc2",
    leftRim: "#2fd6fc",
    rightRim: "#1398d4",
    specular: "#c4fdff",
    domeGlow: "#57e0ff",
    shelfTop: "#083371",
    shelfBottom: "#062454",
    outline: "rgba(5, 28, 66, 0.76)",
  },
};

function resolveBlueClassicShades(tileColorName: string, isFrozen: boolean, isClearing: boolean): BlueClassicShades {
  if (isFrozen && !isClearing) {
    return {
      topEdge: "#a6e9ff",
      faceTop: "#63cefc",
      faceMid: "#38bdf8",
      faceBottom: "#1ea4e4",
      bottomBevel: "#0369a1",
      leftRim: "#80d9ff",
      rightRim: "#0284c7",
      specular: "#e3f8ff",
      domeGlow: "#8ae0ff",
      shelfTop: "#075985",
      shelfBottom: "#093c5c",
      outline: "rgba(6, 38, 62, 0.76)",
    };
  }
  return BLUE_CLASSIC_PALETTES[tileColorName] || BLUE_CLASSIC_PALETTES.blue;
}

function resolveCushionShades(tileColorName: string, baseColor: string, isFrozen: boolean, isClearing: boolean): CushionShades {
  if (isFrozen && !isClearing) {
    return {
      faceTop: "#7dd3fc",
      faceMid: "#38bdf8",
      faceBottom: "#0284c7",
      highlightRim: "rgba(235, 250, 255, 0.85)",
      shadowRim: "rgba(2, 60, 110, 0.40)",
      brushStroke: "#0284c7",
      brushHighlight: "rgba(255, 255, 255, 0.45)",
      shelfBase: "#0369a1",
      shelfDarkest: "#0c4a6e",
      shelfCrease: "#082f49",
    };
  }
  if (CUSHION_PALETTES[tileColorName]) {
    return CUSHION_PALETTES[tileColorName];
  }
  return {
    faceTop: shadeColor(baseColor, 0.22),
    faceMid: baseColor,
    faceBottom: shadeColor(baseColor, -0.15),
    highlightRim: "rgba(255, 255, 255, 0.70)",
    shadowRim: "rgba(0, 0, 0, 0.35)",
    brushStroke: shadeColor(baseColor, -0.20),
    brushHighlight: "rgba(255, 255, 255, 0.30)",
    shelfBase: shadeColor(baseColor, -0.45),
    shelfDarkest: shadeColor(baseColor, -0.65),
    shelfCrease: shadeColor(baseColor, -0.75),
  };
}

function getBlockShadowColor(color: string): { r: number; g: number; b: number; hex: string } {
  const clean = (color || "#edab14").trim().toLowerCase();
  let r = 165, g = 95, b = 12;

  if (clean.startsWith("#")) {
    const raw = clean.slice(1);
    if (raw.length === 3) {
      r = parseInt(raw[0] + raw[0], 16) || 0;
      g = parseInt(raw[1] + raw[1], 16) || 0;
      b = parseInt(raw[2] + raw[2], 16) || 0;
    } else if (raw.length >= 6) {
      r = parseInt(raw.slice(0, 2), 16) || 0;
      g = parseInt(raw.slice(2, 4), 16) || 0;
      b = parseInt(raw.slice(4, 6), 16) || 0;
    }
  }

  const sR = Math.max(0, Math.min(255, Math.round(r * 0.55)));
  const sG = Math.max(0, Math.min(255, Math.round(g * 0.55)));
  const sB = Math.max(0, Math.min(255, Math.round(b * 0.55)));
  const hex = `#${((1 << 24) + (sR << 16) + (sG << 8) + sB).toString(16).slice(1)}`;
  return { r: sR, g: sG, b: sB, hex };
}

export default function BlockTile({
  color,
  className = "",
  isGhost = false,
  isFrozen = false,
  frozenRemaining = 0,
  glow = false,
  isExploding = false,
  isClearingPreview = false,
  clearPreviewDirection = null,
  theme = "SPACE",
  hasBottomNeighbor = false,
  isBottomRow = false,
  hasLike = false,
  previewGlowColor,
}: BlockTileProps) {
  // Buz modunda patlama ön izlemesinde buz blokları patlama yapan bloğun rengine dönüşür
  const isClearing = isClearingPreview || glow || isExploding;
  const effectiveBaseColor = getThemeColor(color, theme);
  const glowColor = previewGlowColor ? getThemeColor(previewGlowColor, theme) : effectiveBaseColor;
  const isGreenTheme = theme === "GREEN";
  const isCyanTheme = theme === "CYAN";
  const isSpaceLikeTheme = theme === "SPACE" || theme === "MINT" || theme === "PURPLE" || theme === "GREEN";
  const isBeveled3DTheme = isSpaceLikeTheme || isCyanTheme;
  const shades = resolveFacetColors(effectiveBaseColor, isFrozen, isClearing, false);
  const reactId = React.useId ? React.useId().replace(/:/g, "_") : "tile";

  const wiggleClass = !isBeveled3DTheme && isClearingPreview && clearPreviewDirection === "right-first"
    ? "animate-clear-wiggle-right"
    : !isBeveled3DTheme && isClearingPreview && clearPreviewDirection === "left-first"
    ? "animate-clear-wiggle-left"
    : !isBeveled3DTheme && isClearingPreview
    ? "animate-clear-wiggle-right"
    : "";

  const isWoodTheme = theme === "ORANGE";
  const isBlueTheme = theme === "BLUE";
  const isBlueOrWoodTheme = isBlueTheme || isWoodTheme;

  const tileColorName = getTileColorName(effectiveBaseColor);
  const cushionShades = resolveCushionShades(tileColorName, effectiveBaseColor, isFrozen, isClearing);
  const blueShades = resolveBlueClassicShades(tileColorName, isFrozen, isClearing);

  const bottomBevelY = 86;
  const isCustomTheme = !isBeveled3DTheme && !isBlueTheme;

  // KULLANICI KURALI:
  // 1. "patlama ön izlemesinde tüm bloklar altında blok olmayan haline olacak, gölge efektinide içine alan beyaz çizgi olacak"
  //    Ön izlemede TÜM bloklar altında blok OLMAYAN haline döner (effectiveHasBottomNeighbor = false).
  // 2. "altında blok olanların gölge efektini tamamen yok etme ince olsun"
  //    Normal durumda altında blok olanlar tamamen düz yapılmaz, ince gölgeye sahip olur.
  const effectiveHasBottomNeighbor = (isClearingPreview || glow) ? false : hasBottomNeighbor;

  const isEligibleForShadow = !isGhost && (!isExploding || isBlueTheme || isWoodTheme);
  let filterStyle = "none";
  if (isEligibleForShadow) {
    if (effectiveHasBottomNeighbor) {
      filterStyle = isWoodTheme
        ? "drop-shadow(0px 1.5px 2px rgba(25, 10, 0, 0.40))"
        : isBlueTheme
        ? "drop-shadow(0px 1.8px 1.8px rgba(6, 4, 24, 0.65))"
        : isCyanTheme
        ? "drop-shadow(0px 1.2px 1.5px rgba(10, 80, 100, 0.25))"
        : "drop-shadow(0px 1.5px 2px rgba(0, 0, 0, 0.35))";
    } else {
      filterStyle = isBlueTheme
        ? "drop-shadow(0px 4.5px 4.5px rgba(6, 4, 24, 0.86))"
        : isWoodTheme
        ? "drop-shadow(0px 4.5px 5px rgba(25, 10, 0, 0.70))"
        : isCyanTheme
        ? "drop-shadow(0px 2.5px 3px rgba(10, 80, 100, 0.35))"
        : isSpaceLikeTheme
        ? "drop-shadow(0px 2.5px 4px rgba(0, 0, 0, 0.45))"
        : "drop-shadow(0px 4.5px 5px rgba(0, 14, 30, 0.70))";
    }
  }

  const customTileImgSrc = `${isWoodTheme ? "/assets/wood_tiles_sunset" : "/assets/wood_tiles"}/tile_${tileColorName}${effectiveHasBottomNeighbor ? "_stacked" : ""}.png`;
  const blueTileImgSrc = `/assets/gece_mavisi_tiles/tile_${tileColorName}${effectiveHasBottomNeighbor ? "_stacked" : ""}.png`;
  const activeTileImgSrc = isBlueTheme ? blueTileImgSrc : customTileImgSrc;
  const [imageError, setImageError] = React.useState(false);

  React.useEffect(() => {
    setImageError(false);
    if ((isCustomTheme || isBlueTheme) && typeof window !== "undefined" && !PRELOADED_TILE_IMAGES.has(activeTileImgSrc)) {
      const img = new Image();
      img.decoding = "sync";
      img.src = activeTileImgSrc;
      PRELOADED_TILE_IMAGES.set(activeTileImgSrc, img);
      if (typeof img.decode === "function") {
        img.decode().catch(() => {});
      }
    }
  }, [isCustomTheme, isBlueTheme, activeTileImgSrc]);

  return (
    <div
      style={{
        opacity: isGhost ? 0.45 : 1,
        boxShadow: "none",
        filter: filterStyle,
        transformOrigin: "center center",
        transition: "filter 0.02s linear",
      }}
      className={`relative w-full h-full aspect-square rounded-none overflow-visible select-none will-change-transform ${wiggleClass} ${className}`}
    >
      {/* GECE MAVİSİ (BLUE): Orijinal Block Blast! yakın çekim görselinden 1'e 1 alınan gerçek bloklar + buz modu/yükleme vektör yedeği */}
      {isBlueTheme ? (
        <div className="relative w-full h-full aspect-square overflow-visible pointer-events-none select-none">
          <svg
            viewBox={effectiveHasBottomNeighbor ? "0 0 100 100" : "0 0 100 110.8"}
            className={`absolute top-0 left-0 w-full ${effectiveHasBottomNeighbor ? "h-full" : "h-[110.8%]"} pointer-events-none overflow-visible`}
            shapeRendering="geometricPrecision"
          >
            <defs>
              <linearGradient id={`blue-shelf-${reactId}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={blueShades.shelfTop} />
                <stop offset="72%" stopColor={blueShades.shelfTop} />
                <stop offset="100%" stopColor={blueShades.shelfBottom} />
              </linearGradient>
              <linearGradient id={`blue-face-${reactId}`} x1="12%" y1="0%" x2="88%" y2="100%">
                <stop offset="0%" stopColor={blueShades.faceTop} />
                <stop offset="50%" stopColor={blueShades.faceMid} />
                <stop offset="91%" stopColor={blueShades.faceBottom} />
                <stop offset="100%" stopColor={blueShades.bottomBevel} />
              </linearGradient>
              <radialGradient id={`blue-dome-${reactId}`} cx="32%" cy="24%" r="68%">
                <stop offset="0%" stopColor={blueShades.domeGlow} stopOpacity="0.34" />
                <stop offset="55%" stopColor={blueShades.faceMid} stopOpacity="0" />
                <stop offset="100%" stopColor={blueShades.bottomBevel} stopOpacity="0.16" />
              </radialGradient>
              <linearGradient id={`blue-top-rim-${reactId}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={blueShades.topEdge} stopOpacity="0.96" />
                <stop offset="50%" stopColor={blueShades.topEdge} stopOpacity="0.48" />
                <stop offset="100%" stopColor={blueShades.faceTop} stopOpacity="0" />
              </linearGradient>
              <linearGradient id={`blue-left-rim-${reactId}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={blueShades.leftRim} stopOpacity="0.88" />
                <stop offset="55%" stopColor={blueShades.leftRim} stopOpacity="0.28" />
                <stop offset="100%" stopColor={blueShades.faceMid} stopOpacity="0" />
              </linearGradient>
              <linearGradient id={`blue-right-rim-${reactId}`} x1="100%" y1="0%" x2="0%" y2="0%">
                <stop offset="0%" stopColor={blueShades.rightRim} stopOpacity="0.88" />
                <stop offset="100%" stopColor={blueShades.faceMid} stopOpacity="0" />
              </linearGradient>
              <linearGradient id={`blue-bot-rim-${reactId}`} x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor={blueShades.bottomBevel} stopOpacity="0.95" />
                <stop offset="55%" stopColor={blueShades.bottomBevel} stopOpacity="0.40" />
                <stop offset="100%" stopColor={blueShades.faceBottom} stopOpacity="0" />
              </linearGradient>
              <radialGradient id={`blue-spec-halo-${reactId}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={blueShades.specular} stopOpacity="0.72" />
                <stop offset="48%" stopColor={blueShades.specular} stopOpacity="0.28" />
                <stop offset="100%" stopColor={blueShades.specular} stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`blue-spec-pill-${reactId}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.82" />
                <stop offset="55%" stopColor={blueShades.specular} stopOpacity="0.72" />
                <stop offset="100%" stopColor={blueShades.specular} stopOpacity="0" />
              </radialGradient>
              <clipPath id={`blue-face-clip-${reactId}`}>
                <rect x="0.6" y="0.6" width="98.8" height="98.8" rx="8.5" ry="8.5" />
              </clipPath>
            </defs>

            {/* 3D Alt Taban Rafı (Yalnızca altında başka blok olmayan bloklarda görünür) */}
            {!effectiveHasBottomNeighbor && (
              <>
                <rect
                  x="0.8"
                  y="9"
                  width="98.4"
                  height="101.5"
                  rx="8.5"
                  ry="8.5"
                  fill={`url(#blue-shelf-${reactId})`}
                />
                <rect
                  x="0.8"
                  y="9"
                  width="98.4"
                  height="101.5"
                  rx="8.5"
                  ry="8.5"
                  fill="none"
                  stroke={blueShades.outline}
                  strokeWidth="0.9"
                />
              </>
            )}

            {/* Ana Ön Kare Yastık Yüzey */}
            <g clipPath={`url(#blue-face-clip-${reactId})`}>
              <rect
                x="0.6"
                y="0.6"
                width="98.8"
                height="98.8"
                rx="8.5"
                ry="8.5"
                fill={`url(#blue-face-${reactId})`}
              />
              {/* 3D Yastık Bombesi */}
              <rect x="0.6" y="0.6" width="98.8" height="98.8" fill={`url(#blue-dome-${reactId})`} />
              {/* Üst Parlak Pah Yansıması */}
              <rect x="0.6" y="0.6" width="98.8" height="9.5" fill={`url(#blue-top-rim-${reactId})`} />
              {/* Sol Parlak Pah Yansıması */}
              <rect x="0.6" y="0.6" width="8.5" height="98.8" fill={`url(#blue-left-rim-${reactId})`} />
              {/* Sağ Kavisli Gölge Pahı */}
              <rect x="91.5" y="0.6" width="7.9" height="98.8" fill={`url(#blue-right-rim-${reactId})`} />
              {/* Alt Kavisli Gölge Pahı (Üst üste binen bloklarda net eklem gölgesi oluşturur) */}
              <rect x="0.6" y="90.5" width="98.8" height="8.9" fill={`url(#blue-bot-rim-${reactId})`} />
              {/* Sol Üst Köşe Kavisli İnce Yansıma Çizgisi */}
              <path
                d="M 2.3 22 L 2.3 9.8 Q 2.3 2.3 9.8 2.3 L 24 2.3"
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.45"
                strokeOpacity="0.46"
                strokeLinecap="round"
              />
              {/* Sol Üst Köşe Glossy Parlama Noktası & Halesi */}
              <circle cx="7.4" cy="7.2" r="10.2" fill={`url(#blue-spec-halo-${reactId})`} />
              <ellipse
                cx="6.1"
                cy="6.0"
                rx="4.5"
                ry="2.0"
                transform="rotate(-43 6.1 6.0)"
                fill={`url(#blue-spec-pill-${reactId})`}
              />
            </g>

            {/* Tüm Bloklarda Keskin Dış Çerçeve / Ayrım Çizgisi */}
            <rect
              x="0.6"
              y="0.6"
              width="98.8"
              height="98.8"
              rx="8.5"
              ry="8.5"
              fill="none"
              stroke={blueShades.outline}
              strokeWidth="1.15"
            />
          </svg>

          {!imageError && !(isFrozen && !isClearing) && (
            <>
              <img
                src={blueTileImgSrc}
                alt=""
                className={`absolute top-0 left-0 w-full ${effectiveHasBottomNeighbor ? "h-full" : "h-[110.8%]"} max-w-none block object-fill pointer-events-none select-none`}
                draggable={false}
                loading="eager"
                decoding="sync"
                onError={() => setImageError(true)}
              />
              {/* Sol üst köşedeki parlak yansımayı her boyutta daha net ve belirgin yapan vektörel parlama katmanı */}
              <svg
                viewBox="0 0 100 100"
                className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-10"
                shapeRendering="geometricPrecision"
              >
                <defs>
                  <radialGradient id={`blue-ov-halo-${reactId}`} cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.44" />
                    <stop offset="45%" stopColor={blueShades.specular} stopOpacity="0.24" />
                    <stop offset="100%" stopColor={blueShades.specular} stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id={`blue-ov-pill-${reactId}`} cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                    <stop offset="52%" stopColor="#ffffff" stopOpacity="0.68" />
                    <stop offset="82%" stopColor={blueShades.specular} stopOpacity="0.32" />
                    <stop offset="100%" stopColor={blueShades.specular} stopOpacity="0" />
                  </radialGradient>
                  <clipPath id={`blue-ov-clip-${reactId}`}>
                    <rect x="1.2" y="1.0" width="97.6" height="97.8" rx="8.2" ry="8.2" />
                  </clipPath>
                </defs>
                <g clipPath={`url(#blue-ov-clip-${reactId})`}>
                  <path
                    d="M 2.4 16.5 L 2.4 9.6 Q 2.4 2.4 9.6 2.4 L 18.5 2.4"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="1.25"
                    strokeOpacity="0.36"
                    strokeLinecap="round"
                  />
                  <circle cx="7.2" cy="7.0" r="10.5" fill={`url(#blue-ov-halo-${reactId})`} />
                  <ellipse
                    cx="6.0"
                    cy="5.9"
                    rx="4.3"
                    ry="1.9"
                    transform="rotate(-43 6.0 5.9)"
                    fill={`url(#blue-ov-pill-${reactId})`}
                  />
                </g>
              </svg>
            </>
          )}

          {/* Patlama Ön İzlemesi Işıması */}
          {(isClearingPreview || glow) && !isGhost && (
            <svg
              viewBox="0 0 100 110.8"
              className="absolute top-0 left-0 w-full h-[110.8%] pointer-events-none overflow-visible z-20"
            >
              <rect
                x="1"
                y="1"
                width="98"
                height="108.8"
                rx="8.5"
                ry="8.5"
                fill="none"
                stroke={glowColor}
                strokeWidth="2.2"
                strokeOpacity="0.52"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  filter: `drop-shadow(0 0 5px ${glowColor}99)`,
                }}
              />
            </svg>
          )}
        </div>
      ) : isCustomTheme ? (
        <div className="relative w-full h-full aspect-square overflow-visible pointer-events-none select-none">
          {/* 1. GÜVENLİ VEKTÖREL 3D YASTIK BLOK TABANI: Görseller yüklenirken veya geçişlerde bile tam 3D derinlikte görünür (asla düz/1D kalmaz) */}
          <svg
            viewBox={effectiveHasBottomNeighbor ? "0 0 100 105.3" : "0 0 100 113.4"}
            className={`absolute top-0 left-0 w-full ${effectiveHasBottomNeighbor ? "h-[105.3%]" : "h-[113.4%]"} pointer-events-none overflow-visible`}
          >
            <defs>
              <linearGradient id={`cushion-shelf-${reactId}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={cushionShades.shelfBase} />
                <stop offset="100%" stopColor={cushionShades.shelfDarkest} />
              </linearGradient>
              <linearGradient id={`cushion-face-${reactId}`} x1="15%" y1="0%" x2="85%" y2="100%">
                <stop offset="0%" stopColor={cushionShades.faceTop} />
                <stop offset="52%" stopColor={cushionShades.faceMid} />
                <stop offset="100%" stopColor={cushionShades.faceBottom} />
              </linearGradient>
            </defs>
            {/* 3D Alt Taban Rafı */}
            <rect
              x="0"
              y="0"
              width="100"
              height={effectiveHasBottomNeighbor ? "105.3" : "113.4"}
              rx="14"
              ry="14"
              fill={`url(#cushion-shelf-${reactId})`}
            />
            {/* Tam Kare Üst Yastık Yüzeyi (3D Işık Geçişli) */}
            <rect
              x="0"
              y="0"
              width="100"
              height="100"
              rx="14"
              ry="14"
              fill={`url(#cushion-face-${reactId})`}
            />
            {/* Üst ve Sol 3D Yastık Parıltısı (PNG altında taşmaması için yumuşak) */}
            <path
              d="M 14 2 L 86 2 Q 98 2 98 14 L 98 22"
              fill="none"
              stroke={cushionShades.highlightRim}
              strokeWidth="1.6"
              strokeOpacity={imageError ? 0.8 : 0.18}
              strokeLinecap="round"
            />
            <rect
              x="1.5"
              y="1.5"
              width="97"
              height="97"
              rx="13"
              ry="13"
              fill="none"
              stroke={cushionShades.shadowRim}
              strokeWidth="1.5"
            />
          </svg>

          {/* 2. DOKU GÖRSELİ:
              - Gün Batımı (ORANGE): KULLANICI İSTEĞİ: Sadece Gün Batımının blokları Görsel 1'deki gibi fırça izli / ahşap dokulu (/assets/wood_tiles_sunset/) */}
          {!imageError && (
            <img
              src={customTileImgSrc}
              alt=""
              className={`absolute top-0 left-0 w-full ${effectiveHasBottomNeighbor ? "h-[105.3%]" : "h-[113.4%]"} max-w-none block object-fill pointer-events-none select-none`}
              draggable={false}
              loading="eager"
              decoding="sync"
              onError={() => setImageError(true)}
            />
          )}

          {/* Patlama Ön İzlemesi: Beyaz çizgiler kaldırıldı, sadece yumuşak renk ışıması */}
          {(isClearingPreview || glow) && !isGhost && (
            <svg
              viewBox="0 0 100 113.4"
              className="absolute top-0 left-0 w-full h-[113.4%] pointer-events-none overflow-visible z-20"
            >
              <rect
                x="1.5"
                y="1.5"
                width="97"
                height="110.4"
                rx={15}
                ry={15}
                fill="none"
                stroke={glowColor}
                strokeWidth="2.2"
                strokeOpacity="0.45"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  filter: `drop-shadow(0 0 5px ${glowColor}99)`,
                }}
              />
            </svg>
          )}
        </div>
      ) : (
        /* MEVCUT 4K ULTRA-SHARP KRİSTAL KESİM GEOMETRİSİ (SPACE VE DİĞER TEMALAR İÇİN) */
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full aspect-square block pointer-events-none overflow-visible"
          preserveAspectRatio="xMidYMid meet"
          shapeRendering="geometricPrecision"
          textRendering="geometricPrecision"
        >
          <defs>
            {/* Tile outer clip - Ana tema ve Nane Yeşili kristal kesim (0), Kuzey Işıkları (4), diğerleri (3.5) */}
            <clipPath id={`clip-${reactId}`}>
              <rect
                width="100"
                height="100"
                rx={isSpaceLikeTheme || isGreenTheme ? 0 : isCyanTheme ? 4 : 3.5}
                ry={isSpaceLikeTheme || isGreenTheme ? 0 : isCyanTheme ? 4 : 3.5}
              />
            </clipPath>

            {/* Kuzey Işıkları (CYAN) Ön İzleme Aurora Gradyan Çerçevesi */}
            {isCyanTheme && (
              <linearGradient id={`aurora-preview-grad-${reactId}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00f2fe" />
                <stop offset="25%" stopColor="#ffffff" />
                <stop offset="50%" stopColor="#34d399" />
                <stop offset="75%" stopColor="#f43f5e" />
                <stop offset="100%" stopColor="#fbbf24" />
              </linearGradient>
            )}
            {/* Görsel 1'deki Toz Mavi LIKE Başparmak Gradyanı */}
            <linearGradient id={`like-blue-grad-${reactId}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="35%" stopColor="#bae6fd" />
              <stop offset="70%" stopColor="#7dd3fc" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>

          <g clipPath={`url(#clip-${reactId})`}>
            {/* Base block color */}
            <rect
              width="100"
              height="100"
              rx={isSpaceLikeTheme || isGreenTheme ? 0 : isCyanTheme ? 4 : 3.5}
              ry={isSpaceLikeTheme || isGreenTheme ? 0 : isCyanTheme ? 4 : 3.5}
              fill={shades.center}
            />

            {/* 3D Top Bevel (Yamuk şekli) */}
            <polygon
              points={isCyanTheme ? "0,0 100,0 84,16 16,16" : "0,0 100,0 86,14 14,14"}
              fill={shades.top}
            />

            {/* 3D Left Bevel (Yamuk şekli) */}
            <polygon
              points={isCyanTheme ? "0,0 16,16 16,84 0,100" : `0,0 14,14 14,${bottomBevelY} 0,100`}
              fill={shades.left}
            />

            {/* 3D Right Bevel (Yamuk şekli) */}
            <polygon
              points={isCyanTheme ? "100,0 100,100 84,84 84,16" : `100,0 100,100 86,${bottomBevelY} 86,14`}
              fill={shades.right}
            />

            {/* 3D Bottom Bevel (Yamuk şekli) */}
            <polygon
              points={isCyanTheme ? "0,100 100,100 84,84 16,84" : `0,100 100,100 86,${bottomBevelY} 14,${bottomBevelY}`}
              fill={shades.bottom}
            />

            {/* 4K Ultra-Sharp Sub-pixel Specular Rim */}
            <line x1="0" y1="0.6" x2="100" y2="0.6" stroke="white" strokeOpacity={isCyanTheme ? 0.45 : 0.4} strokeWidth="0.8" />
            <line x1="0.6" y1="0" x2="0.6" y2="100" stroke="white" strokeOpacity={isCyanTheme ? 0.35 : 0.25} strokeWidth="0.8" />

            {/* 3D Raised Center Square Face */}
            <rect
              x={isCyanTheme ? 16 : 14}
              y={isCyanTheme ? 16 : 14}
              width={isCyanTheme ? 68 : 72}
              height={isCyanTheme ? 68 : (bottomBevelY - 14)}
              rx={isCyanTheme ? 2 : isSpaceLikeTheme ? 0 : (isClearingPreview || glow) ? 10 : 2}
              ry={isCyanTheme ? 2 : isSpaceLikeTheme ? 0 : (isClearingPreview || glow) ? 10 : 2}
              fill={shades.center}
            />

            {/* 4K Micro-Emboss Inner Ridge */}
            <polyline
              points={isCyanTheme ? "16,84 16,16 84,16" : `14,${bottomBevelY} 14,14 86,14`}
              fill="none"
              stroke="white"
              strokeWidth="0.7"
              strokeOpacity={isCyanTheme ? 0.35 : 0.28}
            />

            {/* Bevel Corner Seams */}
            <line x1="0" y1="0" x2={isCyanTheme ? 16 : 14} y2={isCyanTheme ? 16 : 14} stroke="black" strokeOpacity={0.18} strokeWidth="1.2" />
            <line x1="100" y1="0" x2={isCyanTheme ? 84 : 86} y2={isCyanTheme ? 16 : 14} stroke="black" strokeOpacity={0.22} strokeWidth="1.2" />
            <line x1="100" y1="100" x2={isCyanTheme ? 84 : 86} y2={isCyanTheme ? 84 : bottomBevelY} stroke="black" strokeOpacity={0.35} strokeWidth="1.4" />
            <line x1="0" y1="100" x2={isCyanTheme ? 16 : 14} y2={isCyanTheme ? 84 : bottomBevelY} stroke="black" strokeOpacity={0.22} strokeWidth="1.2" />

            {/* 3D Center Square Bottom-Right Shadow Ridge */}
            <polyline
              points={isCyanTheme ? "16,84 84,84 84,16" : `14,${bottomBevelY} 86,${bottomBevelY} 86,14`}
              fill="none"
              stroke="black"
              strokeWidth={isCyanTheme ? 0.9 : 1.2}
              strokeOpacity={isCyanTheme ? 0.18 : 0.25}
            />

            {/* Orman Yeşili (GREEN) bitişik bloklarda ince keskin ayrım çizgisi */}
            {isGreenTheme && (
              <rect
                x="0.35"
                y="0.35"
                width="99.3"
                height="99.3"
                rx="0"
                ry="0"
                fill="none"
                stroke="rgba(0, 0, 0, 0.24)"
                strokeWidth="0.7"
              />
            )}

            {/* Kuzey Işıkları (CYAN) bloğu çevreleyen çok hafif temiz dış kenarlık */}
            {isCyanTheme && (
              <rect
                x="0.5"
                y="0.5"
                width="99"
                height="99"
                rx="4"
                ry="4"
                fill="none"
                stroke="rgba(0,0,0,0.14)"
                strokeWidth="1"
              />
            )}

            {/* PATLAMA ÖN İZLEME IŞILTISI: Beyaz çizgisiz yumuşak dış ışıltı */}
            {(glow || isClearingPreview) && !isGhost && (
              <rect
                x="-2"
                y="-2"
                width="104"
                height="104"
                rx="7"
                ry="7"
                fill="none"
                stroke={glowColor}
                strokeWidth="1.8"
                strokeOpacity="0.5"
                style={{
                  filter: `drop-shadow(0 0 4px ${glowColor}99) drop-shadow(0 0 8px ${glowColor}55)`,
                }}
              />
            )}
          </g>
        </svg>
      )}

      {/* Videodaki gibi yeni yerleşen blok parçalarına gelen ve 1 sn sonra yok olan Toz Mavi LIKE (👍) */}
      {hasLike && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-30">
          <div className="w-[62%] h-[62%] animate-placed-like-1s flex items-center justify-center drop-shadow-[0_2px_5px_rgba(0,0,0,0.38)]">
            <svg
              viewBox="0 0 100 100"
              className="w-full h-full overflow-visible"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id={`placed-like-blue-${reactId}`} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#f0f9ff" />
                  <stop offset="25%" stopColor="#bae6fd" />
                  <stop offset="65%" stopColor="#7dd3fc" />
                  <stop offset="100%" stopColor="#38bdf8" />
                </linearGradient>
              </defs>
              {/* Beyaz Dış Kontur (Sticker efekti) */}
              <path
                d="M 28 42 C 28 24, 42 16, 46 8 C 49 2, 57 2, 59 8 C 61 17, 57 26, 57 34 L 84 34 C 94 34, 98 40, 96 48 L 90 78 C 88 86, 80 90, 72 90 L 32 90 C 26 90, 22 86, 22 80 L 22 48 C 22 44, 26 42, 28 42 Z"
                fill="#ffffff"
                stroke="#0369a1"
                strokeWidth="7"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <rect
                x="8"
                y="46"
                width="18"
                height="44"
                rx="5"
                fill="#ffffff"
                stroke="#0369a1"
                strokeWidth="7"
                strokeLinejoin="round"
              />
              {/* Toz Mavi Başparmak Gövdesi */}
              <path
                d="M 28 42 C 28 24, 42 16, 46 8 C 49 2, 57 2, 59 8 C 61 17, 57 26, 57 34 L 84 34 C 94 34, 98 40, 96 48 L 90 78 C 88 86, 80 90, 72 90 L 32 90 C 26 90, 22 86, 22 80 L 22 48 C 22 44, 26 42, 28 42 Z"
                fill={`url(#placed-like-blue-${reactId})`}
                stroke="#0284c7"
                strokeWidth="3.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {/* Bilek / Manşet */}
              <rect
                x="8"
                y="46"
                width="18"
                height="44"
                rx="4"
                fill={`url(#placed-like-blue-${reactId})`}
                stroke="#0284c7"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              {/* Parmak kıvrımları */}
              <line x1="74" y1="48" x2="56" y2="48" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
              <line x1="72" y1="62" x2="56" y2="62" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
              <line x1="70" y1="76" x2="56" y2="76" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
              {/* Başparmak üstü beyaz parlama */}
              <ellipse cx="50" cy="18" rx="3" ry="6" fill="#ffffff" opacity="0.9" transform="rotate(-15 50 18)" />
            </svg>
          </div>
        </div>
      )}

      {/* Frozen mode snowflake icon overlay */}
      {isFrozen && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <Snowflake
            className={`w-5 h-5 sm:w-6 sm:h-6 text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)] ${
              isClearing
                ? "animate-spin text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.95)] scale-110"
                : "animate-pulse"
            }`}
            strokeWidth={2.4}
          />
          {frozenRemaining > 1 && (
            <span className="absolute bottom-0.5 right-0.5 text-[8px] sm:text-[9px] font-black font-mono rounded-full w-3.5 h-3.5 flex items-center justify-center shadow-sm border bg-white/95 text-blue-950 border-blue-300">
              {frozenRemaining}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
