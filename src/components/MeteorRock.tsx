import React from "react";

interface MeteorRockProps {
  className?: string;
  showTail?: boolean;
  color?: string;
}

export const MeteorRock: React.FC<MeteorRockProps> = ({
  className = "",
  showTail = true,
  color,
}) => {
  const outerColor = color || "#f97316";
  const midColor = color ? "#fde047" : "#f97316";
  const innerColor = "#ffffff";
  return (
    <svg
      viewBox="-240 -85 360 170"
      className={`overflow-visible ${className}`}
      style={{ willChange: "transform" }}
    >
      <defs>
        {/* Kahverengimsi Gri Taş Dokusu Gradiyenti */}
        <radialGradient id="meteorStoneGrad" cx="50%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#9a8b7e" />
          <stop offset="35%" stopColor="#756456" />
          <stop offset="70%" stopColor="#4e4136" />
          <stop offset="100%" stopColor="#2c231c" />
        </radialGradient>

        <linearGradient id="rockHighlight" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#b5aba0" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#7d6d5f" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#322820" stopOpacity="0" />
        </linearGradient>

        {/* Krater Gradiyenti */}
        <radialGradient id="craterDeep" cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#1a130f" />
          <stop offset="75%" stopColor="#2b211a" />
          <stop offset="100%" stopColor="#5c4d40" />
        </radialGradient>

        {/* Ölçülü ama belirgin dış parıltı */}
        <filter id="comicGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor={outerColor} floodOpacity="0.48" />
        </filter>
      </defs>

      {/* ========================================================================= */}
      {/* DENGELİ KALINLIKTA, ZENGİN HIZ ŞERİTLİ METEOR IŞIĞI                       */}
      {/* ========================================================================= */}
      {showTail && (
        <g id="visual-comic-meteor-light" filter="url(#comicGlow)">
          {/* KATMAN 1: DIŞ YAY VE KUYRUK ŞERİTLERİ (Patlayan blok rengi) */}
          <path
            d="M -26 -46 
               L 18 -46 
               A 46 46 0 0 1 18 46 
               L -26 46 
               L -26 39 
               L 18 39 
               A 39 39 0 0 0 18 -39 
               L -26 -39 Z"
            fill={outerColor}
            opacity="0.95"
          />

          {/* Dış uzun paralel şeritler */}
          <rect x="-176" y="-46" width="154" height="7" rx="3.5" fill={outerColor} opacity="0.94" />
          <rect x="-190" y="39" width="168" height="7" rx="3.5" fill={outerColor} opacity="0.94" />

          {/* Dış kesik hız kapsülleri */}
          <rect x="-228" y="-46" width="40" height="7" rx="3.5" fill={outerColor} opacity="0.72" />
          <rect x="-236" y="39" width="34" height="7" rx="3.5" fill={outerColor} opacity="0.72" />
          <rect x="-208" y="-35" width="46" height="5.5" rx="2.75" fill={outerColor} opacity="0.82" />
          <rect x="-152" y="-35" width="28" height="5.5" rx="2.75" fill={outerColor} opacity="0.78" />
          <rect x="-214" y="29.5" width="42" height="5.5" rx="2.75" fill={outerColor} opacity="0.82" />
          <rect x="-162" y="29.5" width="30" height="5.5" rx="2.75" fill={outerColor} opacity="0.78" />

          {/* KATMAN 2: ORTA YAY VE HIZ ŞERİTLERİ */}
          <path
            d="M -22 -39 
               L 18 -39 
               A 39 39 0 0 1 18 39 
               L -22 39 
               L -22 33 
               L 18 33 
               A 33 33 0 0 0 18 -33 
               L -22 -33 Z"
            fill={midColor}
            opacity="0.95"
          />

          {/* Orta ana şeritler */}
          <rect x="-150" y="-39" width="132" height="6" rx="3" fill={midColor} opacity="0.95" />
          <rect x="-162" y="33" width="144" height="6" rx="3" fill={midColor} opacity="0.95" />

          {/* Orta çoklu hız çizgileri */}
          <rect x="-218" y="-27.5" width="42" height="5.5" rx="2.75" fill={midColor} opacity="0.76" />
          <rect x="-164" y="-27.5" width="54" height="5.5" rx="2.75" fill={midColor} opacity="0.88" />
          <rect x="-98" y="-27.5" width="66" height="5.5" rx="2.75" fill={midColor} opacity="0.92" />

          <rect x="-222" y="22" width="40" height="5.5" rx="2.75" fill={midColor} opacity="0.76" />
          <rect x="-170" y="22" width="58" height="5.5" rx="2.75" fill={midColor} opacity="0.88" />
          <rect x="-100" y="22" width="68" height="5.5" rx="2.75" fill={midColor} opacity="0.92" />

          {/* KATMAN 3: PARLAK İÇ KENAR IŞIĞI VE ÇOKLU MERKEZ ŞERİTLERİ */}
          <path
            d="M -16 -33 
               L 18 -33 
               A 33 33 0 0 1 18 33 
               L -16 33 
               L -16 28.5 
               L 18 28.5 
               A 28.5 28.5 0 0 0 18 -28.5 
               L -16 -28.5 Z"
            fill={innerColor}
            opacity="0.92"
          />

          <rect x="-126" y="-33" width="114" height="4.5" rx="2.25" fill={innerColor} opacity="0.86" />
          <rect x="-136" y="28.5" width="124" height="4.5" rx="2.25" fill={innerColor} opacity="0.86" />

          {/* Üst-orta parlak beyaz çizgiler */}
          <rect x="-204" y="-17.5" width="38" height="4.5" rx="2.25" fill={innerColor} opacity="0.78" />
          <rect x="-154" y="-17.5" width="56" height="4.5" rx="2.25" fill={innerColor} opacity="0.86" />
          <rect x="-86" y="-17.5" width="58" height="4.5" rx="2.25" fill={innerColor} opacity="0.92" />

          {/* Üst-iç beyaz çizgiler */}
          <rect x="-182" y="-8.5" width="44" height="4.5" rx="2.25" fill={innerColor} opacity="0.8" />
          <rect x="-126" y="-8.5" width="76" height="4.5" rx="2.25" fill={innerColor} opacity="0.9" />

          {/* Merkez yoğun beyaz çizgiler */}
          <rect x="-210" y="0.5" width="48" height="4.8" rx="2.4" fill={innerColor} opacity="0.82" />
          <rect x="-148" y="0.5" width="52" height="4.8" rx="2.4" fill={innerColor} opacity="0.88" />
          <rect x="-84" y="0.5" width="56" height="4.8" rx="2.4" fill={innerColor} opacity="0.94" />

          {/* Alt-iç beyaz çizgiler */}
          <rect x="-192" y="9.5" width="40" height="4.5" rx="2.25" fill={innerColor} opacity="0.8" />
          <rect x="-140" y="9.5" width="78" height="4.5" rx="2.25" fill={innerColor} opacity="0.9" />

          {/* Alt-orta parlak beyaz çizgiler */}
          <rect x="-198" y="17.5" width="34" height="4.2" rx="2.1" fill={innerColor} opacity="0.76" />
          <rect x="-152" y="17.5" width="54" height="4.2" rx="2.1" fill={innerColor} opacity="0.85" />
          <rect x="-86" y="17.5" width="58" height="4.2" rx="2.1" fill={innerColor} opacity="0.9" />
        </g>
      )}

      {/* ========================================================================= */}
      {/* KAHVERENGİMSİ GRİ GÖKTAŞI ÇEKİRDEĞİ                                       */}
      {/* ========================================================================= */}
      <g id="meteor-rock-core" transform="translate(10, 0) scale(1.06)">
        {/* İnce sıcak kenar konturu */}
        <path
          d="M 27 -5 
             Q 26 -17 15 -25 
             Q 2 -31 -14 -27 
             Q -27 -23 -35 -11 
             Q -40 2 -33 15 
             Q -25 27 -10 29 
             Q 7 31 19 19 
             Q 28 8 27 -5 Z"
          fill="#f97316"
          opacity="0.45"
        />

        {/* Ana Taş Gövdesi (Kahverengimsi Gri Kraterli Kaya) */}
        <path
          d="M 25 -4 
             Q 24 -16 14 -24 
             Q 0 -30 -14 -26 
             Q -26 -22 -33 -11 
             Q -38 2 -31 14 
             Q -23 25 -9 27 
             Q 7 29 18 18 
             Q 26 7 25 -4 Z"
          fill="url(#meteorStoneGrad)"
          stroke="#201712"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Üst Yüzey Işık Yansıması / Kırık Yüzey */}
        <path
          d="M 23 -8 
             Q 18 -18 8 -23 
             Q -4 -27 -14 -24 
             Q -2 -17 10 -14 
             Q 18 -10 23 -8 Z"
          fill="url(#rockHighlight)"
        />

        {/* Alt Gölge Faseti */}
        <path
          d="M -31 12 
             Q -22 23 -8 25 
             Q 6 27 16 17 
             Q 4 18 -8 15 
             Q -20 12 -31 12 Z"
          fill="#17100b"
          opacity="0.8"
        />

        {/* Taş Çatlakları */}
        <path
          d="M 12 -12 Q 2 -5 -8 -9 Q -18 -14 -26 -7"
          stroke="#32261e"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 6 12 Q -4 4 -15 10 Q -22 13 -28 7"
          stroke="#221913"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
        />

        {/* --- KRATERLER (Craters) --- */}
        {/* Büyük Orta Krater */}
        <ellipse
          cx="2"
          cy="-3"
          rx="8"
          ry="6"
          fill="url(#craterDeep)"
          stroke="#736254"
          strokeWidth="1"
        />
        <ellipse
          cx="1"
          cy="-3.5"
          rx="5.5"
          ry="4"
          fill="#140d09"
        />

        {/* Ön Burun Küçük Krateri */}
        <ellipse
          cx="16"
          cy="4"
          rx="5"
          ry="4"
          fill="url(#craterDeep)"
          stroke="#7d6b5c"
          strokeWidth="0.8"
        />
        <ellipse
          cx="15.5"
          cy="3.8"
          rx="3.2"
          ry="2.4"
          fill="#140d09"
        />

        {/* Arka Üst Krater */}
        <ellipse
          cx="-16"
          cy="-12"
          rx="6"
          ry="4.5"
          fill="url(#craterDeep)"
          stroke="#635346"
          strokeWidth="0.8"
        />

        {/* Arka Alt Krater */}
        <ellipse
          cx="-14"
          cy="12"
          rx="5"
          ry="3.8"
          fill="url(#craterDeep)"
          stroke="#524338"
          strokeWidth="0.7"
        />

        {/* Magma Sızıntısı (Akkor İnce Çatlak) */}
        <path
          d="M 8 -4 Q 4 1 -2 2 Q -6 3 -11 0"
          stroke="#f97316"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
          opacity="0.9"
        />
        <path
          d="M 6 -3 Q 3 0 -1 1"
          stroke="#fef08a"
          strokeWidth="0.6"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </svg>
  );
};

export default MeteorRock;
