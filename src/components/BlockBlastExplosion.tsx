import React, { useEffect, useRef } from "react";
import BlockTile, { getThemeColor } from "./BlockTile";
import { GameTheme } from "../types";

export interface ExplodingCellData {
  r: number;
  c: number;
  color: string;
  delayMs: number;
}

export interface BlockBlastExplosionData {
  id: string;
  rows: number[];
  cols: number[];
  cells: ExplodingCellData[];
  primaryColor: string;
}

interface BlockBlastExplosionProps {
  data: BlockBlastExplosionData | null;
  theme?: GameTheme;
  onCellBurst?: (r: number, c: number, color: string) => void;
  onComplete?: () => void;
}

interface CubePos {
  left: number;
  top: number;
  size: number;
  tilt: number;
  spinDir?: number;
}

interface SparkPos {
  left: number;
  top: number;
  size: number;
}

interface LaneCubePattern {
  big: CubePos;
  mid: CubePos;
  mini: CubePos;
  sparks: SparkPos[];
}

/* =========================================================================
   GÜN BATIMI 3D BLOK PATLAMA DÜZENİ:
   1. Bloklar kesinlikle İÇ İÇE GEÇMEZ: Bounding box'ları çakışmayacak şekilde temiz ayrılmıştır.
   2. Büyük (~58-60%), orta (~42%) ve küçük (~30%) küplerle zengin, dolu ve kalabalık görünür.
   3. Görseldeki yerine ulaştığında HIZLICA 80 DERECE DÖNER.
   4. Dönüş bittikten SONRA su gibi akıcı eriyerek tamamen yok olur.
   ========================================================================= */
const LANE_CUBE_PATTERNS: LaneCubePattern[] = [
  // 0. Hücre: Sol büyük blok, sağ-üst orta blok, sağ-alt küçük blok (İç içe değil, 0 derece düz başlar)
  {
    big: { left: 0, top: 16, size: 58, tilt: 0, spinDir: -1 },
    mid: { left: 60, top: 8, size: 42, tilt: 0, spinDir: 1 },
    mini: { left: 64, top: 58, size: 30, tilt: 0, spinDir: -1 },
    sparks: [{ left: 88, top: 4, size: 6 }, { left: 4, top: 82, size: 5 }],
  },
  // 1. Hücre: Sağ büyük blok, sol-üst orta blok, sol-alt küçük blok
  {
    big: { left: 40, top: 16, size: 58, tilt: 0, spinDir: 1 },
    mid: { left: -4, top: 6, size: 42, tilt: 0, spinDir: -1 },
    mini: { left: 2, top: 56, size: 30, tilt: 0, spinDir: 1 },
    sparks: [{ left: 6, top: 90, size: 6 }, { left: 92, top: 8, size: 5 }],
  },
  // 2. Hücre: Üst büyük blok, sağ-alt orta blok, sol-alt küçük blok
  {
    big: { left: 6, top: -2, size: 58, tilt: 0, spinDir: -1 },
    mid: { left: 46, top: 60, size: 42, tilt: 0, spinDir: 1 },
    mini: { left: -4, top: 62, size: 30, tilt: 0, spinDir: -1 },
    sparks: [{ left: 88, top: 20, size: 6 }, { left: 34, top: 88, size: 5 }],
  },
  // 3. Hücre: Sağ-alt büyük blok, sol-orta orta blok, sol-üst küçük blok
  {
    big: { left: 40, top: 26, size: 60, tilt: 0, spinDir: 1 },
    mid: { left: -6, top: 38, size: 42, tilt: 0, spinDir: -1 },
    mini: { left: 6, top: 4, size: 30, tilt: 0, spinDir: 1 },
    sparks: [{ left: 10, top: 86, size: 6 }, { left: 86, top: 10, size: 5 }],
  },
  // 4. Hücre: Alt-orta büyük blok, sol-üst orta blok, sağ-üst küçük blok
  {
    big: { left: 18, top: 38, size: 58, tilt: 0, spinDir: -1 },
    mid: { left: -6, top: -6, size: 42, tilt: 0, spinDir: 1 },
    mini: { left: 68, top: 2, size: 30, tilt: 0, spinDir: -1 },
    sparks: [{ left: 88, top: 58, size: 6 }, { left: 6, top: 62, size: 5 }],
  },
  // 5. Hücre: Sol büyük blok, sağ-üst orta blok, sağ-alt küçük blok
  {
    big: { left: -2, top: 22, size: 58, tilt: 0, spinDir: 1 },
    mid: { left: 58, top: 4, size: 42, tilt: 0, spinDir: -1 },
    mini: { left: 60, top: 56, size: 30, tilt: 0, spinDir: 1 },
    sparks: [{ left: 12, top: 88, size: 6 }, { left: 88, top: 92, size: 5 }],
  },
  // 6. Hücre: Sağ-üst büyük blok, sol-orta orta blok, alt-sağ küçük blok
  {
    big: { left: 40, top: -2, size: 58, tilt: 0, spinDir: 1 },
    mid: { left: -6, top: 24, size: 42, tilt: 0, spinDir: -1 },
    mini: { left: 46, top: 64, size: 30, tilt: 0, spinDir: 1 },
    sparks: [{ left: 88, top: 60, size: 6 }, { left: 8, top: 80, size: 5 }],
  },
  // 7. Hücre: Sol-alt büyük blok, sağ-üst orta blok, sol-üst küçük blok
  {
    big: { left: 4, top: 36, size: 60, tilt: 0, spinDir: 1 },
    mid: { left: 56, top: -8, size: 42, tilt: 0, spinDir: -1 },
    mini: { left: 2, top: 2, size: 30, tilt: 0, spinDir: 1 },
    sparks: [{ left: 88, top: 46, size: 6 }, { left: 40, top: 6, size: 5 }],
  },
];

/* =========================================================================
   KUZEY IŞIKLARI (CYAN) — VİDEODAKİYLE 1'E 1 AYNI PATLAMA ŞABLONU:
   Merkezde toplanmış parlak 3D mini yuvarlatılmış düz (0°) küpler hat boyunca
   iki uca doğru (cqw / cqh oranıyla %3..%97 aralığına) açılır.
   ========================================================================= */
interface CyanMiniCubeSpec {
  along: number;      // 0ms başlangıç konumu (% hat boyunca)
  cross: number;      // koridor eni boyunca konum (%36..%64)
  pct: number;        // hücre boyutuna göre % (13..42 -> düz yuvarlatılmış kareler)
  opacity: number;    // 0.30..1.0 parlak ön plan & derinlik katmanları
  driftPct: number;   // hat boyunca % cinsinden dışa açılma
  driftCross: number; // px enine hafif hareket (kesinlikle 0° düz, çapraz yok)
  delayMs: number;    // ms başlangıç gecikmesi
  earlyFade?: boolean;// Başlangıçta kalabalık patlayıp ~150ms içinde azalarak sönen ek küpler
}

