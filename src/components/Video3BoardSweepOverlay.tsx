import React, { memo, useEffect, useId, useLayoutEffect, useMemo, useRef } from "react";
import { audio } from "../utils/audio";
import BlockTile from "./BlockTile";
import { GameTheme } from "./DetailedBoardSweepOverlay";

interface Video3BoardSweepOverlayProps {
  active: boolean;
  currentTheme: GameTheme;
  originTheme?: GameTheme | null;
  comboCount?: number;
  returnToOrigin?: boolean;
  onThemeSwitch?: (nextTheme: GameTheme) => void;
  onBgAlphaProgress?: (alpha: number) => void;
  onFlashAlphaProgress?: (alpha: number) => void;
  onBonusScoreLand?: () => void;
  onComplete: () => void;
  bonusPoints?: number;
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeOutBack = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const easeInCubic = (x: number) => x * x * x;
const smoothstep = (x: number) => x * x * (3 - 2 * x);

// Açılış ekranı (handleStartGame) ile birebir aynı blok renk düzeni
const OPENING_NORMAL_PALETTE = [
  "#f57715", // Vivid Orange
  "#e97089", // Candy Pink
  "#7654c6", // Violet Purple
  "#2f6af5", // Royal Blue
  "#22c55e", // Emerald Green
  "#f5a623", // Amber Yellow
  "#ef4444", // Crimson Red
];

function getOpeningThemeBlockColor(theme: GameTheme, r: number, c: number): string {
  if (theme === "BLUE") {
    return ["#0fd00d", "#f8742b", "#407dfd", "#19c3f0", "#f3c40c", "#ec2e35", "#e235fd"][(r * 3 + c) % 7];
  }
  if (theme === "ORANGE") {
    return ["#edab14", "#e76b0b", "#d1272b", "#2965d8", "#9336b7"][(r * 3 + c) % 5];
  }
  if (theme === "GREEN") {
    return ["#1269f0", "#0f48df", "#0f48df", "#1269f0", "#1269f0", "#0f48df"][(r * 2 + c) % 6];
  }
  if (theme === "CYAN") {
    return ["#4ec3e0", "#ef7878", "#f5ad26"][(r * 2 + c) % 3];
  }
  if (theme === "PURPLE") {
    return ["#7e22ce", "#c084fc", "#ec4899"][(r * 2 + c) % 3];
  }
  return OPENING_NORMAL_PALETTE[(r * 3 + c) % OPENING_NORMAL_PALETTE.length];
}

// Referans videodaki "Unbelievable!" harf dizilimi ve canlı gökkuşağı tonları
const UNBELIEVABLE_LETTERS = [
  { ch: "U", x: 34, color: "#4ade80" },
  { ch: "n", x: 63, color: "#5ee84e" },
  { ch: "b", x: 90, color: "#9be62f" },
  { ch: "e", x: 115, color: "#fde047" },
  { ch: "l", x: 133, color: "#facc15" },
  { ch: "i", x: 147, color: "#facc15" },
  { ch: "e", x: 166, color: "#fbbf24" },
  { ch: "v", x: 192, color: "#fb923c" },
  { ch: "a", x: 218, color: "#fb7185" },
  { ch: "b", x: 245, color: "#f472b6" },
  { ch: "l", x: 264, color: "#ec4899" },
  { ch: "e", x: 284, color: "#e879f9" },
  { ch: "!", x: 306, color: "#d946ef" },
];

// Referans videodaki (f_034..f_039) altın ışık şeridi içindeki parlayan altın/sarı kare pikseller
const BEAM_SQUARE_SPARKS = [
  { x: 6, y: 48, size: 5, delay: 34, color: "#fde047" },
  { x: 12, y: 65, size: 7, delay: 37, color: "#facc15" },
  { x: 19, y: 36, size: 9, delay: 40, color: "#fde047" },
  { x: 26, y: 54, size: 10, delay: 35, color: "#fef08a" },
  { x: 33, y: 35, size: 8, delay: 44, color: "#fde047" },
  { x: 40, y: 52, size: 12, delay: 32, color: "#facc15" },
  { x: 47, y: 45, size: 12, delay: 34, color: "#fde047" },
  { x: 54, y: 60, size: 11, delay: 38, color: "#fef08a" },
  { x: 61, y: 38, size: 10, delay: 42, color: "#fde047" },
  { x: 68, y: 55, size: 11, delay: 36, color: "#facc15" },
  { x: 75, y: 41, size: 9, delay: 39, color: "#fde047" },
  { x: 82, y: 60, size: 8, delay: 43, color: "#fef08a" },
  { x: 88, y: 46, size: 7, delay: 45, color: "#fde047" },
  { x: 94, y: 56, size: 5, delay: 47, color: "#facc15" },
];

// Combo sayısının arkasındaki minik parlak ışıltı noktaları (f_035..f_039)
const COMBO_SPARKLE_DOTS = [
  { x: 22, y: 20, size: 4, color: "#ffffff" },
  { x: 74, y: 16, size: 5, color: "#fef08a" },
  { x: 84, y: 46, size: 4, color: "#fde047" },
  { x: 70, y: 80, size: 5, color: "#ffffff" },
  { x: 26, y: 78, size: 4, color: "#fef08a" },
];

// Temizlenme sırasında oluşan yumuşak parıltı yıldızları
const CLEAR_SPARKLES = [
  { r: 0, x: 18, y: 8, size: 10, color: "#ffffff", dur: 115 },
  { r: 1, x: 64, y: 16, size: 11, color: "#fef08a", dur: 120 },
  { r: 2, x: 40, y: 29, size: 11, color: "#fbbf24", dur: 115 },
  { r: 3, x: 78, y: 42, size: 11, color: "#ffffff", dur: 120 },
  { r: 4, x: 26, y: 54, size: 10, color: "#fde047", dur: 115 },
  { r: 5, x: 66, y: 67, size: 11, color: "#ffffff", dur: 120 },
  { r: 6, x: 36, y: 79, size: 11, color: "#fbbf24", dur: 115 },
  { r: 7, x: 74, y: 90, size: 10, color: "#fef08a", dur: 120 },
];

// Referans video (f_040..f_045): Arka plan geçişiyle eşzamanlı alttan (r=7) üste (r=0) akıcı yükselme
const FILL_TIMINGS = [
  { start: 254, dur: 42 }, // r=0
  { start: 236, dur: 42 }, // r=1
  { start: 218, dur: 42 }, // r=2
  { start: 200, dur: 42 }, // r=3
  { start: 182, dur: 42 }, // r=4
  { start: 164, dur: 42 }, // r=5
  { start: 146, dur: 42 }, // r=6
  { start: 128, dur: 42 }, // r=7
];

// Referans video (f_053..f_058): Üstten (r=0) alta (r=7) hızlı ve seri temizlenme
function getRowClearStartMs(r: number): number {
  return 500 + r * 17;
}

const Video3BoardSweepOverlayInner: React.FC<Video3BoardSweepOverlayProps> = ({
  active,
  currentTheme,
  originTheme,
  comboCount = 1,
  onBgAlphaProgress,
  onBonusScoreLand,
  onComplete,
  bonusPoints = 5000,
}) => {
  const uid = useId().replace(/:/g, "");
  const comboNumGradId = `v3-combo-num-grad-${uid}`;
  const displayCombo = Math.max(1, comboCount);
  const comboDigits = String(displayCombo).length;
  const comboWordX = comboDigits === 1 ? 186 : comboDigits === 2 ? 172 : 160;
  const comboNumX = comboDigits === 1 ? 196 : comboDigits === 2 ? 182 : 170;
  const sourceTheme: GameTheme = originTheme || currentTheme;

  // Statik 8x8 blok ızgarasını memoize et — animasyon boyunca React yeniden çizimi sıfır maliyetli olsun
  const boardRows = useMemo(
    () =>
      Array.from({ length: 8 }, (_, r) =>
        Array.from({ length: 8 }, (__, c) => ({
          r,
          c,
          color: getOpeningThemeBlockColor(sourceTheme, r, c),
        }))
      ),
    [sourceTheme]
  );

  const beamLineRef = useRef<HTMLDivElement>(null);
  const beamBoxRef = useRef<HTMLDivElement>(null);
  const beamPinkFlashRef = useRef<HTMLDivElement>(null);
  const beamSparkRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const boardSunburstRef = useRef<HTMLDivElement>(null);
  const clearSparkleRefs = useRef<(HTMLDivElement | null)[]>([]);
  const comboWrapRef = useRef<HTMLDivElement>(null);
  const comboWordRef = useRef<SVGGElement>(null);
  const comboNumRef = useRef<SVGGElement>(null);
  const comboGhostRef = useRef<HTMLDivElement>(null);
  const comboGlowRef = useRef<HTMLDivElement>(null);
  const wordWrapRef = useRef<HTMLDivElement>(null);
  const wordSheenRef = useRef<HTMLDivElement>(null);
  const letterDarkRefs = useRef<(SVGGElement | null)[]>([]);
  const letterWhiteRefs = useRef<(SVGGElement | null)[]>([]);
  const letterFillRefs = useRef<(SVGGElement | null)[]>([]);
  const pinkOrbRef = useRef<HTMLDivElement>(null);
  const bonusRef = useRef<HTMLDivElement>(null);

  const onBgAlphaProgressRef = useRef(onBgAlphaProgress);
  onBgAlphaProgressRef.current = onBgAlphaProgress;
  const onBonusScoreLandRef = useRef(onBonusScoreLand);
  onBonusScoreLandRef.current = onBonusScoreLand;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useLayoutEffect(() => {
    if (active) {
      onBgAlphaProgressRef.current?.(0);
      if (beamLineRef.current) beamLineRef.current.style.opacity = "0";
      if (beamBoxRef.current) beamBoxRef.current.style.opacity = "0";
      if (beamPinkFlashRef.current) beamPinkFlashRef.current.style.opacity = "0";
      for (let i = 0; i < beamSparkRefs.current.length; i++) {
        const el = beamSparkRefs.current[i];
        if (el) el.style.opacity = "0";
      }
      for (let r = 0; r < 8; r++) {
        const el = rowRefs.current[r];
        if (el) {
          el.style.opacity = "0";
          el.style.transform = "scale(0.95)";
        }
      }
      for (let i = 0; i < clearSparkleRefs.current.length; i++) {
        const el = clearSparkleRefs.current[i];
        if (el) el.style.opacity = "0";
      }
      if (boardSunburstRef.current) boardSunburstRef.current.style.opacity = "0";
      if (comboWrapRef.current) comboWrapRef.current.style.opacity = "0";
      if (comboWordRef.current) comboWordRef.current.style.opacity = "0";
      if (comboNumRef.current) comboNumRef.current.style.opacity = "0";
      if (comboGhostRef.current) comboGhostRef.current.style.opacity = "0";
      if (comboGlowRef.current) comboGlowRef.current.style.opacity = "0";
      if (wordWrapRef.current) wordWrapRef.current.style.opacity = "0";
      if (wordSheenRef.current) wordSheenRef.current.style.opacity = "0";
      for (let i = 0; i < UNBELIEVABLE_LETTERS.length; i++) {
        const dg = letterDarkRefs.current[i];
        const wg = letterWhiteRefs.current[i];
        const fg = letterFillRefs.current[i];
        if (dg) dg.style.opacity = "0";
        if (wg) wg.style.opacity = "0";
        if (fg) fg.style.opacity = "0";
      }
      if (pinkOrbRef.current) pinkOrbRef.current.style.opacity = "0";
      if (bonusRef.current) bonusRef.current.style.opacity = "0";
    }
  }, [active]);

  useEffect(() => {
    if (!active) return;
    audio.preloadVideo3SweepSound();
  }, [active]);

  useEffect(() => {
    if (!active) return;

    let hasLandedBonus = false;
    let rafId = 0;
    const startTs = performance.now();

    const TOTAL_MS = 890;
    // İlk sarı ışık kısmı hızlıca tamamlanır ve arka plan hemen net şekilde hedef temaya geçer
    const BG_BLEND_START_MS = 120;
    const BG_BLEND_DUR_MS = 34;
    const CLEAR_DUR_MS = 48;

    onBgAlphaProgressRef.current?.(0);
    audio.playVideo3SweepSound();

    const animateFrame = (now: number) => {
      const t = Math.max(0, now - startTs);

      // 1. Arka plan, tahta ve alt hazne kaynak temadan hedef temaya hızlı ve net dönüşür (120..154ms)
      const rawBgU = clamp01((t - BG_BLEND_START_MS) / BG_BLEND_DUR_MS);
      onBgAlphaProgressRef.current?.(smoothstep(rawBgU));

      // 2A. İlk ortadan açılan parlak dolu altın yatay ışık çizgisi (0..42ms)
      if (beamLineRef.current) {
        if (t >= 0 && t < 42) {
          const stretchP = clamp01(t / 28);
          const fadeOut = t > 28 ? clamp01((t - 28) / 14) : 0;
          const scX = 0.4 + easeOutCubic(stretchP) * 0.61;
          beamLineRef.current.style.opacity = ((1 - fadeOut) * 0.98).toFixed(3);
          beamLineRef.current.style.transform = `translate(-50%, -50%) scaleX(${scX.toFixed(3)})`;
        } else {
          beamLineRef.current.style.opacity = "0";
        }
      }

      // 2B. Dikey açılan parlak dolu altın şerit + kare kıvılcımlar (28..158ms)
      if (beamBoxRef.current) {
        if (t >= 28 && t < 158) {
          const openP = clamp01((t - 28) / 20);
          const fadeOut = t > 115 ? clamp01((t - 115) / 43) : 0;
          const scY = 0.28 + easeOutCubic(openP) * 0.72;
          beamBoxRef.current.style.opacity = (openP * (1 - fadeOut)).toFixed(3);
          beamBoxRef.current.style.transform = `translate(-50%, -50%) scaleY(${scY.toFixed(3)})`;
        } else {
          beamBoxRef.current.style.opacity = "0";
        }
      }
      if (beamPinkFlashRef.current) {
        if (t >= 105 && t < 165) {
          const p = (t - 105) / 60;
          beamPinkFlashRef.current.style.opacity = (Math.sin(p * Math.PI) * 0.88).toFixed(3);
        } else {
          beamPinkFlashRef.current.style.opacity = "0";
        }
      }
      for (let i = 0; i < BEAM_SQUARE_SPARKS.length; i++) {
        const el = beamSparkRefs.current[i];
        if (!el) continue;
        const sp = BEAM_SQUARE_SPARKS[i];
        if (t >= sp.delay && t < 152) {
          const p = clamp01((t - sp.delay) / 108);
          const op = Math.sin(p * Math.PI);
          const sc = 0.68 + Math.sin(p * Math.PI) * 0.52;
          el.style.opacity = clamp01(op).toFixed(3);
          el.style.transform = `translate(-50%, -50%) scale(${sc.toFixed(2)})`;
        } else {
          el.style.opacity = "0";
        }
      }

      // 3. 8x8 Senkronize Dalga: Alttan üste seri dolum -> Üstten alta seri temizlenme (8 satır katmanı)
      for (let r = 0; r < 8; r++) {
        const el = rowRefs.current[r];
        if (!el) continue;

        const { start: fillStart, dur: fillDur } = FILL_TIMINGS[r];
        const clearStart = getRowClearStartMs(r);

        let op = 0;
        let sc = 1;

        if (t < fillStart) {
          op = 0;
          sc = 0.94;
        } else if (t < fillStart + fillDur) {
          const p = clamp01((t - fillStart) / fillDur);
          const e = easeOutCubic(p);
          op = e;
          sc = 0.94 + e * 0.06;
        } else if (t < clearStart) {
          op = 1;
          sc = 1;
        } else if (t < clearStart + CLEAR_DUR_MS) {
          const p = clamp01((t - clearStart) / CLEAR_DUR_MS);
          op = 1 - easeOutCubic(p);
          sc = 1 - p * 0.06;
        } else {
          op = 0;
          sc = 0.94;
        }

        el.style.opacity = clamp01(op).toFixed(3);
        el.style.transform = `scale(${sc.toFixed(3)})`;
      }

      // 4. Bloklar üzerinde yumuşak merkez altın-beyaz parıltı halesi
      if (boardSunburstRef.current) {
        if (t >= 165 && t < 505) {
          const p = (t - 165) / 340;
          const glow = Math.sin(p * Math.PI);
          boardSunburstRef.current.style.opacity = (glow * 0.72).toFixed(3);
          boardSunburstRef.current.style.transform = `scale(${(0.92 + glow * 0.12).toFixed(3)})`;
        } else {
          boardSunburstRef.current.style.opacity = "0";
        }
      }

      // 5. "Combo" + "{N}" koreografisi (önce "Combo", sonra büyüyen "{N}" + arkasında yumuşak parıltı, çıkışta büyüyüp sönme)
      if (comboWrapRef.current) {
        if (t >= 10 && t < 410) {
          const outP = t > 310 ? clamp01((t - 310) / 100) : 0;
          const wrapSc = t > 310 ? 1 + easeOutCubic(outP) * 0.36 : 1;
          comboWrapRef.current.style.opacity = (1 - outP).toFixed(3);
          comboWrapRef.current.style.transform = `translate(-50%, -50%) scale(${wrapSc.toFixed(3)})`;

          if (comboWordRef.current) {
            const wP = clamp01((t - 10) / 48);
            const wSc = wP < 1 ? 0.36 + 0.64 * easeOutBack(wP) : 1;
            const wPivotX = comboWordX - 60;
            comboWordRef.current.style.opacity = clamp01(wP * 3.5).toFixed(3);
            comboWordRef.current.setAttribute(
              "transform",
              `translate(${wPivotX} 36) scale(${wSc.toFixed(3)}) translate(${-wPivotX} -36)`
            );
          }

          if (comboNumRef.current) {
            if (t < 28) {
              comboNumRef.current.style.opacity = "0";
            } else {
              const nP = clamp01((t - 28) / 64);
              const nSc =
                nP < 0.55
                  ? 0.4 + (nP / 0.55) * 0.92
                  : 1.32 - ((nP - 0.55) / 0.45) * 0.32;
              const nPivotX = comboNumX + 20;
              comboNumRef.current.style.opacity = clamp01(nP * 3.2).toFixed(3);
              comboNumRef.current.setAttribute(
                "transform",
                `translate(${nPivotX} 36) scale(${nSc.toFixed(3)}) translate(${-nPivotX} -36)`
              );
            }
          }
        } else {
          comboWrapRef.current.style.opacity = "0";
        }
      }

      if (comboGhostRef.current) {
        if (t >= 325 && t < 405) {
          const gp = (t - 325) / 80;
          const gSc = 1 - gp * 0.38;
          comboGhostRef.current.style.opacity = ((1 - gp) * 0.48).toFixed(3);
          comboGhostRef.current.style.transform = `translate(-50%, -50%) scale(${gSc.toFixed(3)})`;
        } else {
          comboGhostRef.current.style.opacity = "0";
        }
      }

      if (comboGlowRef.current) {
        if (t >= 55 && t < 320) {
          const p = (t - 55) / 265;
          comboGlowRef.current.style.opacity = (Math.sin(p * Math.PI) * 0.94).toFixed(3);
          comboGlowRef.current.style.transform = `scale(${(0.84 + Math.sin(p * Math.PI) * 0.24).toFixed(2)})`;
        } else {
          comboGlowRef.current.style.opacity = "0";
        }
      }

      // 6. Harf harf soldan sağa sırayla beliren "Unbelievable!" + pembe parıltılı ışık topu & yatay parıltı çizgisi
      if (wordWrapRef.current) {
        if (t >= 80 && t < 545) {
          const fadeOut = t > 485 ? clamp01((t - 485) / 55) : 0;
          wordWrapRef.current.style.opacity = (1 - fadeOut).toFixed(3);

          const letterCount = UNBELIEVABLE_LETTERS.length;
          for (let i = 0; i < letterCount; i++) {
            const dg = letterDarkRefs.current[i];
            const wg = letterWhiteRefs.current[i];
            const fg = letterFillRefs.current[i];
            const startMs = 82 + i * 14;
            const durMs = 62;
            if (t < startMs) {
              if (dg) dg.style.opacity = "0";
              if (wg) wg.style.opacity = "0";
              if (fg) fg.style.opacity = "0";
            } else {
              const p = clamp01((t - startMs) / durMs);
              const popScale = p < 1 ? 1.38 - 0.38 * easeOutBack(p) : 1;
              const cx = UNBELIEVABLE_LETTERS[i].x;
              const cy = 38;
              const opStr = clamp01(p * 1.55).toFixed(3);
              const tfm = `translate(${cx} ${cy}) scale(${popScale.toFixed(3)}) translate(${-cx} ${-cy})`;
              if (dg) {
                dg.style.opacity = opStr;
                dg.setAttribute("transform", tfm);
              }
              if (wg) {
                wg.style.opacity = opStr;
                wg.setAttribute("transform", tfm);
              }
              if (fg) {
                fg.style.opacity = opStr;
                fg.setAttribute("transform", tfm);
              }
            }
          }

          if (pinkOrbRef.current) {
            if (t >= 84 && t < 285) {
              const orbP = clamp01((t - 84) / 175);
              const orbFade = t > 240 ? clamp01((t - 240) / 45) : 0;
              const leftPct = 7 + orbP * 86;
              const sc = orbP > 0.85 ? 1.15 - (orbP - 0.85) * 1.4 : 0.88 + Math.sin(orbP * Math.PI) * 0.28;
              pinkOrbRef.current.style.left = `${leftPct.toFixed(1)}%`;
              pinkOrbRef.current.style.opacity = ((1 - orbFade) * 0.96).toFixed(3);
              pinkOrbRef.current.style.transform = `translate(-50%, -50%) scale(${sc.toFixed(2)})`;
            } else {
              pinkOrbRef.current.style.opacity = "0";
            }
          }

          if (wordSheenRef.current) {
            if (t >= 135 && t < 305) {
              const sp = (t - 135) / 170;
              wordSheenRef.current.style.opacity = (Math.sin(sp * Math.PI) * 0.88).toFixed(3);
              wordSheenRef.current.style.transform = `translate(-50%, -50%) scaleX(${(0.55 + Math.sin(sp * Math.PI) * 0.5).toFixed(2)})`;
            } else {
              wordSheenRef.current.style.opacity = "0";
            }
          }
        } else {
          wordWrapRef.current.style.opacity = "0";
          if (pinkOrbRef.current) pinkOrbRef.current.style.opacity = "0";
          if (wordSheenRef.current) wordSheenRef.current.style.opacity = "0";
        }
      }

      // 7. Temizlenme parıltı yıldızları
      for (let i = 0; i < CLEAR_SPARKLES.length; i++) {
        const el = clearSparkleRefs.current[i];
        if (!el) continue;
        const sp = CLEAR_SPARKLES[i];
        const stDelay = getRowClearStartMs(sp.r) - 8;
        const p = (t - stDelay) / sp.dur;
        if (p <= 0 || p >= 1) {
          el.style.opacity = "0";
          continue;
        }
        const op = (p < 0.28 ? p / 0.28 : 1 - (p - 0.28) / 0.72) * 0.9;
        const sc = 0.55 + Math.sin(p * Math.PI) * 0.7;
        const rot = p * 44;
        const dy = -p * 6;
        el.style.opacity = clamp01(op).toFixed(3);
        el.style.transform = `translate(-50%, calc(-50% + ${dy.toFixed(1)}px)) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(2)})`;
      }

      // 8. 2. satır hizasında (+360 stili) sıcak krem-altın "+{bonusPoints}" -> tahta temizlenince PUAN sayacına uçar
      if (bonusRef.current) {
        if (t >= 425 && t <= 880) {
          const inP = clamp01((t - 425) / 72);
          let topPct = 11.5;
          let sc = 0.72 + 0.28 * easeOutBack(inP);
          let op = inP;

          if (t > 670) {
            const flyP = clamp01((t - 670) / 205);
            const flyEase = easeInCubic(flyP);
            topPct = 11.5 - flyEase * 36.5;
            sc = 1.0 - flyP * 0.14;
            const fadeOut = flyP > 0.72 ? clamp01((flyP - 0.72) / 0.28) : 0;
            op = 1 - fadeOut;

            if (!hasLandedBonus && flyP >= 0.3) {
              hasLandedBonus = true;
              onBonusScoreLandRef.current?.();
            }
          }

          bonusRef.current.style.top = `${topPct.toFixed(2)}%`;
          bonusRef.current.style.opacity = clamp01(op).toFixed(3);
          bonusRef.current.style.transform = `translate(-50%, 0%) scale(${sc.toFixed(3)})`;
        } else {
          bonusRef.current.style.opacity = "0";
        }
      }

      if (t < TOTAL_MS) {
        rafId = requestAnimationFrame(animateFrame);
      } else {
        if (!hasLandedBonus) {
          hasLandedBonus = true;
          onBonusScoreLandRef.current?.();
        }
        onBgAlphaProgressRef.current?.(1);
        onCompleteRef.current();
      }
    };

    animateFrame(startTs);
    rafId = requestAnimationFrame(animateFrame);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [active, comboWordX, comboNumX]);

  if (!active) return null;

  return (
    <div
      id="video3-board-sweep-overlay"
      className="absolute inset-0 z-[45] pointer-events-none select-none overflow-visible"
    >
      {/* 1A. İLK ORTADAN AÇILAN DOLU PARLAK ALTIN IŞIK ÇİZGİSİ (f_031..f_033) */}
      <div
        ref={beamLineRef}
        style={{
          left: "50%",
          top: "51.5%",
          width: "100%",
          height: "11px",
          opacity: 0,
          willChange: "transform, opacity",
          background:
            "linear-gradient(180deg, rgba(254,249,195,0.95) 0%, #facc15 50%, rgba(254,240,138,0.95) 100%)",
          boxShadow:
            "0 0 14px rgba(250,204,21,0.96), 0 0 28px rgba(234,179,8,0.65)",
        }}
        className="absolute z-[33] rounded-full pointer-events-none"
      />

      {/* 1B. GENİŞLEYEN ALTIN DOLGULU IŞIK ŞERİDİ + KARE KIVILCIMLAR (f_034..f_040) */}
      <div
        ref={beamBoxRef}
        style={{
          left: "50%",
          top: "51.5%",
          width: "101%",
          height: "12.8%",
          opacity: 0,
          willChange: "transform, opacity",
          border: "1.5px solid rgba(253,224,71,0.98)",
          background:
            "linear-gradient(180deg, rgba(254,240,138,0.66) 0%, rgba(250,204,21,0.46) 45%, rgba(234,179,8,0.42) 70%, rgba(254,240,138,0.64) 100%)",
          boxShadow:
            "0 0 18px rgba(250,204,21,0.88), 0 0 36px rgba(245,158,11,0.48), inset 0 1px 4px rgba(255,255,255,0.65)",
        }}
        className="absolute z-[32] rounded-[3px] pointer-events-none overflow-visible"
      >
        <div
          aria-hidden="true"
          style={{
            left: "50%",
            top: "14%",
            width: "62%",
            height: "44%",
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(ellipse at center, rgba(255,255,255,0.88) 0%, rgba(254,240,138,0.55) 45%, transparent 100%)",
          }}
          className="absolute pointer-events-none"
        />
        <div
          ref={beamPinkFlashRef}
          aria-hidden="true"
          style={{
            inset: "-3px 4%",
            opacity: 0,
            background:
              "radial-gradient(ellipse at center, rgba(255,255,255,0.92) 0%, rgba(244,114,182,0.56) 40%, rgba(250,204,21,0.22) 72%, transparent 100%)",
          }}
          className="absolute pointer-events-none"
        />
        {BEAM_SQUARE_SPARKS.map((sp, i) => (
          <div
            key={`v3-beam-sq-${i}`}
            ref={(el) => {
              beamSparkRefs.current[i] = el;
            }}
            style={{
              left: `${sp.x}%`,
              top: `${sp.y}%`,
              width: `${sp.size}px`,
              height: `${sp.size}px`,
              backgroundColor: sp.color,
              boxShadow: `0 0 7px ${sp.color}`,
              opacity: 0,
            }}
            className="absolute rounded-[1.5px]"
          />
        ))}
      </div>

      {/* 2. 8x8 ÇIKIŞ TEMASININ AÇILIŞ EKRANI BLOKLARI (8 satır katmanı -> akıcı 60fps animasyon) */}
      <div className="absolute inset-0 grid grid-rows-8 gap-[1px] p-0 z-[20] pointer-events-none overflow-visible">
        {boardRows.map((rowCells, r) => (
          <div
            key={`v3-row-${r}`}
            ref={(el) => {
              rowRefs.current[r] = el;
            }}
            style={{
              opacity: 0,
              willChange: "opacity, transform",
              zIndex: r < 7 ? 10 : 16,
            }}
            className="grid grid-cols-8 gap-[1px] w-full h-full overflow-visible"
          >
            {rowCells.map(({ c, color }) => (
              <div
                key={`v3-cell-${r}-${c}`}
                className="relative w-full h-full aspect-square overflow-visible"
              >
                <BlockTile
                  color={color}
                  theme={sourceTheme}
                  hasBottomNeighbor={r < 7}
                  isBottomRow={r === 7}
                />
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* 3. BLOKLAR ÜZERİNDE YUMUŞAK MERKEZ GÜNEŞ PARILTISI */}
      <div
        ref={boardSunburstRef}
        style={{
          opacity: 0,
          willChange: "opacity, transform",
          background:
            "radial-gradient(ellipse at 50% 47%, rgba(255,255,255,0.82) 0%, rgba(254,240,138,0.5) 34%, rgba(250,204,21,0.14) 68%, transparent 100%)",
        }}
        className="absolute inset-0 z-[28] rounded-[18px] pointer-events-none"
      />

      {/* 4. TEMİZLENME PARILTI YILDIZLARI */}
      <div className="absolute inset-0 z-[36] pointer-events-none overflow-visible">
        {CLEAR_SPARKLES.map((sp, i) => (
          <div
            key={`v3-clear-sparkle-${i}`}
            ref={(el) => {
              clearSparkleRefs.current[i] = el;
            }}
            style={{
              left: `${sp.x}%`,
              top: `${sp.y}%`,
              width: `${sp.size}px`,
              height: `${sp.size}px`,
              opacity: 0,
              willChange: "transform, opacity",
            }}
            className="absolute"
          >
            <svg viewBox="0 0 24 24" className="w-full h-full overflow-visible">
              <path
                d="M12 0 L14.8 9.2 L24 12 L14.8 14.8 L12 24 L9.2 14.8 L0 12 L9.2 9.2 Z"
                fill={sp.color}
              />
            </svg>
          </div>
        ))}
      </div>

      {/* 5A. BÜYÜK, GÖLGELİ "Combo {N}" VE YUMUŞAK ALTIN SAYI PARILTISI */}
      <div
        ref={comboWrapRef}
        style={{
          left: "50%",
          top: "35.5%",
          width: "80%",
          opacity: 0,
          willChange: "transform, opacity",
          filter: "drop-shadow(0 3px 5px rgba(0,0,0,0.48))",
        }}
        className="absolute z-[46] flex items-center justify-center pointer-events-none"
      >
        <div
          ref={comboGlowRef}
          style={{
            left: comboDigits === 1 ? "71%" : "69%",
            top: "48%",
            width: "132px",
            height: "132px",
            marginLeft: "-66px",
            marginTop: "-66px",
            opacity: 0,
            pointerEvents: "none",
          }}
          className="absolute"
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "9999px",
              background:
                "radial-gradient(circle at center, rgba(255,255,255,0.88) 0%, rgba(254,240,138,0.62) 26%, rgba(250,204,21,0.22) 48%, transparent 72%)",
            }}
          />
          {COMBO_SPARKLE_DOTS.map((dot, idx) => (
            <div
              key={`v3-combo-dot-${idx}`}
              style={{
                left: `${dot.x}%`,
                top: `${dot.y}%`,
                width: `${dot.size}px`,
                height: `${dot.size}px`,
                backgroundColor: dot.color,
                boxShadow: `0 0 5px ${dot.color}`,
                transform: "translate(-50%, -50%)",
              }}
              className="absolute rounded-full"
            />
          ))}
        </div>
        <svg viewBox="0 0 290 70" className="relative z-10 w-full h-auto overflow-visible">
          <defs>
            <linearGradient id={comboNumGradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="45%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#eab308" />
            </linearGradient>
          </defs>
          <g ref={comboWordRef} style={{ opacity: 0 }}>
            <text
              x={comboWordX}
              y="48"
              textAnchor="end"
              fontFamily="'Fredoka', 'Nunito', 'Arial Black', sans-serif"
              fontWeight="900"
              fontStyle="italic"
              fontSize="39"
              stroke="#1e293b"
              strokeWidth="9"
              strokeLinejoin="round"
              paintOrder="stroke fill"
              fill="#ffffff"
            >
              Combo
            </text>
          </g>
          <g ref={comboNumRef} style={{ opacity: 0 }}>
            <text
              x={comboNumX}
              y="49"
              textAnchor="start"
              fontFamily="'Fredoka', 'Nunito', 'Arial Black', sans-serif"
              fontWeight="900"
              fontStyle="italic"
              fontSize="50"
              stroke="#1e293b"
              strokeWidth="9.5"
              strokeLinejoin="round"
              paintOrder="stroke fill"
              fill={`url(#${comboNumGradId})`}
            >
              {displayCombo}
            </text>
          </g>
        </svg>
      </div>

      {/* 5B. ÇIKIŞTA KÜÇÜLEREK SÖNEN HAFİF YANKI (f_046..f_047) */}
      <div
        ref={comboGhostRef}
        style={{
          left: "50%",
          top: "35.5%",
          width: "80%",
          opacity: 0,
          willChange: "transform, opacity",
        }}
        className="absolute z-[45] flex items-center justify-center pointer-events-none"
      >
        <svg viewBox="0 0 290 70" className="w-full h-auto overflow-visible">
          <text
            x={comboWordX}
            y="48"
            textAnchor="end"
            fontFamily="'Fredoka', 'Nunito', 'Arial Black', sans-serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="39"
            fill="#ffffff"
          >
            Combo
          </text>
          <text
            x={comboNumX}
            y="49"
            textAnchor="start"
            fontFamily="'Fredoka', 'Nunito', 'Arial Black', sans-serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="50"
            fill="#fde047"
          >
            {displayCombo}
          </text>
        </svg>
      </div>

      {/* 6. TAM ORTADA HARF HARF SÜPÜRÜLEN KALIN DIŞ ÇERÇEVELİ GÖKKUŞAĞI "Unbelievable!" */}
      <div
        ref={wordWrapRef}
        style={{
          left: "50%",
          top: "52%",
          width: "87%",
          transform: "translate(-50%, -50%)",
          opacity: 0,
          willChange: "transform, opacity",
          filter: "drop-shadow(0 3px 5px rgba(0,0,0,0.45))",
        }}
        className="absolute z-[47] pointer-events-none"
      >
        <svg viewBox="0 0 336 74" className="w-full h-auto overflow-visible">
          <g>
            {UNBELIEVABLE_LETTERS.map((item, idx) => (
              <g
                key={`v3-unb-dark-${idx}`}
                ref={(el) => {
                  letterDarkRefs.current[idx] = el;
                }}
                style={{ opacity: 0 }}
              >
                <text
                  x={item.x}
                  y="52"
                  textAnchor="middle"
                  fontFamily="'Fredoka', 'Nunito', 'Arial Black', sans-serif"
                  fontWeight="900"
                  fontSize="45"
                  stroke="#111827"
                  strokeWidth="13.2"
                  strokeLinejoin="round"
                  fill="#111827"
                >
                  {item.ch}
                </text>
              </g>
            ))}
          </g>
          <g>
            {UNBELIEVABLE_LETTERS.map((item, idx) => (
              <g
                key={`v3-unb-white-${idx}`}
                ref={(el) => {
                  letterWhiteRefs.current[idx] = el;
                }}
                style={{ opacity: 0 }}
              >
                <text
                  x={item.x}
                  y="52"
                  textAnchor="middle"
                  fontFamily="'Fredoka', 'Nunito', 'Arial Black', sans-serif"
                  fontWeight="900"
                  fontSize="45"
                  stroke="#ffffff"
                  strokeWidth="5.2"
                  strokeLinejoin="round"
                  fill="#ffffff"
                >
                  {item.ch}
                </text>
              </g>
            ))}
          </g>
          <g>
            {UNBELIEVABLE_LETTERS.map((item, idx) => (
              <g
                key={`v3-unb-fill-${idx}`}
                ref={(el) => {
                  letterFillRefs.current[idx] = el;
                }}
                style={{ opacity: 0 }}
              >
                <text
                  x={item.x}
                  y="52"
                  textAnchor="middle"
                  fontFamily="'Fredoka', 'Nunito', 'Arial Black', sans-serif"
                  fontWeight="900"
                  fontSize="45"
                  fill={item.color}
                >
                  {item.ch}
                </text>
              </g>
            ))}
          </g>
        </svg>

        {/* Harfleri soldan sağa yakan keskin beyaz çekirdekli pembe ışık yıldızı */}
        <div
          ref={pinkOrbRef}
          style={{
            left: "7%",
            top: "52%",
            width: "44px",
            height: "44px",
            opacity: 0,
            willChange: "transform, left, opacity",
            background:
              "radial-gradient(circle at center, rgba(255,255,255,1) 0%, rgba(255,245,250,0.92) 18%, rgba(244,114,182,0.72) 44%, rgba(236,72,153,0.18) 68%, transparent 82%)",
          }}
          className="absolute rounded-full pointer-events-none"
        />

        {/* Yazının ortasından geçen ince yatay ışık parlaması */}
        <div
          ref={wordSheenRef}
          style={{
            left: "50%",
            top: "52%",
            width: "96%",
            height: "3px",
            opacity: 0,
            background:
              "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.65) 20%, rgba(255,255,255,0.95) 50%, rgba(244,114,182,0.75) 80%, transparent 100%)",
            boxShadow: "0 0 10px rgba(255,255,255,0.85)",
          }}
          className="absolute rounded-full pointer-events-none"
        />
      </div>

      {/* 7. 2. SATIRDA SICAK KREM-ALTIN HARFLİ, TURUNCU-MERCAN HALELİ "+{bonusPoints}" PUAN EFEKTİ */}
      <div
        ref={bonusRef}
        style={{
          left: "50%",
          top: "11.5%",
          width: "38%",
          opacity: 0,
          willChange: "transform, opacity, top",
          filter:
            "drop-shadow(0 0 6px rgba(239,68,68,0.92)) drop-shadow(0 0 13px rgba(249,115,22,0.72))",
        }}
        className="absolute z-[48] pointer-events-none"
      >
        <svg viewBox="0 0 150 42" className="relative z-10 w-full h-auto overflow-visible">
          <text
            x="75"
            y="31"
            textAnchor="middle"
            fontFamily="'Fredoka', 'Nunito', 'Arial Black', sans-serif"
            fontWeight="900"
            fontSize="27"
            fill="#fffbeb"
            stroke="#dc2626"
            strokeWidth="1.5"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            +{bonusPoints}
          </text>
        </svg>
      </div>
    </div>
  );
};

export const Video3BoardSweepOverlay = memo(Video3BoardSweepOverlayInner);

export default Video3BoardSweepOverlay;
