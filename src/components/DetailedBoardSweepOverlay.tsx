import React, { useEffect, useLayoutEffect, useRef, useMemo, useState } from "react";
import { audio } from "../utils/audio";
import BlockTile, { getThemeColor } from "./BlockTile";

type BLockPose = "push" | "splat" | "flipwave" | "headrub" | "hug" | "cheer";
type BlastPose = "lift" | "throw" | "stand" | "hug" | "cheer";

const BLOCK_SPRITES: Record<BLockPose, string> = {
  push: "/assets/mascots/block_push.png?v=8",
  splat: "/assets/mascots/block_splat.png?v=8",
  flipwave: "/assets/mascots/block_flipwave.png?v=8",
  headrub: "/assets/mascots/block_headrub.png?v=8",
  hug: "/assets/mascots/block_hug.png?v=8",
  cheer: "/assets/mascots/block_cheer.png?v=8",
};

const BLAST_SPRITES: Record<BlastPose, string> = {
  lift: "/assets/mascots/blast_lift.png?v=6",
  throw: "/assets/mascots/blast_throw.png?v=6",
  stand: "/assets/mascots/blast_stand_idle.png?v=6",
  hug: "/assets/mascots/blast_hug.png?v=6",
  cheer: "/assets/mascots/blast_cheer.png?v=6",
};

const MASCOT_CANVAS_SIZE = 420;
const MASCOT_SHADOW_PAD = 18;

// Tüm maskot karelerini modül seviyesinde hem HTMLImageElement hem ImageBitmap olarak bellekte tut
const PRELOADED_MASCOT_IMAGES = new Map<string, HTMLImageElement>();
const PRELOADED_MASCOT_BITMAPS = new Map<string, ImageBitmap>();
const LOADING_MASCOT_SRCS = new Set<string>();
let hasStartedBatchMascotPreload = false;

function getReadyMascotSource(src: string): {
  source: CanvasImageSource;
  sw: number;
  sh: number;
  isBitmap: boolean;
} | null {
  const bmp = PRELOADED_MASCOT_BITMAPS.get(src);
  if (bmp) {
    try {
      if (bmp.width > 0 && bmp.height > 0) {
        return { source: bmp, sw: bmp.width, sh: bmp.height, isBitmap: true };
      }
    } catch {
      PRELOADED_MASCOT_BITMAPS.delete(src);
    }
  }
  const img = PRELOADED_MASCOT_IMAGES.get(src);
  if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
    return { source: img, sw: img.naturalWidth, sh: img.naturalHeight, isBitmap: false };
  }
  return null;
}

function preloadMascotSprite(src: string): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (getReadyMascotSource(src)?.isBitmap) return Promise.resolve();

  let img = PRELOADED_MASCOT_IMAGES.get(src);
  if (img && img.complete && img.naturalWidth === 0) {
    // Önceki yükleme başarısız olmuşsa önbellekten temizleyip tekrar dene
    PRELOADED_MASCOT_IMAGES.delete(src);
    PRELOADED_MASCOT_BITMAPS.delete(src);
    img = undefined;
  }

  if (!img) {
    img = new Image();
    img.decoding = "async";
    (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = "high";
    PRELOADED_MASCOT_IMAGES.set(src, img);
    LOADING_MASCOT_SRCS.add(src);
    img.addEventListener(
      "error",
      () => {
        LOADING_MASCOT_SRCS.delete(src);
        PRELOADED_MASCOT_IMAGES.delete(src);
        PRELOADED_MASCOT_BITMAPS.delete(src);
      },
      { once: true }
    );
    img.src = src;
  }

  const targetImg = img;
  return new Promise((resolve) => {
    const captureBitmap = () => {
      LOADING_MASCOT_SRCS.delete(src);
      if (
        typeof createImageBitmap === "function" &&
        !PRELOADED_MASCOT_BITMAPS.has(src) &&
        targetImg.complete &&
        targetImg.naturalWidth > 0
      ) {
        createImageBitmap(targetImg)
          .then((bmp) => {
            if (bmp.width > 0 && bmp.height > 0) {
              PRELOADED_MASCOT_BITMAPS.set(src, bmp);
            }
          })
          .catch(() => {})
          .finally(() => resolve());
      } else {
        resolve();
      }
    };

    if (targetImg.complete && targetImg.naturalWidth > 0) {
      captureBitmap();
    } else if (typeof targetImg.decode === "function") {
      targetImg
        .decode()
        .then(captureBitmap)
        .catch(() => {
          if (targetImg.complete && targetImg.naturalWidth > 0) {
            captureBitmap();
          } else {
            targetImg.addEventListener("load", captureBitmap, { once: true });
            targetImg.addEventListener("error", () => resolve(), { once: true });
          }
        });
    } else {
      targetImg.addEventListener("load", captureBitmap, { once: true });
      targetImg.addEventListener("error", () => resolve(), { once: true });
    }
  });
}

// İlk kullanıcı dokunuşunda tüm maskot görsellerini rate-limit oluşturmadan 2'şerli gruplar halinde hazırla
export function preloadAllMascotSprites() {
  if (typeof window === "undefined" || hasStartedBatchMascotPreload) return;
  hasStartedBatchMascotPreload = true;
  const allSrcs = [...Object.values(BLOCK_SPRITES), ...Object.values(BLAST_SPRITES)];
  let idx = 0;
  const loadNextBatch = () => {
    const batch = allSrcs.slice(idx, idx + 2);
    idx += 2;
    if (batch.length === 0) return;
    Promise.all(batch.map((src) => preloadMascotSprite(src))).finally(() => {
      if (idx < allSrcs.length) {
        window.setTimeout(loadNextBatch, 75);
      }
    });
  };
  loadNextBatch();
}

function drawMascotToCanvas(
  canvas: HTMLCanvasElement | null,
  src: string,
  alignBottom: boolean
): boolean {
  if (!canvas) return false;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  const ready = getReadyMascotSource(src);
  if (!ready) {
    if (!LOADING_MASCOT_SRCS.has(src)) {
      preloadMascotSprite(src);
    }
    return false;
  }

  const drawFrom = (source: CanvasImageSource, sw: number, sh: number): boolean => {
    if (sw <= 0 || sh <= 0) return false;
    const cw = canvas.width;
    const ch = canvas.height;
    const pad = MASCOT_SHADOW_PAD;
    const availW = cw - pad * 2;
    const availH = ch - pad * 2;
    const scale = Math.min(availW / sw, availH / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    const dx = pad + (availW - dw) / 2;
    const dy = alignBottom ? pad + (availH - dh) : pad + (availH - dh) / 2;

    try {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 5;
      ctx.drawImage(source, dx, dy, dw, dh);
      ctx.restore();
      return true;
    } catch {
      ctx.restore();
      return false;
    }
  };

  if (drawFrom(ready.source, ready.sw, ready.sh)) {
    return true;
  }

  // ImageBitmap geçersizleştiyse önbellekten düşür ve HTMLImageElement ile hemen yeniden çiz
  if (ready.isBitmap) {
    PRELOADED_MASCOT_BITMAPS.delete(src);
    const img = PRELOADED_MASCOT_IMAGES.get(src);
    if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
      return drawFrom(img, img.naturalWidth, img.naturalHeight);
    }
  }
  return false;
}

export type GameTheme = "SPACE" | "BLUE" | "GREEN" | "ORANGE" | "PURPLE" | "CYAN" | "MINT";