const CYAN_ROW_MINICUBES: CyanMiniCubeSpec[] = [
  // Başlangıçta (~0..150ms) kalabalığı oluşturan 14 erken sönen düz (0°) küp
  { along: 19, cross: 56, pct: 16, opacity: 0.78, driftPct: -13, driftCross: 5,  delayMs: 0, earlyFade: true },
  { along: 28, cross: 40, pct: 20, opacity: 0.88, driftPct: -18, driftCross: -6, delayMs: 0, earlyFade: true },
  { along: 34, cross: 60, pct: 23, opacity: 0.94, driftPct: -21, driftCross: 6,  delayMs: 0, earlyFade: true },
  { along: 38, cross: 48, pct: 28, opacity: 0.96, driftPct: -22, driftCross: -3, delayMs: 0, earlyFade: true },
  { along: 41, cross: 37, pct: 18, opacity: 0.62, driftPct: -19, driftCross: -7, delayMs: 0, earlyFade: true },
  { along: 45, cross: 62, pct: 24, opacity: 0.92, driftPct: -14, driftCross: 6,  delayMs: 0, earlyFade: true },
  { along: 48, cross: 43, pct: 32, opacity: 0.98, driftPct: -10, driftCross: -4, delayMs: 0, earlyFade: true },
  { along: 52, cross: 57, pct: 32, opacity: 0.98, driftPct: 10,  driftCross: 4,  delayMs: 0, earlyFade: true },
  { along: 55, cross: 38, pct: 24, opacity: 0.92, driftPct: 14,  driftCross: -6, delayMs: 0, earlyFade: true },
  { along: 59, cross: 63, pct: 18, opacity: 0.64, driftPct: 19,  driftCross: 7,  delayMs: 0, earlyFade: true },
  { along: 62, cross: 52, pct: 28, opacity: 0.96, driftPct: 22,  driftCross: 3,  delayMs: 0, earlyFade: true },
  { along: 66, cross: 40, pct: 23, opacity: 0.94, driftPct: 21,  driftCross: -6, delayMs: 0, earlyFade: true },
  { along: 72, cross: 59, pct: 20, opacity: 0.88, driftPct: 18,  driftCross: 6,  delayMs: 0, earlyFade: true },
  { along: 81, cross: 44, pct: 16, opacity: 0.76, driftPct: 13,  driftCross: -5, delayMs: 0, earlyFade: true },

  // Patlama boyunca hat sonuna kadar akıp sönen 16 ana düz (0°) küp
  { along: 14, cross: 48, pct: 13, opacity: 0.34, driftPct: -11, driftCross: -3, delayMs: 0 },
  { along: 23, cross: 58, pct: 21, opacity: 0.96, driftPct: -18, driftCross: 6,  delayMs: 0 },
  { along: 31, cross: 45, pct: 19, opacity: 0.44, driftPct: -22, driftCross: -4, delayMs: 2 },
  { along: 36, cross: 50, pct: 33, opacity: 1.00, driftPct: -26, driftCross: 0,  delayMs: 0 },
  { along: 42, cross: 44, pct: 26, opacity: 0.96, driftPct: -21, driftCross: -5, delayMs: 0 },
  { along: 46, cross: 50, pct: 42, opacity: 1.00, driftPct: -14, driftCross: 0,  delayMs: 0 },
  { along: 48, cross: 61, pct: 20, opacity: 0.56, driftPct: -6,  driftCross: 5,  delayMs: 2 },
  { along: 51, cross: 50, pct: 42, opacity: 1.00, driftPct: 10,  driftCross: 0,  delayMs: 0 },
  { along: 52, cross: 39, pct: 22, opacity: 0.52, driftPct: 5,   driftCross: -5, delayMs: 0 },
  { along: 56, cross: 44, pct: 26, opacity: 0.96, driftPct: 17,  driftCross: -5, delayMs: 0 },
  { along: 59, cross: 59, pct: 21, opacity: 0.42, driftPct: 24,  driftCross: 7,  delayMs: 2 },
  { along: 63, cross: 50, pct: 34, opacity: 1.00, driftPct: 22,  driftCross: 0,  delayMs: 0 },
  { along: 69, cross: 43, pct: 21, opacity: 0.44, driftPct: 21,  driftCross: -5, delayMs: 2 },
  { along: 75, cross: 49, pct: 24, opacity: 0.88, driftPct: 18,  driftCross: 0,  delayMs: 0 },
  { along: 80, cross: 60, pct: 17, opacity: 0.64, driftPct: 15,  driftCross: 5,  delayMs: 0 },
  { along: 86, cross: 46, pct: 13, opacity: 0.34, driftPct: 11,  driftCross: -3, delayMs: 0 },
];

