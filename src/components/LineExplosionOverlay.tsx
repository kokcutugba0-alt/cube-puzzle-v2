import React from "react";

export interface ExplodingLineData {
  id: string;
  rows: number[];
  cols: number[];
  color: string;
}

interface LineExplosionOverlayProps {
  data: ExplodingLineData | null;
}

// Canlı, enerjik ve parlak neon renk dönüştürücüsü (Koyu renkleri aydınlatır, arcade ışıltısı verir)
function getBrightNeonColor(hex: string): string {
  if (!hex || typeof hex !== "string" || !hex.startsWith("#") || hex.length < 7) {
    return hex || "#00e5ff";
  }
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);

  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  let h = 0, s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r / 255: h = (g / 255 - b / 255) / d + (g < b ? 6 : 0); break;
      case g / 255: h = (b / 255 - r / 255) / d + 2; break;
      case b / 255: h = (r / 255 - g / 255) / d + 4; break;
    }
    h /= 6;
  }

  const vibrantS = 0.95;
  const vibrantL = 0.58;

  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1/6) return p + (q - p) * 6 * t;
    if (t < 1/2) return q;
    if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
    return p;
  };

  const q = vibrantL < 0.5 ? vibrantL * (1 + vibrantS) : vibrantL + vibrantS - vibrantL * vibrantS;
  const p = 2 * vibrantL - q;
  const rOut = Math.round(hue2rgb(p, q, h + 1/3) * 255);
  const gOut = Math.round(hue2rgb(p, q, h) * 255);
  const bOut = Math.round(hue2rgb(p, q, h - 1/3) * 255);

  const toHex = (n: number) => n.toString(16).padStart(2, "0");
  return `#${toHex(rOut)}${toHex(gOut)}${toHex(bOut)}`;
}

export const LineExplosionOverlay: React.FC<LineExplosionOverlayProps> = ({ data }) => {
  if (!data || (data.rows.length === 0 && data.cols.length === 0)) {
    return null;
  }

  const { rows, cols, color, id } = data;
  const neonColor = getBrightNeonColor(color);

  return (
    <div
      key={`explosion-container-${id}`}
      className="absolute inset-0 pointer-events-none z-40 grid grid-cols-8 grid-rows-8 gap-[0.5px] sm:gap-[1px] overflow-visible rounded-[8px]"
      style={{ willChange: "transform", transform: "translateZ(0)" }}
    >
      {/* Yatay Patlayan Satırlar: 0.20s Parlayan Hat Ekranı */}
      {rows.map((rowIndex) => (
        <div
          key={`exploding-row-${id}-${rowIndex}`}
          style={{
            gridRowStart: rowIndex + 1,
            gridRowEnd: rowIndex + 2,
            gridColumnStart: 1,
            gridColumnEnd: 9,
          }}
          className="relative w-full h-full pointer-events-none overflow-visible animate-line-flash-screen"
        >
          <div
            className="absolute inset-0 rounded-[6px] border border-white/80 pointer-events-none"
            style={{
              backgroundColor: `${neonColor}38`,
              boxShadow: `0 0 16px 4px ${neonColor}, 0 0 32px 8px ${neonColor}88, inset 0 0 10px rgba(255, 255, 255, 0.85)`,
            }}
          />
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[50%] bg-white/75 rounded-[3px] blur-[0.5px] pointer-events-none" />
        </div>
      ))}

      {/* Dikey Patlayan Sütunlar: 0.20s Parlayan Hat Ekranı */}
      {cols.map((colIndex) => (
        <div
          key={`exploding-col-${id}-${colIndex}`}
          style={{
            gridColumnStart: colIndex + 1,
            gridColumnEnd: colIndex + 2,
            gridRowStart: 1,
            gridRowEnd: 9,
          }}
          className="relative w-full h-full pointer-events-none overflow-visible animate-line-flash-screen"
        >
          <div
            className="absolute inset-0 rounded-[6px] border border-white/80 pointer-events-none"
            style={{
              backgroundColor: `${neonColor}38`,
              boxShadow: `0 0 16px 4px ${neonColor}, 0 0 32px 8px ${neonColor}88, inset 0 0 10px rgba(255, 255, 255, 0.85)`,
            }}
          />
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[50%] bg-white/75 rounded-[3px] blur-[0.5px] pointer-events-none" />
        </div>
      ))}
    </div>
  );
};

export default LineExplosionOverlay;