export interface ThemeCycleItem {
  theme: GameTheme;
  name: string;
  badge: string;
  icon: string;
  accentColor: string;
}

export const THEME_CYCLE: ThemeCycleItem[] = [
  { theme: "BLUE", name: "Gece Mavisi", badge: "1. Gece Mavisi", icon: "🌌", accentColor: "#38bdf8" },
  { theme: "MINT", name: "Nane Yeşili", badge: "2. Nane Yeşili", icon: "🌿", accentColor: "#34d399" },
  { theme: "PURPLE", name: "Kozmetik Ametist", badge: "3. Kozmetik Ametist", icon: "💜", accentColor: "#c084fc" },
  { theme: "ORANGE", name: "Gün Batımı", badge: "4. Gün Batımı", icon: "🪵", accentColor: "#fb923c" },
  { theme: "CYAN", name: "Kuzey Işıkları", badge: "5. Kuzey Işıkları", icon: "❄️", accentColor: "#22d3ee" },
  { theme: "SPACE", name: "Ana Tema", badge: "6. Ana Tema", icon: "🚀", accentColor: "#818cf8" },
  { theme: "GREEN", name: "Orman Yeşili", badge: "7. Orman Yeşili", icon: "🌲", accentColor: "#1269f0" },
];

export const NEXT_THEME_MAP: Record<GameTheme, GameTheme> = {
  BLUE: "MINT",
  MINT: "PURPLE",
  PURPLE: "ORANGE",
  ORANGE: "CYAN",
  CYAN: "SPACE",
  SPACE: "GREEN",
  GREEN: "BLUE",
};

export function getNextTheme(current: GameTheme): ThemeCycleItem {
  const nextTheme = NEXT_THEME_MAP[current] ?? THEME_CYCLE[0].theme;
  return THEME_CYCLE.find((t) => t.theme === nextTheme) || THEME_CYCLE[0];
}

interface DetailedBoardSweepOverlayProps {
  active: boolean;
  currentTheme: GameTheme;
  onThemeSwitch: (nextTheme: GameTheme) => void;
  onBonusScoreLand?: () => void;
  onComplete: () => void;
  comboMultiplier?: number;
  bonusPoints?: number;
}

// Her temanın gerçek tahta blok renk paleti
export const THEME_SWEEP_PALETTES: Record<GameTheme, string[]> = {
  BLUE: ["#f8742b", "#407dfd", "#f3c40c", "#ec2e35", "#e235fd", "#0fd00d", "#19c3f0"],
  ORANGE: ["#edab14", "#e76b0b", "#d1272b", "#2965d8", "#9336b7"],
  GREEN: ["#1269f0", "#0f48df"],
  CYAN: ["#ef7878", "#f5ad26", "#4ec3e0"],
  PURPLE: ["#7e22ce", "#c084fc", "#f497b6"],
  MINT: ["#14b8a6"],
  SPACE: ["#f57715", "#e97089", "#7654c6", "#2f6af5", "#22c55e", "#f5a623", "#ef4444"],
};

export const GRID_PATTERN_MAP = [
  [0, 1, 2, 1, 1, 3, 3, 4],
  [0, 2, 2, 4, 3, 3, 1, 4],
  [1, 0, 2, 4, 5, 2, 6, 2],
  [1, 5, 0, 1, 5, 6, 6, 2],
  [3, 5, 4, 2, 1, 0, 3, 1],
  [3, 1, 4, 4, 2, 6, 3, 0],
  [1, 2, 6, 0, 5, 0, 2, 1],
  [0, 2, 6, 5, 5, 1, 4, 2],
];

// Kolon bazlı hafif dalgalı düşüş ve yükseliş gecikmeleri (video f_009..f_061)
const COL_DROP_DELAYS = [15, 60, 5, 80, 35, 90, 25, 65];
const COL_LIFT_OFFSETS = [10, 75, 0, 85, 30, 105, 45, 20];

// Videodaki kare gökkuşağı 3D blok halka portalı renkleri (dış halkadan merkeze küçülür)
const RING_CUBE_COLORS = [
  { bg: "#eab308", hi: "#fef08a", bd: "#854d0e" },
  { bg: "#22c55e", hi: "#86efac", bd: "#166534" },
  { bg: "#f97316", hi: "#fdba74", bd: "#9a3412" },
  { bg: "#ec4899", hi: "#f9a8d4", bd: "#9d174d" },
  { bg: "#ef4444", hi: "#fca5a5", bd: "#991b1b" },
  { bg: "#38bdf8", hi: "#bae6fd", bd: "#075985" },
  { bg: "#3b82f6", hi: "#93c5fd", bd: "#1e40af" },
  { bg: "#a855f7", hi: "#d8b4fe", bd: "#6b21a8" },
];

// Videodaki 3D fırlayan parlak küpler
const GEM_CUBES = [
  { delay: 90, x0: 8, y0: 4, vx: 38, vy: -30, g: 132, rot0: 12, vrot: 420, size: 22, bg: "#f97316", hi: "#fdba74", bd: "#9a3412" },
  { delay: 120, x0: 14, y0: 12, vx: 52, vy: -12, g: 124, rot0: -18, vrot: -360, size: 19, bg: "#ef4444", hi: "#fca5a5", bd: "#991b1b" },
  { delay: 155, x0: 6, y0: 18, vx: 26, vy: 14, g: 142, rot0: 25, vrot: 310, size: 23, bg: "#22c55e", hi: "#86efac", bd: "#166534" },
  { delay: 190, x0: 16, y0: 8, vx: 64, vy: -20, g: 128, rot0: -8, vrot: -460, size: 18, bg: "#a855f7", hi: "#d8b4fe", bd: "#6b21a8" },
  { delay: 230, x0: 10, y0: 15, vx: 42, vy: 8, g: 138, rot0: 15, vrot: 380, size: 20, bg: "#38bdf8", hi: "#bae6fd", bd: "#075985" },
  { delay: 270, x0: 5, y0: 24, vx: 22, vy: 22, g: 148, rot0: -20, vrot: -290, size: 17, bg: "#eab308", hi: "#fef08a", bd: "#854d0e" },
  { delay: 95, x0: 92, y0: 4, vx: -40, vy: -28, g: 132, rot0: -14, vrot: -410, size: 22, bg: "#eab308", hi: "#fef08a", bd: "#854d0e" },
  { delay: 125, x0: 86, y0: 12, vx: -54, vy: -10, g: 124, rot0: 20, vrot: 370, size: 19, bg: "#38bdf8", hi: "#bae6fd", bd: "#075985" },
  { delay: 160, x0: 94, y0: 18, vx: -28, vy: 14, g: 142, rot0: -25, vrot: -320, size: 23, bg: "#a855f7", hi: "#d8b4fe", bd: "#6b21a8" },
  { delay: 195, x0: 84, y0: 8, vx: -62, vy: -18, g: 128, rot0: 10, vrot: 450, size: 18, bg: "#f97316", hi: "#fdba74", bd: "#9a3412" },
  { delay: 235, x0: 90, y0: 15, vx: -44, vy: 6, g: 138, rot0: -16, vrot: -380, size: 20, bg: "#22c55e", hi: "#86efac", bd: "#166534" },
  { delay: 275, x0: 95, y0: 24, vx: -22, vy: 20, g: 148, rot0: 22, vrot: 300, size: 17, bg: "#ef4444", hi: "#fca5a5", bd: "#991b1b" },
];

