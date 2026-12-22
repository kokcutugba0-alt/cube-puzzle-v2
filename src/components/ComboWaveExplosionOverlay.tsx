import React, { useEffect, useState, useRef } from "react";
import BlockTile from "./BlockTile";
import { audio } from "../utils/audio";
import { GameTheme } from "../types";

export interface ComboWaveData {
  id: string;
  seq?: number;
  linesCleared: number;
  rows?: number[];
  cols?: number[];
  color?: string;
}

interface ComboWaveExplosionOverlayProps {
  data: ComboWaveData | null;
  theme?: GameTheme;
  onComplete?: () => void;
}

// Hangi temada isek o temanın blok renklerini döndürür (Görseldeki rastgele renkler yerine temanın kendi blokları)
export function getThemeStepColors(theme?: GameTheme): string[] {
  switch (theme) {
    case "BLUE":
      // Gece Mavisi blok renkleri (Yakın çekim görselle birebir uyumlu 7 canlı ton)
      return [
        "#0fd00d", // Canlı Yeşil
        "#f3c40c", // Sıcak Altın Sarısı
        "#407dfd", // Kraliyet Mavisi
        "#19c3f0", // Gökyüzü Camgöbeği
        "#ec2e35", // Canlı Kırmızı
        "#f8742b", // Sıcak Mandalin Turuncusu
        "#e235fd", // Canlı Orkide Moru
        "#0fd00d", // Canlı Yeşil
      ];
    case "GREEN":
      // Orman Yeşili blok renkleri (Canlı Mavi & Canlı Açık Lacivert)
      return [
        "#1269f0",
        "#0f48df",
        "#1269f0",
        "#0f48df",
        "#1269f0",
        "#0f48df",
        "#1269f0",
        "#0f48df",
      ];
    case "CYAN":
      // Kuzey Işıkları blok renkleri (Görseldeki 3 özel renk)
      return [
        "#ef7878", // Somon Mercan
        "#f5ad26", // Sıcak Altın Sarısı
        "#4ec3e0", // Buz Açık Mavi
        "#ef7878",
        "#f5ad26",
        "#4ec3e0",
        "#ef7878",
        "#f5ad26",
      ];
    case "PURPLE":
      // Kozmetik Ametist: Kuzey Işıkları'ndaki gibi sırasıyla 3 farklı renk (Mor, Açık Mor, Toz Pembe)
      return [
        "#7e22ce", // Koyu Mor
        "#c084fc", // Açık Mor
        "#f497b6", // Toz Pembe
        "#7e22ce",
        "#c084fc",
        "#f497b6",
        "#7e22ce",
        "#c084fc",
      ];
    case "ORANGE":
      // Gün Batımı blok renkleri (BlockTile getThemeColor ile birebir uyumlu sıcak ahşap tonları)
      return [
        "#edab14", // Ahşap Altın Sarısı
        "#e76b0b", // Ahşap Mandalin Turuncusu
        "#d1272b", // Ahşap Yakut Kırmızısı
        "#2965d8", // Ahşap Derin Mavi
        "#9336b7", // Ahşap Ametist Moru
        "#edab14", // Ahşap Altın Sarısı
        "#e76b0b", // Ahşap Mandalin Turuncusu
        "#d1272b", // Ahşap Yakut Kırmızısı
      ];
    case "MINT":
    case "SPACE":
    default:
      // Uzay / Ana Tema blok renkleri (Nane Yeşili 3'lü patlamada ana temanın aynısı kullanılır)
      return [
        "#46d97a", // Açık Yeşil
        "#ffd747", // Açık Sarı
        "#4f78d8", // Açık Lacivert
        "#ff8500", // Canlı Turuncu
        "#d81e28", // Canlı Kırmızı
        "#b574ff", // Açık Mor
        "#00c5d6", // Canlı Turkuaz
        "#ff8eaf", // Canlı Pembe
      ];
  }
}

interface CellInfo {
  status: "filled" | "clearing";
  color: string;
  stepIndex: number;
}