function getCyanExplosionPalette(hexColor: string) {
  const norm = (hexColor || "#4ec3e0").trim().toLowerCase();

  // Video & ekran görüntülerindekiyle 1'e 1 aynı stil:
  // - Açık buz tahtası (#def4f8) üzerinde alt hücre çizgilerini asla göstermeyen yüksek opaklıklı canlı mücevher koridor
  // - Mini kareler: tebeşir beyazına kaçmayan canlı 2 tonlu diyagonal gradyanlı, keskin net 0° yuvarlatılmış kareler
  // 1. Somon Mercan Pembe (#ef7878)
  if (norm === "#ef7878" || norm === "#d81e28" || norm === "#ef4444" || norm === "#f43f5e" || norm === "#fa5252") {
    return {
      edgeTone: "rgb(232, 42, 62)",
      midTone: "rgb(176, 16, 40)",
      ribbonBorder: "rgba(255, 114, 126, 1)",
      ribbonGlow: "0 0 8px 1px rgba(255, 72, 88, 0.76), inset 0 0 10px rgba(255, 118, 130, 0.45)",
      coreSpine: "rgba(255, 206, 212, 0.72)",
      edgeAura: "rgba(255, 96, 106, 0.10)",
      cubeLight: "#ff8c98",
      cubeDeep: "#ed2442",
    };
  }

  // 2. Canlı Sıcak Altın Sarısı (#f5ad26)
  if (norm === "#f5ad26" || norm === "#f59e0b" || norm === "#fbbf24" || norm === "#ff8500" || norm === "#f59f00") {
    return {
      edgeTone: "rgb(232, 126, 4)",
      midTone: "rgb(182, 84, 2)",
      ribbonBorder: "rgba(255, 214, 78, 1)",
      ribbonGlow: "0 0 8px 1px rgba(255, 174, 20, 0.76), inset 0 0 10px rgba(255, 210, 70, 0.45)",
      coreSpine: "rgba(255, 240, 170, 0.75)",
      edgeAura: "rgba(255, 180, 32, 0.10)",
      cubeLight: "#ffdc58",
      cubeDeep: "#f48400",
    };
  }

  // 3. Canlı Buz Açık Mavi / Camgöbeği (#4ec3e0)
  if (norm === "#4ec3e0" || norm === "#2279ff" || norm === "#38bdf8" || norm === "#0ea5e9" || norm === "#22b8cf") {
    return {
      edgeTone: "rgb(16, 134, 204)",
      midTone: "rgb(8, 78, 152)",
      ribbonBorder: "rgba(96, 226, 255, 1)",
      ribbonGlow: "0 0 8px 1px rgba(42, 198, 244, 0.78), inset 0 0 10px rgba(96, 224, 255, 0.45)",
      coreSpine: "rgba(208, 248, 255, 0.75)",
      edgeAura: "rgba(64, 208, 242, 0.10)",
      cubeLight: "#76d6ff",
      cubeDeep: "#1498ec",
    };
  }

  // 4. Orman Yeşili (GREEN): Canlı Mavi (#1269f0 / #1e7eff) & Canlı Açık Lacivert (#0f48df / #1646df)
  if (norm === "#1269f0" || norm === "#1e7eff") {
    return {
      edgeTone: "rgb(20, 118, 246)",
      midTone: "rgb(10, 66, 186)",
      ribbonBorder: "rgba(104, 194, 255, 1)",
      ribbonGlow: "0 0 8px 1px rgba(30, 126, 255, 0.80), inset 0 0 10px rgba(104, 194, 255, 0.45)",
      coreSpine: "rgba(212, 240, 255, 0.78)",
      edgeAura: "rgba(30, 126, 255, 0.12)",
      cubeLight: "#78c2ff",
      cubeDeep: "#1876ff",
    };
  }
  if (norm === "#0f48df" || norm === "#1646df") {
    return {
      edgeTone: "rgb(24, 76, 226)",
      midTone: "rgb(10, 38, 156)",
      ribbonBorder: "rgba(110, 152, 255, 1)",
      ribbonGlow: "0 0 8px 1px rgba(22, 70, 223, 0.80), inset 0 0 10px rgba(110, 152, 255, 0.45)",
      coreSpine: "rgba(210, 226, 255, 0.76)",
      edgeAura: "rgba(22, 70, 223, 0.12)",
      cubeLight: "#749eff",
      cubeDeep: "#1648e6",
    };
  }

  // Genel hex fallback
  let r = 78, g = 195, b = 224;
  if (/^#[0-9a-f]{6}$/.test(norm)) {
    r = parseInt(norm.slice(1, 3), 16);
    g = parseInt(norm.slice(3, 5), 16);
    b = parseInt(norm.slice(5, 7), 16);
  }
  const mix = (c: number, target: number, ratio: number) =>
    Math.max(0, Math.min(255, Math.round(c * (1 - ratio) + target * ratio)));
  const deepR = Math.round(r * 0.62);
  const deepG = Math.round(g * 0.62);
  const deepB = Math.round(b * 0.62);
  const edgeR = Math.round(r * 0.86);
  const edgeG = Math.round(g * 0.86);
  const edgeB = Math.round(b * 0.86);
  const brightR = mix(r, 255, 0.40);
  const brightG = mix(g, 255, 0.40);
  const brightB = mix(b, 255, 0.40);

  return {
    edgeTone: `rgb(${edgeR}, ${edgeG}, ${edgeB})`,
    midTone: `rgb(${deepR}, ${deepG}, ${deepB})`,
    ribbonBorder: `rgba(${brightR}, ${brightG}, ${brightB}, 1)`,
    ribbonGlow: `0 0 8px 1px rgba(${r}, ${g}, ${b}, 0.76), inset 0 0 10px rgba(${brightR}, ${brightG}, ${brightB}, 0.45)`,
    coreSpine: `rgba(${mix(r, 255, 0.70)}, ${mix(g, 255, 0.70)}, ${mix(b, 255, 0.70)}, 0.72)`,
    edgeAura: `rgba(${r}, ${g}, ${b}, 0.10)`,
    cubeLight: `rgb(${mix(r, 255, 0.36)}, ${mix(g, 255, 0.36)}, ${mix(b, 255, 0.36)})`,
    cubeDeep: `rgb(${r}, ${g}, ${b})`,
  };
}

// Dikey patlamada gerçekçi patlama dağılımı (KULLANICI İSTEĞİ: YATAY MESAFESİ BİRAZ DAHA KÜÇÜLTÜLDÜ):
// Bloklar fırladıktan sonra yataylama mesafesi daha ölçülü bir saçılımla açılır (driftX: 7-12px arası),
// sanki havada donmuş gibi o dağılım açısını koruyarak sırayla aşağıdan yukarıya doğru su gibi ekrandan aşağı dökülür.
const VERTICAL_DISPERSION = [
  { driftX: -9, jumpY: -15, rot: -3 },   // r=0 (en üst): sola fırlar
  { driftX: 8, jumpY: -13, rot: 2.5 },   // r=1: sağa fırlar
  { driftX: -12, jumpY: -11, rot: -3.5 }, // r=2: sola fırlar
  { driftX: 11, jumpY: -9, rot: 3.5 },   // r=3: sağa fırlar
  { driftX: -10, jumpY: -8, rot: -3 },   // r=4: sola fırlar
  { driftX: 9, jumpY: -7, rot: 2.8 },    // r=5: sağa fırlar
  { driftX: -8, jumpY: -5, rot: -2.2 },  // r=6: sola fırlar
  { driftX: 7, jumpY: -4, rot: 2 },      // r=7 (en alt): sağa fırlar
];

// Yatay patlamada gerçekçi patlama dağılımı (KULLANICI İSTEĞİ: BLOKLARIN DİKEY UZAKLIKLARI KISILDI):
// Bloklar arası dikey mesafe daha ölçülü ve derli toplu bir yay kavisinde yükselip dökülür (jumpY: -18px ile -40px arası).
const HORIZONTAL_DISPERSION = [
  { driftX: -3, jumpY: -4, rot: -1 },   // c=0: sol kanat
  { driftX: -2, jumpY: -6, rot: -0.7 }, // c=1
  { driftX: -1, jumpY: -8, rot: -0.3 }, // c=2
  { driftX: 0,  jumpY: -8, rot: 0 },    // c=3: tepe kavis
  { driftX: 0,  jumpY: -8, rot: 0 },    // c=4: tepe kavis
  { driftX: 1,  jumpY: -8, rot: 0.3 },  // c=5
  { driftX: 2,  jumpY: -6, rot: 0.7 },  // c=6
  { driftX: 3,  jumpY: -4, rot: 1 },    // c=7: sağ kanat
];