const CONFETTI_COLORS = ["#f43f5e", "#38bdf8", "#fbbf24", "#22c55e", "#a855f7", "#ec4899", "#2dd4bf"];

const CONFETTI_PIECES = Array.from({ length: 30 }, (_, i) => {
  const fromLeft = i % 2 === 0;
  const idx = Math.floor(i / 2);
  return {
    x0: fromLeft ? 4 + (idx % 3) * 4 : 96 - (idx % 3) * 4,
    y0: 4 + (idx % 4) * 3,
    vx: (fromLeft ? 1 : -1) * (18 + ((idx * 17) % 54)),
    vy: -26 + ((idx * 13) % 34),
    g: 82 + ((idx * 11) % 35),
    delay: 80 + (idx % 5) * 45,
    rot0: (i * 47) % 360,
    vrot: (fromLeft ? 1 : -1) * (240 + ((i * 53) % 380)),
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    isSquare: i % 3 === 0,
    w: i % 3 === 0 ? 7 : 9,
    h: i % 3 === 0 ? 7 : 4,
  };
});

const PLUS_ONE_POPS = [
  { x: 43, y: 36, delay: 90 },
  { x: 45, y: 46, delay: 150 },
  { x: 46, y: 55, delay: 220 },
  { x: 48, y: 24, delay: 290 },
  { x: 54, y: 40, delay: 360 },
];

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeOutBack = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const easeInQuad = (x: number) => x * x;