export const ComboWaveExplosionOverlay = ({
  data,
  theme = "SPACE",
  onComplete,
}: ComboWaveExplosionOverlayProps) => {
  // Nane Yeşili temasında 3'lü patlama doğrudan ana temanın (SPACE) birebir aynısı olarak çalışır
  const currentTheme: GameTheme = theme === "MINT" ? "SPACE" : ((theme as GameTheme) || "SPACE");
  // Patlayan yerdeki hücrelerin durumu: "r,c" -> CellInfo
  const [cells, setCells] = useState<Record<string, CellInfo>>({});
  // Hilal/yay ışığının anlık konumu (yüzde cinsinden x ve y)
  const [arcPos, setArcPos] = useState<{ x: number; y: number } | null>(null);

  const timersRef = useRef<NodeJS.Timeout[]>([]);
  const activeIdRef = useRef<string | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const clearAllTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    if (!data) {
      clearAllTimers();
      activeIdRef.current = null;
      setCells({});
      setArcPos(null);
      return;
    }

    // Normal oyunda App state güncellemelerinde animasyonun tekrar tekrar baştan başlamasını önle
    if (activeIdRef.current === data.id) {
      return;
    }
    activeIdRef.current = data.id;

    clearAllTimers();
    setCells({});

    // Patlayan satır ve sütunlar
    let targetRows = (data.rows && data.rows.length > 0) ? [...data.rows] : [];
    let targetCols = (data.cols && data.cols.length > 0) ? [...data.cols] : [];

    // Eğer hem satır hem sütun boşsa (test çağrısı gibi), varsayılan 3 satır [3, 4, 5]
    if (targetRows.length === 0 && targetCols.length === 0) {
      targetRows = [3, 4, 5];
    }

    const hasHorizontal = targetRows.length > 0;
    const hasVertical = targetCols.length > 0;

    // Zamanlama parametreleri (ms)
    const fillStepInterval = 65; // Her adımın dolum aralığı (0'dan 7'ye 8 adım)
    const fullHoldDelay = 140; // Tamamen dolduktan sonra bekleme süresi
    const clearStepInterval = 60; // Dolduğu gibi arkadan yok olma adımı aralığı

    // 1. FAZ: DOLUM (Fill Phase)
    // Yatay: SOLDAN SAĞA (c = 0..7)
    // Dikey: YUKARIDAN AŞAĞI (r = 0..7)
    // 3x8 ve üzeri patlamalarda: Hangi temada isek o temanın blokları kullanılır
    const stepColors = getThemeStepColors(currentTheme);

    for (let step = 0; step < 8; step++) {
      const stepColor = stepColors[step % stepColors.length];
      const fillTime = step * fillStepInterval;

      const fillTimer = setTimeout(() => {
        setCells((prev) => {
          const next = { ...prev };

          // Yatay patlayan satırlar: SOLDAN SAĞA (sütun = step)
          if (hasHorizontal) {
            targetRows.forEach((r, rIdx) => {
              const rowColor = targetRows.length > 1
                ? stepColors[(step + rIdx) % stepColors.length]
                : stepColor;
              next[`${r},${step}`] = {
                status: "filled",
                color: rowColor,
                stepIndex: step,
              };
            });
          }

          // Dikey patlayan sütunlar: YUKARIDAN AŞAĞI (satır = step)
          if (hasVertical) {
            targetCols.forEach((c, cIdx) => {
              const colColor = targetCols.length > 1
                ? stepColors[(step + cIdx) % stepColors.length]
                : stepColor;
              next[`${step},${c}`] = {
                status: "filled",
                color: colColor,
                stepIndex: step,
              };
            });
          }

          return next;
        });

        // Hilal / yay ışığının konumunu güncelle
        if (hasHorizontal) {
          const avgRow = targetRows.reduce((a, b) => a + b, 0) / targetRows.length;
          setArcPos({
            x: ((step + 0.5) / 8) * 100,
            y: (avgRow / 8) * 100,
          });
        } else if (hasVertical) {
          const avgCol = targetCols.reduce((a, b) => a + b, 0) / targetCols.length;
          setArcPos({
            x: (avgCol / 8) * 100,
            y: ((step + 0.5) / 8) * 100,
          });
        }

        // Patlama animasyonunda piyano sesi ve mükerrer patlama sesleri kaldırıldı
      }, fillTime);

      timersRef.current.push(fillTimer);
    }

    // 2. FAZ: DOLDUKTAN SONRA AYNI ŞEKİLDE DOLDUĞU GİBİ ARKADAN YOK OLMA (Clear Phase)
    // Tam dolum süresi = 7 * fillStepInterval
    const startClearingTime = 7 * fillStepInterval + fullHoldDelay;

    for (let step = 0; step < 8; step++) {
      const clearTime = startClearingTime + step * clearStepInterval;

      // Parıltı ve patlama başlangıcı
      const burstTimer = setTimeout(() => {
        setCells((prev) => {
          const next = { ...prev };

          if (hasHorizontal) {
            targetRows.forEach((r) => {
              const k = `${r},${step}`;
              if (next[k]) {
                next[k] = { ...next[k], status: "clearing" };
              }
            });
          }

          if (hasVertical) {
            targetCols.forEach((c) => {
              const k = `${step},${c}`;
              if (next[k]) {
                next[k] = { ...next[k], status: "clearing" };
              }
            });
          }

          return next;
        });

        // Hilal / yay ışığının konumunu temizleme dalgasına odakla
        if (hasHorizontal) {
          const avgRow = targetRows.reduce((a, b) => a + b, 0) / targetRows.length;
          setArcPos({
            x: ((step + 0.5) / 8) * 100,
            y: (avgRow / 8) * 100,
          });
        } else if (hasVertical) {
          const avgCol = targetCols.reduce((a, b) => a + b, 0) / targetCols.length;
          setArcPos({
            x: (avgCol / 8) * 100,
            y: ((step + 0.5) / 8) * 100,
          });
        }
      }, clearTime);

      // Hücrelerin tahtadan tamamen yok olması
      const removeTimer = setTimeout(() => {
        setCells((prev) => {
          const next = { ...prev };

          if (hasHorizontal) {
            targetRows.forEach((r) => {
              delete next[`${r},${step}`];
            });
          }

          if (hasVertical) {
            targetCols.forEach((c) => {
              delete next[`${step},${c}`];
            });
          }

          return next;
        });
      }, clearTime + 60);

      timersRef.current.push(burstTimer, removeTimer);
    }

    // 3. FAZ: TAMAMLANMA (Finish & Clean)
    const totalDuration = startClearingTime + 8 * clearStepInterval + 20;
    const finishTimer = setTimeout(() => {
      setArcPos(null);
      setCells({});
      activeIdRef.current = null;
      if (onCompleteRef.current) onCompleteRef.current();
    }, totalDuration);

    timersRef.current.push(finishTimer);

    return () => clearAllTimers();
  }, [data?.id]);

  if (!data) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-45 overflow-visible">
      {/* Patlayan Yerde Birebir Konumlanan Hücreler (8x8 Grid) */}
      <div className="w-full h-full grid grid-cols-8 grid-rows-8 gap-[1px]">
        {Array.from({ length: 8 }).map((_, r) =>
          Array.from({ length: 8 }).map((_, c) => {
            const cellKey = `${r},${c}`;
            const cellInfo = cells[cellKey];

            if (!cellInfo) {
              return (
                <div
                  key={`empty-${cellKey}`}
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
                key={`combo-cell-${cellKey}`}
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

                {/* Arkadan yok olurken parlayan beyaz patlama parıltısı */}
                {isClearing && (
                  <div className="absolute inset-0 bg-white/70 rounded-sm blur-sm animate-ping pointer-events-none" />
                )}
              </div>
            );
          })
        )}
      </div>

      {/* 4. Dönen Beyaz Hilal / Yay Işığı Efekti */}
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

export default ComboWaveExplosionOverlay;