export const BlockBlastExplosion: React.FC<BlockBlastExplosionProps> = ({
  data,
  theme = "BLUE" as GameTheme,
  onCellBurst,
  onComplete,
}) => {
  const onCellBurstRef = useRef(onCellBurst);
  onCellBurstRef.current = onCellBurst;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const currentTheme: GameTheme = theme || ("BLUE" as GameTheme);

  useEffect(() => {
    if (!data || data.cells.length === 0) return;

    const timers: NodeJS.Timeout[] = [];
    data.cells.forEach((cell) => {
      const t = setTimeout(() => {
        onCellBurstRef.current?.(cell.r, cell.c, cell.color);
      }, cell.delayMs);
      timers.push(t);
    });

    // Gün Batımı: 80 derece akıcı dönüş ve yerinde eriyiş (~680ms)
    // Nane Yeşili: Yeşim taşı 4K kristal parçalanma ve elmas ışıltısı (~540ms, sıfır kasma)
    // Kozmetik Ametist: 4K Ametist & Gül Pembesi prizmatik kristal patlaması (~540ms, 60 FPS akıcı)
    // Kuzey Işıkları: 4K Polar kristal & göksel elmas yıldız patlaması (~580ms, 60 FPS akıcı)
    // Gece Mavisi: tek parça havaya fırlayıp ekrandan aşağıya dökülüş (~720ms animasyon, seri ve akıcı)
    const isSunset = currentTheme === "ORANGE";
    const isMint = currentTheme === "MINT";
    const isCyan = currentTheme === "CYAN" || currentTheme === "GREEN";
    const isAmethyst = currentTheme === "PURPLE";

    const completeTimer = setTimeout(() => {
      onCompleteRef.current?.();
    }, isAmethyst ? 490 : isMint ? 540 : isCyan ? 330 : isSunset ? 560 : 640);
    timers.push(completeTimer);

    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, [data?.id]);

  if (!data || data.cells.length === 0) return null;

  const { rows, cols, cells, primaryColor, id } = data;
  const isSunset = currentTheme === "ORANGE";
  const isMint = currentTheme === "MINT";
  const isCyan = currentTheme === "CYAN" || currentTheme === "GREEN";
  const isAmethyst = currentTheme === "PURPLE";

  return (
    <div
      key={`blast-overlay-${id}`}
      style={{ zIndex: 45 }}
      className="absolute inset-0 pointer-events-none grid grid-cols-8 grid-rows-8 gap-0 overflow-visible [perspective:1000px]"
    >
      {/* 0. KUZEY IŞIKLARI (CYAN) & ORMAN YEŞİLİ (GREEN): REFERANS VİDEOYLA 1'E 1 AYNI DÜZ (0°) KÜP PATLAMASI */}
      {isCyan && (() => {
        const resolvedCyanColor = getThemeColor(
          primaryColor || cells[0]?.color || (currentTheme === "GREEN" ? "#1269f0" : "#4ec3e0"),
          currentTheme
        );
        const cyanPalette = getCyanExplosionPalette(resolvedCyanColor);
        return (
          <>
            {rows.map((r) => {
              const flip = r % 2 === 1;
              return (
                <div
                  key={`row-cyan-blast-${id}-${r}`}
                  style={{
                    gridRowStart: r + 1,
                    gridRowEnd: r + 2,
                    gridColumnStart: 1,
                    gridColumnEnd: 9,
                    zIndex: 45,
                  }}
                  className="relative w-full h-full pointer-events-none overflow-visible flex items-center justify-center"
                >
                  {/* 1. Net hatlı, saf canlı neon cam koridor (0..420ms) */}
                  <div
                    className="w-[100%] h-[96%] rounded-[3px] pointer-events-none animate-cyan-lane-ribbon-h"
                    style={{
                      background: `linear-gradient(180deg, ${cyanPalette.edgeTone} 0%, ${cyanPalette.midTone} 22%, ${cyanPalette.midTone} 78%, ${cyanPalette.edgeTone} 100%)`,
                      border: `1.5px solid ${cyanPalette.ribbonBorder}`,
                      boxShadow: cyanPalette.ribbonGlow,
                    }}
                  />
                  {/* 2. Açılış anında kısa merkez ışık yarığı (0..26ms) */}
                  <div
                    className="absolute inset-x-0 h-[78%] rounded-[3px] pointer-events-none animate-cyan-lane-core-h"
                    style={{
                      background: `linear-gradient(180deg, ${cyanPalette.edgeAura} 0%, ${cyanPalette.coreSpine} 50%, ${cyanPalette.edgeAura} 100%)`,
                    }}
                  />
                  {/* 3. cqw konteynerinde merkezden tüm hatta yayılan keskin kenarlı, bulanıksız düz (0°) kareler */}
                  <div
                    className="absolute inset-0 pointer-events-none overflow-visible"
                    style={{ containerType: "size" }}
                  >
                    {CYAN_ROW_MINICUBES.map((cube, cIdx) => {
                      const leftPct = flip ? 100 - cube.along : cube.along;
                      const topPct = flip ? 100 - cube.cross : cube.cross;
                      const dxPct = flip ? -cube.driftPct : cube.driftPct;
                      const dyPx = flip ? -cube.driftCross : cube.driftCross;
                      const isForeground = cube.opacity > 0.65;
                      return (
                        <div
                          key={`cyan-row-cube-${id}-${r}-${cIdx}`}
                          style={{
                            position: "absolute",
                            left: `${leftPct}%`,
                            top: `${topPct}%`,
                            height: `${cube.pct}%`,
                            aspectRatio: "1 / 1",
                            borderRadius: "21%",
                            background: `linear-gradient(135deg, ${cyanPalette.cubeLight} 0%, ${cyanPalette.cubeDeep} 100%)`,
                            animationDelay: `${cube.delayMs}ms`,
                            ["--cube-op" as any]: cube.opacity,
                            ["--cube-dx" as any]: `${dxPct}cqw`,
                            ["--cube-dy" as any]: `${dyPx}px`,
                            zIndex: isForeground ? 20 : 12,
                          }}
                          className={`${cube.earlyFade ? "animate-cyan-mini-cube-early" : "animate-cyan-mini-cube"} pointer-events-none`}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
            {cols.map((c) => {
              const flip = c % 2 === 1;
              return (
                <div
                  key={`col-cyan-blast-${id}-${c}`}
                  style={{
                    gridColumnStart: c + 1,
                    gridColumnEnd: c + 2,
                    gridRowStart: 1,
                    gridRowEnd: 9,
                    zIndex: 45,
                  }}
                  className="relative w-full h-full pointer-events-none overflow-visible flex items-center justify-center"
                >
                  {/* 1. Net hatlı, saf canlı neon cam dikey koridor (0..420ms) */}
                  <div
                    className="h-[100%] w-[96%] rounded-[3px] pointer-events-none animate-cyan-lane-ribbon-v"
                    style={{
                      background: `linear-gradient(90deg, ${cyanPalette.edgeTone} 0%, ${cyanPalette.midTone} 22%, ${cyanPalette.midTone} 78%, ${cyanPalette.edgeTone} 100%)`,
                      border: `1.5px solid ${cyanPalette.ribbonBorder}`,
                      boxShadow: cyanPalette.ribbonGlow,
                    }}
                  />
                  {/* 2. Açılış anında kısa dikey merkez ışık yarığı (0..26ms) */}
                  <div
                    className="absolute inset-y-0 w-[78%] rounded-[3px] pointer-events-none animate-cyan-lane-core-v"
                    style={{
                      background: `linear-gradient(90deg, ${cyanPalette.edgeAura} 0%, ${cyanPalette.coreSpine} 50%, ${cyanPalette.edgeAura} 100%)`,
                    }}
                  />
                  {/* 3. cqh konteynerinde merkezden tüm dikey hatta yayılan keskin kenarlı, bulanıksız düz (0°) kareler */}
                  <div
                    className="absolute inset-0 pointer-events-none overflow-visible"
                    style={{ containerType: "size" }}
                  >
                    {CYAN_ROW_MINICUBES.map((cube, cIdx) => {
                      const topPct = flip ? 100 - cube.along : cube.along;
                      const leftPct = flip ? 100 - cube.cross : cube.cross;
                      const dyPct = flip ? -cube.driftPct : cube.driftPct;
                      const dxPx = flip ? -cube.driftCross : cube.driftCross;
                      const isForeground = cube.opacity > 0.65;
                      return (
                        <div
                          key={`cyan-col-cube-${id}-${c}-${cIdx}`}
                          style={{
                            position: "absolute",
                            left: `${leftPct}%`,
                            top: `${topPct}%`,
                            width: `${cube.pct}%`,
                            aspectRatio: "1 / 1",
                            borderRadius: "21%",
                            background: `linear-gradient(135deg, ${cyanPalette.cubeLight} 0%, ${cyanPalette.cubeDeep} 100%)`,
                            animationDelay: `${cube.delayMs}ms`,
                            ["--cube-op" as any]: cube.opacity,
                            ["--cube-dx" as any]: `${dxPx}px`,
                            ["--cube-dy" as any]: `${dyPct}cqh`,
                            zIndex: isForeground ? 20 : 12,
                          }}
                          className={`${cube.earlyFade ? "animate-cyan-mini-cube-early" : "animate-cyan-mini-cube"} pointer-events-none`}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </>
        );
      })()}

      {/* 0.5. Tamamlanan Hatlar Boyunca Yeşim Taşı Kristal Lazer Işını (Nane Yeşili) */}
      {isMint &&
        rows.map((r) => (
          <div
            key={`row-jade-beam-${id}-${r}`}
            style={{
              gridRowStart: r + 1,
              gridRowEnd: r + 2,
              gridColumnStart: 1,
              gridColumnEnd: 9,
            }}
            className="relative w-full h-full pointer-events-none overflow-visible flex items-center justify-center animate-jade-laser-h"
          >
            <div
              className="w-full h-[55%] rounded-full opacity-95"
              style={{
                background: `linear-gradient(90deg, transparent 0%, #14b8a6 20%, #a7f3d0 45%, #ffffff 50%, #a7f3d0 55%, #14b8a6 80%, transparent 100%)`,
                boxShadow: `0 0 16px 3px #14b8a6, 0 0 30px 6px #2dd4bf`,
              }}
            />
          </div>
        ))}
      {isMint &&
        cols.map((c) => (
          <div
            key={`col-jade-beam-${id}-${c}`}
            style={{
              gridColumnStart: c + 1,
              gridColumnEnd: c + 2,
              gridRowStart: 1,
              gridRowEnd: 9,
            }}
            className="relative w-full h-full pointer-events-none overflow-visible flex items-center justify-center animate-jade-laser-v"
          >
            <div
              className="h-full w-[55%] rounded-full opacity-95"
              style={{
                background: `linear-gradient(180deg, transparent 0%, #14b8a6 20%, #a7f3d0 45%, #ffffff 50%, #a7f3d0 55%, #14b8a6 80%, transparent 100%)`,
                boxShadow: `0 0 16px 3px #14b8a6, 0 0 30px 6px #2dd4bf`,
              }}
            />
          </div>
        ))}

      {/* 0.6. KOZMETİK AMETİST: Görsel 2'deki gibi arkadan gelen ve kenarlara yayılan yumuşak ışık dalgası (patlama yapan bloğun renginde) */}
      {isAmethyst &&
        rows.map((r) => (
          <div
            key={`row-amethyst-radiance-${id}-${r}`}
            style={{
              gridRowStart: r + 1,
              gridRowEnd: r + 2,
              gridColumnStart: 1,
              gridColumnEnd: 9,
            }}
            className="relative w-full h-full pointer-events-none overflow-visible flex items-center justify-center animate-amethyst-lane-radiance"
          >
            <div
              className="w-[106%] h-[150%] rounded-[14px] pointer-events-none blur-[10px] sm:blur-[14px]"
              style={{
                background: `radial-gradient(ellipse at center, ${primaryColor || "#c084fc"} 0%, ${primaryColor || "#c084fc"}cc 40%, ${primaryColor || "#c084fc"}55 70%, transparent 100%)`,
                boxShadow: `0 0 24px ${primaryColor || "#c084fc"}, 0 0 45px ${primaryColor || "#c084fc"}75`,
              }}
            />
          </div>
        ))}
      {isAmethyst &&
        cols.map((c) => (
          <div
            key={`col-amethyst-radiance-${id}-${c}`}
            style={{
              gridColumnStart: c + 1,
              gridColumnEnd: c + 2,
              gridRowStart: 1,
              gridRowEnd: 9,
            }}
            className="relative w-full h-full pointer-events-none overflow-visible flex items-center justify-center animate-amethyst-lane-radiance"
          >
            <div
              className="h-[106%] w-[150%] rounded-[14px] pointer-events-none blur-[10px] sm:blur-[14px]"
              style={{
                background: `radial-gradient(ellipse at center, ${primaryColor || "#c084fc"} 0%, ${primaryColor || "#c084fc"}cc 40%, ${primaryColor || "#c084fc"}55 70%, transparent 100%)`,
                boxShadow: `0 0 24px ${primaryColor || "#c084fc"}, 0 0 45px ${primaryColor || "#c084fc"}75`,
              }}
            />
          </div>
        ))}

      {/* 1. Tamamlanan Satırlar Boyunca Parıldayan Enerji Işını (Yalnızca Gün Batımı) */}
      {isSunset &&
        rows.map((r) => (
          <div
            key={`row-beam-${id}-${r}`}
            style={{
              gridRowStart: r + 1,
              gridRowEnd: r + 2,
              gridColumnStart: 1,
              gridColumnEnd: 9,
            }}
            className="relative w-full h-full pointer-events-none overflow-visible flex items-center justify-center animate-blast-line-h"
          >
            <div
              className="w-full h-[60%] rounded-full opacity-90"
              style={{
                background: `linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.85) 25%, ${primaryColor} 50%, rgba(255,255,255,0.85) 75%, transparent 100%)`,
                boxShadow: `0 0 10px 2px #ffffff`,
              }}
            />
          </div>
        ))}

      {/* 2. Tamamlanan Sütunlar Boyunca Parıldayan Enerji Işını (Yalnızca Gün Batımı) */}
      {isSunset &&
        cols.map((c) => (
          <div
            key={`col-beam-${id}-${c}`}
            style={{
              gridColumnStart: c + 1,
              gridColumnEnd: c + 2,
              gridRowStart: 1,
              gridRowEnd: 9,
            }}
            className="relative w-full h-full pointer-events-none overflow-visible flex items-center justify-center animate-blast-line-v"
          >
            <div
              className="h-full w-[60%] rounded-full opacity-90"
              style={{
                background: `linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.85) 25%, ${primaryColor} 50%, rgba(255,255,255,0.85) 75%, transparent 100%)`,
                boxShadow: `0 0 10px 2px #ffffff`,
              }}
            />
          </div>
        ))}

      {/* 3. 3D BLOK PATLAMA ELEMENTLERİ */}
      {cells.map((cell, cellIndex) => {
        const inRow = rows.includes(cell.r);
        const inCol = cols.includes(cell.c);

        const isPureHorizontal = inRow && !inCol;
        const isPureVertical = inCol && !inRow;

        const isBlue = currentTheme === "BLUE";
        // Gece Mavisinde yatay patlamada bloklar arası dikey uzaklık kısıldı (20ms adımlarla derli toplu ve akıcı dökülüş)
        // Dikey patlamada ise KULLANICI İSTEĞİ: Bloklar sırayla aşağıdan yukarıya doğru (r=7'den r=0'a) 24ms adımlarla dökülür
        const horizStepMs = isSunset ? 18 : isMint ? 20 : isBlue ? 20 : 20;
        const vertStepMs = isSunset ? 18 : isMint ? 20 : isBlue ? 24 : 20;

        const horizDelay = cell.c * horizStepMs;
        const vertDelay = isBlue ? (7 - cell.r) * vertStepMs : cell.r * vertStepMs;
        const cellDelay =
          cell.delayMs !== undefined
            ? cell.delayMs
            : isPureHorizontal
            ? horizDelay
            : isPureVertical
            ? vertDelay
            : Math.min(horizDelay, vertDelay);

        // =========================================================================
        // NANE YEŞİLİ TEMASI (4K ZÜMRÜT & YEŞİM TAŞI KRİSTAL YILDIZ PATLAMASI):
        // 1. Kristal blok yeşim taşı parlaklığıyla parlar ve şok dalgası halkası saçar
        // 2. Merkez elmas glint (✦) ışığı yanar
        // 3. Görsel 1'deki gibi 6 yönlü zengin fasetli zümrüt kristal elmasları fırlar
        // 4. Görsel 1'deki gibi 4 adet parıldayan elmas yıldız tozları (✦) süzülerek yok olur
        // 5. 100% GPU donanım hızlandırmalı (sıfır kasma, 60 FPS akıcı)
        // =========================================================================
        if (isMint) {
          const resolvedCellColor = getThemeColor(cell.color || primaryColor || "#14b8a6", currentTheme);

          // Görsel 1'deki gibi zengin 6 adet fasetli kristal elmaslar (tam ve eksiksiz)
          const mintShards = [
            { x: -28, y: -24, rot: -42, size: 22, left: 38, top: 38 },
            { x: 28, y: -24, rot: 42, size: 22, left: 40, top: 38 },
            { x: -34, y: -2, rot: -90, size: 20, left: 38, top: 40 },
            { x: 34, y: -2, rot: 90, size: 20, left: 40, top: 40 },
            { x: -24, y: 22, rot: -135, size: 20, left: 38, top: 40 },
            { x: 24, y: 22, rot: 135, size: 20, left: 40, top: 40 },
          ];

          // Görsel 1'deki gibi zengin 4 adet parıldayan elmas yıldız tozları (✦)
          const mintStars = [
            { x: -18, y: -18, size: 16, rot: 45, delay: 10 },
            { x: 18, y: -16, size: 18, rot: -30, delay: 18 },
            { x: -18, y: 18, size: 14, rot: 60, delay: 24 },
            { x: 18, y: 18, size: 16, rot: -45, delay: 12 },
          ];

          return (
            <div
              key={`blast-cell-mint-${id}-${cell.r}-${cell.c}`}
              style={{
                gridRowStart: cell.r + 1,
                gridRowEnd: cell.r + 2,
                gridColumnStart: cell.c + 1,
                gridColumnEnd: cell.c + 2,
              }}
              className="relative w-full h-full aspect-square pointer-events-none overflow-visible flex items-center justify-center z-45"
            >
              {/* 1. KRİSTAL ŞOK DALGASI HALKASI (Bloğun renginde) */}
              <div
                style={{
                  position: "absolute",
                  left: "15%",
                  top: "15%",
                  width: "70%",
                  height: "70%",
                  borderRadius: "9999px",
                  border: "2px solid #5eead4",
                  boxShadow: `0 0 10px ${resolvedCellColor}`,
                  animationDelay: `${cellDelay}ms`,
                  zIndex: 5,
                }}
                className="animate-mint-crystal-shockwave pointer-events-none"
              />

              {/* 2. ANA KRİSTAL BLOK: 60 FPS GPU ile parlayarak kabarış ve elmas ışıltısıyla bölünüş anı */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: "100%",
                  height: "100%",
                  animationDelay: `${cellDelay}ms`,
                  zIndex: 10,
                }}
                className="animate-mint-crystal-core-pop pointer-events-none overflow-visible p-[2px]"
              >
                <div
                  className="w-full h-full rounded-[6px] relative overflow-hidden"
                  style={{
                    background: "linear-gradient(135deg, #2dd4bf 0%, #14b8a6 50%, #0d9488 100%)",
                    border: "2px solid #5eead4",
                    boxShadow: "0 0 10px rgba(45,212,191,0.6)",
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-black/20" />
                </div>
              </div>

              {/* 3. MERKEZ ELMAS PARILTI PATLAMASI (✦) */}
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: "26px",
                  height: "26px",
                  animationDelay: `${cellDelay + 15}ms`,
                  zIndex: 35,
                }}
                className="animate-mint-center-glint pointer-events-none"
              >
                <svg viewBox="0 0 24 24" className="w-full h-full fill-white">
                  <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z" />
                  <circle cx="12" cy="12" r="2.5" fill="#a7f3d0" />
                </svg>
              </div>

              {/* 4. GÖRSEL 1'DEKİ 6 ADET FASETLİ ZÜMRÜT & YEŞİM TAŞI KRİSTAL ELMASLARI */}
              {mintShards.map((shard, sIdx) => (
                <div
                  key={`shard-${sIdx}`}
                  style={{
                    position: "absolute",
                    left: `${shard.left}%`,
                    top: `${shard.top}%`,
                    width: `${shard.size}px`,
                    height: `${shard.size}px`,
                    ["--shard-x" as any]: `${shard.x}px`,
                    ["--shard-y" as any]: `${shard.y}px`,
                    ["--shard-rot" as any]: `${shard.rot}deg`,
                    animationDelay: `${cellDelay + 20 + sIdx * 6}ms`,
                    zIndex: 20 + sIdx,
                    contain: "paint layout",
                  }}
                  className="animate-mint-jewel-burst pointer-events-none overflow-visible"
                >
                  <svg viewBox="0 0 24 24" className="w-full h-full">
                    {/* Üst-sol parlak beyaz faset */}
                    <polygon points="12,1 2,12 12,12" fill="#ffffff" />
                    {/* Üst-sağ parlak yeşim taşı faseti */}
                    <polygon points="12,1 22,12 12,12" fill="#5eead4" />
                    {/* Alt-sol nane yeşili faset */}
                    <polygon points="2,12 12,23 12,12" fill={resolvedCellColor} />
                    {/* Alt-sağ koyu zümrüt faseti */}
                    <polygon points="22,12 12,23 12,12" fill="#0f766e" />
                    {/* Merkez keskin kristal çizgi ışıltısı */}
                    <polygon points="12,1 13.5,12 12,13 10.5,12" fill="#ffffff" opacity="0.95" />
                  </svg>
                </div>
              ))}

              {/* 5. GÖRSEL 1'DEKİ 4 ADET PARILDAYAN ELMAS IŞILTILARI & YILDIZ TOZLARI (✦) */}
              {mintStars.map((star, stIdx) => (
                <div
                  key={`star-${stIdx}`}
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    width: `${star.size}px`,
                    height: `${star.size}px`,
                    ["--spark-x" as any]: `${star.x}px`,
                    ["--spark-y" as any]: `${star.y}px`,
                    ["--spark-rot" as any]: `${star.rot}deg`,
                    animationDelay: `${cellDelay + 24 + star.delay}ms`,
                    zIndex: 30,
                    contain: "paint layout",
                  }}
                  className="animate-mint-spark-twinkle pointer-events-none"
                >
                  <svg viewBox="0 0 24 24" className="w-full h-full fill-white">
                    <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z" />
                  </svg>
                </div>
              ))}
            </div>
          );
        }

        // KUZEY IŞIKLARI (CYAN): Hat şeridi + lazer flaşı + 3D mini küpler yukarıda satır/sütun düzeyinde render edilir
        if (isCyan) {
          return null;
        }

        // =========================================================================
        // KOZMETİK AMETİST TEMASI (PURPLE):
        // (KULLANICI İSTEĞİ: ÇİZİMSİ KRİSTAL POP & HER 4'TE 1 BLOKTA ÇİZİMSİ LIKE (👍) GELMESİ)
        // 1. 4 Çizimsi Pop-Art Kristal Parçası (Sol-Üst, Sağ-Üst, Sağ-Alt, Sol-Alt)
        // 2. Çizimsi Puf Bulutu ve Çizgi Roman Hız Çizgileri Halesi
        // 3. 4 Çizimsi Parıltı Yıldızı (✦)
        // 4. HER 4'TE 1 BLOKTA: Çizimsi Karikatür "👍 LIKE" Rozetinin Fırlaması!
        // =========================================================================
        // =========================================================================
        // KOZMETİK AMETİST TEMASI (PURPLE):
        // KULLANICI İSTEĞİ:
        // 1. Gün batımındaki patlama gibi düzenli ve onun yok olma şekli ile aynı
        //    şekilde yok olan hafif küçük bloklar (hücre merkezinde 80 derece akıcı dönüş ve yerinde eriyiş)
        // 2. Like'ler kalsın (Görsel 2'deki gibi blokların üzerinde ve her 4'te 1 blokta fırlayan LIKE rozeti)
        // 3. Mor renkli küçük baloncuklar yerine MUTLU YÜZ EMOJİSİ (😊) ve KALP EMOJİSİ (💖)
        // =========================================================================
        if (isAmethyst) {
          const isEvery4th = cellIndex % 4 === 0;
          const spinDir = (cell.c + cell.r) % 2 === 0 ? 1 : -1;

          // KULLANICI İSTEĞİ:
          // Like, kalp ve gülen yüz emojisi biraz daha küçük, dengeli ve kalabalık patlama düzeni:
          // Her hücrede eşit sayıda ve eşit büyüklükte (2 adet Kalp 💖, 2 adet Like 👍, 2 adet Gülen Yüz 😊).
          // 8 hücrelik patlamada toplam 16 Kalp, 16 Like, 16 Gülen Yüz -> kesinlikle eşit adet, derli toplu ve kalabalık!
          const AMETHYST_EMOJIS = [
            { char: "💖", x: -12, y: -11, rot: -7 },
            { char: "👍", x: 12, y: -11, rot: 7 },
            { char: "😊", x: -15, y: 1, rot: -5 },
            { char: "💖", x: 15, y: 1, rot: 5 },
            { char: "👍", x: -10, y: 13, rot: 6 },
            { char: "😊", x: 11, y: 13, rot: -6 },
          ];

          return (
            <div
              key={`blast-cell-amethyst-${id}-${cell.r}-${cell.c}`}
              style={{
                gridRowStart: cell.r + 1,
                gridRowEnd: cell.r + 2,
                gridColumnStart: cell.c + 1,
                gridColumnEnd: cell.c + 2,
              }}
              className="relative w-full h-full aspect-square pointer-events-none overflow-visible flex items-center justify-center z-45"
            >
              {/* 0. TAHTA ZEMİN GÖLGESİ (Gün batımındaki gibi) */}
              <div
                style={{
                  animationDelay: `${cellDelay}ms`,
                }}
                className="absolute inset-x-2 bottom-1.5 h-2 pointer-events-none rounded-full bg-black/35 blur-[3px] opacity-0 animate-lane-cube-floor-shadow"
              />

              {/* 1. KULLANICI İSTEĞİ: Biraz daha küçük, dengeli, eşit adette ve kalabalık EMOJİLER */}
              {AMETHYST_EMOJIS.map((em, eIdx) => (
                <div
                  key={`amethyst-emoji-${id}-${cell.r}-${cell.c}-${eIdx}`}
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    ["--emoji-x" as any]: `${em.x}px`,
                    ["--emoji-y" as any]: `${em.y}px`,
                    ["--emoji-rot" as any]: `${em.rot}deg`,
                    ["--spin-dir" as any]: `${spinDir}`,
                    animationDelay: `${cellDelay}ms`,
                    zIndex: 35,
                  }}
                  className="animate-amethyst-emoji-erode pointer-events-none select-none w-6 h-6 flex items-center justify-center leading-none"
                >
                  <span className="text-[17px] sm:text-[19px] drop-shadow-[0_2px_5px_rgba(0,0,0,0.40)] leading-none select-none">
                    {em.char}
                  </span>
                </div>
              ))}
            </div>
          );
        }

        // =========================================================================
        // GECE MAVİSİ TEMASI:
        // - BLOKLAR KESİNLİKLE KÜÇÜLMEZ: Tam boyutta (%100) ekrandan aşağıya dökülür.
        // - DİKEY PATLAMADA GERÇEKÇİ DAĞILIM: Fırladıktan sonra gerçek patlama saçılımı şeklinde dizilir.
        // - SANKİ DONMUŞ GİBİ DÜŞÜŞ: Dağılım formunu ve açısını donmuş gibi koruyarak ekrandan aşağı dökülür.
        // - SIRASIYLA AŞAĞIDAN YUKARIYA DOĞRU DÜŞÜŞ: r=7'den r=0'a doğru sırayla dökülür.
        // =========================================================================
        if (currentTheme === "BLUE" || (!isSunset && !isMint && !isCyan && !isAmethyst)) {
          // Dikey patlamada sütun boyunca (cell.r), yatay patlamada satır boyunca (cell.c)
          const disp = isPureVertical
            ? VERTICAL_DISPERSION[cell.r % 8]
            : HORIZONTAL_DISPERSION[cell.c % 8];
          return (
            <div
              key={`blast-cell-${id}-${cell.r}-${cell.c}`}
              style={{
                gridRowStart: cell.r + 1,
                gridRowEnd: cell.r + 2,
                gridColumnStart: cell.c + 1,
                gridColumnEnd: cell.c + 2,
              }}
              className="relative w-full h-full aspect-square pointer-events-none overflow-visible flex items-center justify-center z-45"
            >
              {/* TEK PARÇA BÜTÜN 3D BLOK: Küçülmez, fırlayıp gerçek patlama dağılımıyla dizilir ve sanki donmuş gibi dökülür */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: "100%",
                  height: "100%",
                  animationDelay: `${cellDelay}ms`,
                  zIndex: 20 + (isBlue ? (7 - cell.r) : cell.r),
                  ["--drift-x" as any]: `${disp.driftX}px`,
                  ["--jump-y" as any]: `${disp.jumpY}px`,
                  ["--drift-rot" as any]: `${disp.rot}deg`,
                }}
                className={isPureVertical ? "animate-block-pop-and-fall-vertical pointer-events-none overflow-visible" : "animate-block-pop-and-fall pointer-events-none overflow-visible"}
              >
                <BlockTile
                  color={cell.color}
                  theme={currentTheme}
                  glow={false}
                  isClearingPreview={false}
                  hasBottomNeighbor={false}
                  isExploding={false}
                />
              </div>
            </div>
          );
        }

        // =========================================================================
        // GÜN BATIMI TEMASI (YALNIZCA ORANGE):
        // Şerit içinde iç içe olmadan yerleşip doğrudan tek hamlede 80 derece dönen küpler
        // =========================================================================
        // Satırlarda soldan sağa, sütunlarda yukarıdan aşağıya düzenli şablon indeksi
        const patternIndex =
          inRow && !inCol
            ? cell.c % 8
            : inCol && !inRow
            ? cell.r % 8
            : (cell.r + cell.c) % 8;

        const layout = LANE_CUBE_PATTERNS[patternIndex];
        const splitStart = cellDelay;

        return (
          <div
            key={`blast-cell-${id}-${cell.r}-${cell.c}`}
            style={{
              gridRowStart: cell.r + 1,
              gridRowEnd: cell.r + 2,
              gridColumnStart: cell.c + 1,
              gridColumnEnd: cell.c + 2,
            }}
            className="relative w-full h-full aspect-square pointer-events-none overflow-visible flex items-center justify-center z-45"
          >
            {/* 1. BÜYÜK 3D KÜP: Hücre içinde yerleşir ve doğrudan tek seferde 80 derece döner (Kullanıcı Kuralı: Gün Batımı patlama animasyonunda blokların gölge efekti olmasın) */}
            <div
              style={{
                position: "absolute",
                left: `${layout.big.left}%`,
                top: `${layout.big.top}%`,
                width: `${layout.big.size}%`,
                height: `${layout.big.size}%`,
                ["--start-rot" as any]: `${layout.big.tilt}deg`,
                ["--spin-dir" as any]: `${layout.big.spinDir ?? (layout.big.tilt < 0 ? -1 : 1)}`,
                animationDelay: `${splitStart}ms`,
                zIndex: 10,
              }}
              className="animate-lane-cube-wait-erode pointer-events-none opacity-0 overflow-visible"
            >
              <BlockTile
                color={cell.color}
                theme={currentTheme}
                glow={false}
                isClearingPreview={false}
                hasBottomNeighbor={true}
                isExploding={true}
              />
            </div>

            {/* 3. ORTA 3D KÜP: Yan yana, zengin ve kalabalık görünüm veren orta küp */}
            <div
              style={{
                position: "absolute",
                left: `${layout.mid.left}%`,
                top: `${layout.mid.top}%`,
                width: `${layout.mid.size}%`,
                height: `${layout.mid.size}%`,
                ["--start-rot" as any]: `${layout.mid.tilt}deg`,
                ["--spin-dir" as any]: `${layout.mid.spinDir ?? (layout.mid.tilt < 0 ? -1 : 1)}`,
                animationDelay: `${splitStart + 8}ms`,
                zIndex: 20,
              }}
              className="animate-lane-cube-wait-erode pointer-events-none opacity-0 overflow-visible"
            >
              <BlockTile
                color={cell.color}
                theme={currentTheme}
                glow={false}
                isClearingPreview={false}
                hasBottomNeighbor={true}
                isExploding={true}
              />
            </div>

            {/* 4. KÜÇÜK 3D KÜP: Kalabalık ve dolu 3D dökülme hissi veren mini küp */}
            <div
              style={{
                position: "absolute",
                left: `${layout.mini.left}%`,
                top: `${layout.mini.top}%`,
                width: `${layout.mini.size}%`,
                height: `${layout.mini.size}%`,
                ["--start-rot" as any]: `${layout.mini.tilt}deg`,
                ["--spin-dir" as any]: `${layout.mini.spinDir ?? (layout.mini.tilt < 0 ? -1 : 1)}`,
                animationDelay: `${splitStart + 16}ms`,
                zIndex: 15,
              }}
              className="animate-lane-cube-wait-erode pointer-events-none opacity-0 overflow-visible"
            >
              <BlockTile
                color={cell.color}
                theme={currentTheme}
                glow={false}
                isClearingPreview={false}
                hasBottomNeighbor={true}
                isExploding={true}
              />
            </div>

            {/* 5. PARILDAYAN IŞILTI VE KIVILCIM TANECİKLERİ */}
            {layout.sparks.map((spark, sIdx) => (
              <div
                key={`spark-${id}-${cell.r}-${cell.c}-${sIdx}`}
                style={{
                  position: "absolute",
                  left: `${spark.left}%`,
                  top: `${spark.top}%`,
                  width: `${spark.size}px`,
                  height: `${spark.size}px`,
                  transform: "rotate(45deg)",
                  backgroundColor: "#ffffff",
                  boxShadow: `0 0 8px #ffffff, 0 0 14px ${cell.color}`,
                  animationDelay: `${splitStart + 12 + sIdx * 18}ms`,
                  zIndex: 25,
                }}
                className="rounded-[1px] pointer-events-none opacity-0 animate-sparkle-float-fade"
              />
            ))}
          </div>
        );
      })}
    </div>
  );
};

export default BlockBlastExplosion;