export const DetailedBoardSweepOverlay: React.FC<DetailedBoardSweepOverlayProps> = ({
  active,
  currentTheme,
  onThemeSwitch,
  onBonusScoreLand,
  onComplete,
  comboMultiplier = 1,
  bonusPoints = 437,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const auraBorderRef = useRef<HTMLDivElement>(null);
  const cubeRingRef = useRef<HTMLDivElement>(null);
  const heartRef = useRef<HTMLDivElement>(null);
  const bonusPopRef = useRef<HTMLDivElement>(null);
  const leftHornRef = useRef<HTMLDivElement>(null);
  const rightHornRef = useRef<HTMLDivElement>(null);

  const leftMascotRef = useRef<HTMLDivElement>(null);
  const leftCanvasRef = useRef<HTMLCanvasElement>(null);
  const leftFallbackImgRef = useRef<HTMLImageElement>(null);

  const rightMascotRef = useRef<HTMLDivElement>(null);
  const rightCanvasRef = useRef<HTMLCanvasElement>(null);
  const rightFallbackImgRef = useRef<HTMLImageElement>(null);

  const throwArcRef = useRef<SVGSVGElement>(null);
  const xGlyphRef = useRef<HTMLDivElement>(null);
  const numGlyphRef = useRef<HTMLDivElement>(null);
  const bulbRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cellRefs = useRef<(HTMLDivElement | null)[]>([]);
  const trailDownRefs = useRef<(HTMLDivElement | null)[]>([]);
  const trailUpRefs = useRef<(HTMLDivElement | null)[]>([]);
  const gemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const confettiRefs = useRef<(HTMLDivElement | null)[]>([]);
  const plusOneRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [sourceTheme, setSourceTheme] = useState<GameTheme>(currentTheme);
  const prevActiveRef = useRef<boolean>(false);

  useLayoutEffect(() => {
    if (active && !prevActiveRef.current) {
      setSourceTheme(currentTheme);
      if (leftMascotRef.current) {
        leftMascotRef.current.style.opacity = "0";
      }
      if (rightMascotRef.current) {
        rightMascotRef.current.style.opacity = "0";
      }
      const leftReady = drawMascotToCanvas(leftCanvasRef.current, BLOCK_SPRITES.push, false);
      if (leftFallbackImgRef.current) {
        leftFallbackImgRef.current.src = BLOCK_SPRITES.push;
        leftFallbackImgRef.current.style.display = leftReady ? "none" : "block";
      }
      if (leftCanvasRef.current) {
        leftCanvasRef.current.style.visibility = leftReady ? "visible" : "hidden";
      }
      const rightReady = drawMascotToCanvas(rightCanvasRef.current, BLAST_SPRITES.lift, false);
      if (rightFallbackImgRef.current) {
        rightFallbackImgRef.current.src = BLAST_SPRITES.lift;
        rightFallbackImgRef.current.style.display = rightReady ? "none" : "block";
      }
      if (rightCanvasRef.current) {
        rightCanvasRef.current.style.visibility = rightReady ? "visible" : "hidden";
      }
    }
    prevActiveRef.current = active;
  }, [active, currentTheme]);

  const currentThemeRef = useRef(currentTheme);
  currentThemeRef.current = currentTheme;
  const onThemeSwitchRef = useRef(onThemeSwitch);
  onThemeSwitchRef.current = onThemeSwitch;
  const onBonusScoreLandRef = useRef(onBonusScoreLand);
  onBonusScoreLandRef.current = onBonusScoreLand;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Çerçeve çevresindeki 44 ampul koordinatı (üst 12, sağ 10, alt 12, sol 10 - video birebir)
  const bulbs = useMemo(() => {
    const list: { left: string; top: string; idx: number }[] = [];
    let idx = 0;
    for (let i = 0; i <= 11; i++) {
      list.push({ left: `${(i / 11) * 100}%`, top: "0%", idx: idx++ });
    }
    for (let i = 1; i < 11; i++) {
      list.push({ left: "100%", top: `${(i / 11) * 100}%`, idx: idx++ });
    }
    for (let i = 11; i >= 0; i--) {
      list.push({ left: `${(i / 11) * 100}%`, top: "100%", idx: idx++ });
    }
    for (let i = 10; i >= 1; i--) {
      list.push({ left: "0%", top: `${(i / 11) * 100}%`, idx: idx++ });
    }
    return list;
  }, []);

  // 8x8 dış halka pozisyonları (28 blok) - videodaki içe doğru küçülen gökkuşağı blok çerçevesi
  const ringCells = useMemo(() => {
    const cells: { r: number; c: number; paletteIdx: number }[] = [];
    let p = 0;
    for (let c = 0; c < 8; c++) cells.push({ r: 0, c, paletteIdx: p++ });
    for (let r = 1; r < 7; r++) cells.push({ r, c: 7, paletteIdx: p++ });
    for (let c = 7; c >= 0; c--) cells.push({ r: 7, c, paletteIdx: p++ });
    for (let r = 6; r >= 1; r--) cells.push({ r, c: 0, paletteIdx: p++ });
    return cells;
  }, []);

  useEffect(() => {
    if (!active) return;
    audio.preloadBoardSweepSound();
    [...Object.values(BLOCK_SPRITES), ...Object.values(BLAST_SPRITES)].forEach(preloadMascotSprite);
  }, [active]);

  useEffect(() => {
    if (!active) return;

    const targetTheme = getNextTheme(currentThemeRef.current).theme;
    let hasSwitchedTheme = false;
    let hasLandedBonus = false;
    let rafId = 0;
    const startTs = performance.now();
    const TOTAL_MS = 2660;
    let drawnBLockPose: BLockPose | null = null;
    let drawnBlastPose: BlastPose | null = null;

    audio.playBoardSweepSound();

    const setBLockPose = (activePose: BLockPose) => {
      if (drawnBLockPose === activePose) return;
      const targetSrc = BLOCK_SPRITES[activePose];
      const drawn = drawMascotToCanvas(leftCanvasRef.current, targetSrc, activePose !== "push");
      if (drawn) {
        drawnBLockPose = activePose;
        if (leftCanvasRef.current) leftCanvasRef.current.style.visibility = "visible";
        if (leftFallbackImgRef.current) leftFallbackImgRef.current.style.display = "none";
      } else {
        // Hedef kare henüz decode edilmediyse karakteri asla görünmez bırakma
        if (leftFallbackImgRef.current && leftFallbackImgRef.current.getAttribute("src") !== targetSrc) {
          leftFallbackImgRef.current.src = targetSrc;
        }
        if (!drawnBLockPose) {
          if (leftCanvasRef.current) leftCanvasRef.current.style.visibility = "hidden";
          if (leftFallbackImgRef.current) leftFallbackImgRef.current.style.display = "block";
        }
      }
    };

    const setBlastPose = (activePose: BlastPose) => {
      if (drawnBlastPose === activePose) return;
      const targetSrc = BLAST_SPRITES[activePose];
      const alignBottom = activePose !== "lift" && activePose !== "throw";
      const drawn = drawMascotToCanvas(rightCanvasRef.current, targetSrc, alignBottom);
      if (drawn) {
        drawnBlastPose = activePose;
        if (rightCanvasRef.current) rightCanvasRef.current.style.visibility = "visible";
        if (rightFallbackImgRef.current) rightFallbackImgRef.current.style.display = "none";
      } else {
        if (rightFallbackImgRef.current && rightFallbackImgRef.current.getAttribute("src") !== targetSrc) {
          rightFallbackImgRef.current.src = targetSrc;
        }
        if (!drawnBlastPose) {
          if (rightCanvasRef.current) rightCanvasRef.current.style.visibility = "hidden";
          if (rightFallbackImgRef.current) rightFallbackImgRef.current.style.display = "block";
        }
      }
    };

    const animateFrame = (now: number) => {
      const t = Math.max(0, now - startTs);

      // Tema değişimini halka portal içeri toplanırken tetikle
      if (!hasSwitchedTheme && t >= 260) {
        hasSwitchedTheme = true;
        onThemeSwitchRef.current(targetTheme);
      }

      // 0. Çerçeve görünürlüğü (0-100ms açılış, 2400-2660ms kapanış)
      const masterFadeIn = clamp01(t / 100);
      const masterFadeOut = t > 2400 ? 1 - clamp01((t - 2400) / 260) : 1;
      const masterAlpha = masterFadeIn * masterFadeOut;
      if (frameRef.current) {
        frameRef.current.style.opacity = String(masterAlpha);
      }
      if (auraBorderRef.current) {
        const auraOut = t > 2050 ? 1 - clamp01((t - 2050) / 360) : 1;
        auraBorderRef.current.style.opacity = String(masterFadeIn * auraOut * 0.95);
      }

      // 1. Tahta çevresi yürüyen parlak cyan-beyaz peri ampulleri
      const chasePos = (t / 42) % bulbs.length;
      for (let i = 0; i < bulbRefs.current.length; i++) {
        const el = bulbRefs.current[i];
        if (!el) continue;
        const dist = Math.min(Math.abs(i - chasePos), bulbs.length - Math.abs(i - chasePos));
        const pulse = 0.58 + 0.42 * Math.sin(t * 0.02 + i * 1.15);
        const chaseBoost = dist < 2.4 ? 1 - dist / 2.4 : 0;
        const lum = clamp01(0.5 + pulse * 0.35 + chaseBoost * 0.55);
        const sc = 0.8 + lum * 0.42;
        el.style.opacity = String((0.45 + lum * 0.55) * masterAlpha);
        el.style.transform = `translate(-50%, -50%) scale(${sc.toFixed(3)})`;
      }

      // 2. İçe doğru küçülen Gökkuşağı 3D Blok Halka Portalı (40ms -> 680ms, video f_009..f_021)
      if (cubeRingRef.current) {
        if (t >= 40 && t < 680) {
          const p = (t - 40) / 640;
          const e = easeOutCubic(p);
          const sc = 1.0 - e * 0.84;
          const fadeIn = clamp01((t - 40) / 70);
          const fadeOut = p > 0.65 ? 1 - (p - 0.65) / 0.35 : 1;
          cubeRingRef.current.style.opacity = String(fadeIn * fadeOut);
          cubeRingRef.current.style.transform = `scale(${sc.toFixed(3)})`;
        } else {
          cubeRingRef.current.style.opacity = "0";
        }
      }

      // 3. Merkezdeki Büyük Parlayan Pembe Kalp (820ms -> 2280ms, video f_035..f_065)
      if (heartRef.current) {
        if (t >= 820 && t <= 2280) {
          const inP = clamp01((t - 820) / 360);
          const outP = t > 1950 ? clamp01((t - 1950) / 330) : 0;
          const pulse = 1 + Math.sin((t - 820) * 0.008) * 0.035;
          const sc = (0.72 + 0.28 * easeOutCubic(inP)) * pulse;
          heartRef.current.style.opacity = String(easeOutCubic(inP) * (1 - outP) * 0.94);
          heartRef.current.style.transform = `scale(${sc.toFixed(3)})`;
        } else {
          heartRef.current.style.opacity = "0";
        }
      }

      // 4. Üst orta "+437" beyaz bonus puan pop'u (500ms -> 1120ms, video f_021..f_033)
      if (bonusPopRef.current) {
        if (t >= 500 && t <= 1120) {
          const inP = clamp01((t - 500) / 140);
          const outP = t > 940 ? clamp01((t - 940) / 180) : 0;
          const yDrift = -((t - 500) / 620) * 10;
          const sc = 0.8 + 0.2 * easeOutBack(inP);
          bonusPopRef.current.style.opacity = String(inP * (1 - outP));
          bonusPopRef.current.style.transform = `translate(-50%, ${yDrift.toFixed(1)}px) scale(${sc.toFixed(3)})`;
          if (!hasLandedBonus && t >= 920) {
            hasLandedBonus = true;
            onBonusScoreLandRef.current?.();
          }
        } else {
          bonusPopRef.current.style.opacity = "0";
        }
      }

      // 5. Üst Köşe Altın Çizgili Parti Kornaları (55ms -> 760ms)
      const updateHorn = (el: HTMLDivElement | null, dir: number) => {
        if (!el) return;
        if (t < 55 || t > 760) {
          el.style.opacity = "0";
          return;
        }
        let sc = 1;
        let op = 1;
        if (t < 200) {
          sc = easeOutBack(clamp01((t - 55) / 145));
          op = clamp01((t - 55) / 65);
        } else if (t > 560) {
          const outP = clamp01((t - 560) / 200);
          sc = 1 - outP * 0.55;
          op = 1 - outP;
        }
        const recoil = t < 320 ? Math.sin(((t - 55) / 265) * Math.PI) * -6 * dir : 0;
        const baseRot = dir > 0 ? 34 : -34;
        el.style.opacity = String(op);
        el.style.transform = `rotate(${(baseRot + recoil).toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      };
      updateHorn(leftHornRef.current, 1);
      updateHorn(rightHornRef.current, -1);

      // 6. Fırlayan 3D Mücevher Küpler (90ms -> 1320ms)
      for (let i = 0; i < GEM_CUBES.length; i++) {
        const el = gemRefs.current[i];
        if (!el) continue;
        const g = GEM_CUBES[i];
        const gt = (t - g.delay) / 1000;
        if (gt <= 0 || gt > 1.15) {
          el.style.opacity = "0";
          continue;
        }
        const x = g.x0 + g.vx * gt;
        const y = g.y0 + g.vy * gt + 0.5 * g.g * gt * gt;
        const rot = g.rot0 + g.vrot * gt;
        const fade = gt < 0.08 ? gt / 0.08 : gt > 0.8 ? 1 - (gt - 0.8) / 0.35 : 1;
        el.style.opacity = String(clamp01(fade));
        el.style.left = `${x.toFixed(2)}%`;
        el.style.top = `${y.toFixed(2)}%`;
        el.style.transform = `translate(-50%, -50%) rotate(${rot.toFixed(1)}deg)`;
      }

      // 7. Konfeti Şeritleri (80ms -> 1360ms)
      for (let i = 0; i < CONFETTI_PIECES.length; i++) {
        const el = confettiRefs.current[i];
        if (!el) continue;
        const c = CONFETTI_PIECES[i];
        const ct = (t - c.delay) / 1000;
        if (ct <= 0 || ct > 1.25) {
          el.style.opacity = "0";
          continue;
        }
        const x = c.x0 + c.vx * ct;
        const y = c.y0 + c.vy * ct + 0.5 * c.g * ct * ct;
        const rot = c.rot0 + c.vrot * ct;
        const fade = ct < 0.07 ? ct / 0.07 : ct > 0.85 ? 1 - (ct - 0.85) / 0.4 : 1;
        el.style.opacity = String(clamp01(fade));
        el.style.left = `${x.toFixed(2)}%`;
        el.style.top = `${y.toFixed(2)}%`;
        el.style.transform = `translate(-50%, -50%) rotate(${rot.toFixed(1)}deg)`;
      }

      // 8. "+1" Küçük Beyaz Puan Parçacıkları
      for (let i = 0; i < PLUS_ONE_POPS.length; i++) {
        const el = plusOneRefs.current[i];
        if (!el) continue;
        const p = PLUS_ONE_POPS[i];
        const pt = (t - p.delay) / 520;
        if (pt <= 0 || pt >= 1) {
          el.style.opacity = "0";
          continue;
        }
        const fade = pt < 0.2 ? pt / 0.2 : 1 - (pt - 0.2) / 0.8;
        el.style.opacity = String(clamp01(fade));
        el.style.transform = `translate(-50%, ${(-pt * 22).toFixed(1)}px) scale(${(0.85 + pt * 0.2).toFixed(2)})`;
      }

      // 9. 8x8 Blok Yağmuru (150-1080ms) -> Tam Tablo (1080-1360ms) -> Sütun Dalgalı Yukarı Süpürme (1360-2220ms)
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const idx = r * 8 + c;
          const cellEl = cellRefs.current[idx];
          const trDownEl = trailDownRefs.current[idx];
          const trUpEl = trailUpRefs.current[idx];
          if (!cellEl) continue;

          const dropStart = 60 + COL_DROP_DELAYS[c] + (7 - r) * 50;
          const dropDur = 280;
          const liftStart = 1360 + COL_LIFT_OFFSETS[c] + r * 26;
          const liftDur = 640;

          if (t < dropStart) {
            cellEl.style.opacity = "0";
            cellEl.style.transform = "translate3d(0, -140%, 0)";
            if (trDownEl) trDownEl.style.opacity = "0";
            if (trUpEl) trUpEl.style.opacity = "0";
          } else if (t < dropStart + dropDur) {
            const p = (t - dropStart) / dropDur;
            const e = easeOutCubic(p);
            const startDistPct = -(r + 2.4) * 102;
            const settleBounce = p > 0.85 ? Math.sin(((p - 0.85) / 0.15) * Math.PI) * 5 : 0;
            const yPct = startDistPct * (1 - e) + settleBounce;

            const cellTopBoardPct = ((r + yPct / 100) / 8) * 100;
            const op = cellTopBoardPct < -18 ? 0 : cellTopBoardPct < 0 ? clamp01((cellTopBoardPct + 18) / 18) : 1;

            cellEl.style.opacity = String(op);
            cellEl.style.transform = `translate3d(0, ${yPct.toFixed(1)}%, 0)`;

            if (trDownEl) {
              trDownEl.style.opacity = String((1 - p) * 0.7 * op);
              trDownEl.style.transform = `scaleY(${(0.4 + (1 - p) * 2.0).toFixed(2)})`;
            }
            if (trUpEl) trUpEl.style.opacity = "0";
          } else if (t < liftStart) {
            cellEl.style.opacity = "1";
            cellEl.style.transform = "translate3d(0, 0%, 0)";
            if (trDownEl) trDownEl.style.opacity = "0";
            if (trUpEl) trUpEl.style.opacity = "0";
          } else if (t < liftStart + liftDur) {
            const p = (t - liftStart) / liftDur;
            const e = easeInQuad(p);
            const totalTravelPct = -(r + 2.8) * 106;
            const yPct = totalTravelPct * e;

            const absYBoardPct = ((r + yPct / 100) / 8) * 100;
            let op = 1;
            if (absYBoardPct < -5) {
              op = 1 - clamp01((-5 - absYBoardPct) / 22);
            }

            cellEl.style.opacity = String(op);
            cellEl.style.transform = `translate3d(0, ${yPct.toFixed(1)}%, 0)`;

            if (trDownEl) trDownEl.style.opacity = "0";
            if (trUpEl) {
              const trailStrength = Math.sin(clamp01(p) * Math.PI) * 0.72;
              trUpEl.style.opacity = String(trailStrength * op);
              trUpEl.style.transform = `scaleY(${(0.5 + p * 2.0).toFixed(2)})`;
            }
          } else {
            cellEl.style.opacity = "0";
            if (trDownEl) trDownEl.style.opacity = "0";
            if (trUpEl) trUpEl.style.opacity = "0";
          }
        }
      }

      // 10. VİDEO 1:1 KARAKTER KOREOGRAFİSİ ("BLock" & "Blast!" + Altın "X{combo}")
      const enterP = clamp01((t - 20) / 290);
      const enterEase = easeOutCubic(enterP);
      const exitP = t > 2400 ? clamp01((t - 2400) / 260) : 0;
      const charAlpha = clamp01(t / 65) * (1 - exitP);
      const exitScale = 1 - exitP * 0.04;

      if (t < 330) setBLockPose("push");
      else if (t < 860) setBLockPose("splat");
      else if (t < 1040) setBLockPose("flipwave");
      else if (t < 1360) setBLockPose("headrub");
      else if (t < 1560) setBLockPose("hug");
      else setBLockPose("cheer");

      if (leftMascotRef.current) {
        let lx = 0;
        let ly = 0;
        let lrot = 0;
        let lsx = 1;
        let lsy = 1;

        if (t < 330) {
          lx = -124 + 124 * enterEase;
          ly = -6 + Math.sin(enterP * Math.PI) * -4;
          lrot = 8 * (1 - enterP * 0.3);
        } else if (t < 860) {
          const sp = clamp01((t - 330) / 140);
          const settle = Math.sin(sp * Math.PI) * 5;
          lx = 2 + Math.sin((t - 330) * 0.018) * 1.2;
          ly = 6 + settle;
          lsx = 1.04 + (1 - sp) * 0.08;
          lsy = 0.96 - (1 - sp) * 0.08;
        } else if (t < 1040) {
          const fp = (t - 860) / 180;
          lx = -4 * (1 - fp);
          ly = -Math.sin(fp * Math.PI) * 14;
          lsx = 0.96 + fp * 0.06;
          lsy = 1.05;
        } else if (t < 1360) {
          const pop = clamp01((t - 1040) / 150);
          lx = -3;
          ly = -(1 - easeOutBack(pop)) * 10;
          lsx = 1 + (1 - pop) * 0.08;
          lsy = 1 - (1 - pop) * 0.08;
        } else if (t < 1560) {
          const hp = clamp01((t - 1360) / 100);
          lx = -3;
          ly = 4 * Math.sin(hp * Math.PI);
          lsx = 1.05;
          lsy = 0.93;
        } else {
          const cp = clamp01((t - 1560) / 200);
          const hop = cp < 1 ? -Math.sin(cp * Math.PI) * 10 : Math.sin((t - 1760) * 0.012) * 1.6;
          lx = -4;
          ly = hop;
          const sc = cp < 1 ? 1 + Math.sin(cp * Math.PI) * 0.06 : 1;
          lsx = sc * exitScale;
          lsy = sc * exitScale;
        }

        leftMascotRef.current.style.opacity = String(charAlpha);
        leftMascotRef.current.style.transform = `translate3d(${lx.toFixed(1)}%, ${ly.toFixed(1)}px, 0) rotate(${lrot.toFixed(1)}deg) scale(${lsx.toFixed(3)}, ${lsy.toFixed(3)})`;
      }

      if (t < 440) setBlastPose("lift");
      else if (t < 700) setBlastPose("throw");
      else if (t < 1360) setBlastPose("stand");
      else if (t < 1560) setBlastPose("hug");
      else setBlastPose("cheer");

      if (rightMascotRef.current) {
        let rx = 0;
        let ry = 0;
        let rrot = 0;
        let rsx = 1;
        let rsy = 1;

        if (t < 440) {
          rx = 124 * (1 - enterEase) + 6 * (1 - enterEase);
          ry = -10 + (t > 300 ? Math.sin(((t - 300) / 140) * Math.PI) * 5 : 0);
          rrot = -8 * (1 - enterEase);
        } else if (t < 700) {
          const tp = (t - 440) / 260;
          rx = 8 * Math.sin(tp * Math.PI) + 2;
          ry = -18 * Math.sin(tp * Math.PI) - 4;
          rrot = 6 * Math.sin(tp * Math.PI);
        } else if (t < 1360) {
          const lp = clamp01((t - 700) / 140);
          const sq = (1 - lp) * 0.08;
          rx = 3;
          ry = sq * 26 + Math.sin((t - 700) * 0.011 + 0.6) * 1.4;
          rsx = 1 + sq;
          rsy = 1 - sq * 0.8;
        } else if (t < 1560) {
          const hp = clamp01((t - 1360) / 100);
          rx = 3;
          ry = 4 * Math.sin(hp * Math.PI);
          rsx = 1.05;
          rsy = 0.93;
        } else {
          const kp = clamp01((t - 1560) / 220);
          const kickArc = kp < 1 ? -Math.sin(kp * Math.PI) * 12 : Math.sin((t - 1780) * 0.012) * 1.8;
          rx = 4;
          ry = kickArc;
          const sc = kp < 1 ? 1 + Math.sin(kp * Math.PI) * 0.07 : 1;
          rsx = sc * exitScale;
          rsy = sc * exitScale;
        }

        rightMascotRef.current.style.opacity = String(charAlpha);
        rightMascotRef.current.style.transform = `translate3d(${rx.toFixed(1)}%, ${ry.toFixed(1)}px, 0) rotate(${rrot.toFixed(1)}deg) scale(${rsx.toFixed(3)}, ${rsy.toFixed(3)})`;
      }

      // Altın "X" (soldan itilir, 330ms'de merkeze oturur)
      if (xGlyphRef.current) {
        const xEnter = clamp01((t - 20) / 300);
        const xSlide = -118 * (1 - easeOutCubic(xEnter));
        const impactBounce = t >= 325 && t < 470 ? Math.sin(((t - 325) / 145) * Math.PI) * 0.1 : 0;
        const hugPulse = t >= 1360 && t < 1560 ? Math.sin(((t - 1360) / 200) * Math.PI) * 0.05 : 0;
        const xScaleX = (1 - impactBounce * 0.6 + hugPulse) * exitScale;
        const xScaleY = (1 + impactBounce + hugPulse) * exitScale;
        xGlyphRef.current.style.opacity = String(charAlpha);
        xGlyphRef.current.style.transform = `translate3d(${xSlide.toFixed(1)}%, 0, 0) scale(${xScaleX.toFixed(3)}, ${xScaleY.toFixed(3)})`;
      }

      // Altın "{combo}" (0-440ms Blast!'in elleri üstünde taşınır, 440-660ms altın yayla merkeze fırlar!)
      if (numGlyphRef.current) {
        let nx = 0;
        let ny = 0;
        let nrot = 0;
        let nsc = exitScale;

        if (t < 440) {
          const trackX = 124 * (1 - enterEase);
          nx = 148 + trackX;
          ny = -72 + (t > 300 ? Math.sin(((t - 300) / 140) * Math.PI) * 5 : 0);
          nrot = -8 * (1 - enterEase) + 6;
        } else if (t < 660) {
          const tp = (t - 440) / 220;
          const te = easeOutCubic(tp);
          nx = 148 * (1 - te);
          ny = -72 * (1 - te) - Math.sin(tp * Math.PI) * 52;
          nrot = 6 + Math.sin(tp * Math.PI) * -22;
          nsc = (1 + Math.sin(tp * Math.PI) * 0.1) * exitScale;
        } else if (t < 800) {
          const sp = (t - 660) / 140;
          ny = Math.sin(sp * Math.PI) * 4;
          nsc = (1 + Math.sin(sp * Math.PI) * 0.06) * exitScale;
        } else if (t >= 1360 && t < 1560) {
          const hp = Math.sin(((t - 1360) / 200) * Math.PI) * 0.05;
          nsc = (1 + hp) * exitScale;
        }

        numGlyphRef.current.style.opacity = String(charAlpha);
        numGlyphRef.current.style.transform = `translate3d(${nx.toFixed(1)}%, ${ny.toFixed(1)}%, 0) rotate(${nrot.toFixed(1)}deg) scale(${nsc.toFixed(3)})`;
      }

      // Altın Fırlatma İz Yayı (f_018..f_020: 435..670ms)
      if (throwArcRef.current) {
        if (t >= 435 && t <= 670) {
          const ap = (t - 435) / 235;
          throwArcRef.current.style.opacity = String(Math.sin(ap * Math.PI) * 0.96);
          const sc = 0.88 + ap * 0.16;
          throwArcRef.current.style.transform = `scale(${sc.toFixed(3)})`;
        } else {
          throwArcRef.current.style.opacity = "0";
        }
      }

      if (t < TOTAL_MS) {
        rafId = requestAnimationFrame(animateFrame);
      } else {
        if (!hasLandedBonus) {
          hasLandedBonus = true;
          onBonusScoreLandRef.current?.();
        }
        onCompleteRef.current();
      }
    };

    animateFrame(startTs);

    return () => {
      cancelAnimationFrame(rafId);
      audio.stopBoardSweepSound();
    };
  }, [active, bulbs.length]);

  if (!active) return null;

  return (
    <div
      ref={rootRef}
      id="detailed-board-sweep-overlay"
      className="absolute inset-0 z-[45] pointer-events-none select-none overflow-visible"
    >
      {/* 1. TAHTA ÇEVRESİ GÖKKUŞAĞI PARILTILI HALO AURA (f_009..f_065) */}
      <div
        ref={auraBorderRef}
        style={{
          opacity: 0,
          boxShadow:
            "0 0 28px 6px rgba(244, 114, 182, 0.55), 0 0 42px 10px rgba(251, 191, 36, 0.38), inset 0 0 18px rgba(103, 232, 249, 0.45)",
          background:
            "linear-gradient(135deg, rgba(244,114,182,0.22) 0%, rgba(250,204,21,0.18) 35%, rgba(74,222,128,0.2) 70%, rgba(56,189,248,0.22) 100%)",
        }}
        className="absolute -inset-[10px] rounded-[18px] pointer-events-none z-10"
      />

      {/* 2. YÜRÜYEN PARLAK PERİ AMPULLERİ & BEYAZ IŞIK ÇERÇEVESİ */}
      <div
        ref={frameRef}
        style={{ opacity: 0 }}
        className="absolute -inset-[4px] pointer-events-none z-40 rounded-[14px] border-[2px] border-white/85 shadow-[0_0_16px_rgba(103,232,249,0.75)]"
      >
        {bulbs.map((b, i) => (
          <div
            key={`marquee-bulb-${b.idx}`}
            ref={(el) => {
              bulbRefs.current[i] = el;
            }}
            style={{
              left: b.left,
              top: b.top,
              transform: "translate(-50%, -50%)",
            }}
            className="absolute w-[6.5px] h-[6.5px] rounded-full bg-white shadow-[0_0_7px_2px_#67e8f9,0_0_13px_3px_rgba(56,189,248,0.85)]"
          />
        ))}
      </div>

      {/* 3. İÇE DOĞRU ÇEKİLEN GÖKKUŞAĞI 3D BLOK HALKASI (Video f_009..f_021) */}
      <div
        ref={cubeRingRef}
        style={{ opacity: 0, willChange: "transform, opacity" }}
        className="absolute inset-0 grid grid-cols-8 grid-rows-8 p-0 z-[25] pointer-events-none"
      >
        {ringCells.map((rc, i) => {
          const col = RING_CUBE_COLORS[rc.paletteIdx % RING_CUBE_COLORS.length];
          return (
            <div
              key={`ring-cube-${i}`}
              style={{
                gridRowStart: rc.r + 1,
                gridColumnStart: rc.c + 1,
                backgroundColor: col.bg,
                border: `1.5px solid ${col.bd}`,
                boxShadow: `inset 3px 3px 0 ${col.hi}, inset -3px -3px 0 rgba(0,0,0,0.22), 0 0 12px ${col.bg}aa`,
              }}
              className="w-full h-full rounded-[3px] opacity-90"
            />
          );
        })}
      </div>

      {/* 4. ORTADAKİ BÜYÜK PARLAYAN PEMBE KALP (Video f_035..f_065) */}
      <div
        ref={heartRef}
        style={{ opacity: 0, willChange: "transform, opacity" }}
        className="absolute inset-0 flex items-center justify-center pointer-events-none z-[22] overflow-visible"
      >
        <div
          className="relative w-[78%] h-[78%] flex items-center justify-center"
          style={{
            filter: "drop-shadow(0 0 28px rgba(244, 63, 158, 0.85)) drop-shadow(0 0 54px rgba(236, 72, 153, 0.55))",
          }}
        >
          <svg viewBox="0 0 200 185" className="w-full h-full overflow-visible">
            <defs>
              <radialGradient id="sweep-pink-heart" cx="50%" cy="46%" r="54%">
                <stop offset="0%" stopColor="#ff7ce5" stopOpacity="0.95" />
                <stop offset="48%" stopColor="#ec4899" stopOpacity="0.82" />
                <stop offset="82%" stopColor="#db2777" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#be185d" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path
              d="M100 172 C92 165, 14 114, 14 58 C14 25, 42 8, 68 8 C84 8, 95 17, 100 28 C105 17, 116 8, 132 8 C158 8, 186 25, 186 58 C186 114, 108 165, 100 172 Z"
              fill="url(#sweep-pink-heart)"
            />
          </svg>
        </div>
      </div>

      {/* 5. 8x8 GEÇİŞ YAPILAN TEMANIN BLOKLARI: YAĞMUR & YUKARIYA SÜPÜRME */}
      <div className="absolute inset-0 grid grid-cols-8 grid-rows-8 gap-[1px] p-0 z-30 pointer-events-none overflow-visible">
        {Array.from({ length: 8 }).map((_, r) =>
          Array.from({ length: 8 }).map((__, c) => {
            const idx = r * 8 + c;
            const palette = THEME_SWEEP_PALETTES[sourceTheme] || THEME_SWEEP_PALETTES.SPACE;
            const rawColor = palette[GRID_PATTERN_MAP[r][c] % palette.length];
            const trailHex = getThemeColor(rawColor, sourceTheme);
            const trailColor = `${trailHex}8c`;
            return (
              <div
                key={`sweep-cell-${r}-${c}`}
                ref={(el) => {
                  cellRefs.current[idx] = el;
                }}
                style={{
                  opacity: 0,
                  willChange: "transform, opacity",
                  zIndex: r < 7 ? 10 : 16,
                }}
                className="relative w-full h-full aspect-square overflow-visible"
              >
                <div
                  ref={(el) => {
                    trailDownRefs.current[idx] = el;
                  }}
                  style={{
                    opacity: 0,
                    transformOrigin: "bottom center",
                    background: `linear-gradient(to bottom, transparent 0%, ${trailColor} 100%)`,
                  }}
                  className="absolute left-[4%] right-[4%] bottom-[85%] h-[180%] rounded-t-sm pointer-events-none"
                />

                <div
                  ref={(el) => {
                    trailUpRefs.current[idx] = el;
                  }}
                  style={{
                    opacity: 0,
                    transformOrigin: "top center",
                    background: `linear-gradient(to top, transparent 0%, ${trailColor} 100%)`,
                  }}
                  className="absolute left-[4%] right-[4%] top-[85%] h-[190%] rounded-b-sm pointer-events-none"
                />

                <div className="relative w-full h-full aspect-square overflow-visible">
                  <BlockTile
                    color={rawColor}
                    theme={sourceTheme}
                    hasBottomNeighbor={r < 7}
                    isBottomRow={r === 7}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 6. ÜST ORTA "+437" BEYAZ BONUS PUAN & "+1" PARÇACIKLARI */}
      <div className="absolute inset-0 z-[43] pointer-events-none overflow-visible">
        <div
          ref={bonusPopRef}
          style={{ left: "50%", top: "2%", opacity: 0, willChange: "transform, opacity" }}
          className="absolute font-black text-2xl sm:text-3xl text-white tracking-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
        >
          +{bonusPoints}
        </div>

        {PLUS_ONE_POPS.map((p, i) => (
          <div
            key={`plus-one-${i}`}
            ref={(el) => {
              plusOneRefs.current[i] = el;
            }}
            style={{ left: `${p.x}%`, top: `${p.y}%`, opacity: 0 }}
            className="absolute font-black text-xs sm:text-sm text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]"
          >
            +1
          </div>
        ))}
      </div>

      {/* 7. KONFETİLER & 3D PARLAK MÜCEVHER KÜPLER */}
      <div className="absolute inset-0 z-[42] pointer-events-none overflow-visible">
        {CONFETTI_PIECES.map((c, i) => (
          <div
            key={`confetti-${i}`}
            ref={(el) => {
              confettiRefs.current[i] = el;
            }}
            style={{
              opacity: 0,
              width: `${c.w}px`,
              height: `${c.h}px`,
              backgroundColor: c.color,
              borderRadius: c.isSquare ? "1.5px" : "1px",
              boxShadow: `0 0 6px ${c.color}aa`,
            }}
            className="absolute"
          />
        ))}

        {GEM_CUBES.map((g, i) => (
          <div
            key={`gem-cube-${i}`}
            ref={(el) => {
              gemRefs.current[i] = el;
            }}
            style={{
              opacity: 0,
              width: `${g.size}px`,
              height: `${g.size}px`,
              backgroundColor: g.bg,
              border: `1.5px solid ${g.bd}`,
              boxShadow: `inset 2px 2px 0 ${g.hi}, inset -2px -2px 0 rgba(0,0,0,0.22), 0 3px 6px rgba(0,0,0,0.35)`,
            }}
            className="absolute rounded-[3px]"
          >
            <div
              className="absolute inset-[3px] rounded-[1.5px]"
              style={{ border: "1px solid rgba(255,255,255,0.45)" }}
            />
          </div>
        ))}
      </div>

      {/* 8. SOL & SAĞ ÜST KÖŞE ÇİZGİLİ ALTIN PARTİ KORNALARI */}
      <div
        ref={leftHornRef}
        style={{ opacity: 0 }}
        className="absolute -top-3 -left-7 sm:-left-9 w-16 h-16 sm:w-20 sm:h-20 z-[45] pointer-events-none"
      >
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]">
          <path d="M12 84 L46 18 L86 58 Z" fill="#f59e0b" stroke="#451a03" strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M24 68 Q43 47 56 32 L63 40 Q48 56 30 74 Z" fill="#fde047" opacity="0.88" />
          <path d="M36 58 Q56 42 69 47 L76 54 Q60 65 42 78 Z" fill="#fbbf24" opacity="0.9" />
          <ellipse cx="66" cy="38" rx="11" ry="27" transform="rotate(-45 66 38)" fill="#92400e" stroke="#451a03" strokeWidth="4" />
          <ellipse cx="68" cy="40" rx="6.5" ry="20" transform="rotate(-45 68 40)" fill="#fef08a" opacity="0.45" />
        </svg>
      </div>

      <div
        ref={rightHornRef}
        style={{ opacity: 0 }}
        className="absolute -top-3 -right-7 sm:-right-9 w-16 h-16 sm:w-20 sm:h-20 z-[45] pointer-events-none"
      >
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]" style={{ transform: "scaleX(-1)" }}>
          <path d="M12 84 L46 18 L86 58 Z" fill="#f59e0b" stroke="#451a03" strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M24 68 Q43 47 56 32 L63 40 Q48 56 30 74 Z" fill="#fde047" opacity="0.88" />
          <path d="M36 58 Q56 42 69 47 L76 54 Q60 65 42 78 Z" fill="#fbbf24" opacity="0.9" />
          <ellipse cx="66" cy="38" rx="11" ry="27" transform="rotate(-45 66 38)" fill="#92400e" stroke="#451a03" strokeWidth="4" />
          <ellipse cx="68" cy="40" rx="6.5" ry="20" transform="rotate(-45 68 40)" fill="#fef08a" opacity="0.45" />
        </svg>
      </div>

      {/* 9. ORTADAKİ KARAKTERLER ("BLock" & "Blast!") + ALTIN "X{combo}" */}
      <div
        style={{ top: "39%" }}
        className="absolute inset-x-0 -translate-y-1/2 z-[46] flex items-center justify-center w-full px-1 pointer-events-none overflow-visible"
      >
        {/* Altın Fırlatma Yay İzi (f_018..f_020: sağdan merkeze kavisli hız çizgisi) */}
        <svg
          ref={throwArcRef}
          viewBox="0 0 180 120"
          style={{ opacity: 0, willChange: "transform, opacity" }}
          className="absolute -top-12 right-[18%] w-[38%] aspect-[3/2] z-[43] overflow-visible pointer-events-none"
        >
          <path
            d="M158 18 C108 16, 56 46, 36 106 L80 112 C90 66, 122 36, 162 24 Z"
            fill="#facc15"
            stroke="#1b1218"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path d="M138 30 C98 40, 68 68, 56 104" fill="none" stroke="#fef08a" strokeWidth="3.5" strokeLinecap="round" />
        </svg>

        {/* SOL MASKOT: Mor Kral "BLock" - Tek katman yüksek çözünürlüklü Bitmap Canvas + güvenli img yedeği */}
        <div
          ref={leftMascotRef}
          style={{
            willChange: "transform, opacity",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
          }}
          className="relative z-[47] w-[33%] shrink-0 -mr-1.5 aspect-square"
        >
          <canvas
            ref={leftCanvasRef}
            width={MASCOT_CANVAS_SIZE}
            height={MASCOT_CANVAS_SIZE}
            style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
            className="block w-full h-full pointer-events-none"
          />
          <img
            ref={leftFallbackImgRef}
            src={BLOCK_SPRITES.push}
            alt=""
            decoding="async"
            loading="eager"
            draggable={false}
            style={{
              display: "none",
              filter: "drop-shadow(0 5px 10px rgba(0, 0, 0, 0.45))",
            }}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none"
          />
        </div>

        {/* MERKEZ ALTIN "X{combo}" */}
        <div className="relative flex items-center justify-center mx-0.5 z-[48]">
          <div
            ref={xGlyphRef}
            style={{ opacity: 0, willChange: "transform, opacity" }}
            className="text-[44px] sm:text-[54px] font-black leading-none tracking-tight"
          >
            <span
              className="inline-block bg-gradient-to-b from-yellow-200 via-amber-400 to-orange-500 bg-clip-text text-transparent"
              style={{
                WebkitTextStroke: "2.8px #1b1218",
                filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.55))",
              }}
            >
              X
            </span>
          </div>
          <div
            ref={numGlyphRef}
            style={{ opacity: 0, willChange: "transform, opacity" }}
            className="text-[46px] sm:text-[56px] font-black leading-none tracking-tight -ml-0.5"
          >
            <span
              className="inline-block bg-gradient-to-b from-yellow-200 via-amber-400 to-orange-500 bg-clip-text text-transparent"
              style={{
                WebkitTextStroke: "2.8px #1b1218",
                filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.55))",
              }}
            >
              {comboMultiplier}
            </span>
          </div>
        </div>

        {/* SAĞ MASKOT: Alev Saçlı Kırmızı "Blast!" - Tek katman yüksek çözünürlüklü Bitmap Canvas + güvenli img yedeği */}
        <div
          ref={rightMascotRef}
          style={{
            willChange: "transform, opacity",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
          }}
          className="relative z-[47] w-[33%] shrink-0 -ml-1.5 aspect-square"
        >
          <canvas
            ref={rightCanvasRef}
            width={MASCOT_CANVAS_SIZE}
            height={MASCOT_CANVAS_SIZE}
            style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
            className="block w-full h-full pointer-events-none"
          />
          <img
            ref={rightFallbackImgRef}
            src={BLAST_SPRITES.lift}
            alt=""
            decoding="async"
            loading="eager"
            draggable={false}
            style={{
              display: "none",
              filter: "drop-shadow(0 5px 10px rgba(0, 0, 0, 0.45))",
            }}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none"
          />
        </div>
      </div>
    </div>
  );
};

export default DetailedBoardSweepOverlay;
