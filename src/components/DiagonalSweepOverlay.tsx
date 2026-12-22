import React, { useEffect, useState, useRef } from "react";
import BlockTile from "./BlockTile";
import { audio } from "../utils/audio";
import { getThemeStepColors } from "./ComboWaveExplosionOverlay";
import { GameTheme } from "../types";

interface DiagonalSweepOverlayProps {
  active: boolean;
  theme?: GameTheme;
  onComplete?: () => void;
}

// 8x8 Tahtada sol üst köşeden (0,0) başlayıp sağ alt köşeye (7,7) doğru sırayla çaprazlama:
// 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1 basamakları (Toplam 15 basamak, 64 hücre)
const DIAGONAL_GROUPS: { r: number; c: number }[][] = Array.from({ length: 15 }, (_, d) => {
  const stepCells: { r: number; c: number }[] = [];
  for (let r = 0; r < 8; r++) {
    const c = d - r;
    if (c >= 0 && c < 8) {
      stepCells.push({ r, c });
    }
  }
  return stepCells;
});

interface CellState {
  status: "filled" | "clearing";
  color: string;
}

export const DiagonalSweepOverlay = ({
  active,
  theme = "SPACE",
  onComplete,
}: DiagonalSweepOverlayProps) => {
  // Nane Yeşili temasında ana temanın (SPACE) blokları kullanılır, diğer temalarda o temanın kendi blokları
  const currentTheme: GameTheme = theme === "MINT" ? "SPACE" : ((theme as GameTheme) || "SPACE");
  const [cells, setCells] = useState<Record<string, CellState>>({});
  const [arcPos, setArcPos] = useState<{ x: number; y: number } | null>(null);

  const timersRef = useRef<NodeJS.Timeout[]>([]);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const clearAllTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    if (!active) {
      clearAllTimers();
      setCells({});
      setArcPos(null);
      return;
    }

    clearAllTimers();
    setCells({});
    setArcPos(null);

    const stepColors = getThemeStepColors(currentTheme);
    const fillIntervalMs = 45; // Akıcı çapraz dolum adımı
    const fullHoldDelay = 220; // Tam dolduktan sonra bekleme
    const clearIntervalMs = 38; // Gelme sırasına göre yok olma aralığı

    // 1. FAZ: ÇAPRAZLAMA DOLUM (Sol üstten sağ alta 1..8..1)
    DIAGONAL_GROUPS.forEach((group, stepIdx) => {
      const stepColor = stepColors[stepIdx % stepColors.length];
      const fillTime = stepIdx * fillIntervalMs;

      const fillTimer = setTimeout(() => {
        setCells((prev) => {
          const next = { ...prev };
          for (const cell of group) {
            next[`${cell.r},${cell.c}`] = {
              status: "filled",
              color: stepColor,
            };
          }
          return next;
        });

        // 3x8 patlamasındaki gibi dönen hilal yay ışığının konumu (çapraz basamağın ortası)
        const avgR = group.reduce((sum, c) => sum + c.r, 0) / group.length;
        const avgC = group.reduce((sum, c) => sum + c.c, 0) / group.length;
        setArcPos({
          x: ((avgC + 0.5) / 8) * 100,
          y: ((avgR + 0.5) / 8) * 100,
        });

        audio.playDiagonalFill(stepIdx, DIAGONAL_GROUPS.length);
      }, fillTime);

      timersRef.current.push(fillTimer);
    });

    // 2. FAZ: GELME SIRASINA GÖRE ARKADAN YOK OLMA (Sol üstten sağ alta 1..8..1)
    const fillFinishTime = DIAGONAL_GROUPS.length * fillIntervalMs;
    const startClearingTime = fillFinishTime + fullHoldDelay;

    DIAGONAL_GROUPS.forEach((group, stepIdx) => {
      const clearTime = startClearingTime + stepIdx * clearIntervalMs;

      // Parıltı ve patlama başlangıcı
      const burstTimer = setTimeout(() => {
        setCells((prev) => {
          const next = { ...prev };
          for (const cell of group) {
            const k = `${cell.r},${cell.c}`;
            if (next[k]) {
              next[k] = { ...next[k], status: "clearing" };
            }
          }
          return next;
        });

        const avgR = group.reduce((sum, c) => sum + c.r, 0) / group.length;
        const avgC = group.reduce((sum, c) => sum + c.c, 0) / group.length;
        setArcPos({
          x: ((avgC + 0.5) / 8) * 100,
          y: ((avgR + 0.5) / 8) * 100,
        });

        audio.playDiagonalClear(stepIdx, DIAGONAL_GROUPS.length);
      }, clearTime);

      // Hücrenin tahtadan tamamen yok olması
      const removeTimer = setTimeout(() => {
        setCells((prev) => {
          const next = { ...prev };
          for (const cell of group) {
            delete next[`${cell.r},${cell.c}`];
          }
          return next;
        });
      }, clearTime + 55);

      timersRef.current.push(burstTimer, removeTimer);
    });

    // 3. FAZ: TAMAMLANMA
    const totalDuration = startClearingTime + DIAGONAL_GROUPS.length * clearIntervalMs + 100;
    const finishTimer = setTimeout(() => {
      setArcPos(null);
      setCells({});
      if (onCompleteRef.current) {
        onCompleteRef.current();
      }
    }, totalDuration);

    timersRef.current.push(finishTimer);

    return () => clearAllTimers();
  }, [active, theme]);

  if (!active) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-45 overflow-visible">
      {/* 3x8 Patlama Animasyonundaki Bloklarla Birebir 8x8 Grid */}
      <div className="w-full h-full grid grid-cols-8 grid-rows-8 gap-[1px]">
        {Array.from({ length: 8 }).map((_, r) =>
          Array.from({ length: 8 }).map((_, c) => {
            const cellKey = `${r},${c}`;
            const cellInfo = cells[cellKey];

            if (!cellInfo) {
              return (
                <div
                  key={`empty-diag-${cellKey}`}
                  style={{
                    gridColumnStart: c + 1,
                    gridRowStart: r + 1,
                  }}
                  className="aspect-square w-full h-full pointer-events-none"
                />
              );
            }

            const isClearing = cellInfo.status === "clearing";

            return (
              <div
                key={`diag-cell-${cellKey}`}
                style={{
                  gridColumnStart: c + 1,
                  gridRowStart: r + 1,
                }}
                className="aspect-square w-full h-full relative"
              >
                <div
                  className={`w-full h-full transition-all duration-100 transform ${
                    isClearing
                      ? "scale-110 opacity-70 brightness-150 blur-[1px]"
                      : "scale-100 opacity-100 animate-combo-cell-pop"
                  }`}
                >
                  <BlockTile
                    color={cellInfo.color}
                    glow={false}
                    isGhost={false}
                    theme={currentTheme}
                  />
                </div>

                {/* 3x8 patlamasındaki gibi arkadan yok olurken parlayan beyaz patlama parıltısı */}
                {isClearing && (
                  <div className="absolute inset-0 bg-white/70 rounded-sm blur-sm animate-ping pointer-events-none" />
                )}
              </div>
            );
          })
        )}
      </div>

      {/* 3x8 Patlama Animasyonundaki Dönen Beyaz Hilal / Yay Işığı Efekti */}
      {arcPos !== null && (
        <div
          className="absolute pointer-events-none z-50 transition-all duration-75 ease-out -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${arcPos.x}%`,
            top: `${arcPos.y}%`,
            width: "38px",
            height: "38px",
          }}
        >
          <div className="w-9 h-9 rounded-full border-t-2 border-l-2 border-white/95 border-r-transparent border-b-transparent animate-spin drop-shadow-[0_0_8px_rgba(255,255,255,1)]" />
        </div>
      )}
    </div>
  );
};

export default DiagonalSweepOverlay;
