import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export interface ComboPosition {
  x: string;
  y: string;
  rotate: number;
}

// 3 Sıralı Konum Bölgesi (Kullanıcının image.png görselindeki 3 yeşil daire):
// 1. Sıra: Orta-Sol (4-5. satır civarı - eğimli)
// 2. Sıra: Sağ-Üst (1-3. satır civarı - çapraz yukarı)
// 3. Sıra: Sağ-Alt (5-6. satır civarı - yatay ve kenarlardan taşmayacak mükemmel merkez)
export const GREEN_COMBO_ZONES: ComboPosition[] = [
  { x: "32%", y: "56%", rotate: -10 },
  { x: "64%", y: "30%", rotate: 20 },
  { x: "55%", y: "68%", rotate: 0 },
];

export interface ComboEvent {
  id: string;
  count: number;
  positionIndex?: number;
  text?: string;
}

interface ComboBannerProps {
  combo: ComboEvent | null;
  placement?: "board" | "under_rekor" | "under_puan";
}

export const ComboBanner: React.FC<ComboBannerProps> = ({ combo, placement = "board" }) => {
  const [visibleCombo, setVisibleCombo] = useState<ComboEvent | null>(null);

  useEffect(() => {
    if (combo && combo.count > 0) {
      setVisibleCombo(combo);
      const timer = setTimeout(() => {
        setVisibleCombo((current) => (current?.id === combo.id ? null : current));
      }, 1600);
      return () => clearTimeout(timer);
    } else {
      setVisibleCombo(null);
    }
  }, [combo]);

  if (placement === "under_rekor" || placement === "under_puan") {
    const underText = visibleCombo?.text || (visibleCombo ? `Combo x${visibleCombo.count}` : "");
    return (
      <div className="relative pointer-events-none z-50 flex items-center justify-center overflow-visible">
        <AnimatePresence mode="wait">
          {visibleCombo && (
            <motion.div
              key={`under-rekor-${visibleCombo.id}`}
              initial={{ scale: 0.3, opacity: 0, y: -6 }}
              animate={{
                scale: [0.3, 1.15, 0.98, 1.02],
                opacity: 1,
                y: 0,
              }}
              exit={{ scale: 0.5, opacity: 0, transition: { duration: 0.2 } }}
              transition={{ duration: 0.38, ease: "easeOut" }}
              className="relative flex items-center justify-center select-none overflow-visible"
            >
              <svg
                viewBox="0 0 520 140"
                className="w-[140px] sm:w-[165px] h-auto overflow-visible select-none filter drop-shadow-[0_4px_16px_rgba(29,78,216,0.95)]"
                style={{ overflow: "visible" }}
              >
                <defs>
                  <linearGradient id="comboTextGradRekor" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="35%" stopColor="#e0f2fe" />
                    <stop offset="100%" stopColor="#7dd3fc" />
                  </linearGradient>
                </defs>

                <text
                  x="50%"
                  y="53%"
                  dominantBaseline="middle"
                  textAnchor="middle"
                  stroke="#172554"
                  strokeWidth="9"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  fill="#172554"
                  fontFamily="'Fredoka', 'Nunito', 'Baloo 2', system-ui, -apple-system, sans-serif"
                  fontWeight="800"
                  fontStyle="italic"
                  fontSize="58"
                  letterSpacing="1.2"
                >
                  {underText}
                </text>

                <text
                  x="50%"
                  y="53%"
                  dominantBaseline="middle"
                  textAnchor="middle"
                  stroke="#1d4ed8"
                  strokeWidth="4"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  fill="#1d4ed8"
                  fontFamily="'Fredoka', 'Nunito', 'Baloo 2', system-ui, -apple-system, sans-serif"
                  fontWeight="800"
                  fontStyle="italic"
                  fontSize="58"
                  letterSpacing="1.2"
                >
                  {underText}
                </text>

                <text
                  x="50%"
                  y="53%"
                  dominantBaseline="middle"
                  textAnchor="middle"
                  fill="url(#comboTextGradRekor)"
                  fontFamily="'Fredoka', 'Nunito', 'Baloo 2', system-ui, -apple-system, sans-serif"
                  fontWeight="800"
                  fontStyle="italic"
                  fontSize="58"
                  letterSpacing="1.2"
                >
                  {underText}
                </text>
              </svg>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  const zoneIndex = visibleCombo
    ? (visibleCombo.positionIndex !== undefined
        ? Math.abs(visibleCombo.positionIndex) % GREEN_COMBO_ZONES.length
        : Math.max(0, visibleCombo.count - 1) % GREEN_COMBO_ZONES.length)
    : 0;
  const currentZone = GREEN_COMBO_ZONES[zoneIndex];

  const displayText = visibleCombo?.text || "COMBO";
  const textLen = displayText.length;
  const isExtraLong = textLen > 10;
  const isLong = textLen > 7;
  const svgViewBox = isExtraLong ? "0 0 680 140" : isLong ? "0 0 580 140" : "0 0 500 140";
  const fontSize = isExtraLong ? "46" : isLong ? "54" : "64";
  const bannerWidthClass = isExtraLong ? "w-[290px] sm:w-[340px]" : isLong ? "w-[260px] sm:w-[305px]" : "w-[230px] sm:w-[275px]";

  return (
    <div className="absolute inset-0 pointer-events-none z-45 overflow-visible">
      <AnimatePresence mode="wait">
        {visibleCombo && (
          <div
            key={`wrapper-${visibleCombo.id}`}
            style={{
              position: "absolute",
              left: currentZone.x,
              top: currentZone.y,
              transform: "translate(-50%, -50%)",
            }}
            className="pointer-events-none z-50 flex items-center justify-center overflow-visible"
          >
            <motion.div
              initial={{ scale: 0.25, opacity: 0, rotate: currentZone.rotate - 10 }}
              animate={{
                scale: [0.25, 1.25, 0.98, 1.05],
                opacity: 1,
                rotate: [currentZone.rotate - 10, currentZone.rotate + 4, currentZone.rotate],
              }}
              exit={{ scale: 0.6, opacity: 0, transition: { duration: 0.22 } }}
              transition={{ duration: 0.42, ease: "easeOut" }}
              className="relative flex items-center justify-center select-none overflow-visible"
            >
              {/* SVG Text Rendering with 100% Complete Visibility & Blue-White Comic Gradient */}
              <svg
                viewBox={svgViewBox}
                className={`${bannerWidthClass} h-auto overflow-visible select-none filter drop-shadow-[0_6px_24px_rgba(29,78,216,0.95)]`}
                style={{ overflow: "visible" }}
              >
                <defs>
                  {/* Ice-Blue / Crisp White to Sky Gradient */}
                  <linearGradient id="comboTextGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="35%" stopColor="#e0f2fe" />
                    <stop offset="100%" stopColor="#7dd3fc" />
                  </linearGradient>
                </defs>

                {/* 1. Deep Midnight Blue Outer Stroke (Inceltilmiş, net ve zarif) */}
                <text
                  x="50%"
                  y="53%"
                  dominantBaseline="middle"
                  textAnchor="middle"
                  stroke="#172554"
                  strokeWidth="8"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  fill="#172554"
                  fontFamily="'Fredoka', 'Nunito', 'Baloo 2', system-ui, -apple-system, sans-serif"
                  fontWeight="800"
                  fontStyle="italic"
                  fontSize={fontSize}
                  letterSpacing="1.2"
                >
                  {displayText}
                </text>

                {/* 2. Electric Royal Blue Mid Stroke (İnce kontur) */}
                <text
                  x="50%"
                  y="53%"
                  dominantBaseline="middle"
                  textAnchor="middle"
                  stroke="#1d4ed8"
                  strokeWidth="4"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  fill="#1d4ed8"
                  fontFamily="'Fredoka', 'Nunito', 'Baloo 2', system-ui, -apple-system, sans-serif"
                  fontWeight="800"
                  fontStyle="italic"
                  fontSize={fontSize}
                  letterSpacing="1.2"
                >
                  {displayText}
                </text>

                {/* 3. Gradient Fill Layer: Pure Ice-White & Sky-Blue gradient */}
                <text
                  x="50%"
                  y="53%"
                  dominantBaseline="middle"
                  textAnchor="middle"
                  fill="url(#comboTextGrad)"
                  fontFamily="'Fredoka', 'Nunito', 'Baloo 2', system-ui, -apple-system, sans-serif"
                  fontWeight="800"
                  fontStyle="italic"
                  fontSize={fontSize}
                  letterSpacing="1.2"
                >
                  {displayText}
                </text>
              </svg>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ComboBanner;
