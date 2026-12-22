import React from "react";
import { Lock } from "lucide-react";

export interface RosetteColorTheme {
  name: string;
  primary: string; // Outer scallop gradient start
  secondary: string; // Outer scallop gradient end
  innerTop: string; // Inner dome start
  innerBottom: string; // Inner dome end
  rimStroke: string; // Bevel ring stroke
  ribbonFill: string;
  ribbonStroke: string;
  iconColor: string;
  iconAccent: string;
  contourColor: string; // Dark contour outline
  glow?: string;
}

export const ROSETTE_COLORS: Record<string, RosetteColorTheme> = {
  gold: {
    name: "Altın",
    primary: "#ffb703",
    secondary: "#c66900",
    innerTop: "#ffd13b",
    innerBottom: "#b85c00",
    rimStroke: "#fff4be",
    ribbonFill: "#c66900",
    ribbonStroke: "#733600",
    iconColor: "#fffbe0",
    iconAccent: "#e69900",
    contourColor: "#2b1400",
  },
  gold_shield: {
    name: "Bronz Altın",
    primary: "#f59e0b",
    secondary: "#b45309",
    innerTop: "#fbb024",
    innerBottom: "#92400e",
    rimStroke: "#ffedd5",
    ribbonFill: "#b45309",
    ribbonStroke: "#5c2500",
    iconColor: "#fff8db",
    iconAccent: "#d97706",
    contourColor: "#240e00",
  },
  blue: {
    name: "Lacivert Safir",
    primary: "#6073b8",
    secondary: "#31417a",
    innerTop: "#7288d4",
    innerBottom: "#273463",
    rimStroke: "#e0e7ff",
    ribbonFill: "#31417a",
    ribbonStroke: "#182245",
    iconColor: "#eef2ff",
    iconAccent: "#435ba8",
    contourColor: "#0d1326",
  },
  purple_neon: {
    name: "Neon Mor Yıldız",
    primary: "#c026d3",
    secondary: "#701a75",
    innerTop: "#d946ef",
    innerBottom: "#581c87",
    rimStroke: "#fae8ff",
    ribbonFill: "#701a75",
    ribbonStroke: "#3b0764",
    iconColor: "#ffffff",
    iconAccent: "#f472b6",
    contourColor: "#240428",
    glow: "#f472b6",
  },
  violet: {
    name: "Koyu Mor",
    primary: "#8b32c7",
    secondary: "#4c1075",
    innerTop: "#a845f0",
    innerBottom: "#3c0a61",
    rimStroke: "#f3e8ff",
    ribbonFill: "#4c1075",
    ribbonStroke: "#27043d",
    iconColor: "#faf5ff",
    iconAccent: "#7c3aed",
    contourColor: "#1a022b",
  },
  red: {
    name: "Kırmızı Yakut",
    primary: "#e12b38",
    secondary: "#8f121b",
    innerTop: "#f23d4a",
    innerBottom: "#780a12",
    rimStroke: "#ffe4e6",
    ribbonFill: "#8f121b",
    ribbonStroke: "#470509",
    iconColor: "#fff1f2",
    iconAccent: "#be123c",
    contourColor: "#2b0205",
  },
  emerald: {
    name: "Zümrüt Yeşil",
    primary: "#2eb85c",
    secondary: "#166b33",
    innerTop: "#38d46d",
    innerBottom: "#115428",
    rimStroke: "#dcfce7",
    ribbonFill: "#166b33",
    ribbonStroke: "#0b3d1c",
    iconColor: "#f0fdf4",
    iconAccent: "#15803d",
    contourColor: "#041f0c",
  },
  cyan: {
    name: "Turkuaz Deniz",
    primary: "#22b8cf",
    secondary: "#106978",
    innerTop: "#2ed0e8",
    innerBottom: "#0d5561",
    rimStroke: "#cffafe",
    ribbonFill: "#106978",
    ribbonStroke: "#073a42",
    iconColor: "#ecfeff",
    iconAccent: "#0891b2",
    contourColor: "#031e24",
  },
  periwinkle: {
    name: "Açık Mavi Safir",
    primary: "#6375b8",
    secondary: "#36437d",
    innerTop: "#758be0",
    innerBottom: "#283466",
    rimStroke: "#e0e7ff",
    ribbonFill: "#36437d",
    ribbonStroke: "#1a2247",
    iconColor: "#f1f5f9",
    iconAccent: "#4f46e5",
    contourColor: "#0d1329",
  },
  lavender: {
    name: "Lavanta",
    primary: "#8472b5",
    secondary: "#4a3b75",
    innerTop: "#9b87d6",
    innerBottom: "#37295e",
    rimStroke: "#ede9fe",
    ribbonFill: "#4a3b75",
    ribbonStroke: "#271c42",
    iconColor: "#f5f3ff",
    iconAccent: "#6d28d9",
    contourColor: "#160e2b",
  },
  locked: {
    name: "Kilitli",
    primary: "#2b2e40",
    secondary: "#11121c",
    innerTop: "#202230",
    innerBottom: "#0b0c13",
    rimStroke: "#64748b",
    ribbonFill: "#11121c",
    ribbonStroke: "#050609",
    iconColor: "#ffffff",
    iconAccent: "#94a3b8",
    contourColor: "#040409",
  },
};

interface RibbonRosetteBadgeProps {
  isUnlocked: boolean;
  colorKey?: string;
  iconName?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  showQuestionMark?: boolean; // Kullanıcı isteği: Açık olmayanların bazılarında beyaz soru işareti yok
}

/**
 * 14 Yuvarlak Dilimli (Scallop/Petal) Dairesel Rozet Çerçevesi
 */
function createScallopedRosettePath(
  cx = 60,
  cy = 48,
  baseR = 33.5,
  lobeH = 6.4,
  count = 14
): string {
  const d: string[] = [];
  const step = (2 * Math.PI) / count;
  for (let i = 0; i < count; i++) {
    const aStart = i * step;
    const aEnd = (i + 1) * step;
    const aMid = (aStart + aEnd) / 2;

    const xStart = cx + baseR * Math.sin(aStart);
    const yStart = cy - baseR * Math.cos(aStart);

    const xPeak = cx + (baseR + lobeH) * Math.sin(aMid);
    const yPeak = cy - (baseR + lobeH) * Math.cos(aMid);

    const xEnd = cx + baseR * Math.sin(aEnd);
    const yEnd = cy - baseR * Math.cos(aEnd);

    if (i === 0) {
      d.push(`M ${xStart.toFixed(1)} ${yStart.toFixed(1)}`);
    }
    d.push(`Q ${xPeak.toFixed(1)} ${yPeak.toFixed(1)} ${xEnd.toFixed(1)} ${yEnd.toFixed(1)}`);
  }
  d.push("Z");
  return d.join(" ");
}

export const RibbonRosetteBadge: React.FC<RibbonRosetteBadgeProps> = ({
  isUnlocked,
  colorKey = "gold",
  iconName = "star",
  size = "sm",
  className = "",
  showQuestionMark = true,
}) => {
  const theme = isUnlocked
    ? ROSETTE_COLORS[colorKey] || ROSETTE_COLORS.gold
    : ROSETTE_COLORS.locked;

  // Kullanıcının "rozet görselleri daha büyük olsun" talebi: 4 sütunlu düzene göre genişletildi
  const sizeMap = {
    sm: {
      container: "w-[84px] h-[122px] sm:w-[92px] sm:h-[132px]",
      lockBadge: "w-5 h-5 sm:w-5.5 sm:h-5.5",
      lockIcon: "w-3 h-3 sm:w-3.5 sm:h-3.5",
    },
    md: {
      container: "w-[110px] h-[158px] sm:w-[124px] sm:h-[178px]",
      lockBadge: "w-6 h-6",
      lockIcon: "w-4 h-4",
    },
    lg: {
      container: "w-[150px] h-[215px] sm:w-[168px] sm:h-[240px]",
      lockBadge: "w-8 h-8",
      lockIcon: "w-5 h-5",
    },
  };

  const currentSize = sizeMap[size];
  const uniqueId = React.useId().replace(/:/g, "_");
  const scallopPath = createScallopedRosettePath(60, 48, 33.5, 6.4, 14);

  // ==============================================================
  // DETAYLI VEKTÖREL İKON ÇİZİMLERİ
  // ==============================================================
  const renderDetailedIcon = () => {
    if (!isUnlocked) return null;

    const baseColor = theme.iconColor;
    const accentColor = theme.iconAccent;
    const strokeOutline = theme.contourColor;

    switch (iconName) {
      // 1. DETAYLI 3D A⁺ HARFİ
      case "aplus":
      case "grade":
        return (
          <g transform="translate(60, 48)" filter={`url(#iconShadow_${uniqueId})`}>
            {/* Arka Kontur */}
            <text
              x="-6"
              y="7"
              textAnchor="middle"
              fill="none"
              stroke={strokeOutline}
              strokeWidth="4"
              strokeLinejoin="round"
              fontFamily="system-ui, -apple-system, 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="24"
            >
              A
            </text>
            <text
              x="13"
              y="1"
              textAnchor="middle"
              fill="none"
              stroke={strokeOutline}
              strokeWidth="4"
              strokeLinejoin="round"
              fontFamily="system-ui, -apple-system, 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="16"
            >
              +
            </text>

            {/* A Harfi 3D Taban Gölgesi */}
            <text
              x="-6"
              y="8"
              textAnchor="middle"
              fill={accentColor}
              fontFamily="system-ui, -apple-system, 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="24"
            >
              A
            </text>

            {/* A Harfi Ön Yüz & Işık */}
            <text
              x="-6"
              y="7"
              textAnchor="middle"
              fill={baseColor}
              fontFamily="system-ui, -apple-system, 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="24"
            >
              A
            </text>

            {/* Artı İşareti (+) */}
            <text
              x="13"
              y="2"
              textAnchor="middle"
              fill={accentColor}
              fontFamily="system-ui, -apple-system, 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="16"
            >
              +
            </text>
            <text
              x="13"
              y="1"
              textAnchor="middle"
              fill={baseColor}
              fontFamily="system-ui, -apple-system, 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="16"
            >
              +
            </text>
          </g>
        );

      // 2. DETAYLI 3D YILDIZ (Fasetli Yansımalar & Neon Yıldız Desteği)
      case "star":
        return (
          <g transform="translate(60, 48)" filter={`url(#iconShadow_${uniqueId})`}>
            {/* Neon Arka Işık Parlaması */}
            {theme.glow && (
              <circle
                cx="0"
                cy="0"
                r="18"
                fill={theme.glow}
                opacity="0.75"
                filter="blur(5px)"
                className="animate-pulse"
              />
            )}

            {/* Yıldız Dış Kontur Çizgisi */}
            <path
              d="M 0,-17 L 4.8,-4.8 L 18,-4.8 L 7.5,3.2 L 11.5,16.5 L 0,8.5 L -11.5,16.5 L -7.5,3.2 L -18,-4.8 L -4.8,-4.8 Z"
              fill="none"
              stroke={strokeOutline}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />

            {/* Fasetli 3D Üçgenler - Sol Kanatlar (Açık Işık) */}
            <path d="M 0,0 L 0,-17 L 4.8,-4.8 Z" fill={baseColor} />
            <path d="M 0,0 L 18,-4.8 L 7.5,3.2 Z" fill={baseColor} />
            <path d="M 0,0 L 11.5,16.5 L 0,8.5 Z" fill={baseColor} />
            <path d="M 0,0 L -11.5,16.5 L -7.5,3.2 Z" fill={baseColor} />
            <path d="M 0,0 L -18,-4.8 L -4.8,-4.8 Z" fill={baseColor} />

            {/* Fasetli 3D Üçgenler - Sağ Kanatlar (Gölge Tonu) */}
            <path d="M 0,0 L 0,-17 L -4.8,-4.8 Z" fill={accentColor} />
            <path d="M 0,0 L 4.8,-4.8 L 18,-4.8 Z" fill={accentColor} />
            <path d="M 0,0 L 7.5,3.2 L 11.5,16.5 Z" fill={accentColor} />
            <path d="M 0,0 L 0,8.5 L -11.5,16.5 Z" fill={accentColor} />
            <path d="M 0,0 L -7.5,3.2 L -18,-4.8 Z" fill={accentColor} />

            {/* Merkez Parıltı Noktası */}
            <circle cx="0" cy="0" r="2.2" fill="#ffffff" />
          </g>
        );

      // 3. DETAYLI KRALİYET TACI (İnci/Mücevher Başlıklı 5 Tepe)
      case "crown":
        return (
          <g transform="translate(60, 48)" filter={`url(#iconShadow_${uniqueId})`}>
            {/* Dış Kalın Kontur */}
            <path
              d="M -15,9 L -17,-8 L -9,-2 L 0,-14 L 9,-2 L 17,-8 L 15,9 Z"
              fill="none"
              stroke={strokeOutline}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />

            {/* Taç Gövdesi */}
            <path
              d="M -15,9 L -17,-8 L -9,-2 L 0,-14 L 9,-2 L 17,-8 L 15,9 Z"
              fill={baseColor}
              stroke={accentColor}
              strokeWidth="1.2"
            />

            {/* Taç Alt Bandı */}
            <rect
              x="-15"
              y="5"
              width="30"
              height="5"
              rx="1.5"
              fill={accentColor}
              stroke={strokeOutline}
              strokeWidth="1.5"
            />

            {/* Alt Banttaki Küçük Mücevherler */}
            <circle cx="-8" cy="7.5" r="1.5" fill="#ffffff" />
            <circle cx="0" cy="7.5" r="1.8" fill="#ffd13b" stroke={strokeOutline} strokeWidth="0.8" />
            <circle cx="8" cy="7.5" r="1.5" fill="#ffffff" />

            {/* Tepe Uçlarındaki İnciler / Taşlar */}
            <circle cx="-17" cy="-8" r="2.2" fill="#ffffff" stroke={strokeOutline} strokeWidth="1" />
            <circle cx="-9" cy="-2" r="1.8" fill="#ffffff" stroke={strokeOutline} strokeWidth="1" />
            <circle cx="0" cy="-14" r="2.8" fill="#ffd13b" stroke={strokeOutline} strokeWidth="1" />
            <circle cx="9" cy="-2" r="1.8" fill="#ffffff" stroke={strokeOutline} strokeWidth="1" />
            <circle cx="17" cy="-8" r="2.2" fill="#ffffff" stroke={strokeOutline} strokeWidth="1" />
          </g>
        );

      // 4. DETAYLI ŞÖVALYE KALKANI (Omurga Çizgili & İç Şeritli)
      case "shield":
        return (
          <g transform="translate(60, 47)" filter={`url(#iconShadow_${uniqueId})`}>
            {/* Dış Kalın Kontur */}
            <path
              d="M 0,-15 C 8,-15 14,-13 14,-6 C 14,7 7,14 0,17 C -7,14 -14,7 -14,-6 C -14,-13 -8,-15 0,-15 Z"
              fill="none"
              stroke={strokeOutline}
              strokeWidth="3.6"
              strokeLinejoin="round"
            />

            {/* Sol Yarı (Işıklı) */}
            <path
              d="M 0,-15 C -8,-15 -14,-13 -14,-6 C -14,7 -7,14 0,17 Z"
              fill={baseColor}
            />

            {/* Sağ Yarı (Gölgeli) */}
            <path
              d="M 0,-15 C 8,-15 14,-13 14,-6 C 14,7 7,14 0,17 Z"
              fill={accentColor}
            />

            {/* İç Çerçeve İnce Oyuk Çizgisi */}
            <path
              d="M 0,-11 C 6,-11 10,-9 10,-4 C 10,5 5,10 0,13 C -5,10 -10,5 -10,-4 C -10,-9 -6,-11 0,-11 Z"
              fill="none"
              stroke={strokeOutline}
              strokeWidth="1.2"
              opacity="0.45"
            />

            {/* Merkez Dikey Omurga Çizgisi */}
            <line x1="0" y1="-15" x2="0" y2="17" stroke={strokeOutline} strokeWidth="1.5" />
          </g>
        );

      // 5. DETAYLI ŞERİTLİ / ÇİFT ŞEVRONLU KALKAN
      case "shield-check":
        return (
          <g transform="translate(60, 47)" filter={`url(#iconShadow_${uniqueId})`}>
            {/* Dış Kalın Kontur */}
            <path
              d="M 0,-15 C 8,-15 14,-13 14,-6 C 14,7 7,14 0,17 C -7,14 -14,7 -14,-6 C -14,-13 -8,-15 0,-15 Z"
              fill="none"
              stroke={strokeOutline}
              strokeWidth="3.6"
              strokeLinejoin="round"
            />

            {/* Kalkan Gövdesi */}
            <path
              d="M 0,-15 C 8,-15 14,-13 14,-6 C 14,7 7,14 0,17 C -7,14 -14,7 -14,-6 C -14,-13 -8,-15 0,-15 Z"
              fill={baseColor}
            />

            {/* İçindeki Dinamik Şevron / Çift V Şeritleri */}
            <path
              d="M -8,-6 L 0,0 L 8,-6 L 8,-2 L 0,4 L -8,-2 Z"
              fill={accentColor}
              stroke={strokeOutline}
              strokeWidth="1.2"
            />
            <path
              d="M -8,1 L 0,7 L 8,1 L 8,5 L 0,11 L -8,5 Z"
              fill={accentColor}
              stroke={strokeOutline}
              strokeWidth="1.2"
            />
          </g>
        );

      // 6. DETAYLI UZAY ROKETİ
      case "rocket":
        return (
          <g transform="translate(60, 48) rotate(-45)" filter={`url(#iconShadow_${uniqueId})`}>
            {/* Dış Kalın Kontur */}
            <path
              d="M 0,-17 C 7,-12 8,2 7,11 L -7,11 C -8,2 -7,-12 0,-17 Z"
              fill="none"
              stroke={strokeOutline}
              strokeWidth="3.6"
              strokeLinejoin="round"
            />

            {/* Sol Kanat */}
            <path
              d="M -7,6 L -14,14 L -6,12 Z"
              fill={accentColor}
              stroke={strokeOutline}
              strokeWidth="1.6"
            />

            {/* Sağ Kanat */}
            <path
              d="M 7,6 L 14,14 L 6,12 Z"
              fill={accentColor}
              stroke={strokeOutline}
              strokeWidth="1.6"
            />

            {/* Roket Gövdesi */}
            <path
              d="M 0,-17 C 7,-12 8,2 7,11 L -7,11 C -8,2 -7,-12 0,-17 Z"
              fill={baseColor}
              stroke={accentColor}
              strokeWidth="1"
            />

            {/* Kırmızı Burun Ucu */}
            <path
              d="M 0,-17 C 4,-14 5,-9 5,-7 L -5,-7 C -5,-9 -4,-14 0,-17 Z"
              fill="#ef4444"
              stroke={strokeOutline}
              strokeWidth="1.2"
            />

            {/* Yuvarlak Lomboz Pencere */}
            <circle cx="0" cy="0" r="4.2" fill="#0284c7" stroke={strokeOutline} strokeWidth="1.5" />
            <circle cx="0" cy="0" r="2.8" fill="#38bdf8" />
            <circle cx="-1" cy="-1" r="1.1" fill="#ffffff" />

            {/* Motor Memesi */}
            <rect x="-4" y="11" width="8" height="3" rx="1" fill="#475569" stroke={strokeOutline} strokeWidth="1" />

            {/* Roket Alevi */}
            <path d="M -3,14 L 0,19 L 3,14 Z" fill="#fbbf24" stroke="#f97316" strokeWidth="1" />
          </g>
        );

      // 7. DETAYLI PARLAYAN AMPUL
      case "lightbulb":
        return (
          <g transform="translate(60, 48)" filter={`url(#iconShadow_${uniqueId})`}>
            {/* Dış Kalın Kontur */}
            <path
              d="M 0,-16 C 8,-16 13,-11 13,-4 C 13,2 8,6 6,10 L -6,10 C -8,6 -13,2 -13,-4 C -13,-11 -8,-16 0,-16 Z"
              fill="none"
              stroke={strokeOutline}
              strokeWidth="3.6"
              strokeLinejoin="round"
            />

            {/* Cam Gövde */}
            <path
              d="M 0,-16 C 8,-16 13,-11 13,-4 C 13,2 8,6 6,10 L -6,10 C -8,6 -13,2 -13,-4 C -13,-11 -8,-16 0,-16 Z"
              fill={baseColor}
              stroke={accentColor}
              strokeWidth="1"
            />

            {/* Cam Üzeri Beyaz Işık Glare */}
            <path
              d="M -7,-12 C -4,-14 -1,-14 1,-14"
              stroke="#ffffff"
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            />

            {/* İç Flaman Teli */}
            <path
              d="M -3,8 L -3,0 C -3,-4 0,-6 0,-2 C 0,-6 3,-4 3,0 L 3,8"
              fill="none"
              stroke={accentColor}
              strokeWidth="1.4"
            />
            <circle cx="0" cy="-3" r="1.5" fill="#f59e0b" />

            {/* Vidalı Dip Metal Yivleri */}
            <rect x="-5" y="10" width="10" height="2" rx="0.5" fill="#94a3b8" stroke={strokeOutline} strokeWidth="0.8" />
            <rect x="-4.5" y="12.5" width="9" height="2" rx="0.5" fill="#64748b" stroke={strokeOutline} strokeWidth="0.8" />
            <rect x="-3" y="15" width="6" height="2" rx="1" fill="#334155" />
          </g>
        );

      // 8. DETAYLI 3D SÜPERNOVA / PARILTI PATLAMASI (Dört Boyutlu Patlama rozeti)
      case "sparkles":
        return (
          <g transform="translate(60, 48)" filter={`url(#iconShadow_${uniqueId})`}>
            {/* Neon Arka Işık Parlaması */}
            {theme.glow && (
              <circle
                cx="0"
                cy="0"
                r="17"
                fill={theme.glow}
                opacity="0.7"
                filter="blur(5px)"
                className="animate-pulse"
              />
            )}

            {/* Merkez Büyük 4 Köşeli Süpernova Yıldızı - Dış Kalın Kontur */}
            <path
              d="M -2,-17 C -0.5,-6 4,-2 15,0 C 4,2 -0.5,6 -2,17 C -3.5,6 -8,2 -19,0 C -8,-2 -3.5,-6 -2,-17 Z"
              fill="none"
              stroke={strokeOutline}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            {/* Fasetli Sol/Üst Aydınlık Yüzey */}
            <path d="M -2,0 L -2,-17 C -0.5,-6 4,-2 15,0 Z" fill={baseColor} />
            <path d="M -2,0 L -19,0 C -8,-2 -3.5,-6 -2,-17 Z" fill={accentColor} />
            {/* Fasetli Sağ/Alt Karşıt Yüzey */}
            <path d="M -2,0 L 15,0 C 4,2 -0.5,6 -2,17 Z" fill={accentColor} />
            <path d="M -2,0 L -2,17 C -3.5,6 -8,2 -19,0 Z" fill={baseColor} />

            {/* Sağ Üst Küçük 4 Köşeli Parıltı */}
            <path
              d="M 11,-17 C 11.8,-12.5 13,-11.3 17.5,-10.5 C 13,-9.7 11.8,-8.5 11,-4 C 10.2,-8.5 9,-9.7 4.5,-10.5 C 9,-11.3 10.2,-12.5 11,-17 Z"
              fill={baseColor}
              stroke={strokeOutline}
              strokeWidth="2.2"
              strokeLinejoin="round"
              style={{ paintOrder: "stroke fill" }}
            />

            {/* Sol Alt Küçük 4 Köşeli Parıltı */}
            <path
              d="M -12,6 C -11.4,9.5 -10.5,10.4 -7,11 C -10.5,11.6 -11.4,12.5 -12,16 C -12.6,12.5 -13.5,11.6 -17,11 C -13.5,10.4 -12.6,9.5 -12,6 Z"
              fill={baseColor}
              stroke={strokeOutline}
              strokeWidth="2"
              strokeLinejoin="round"
              style={{ paintOrder: "stroke fill" }}
            />

            {/* Parlak Merkez Çekirdek */}
            <circle cx="-2" cy="0" r="2.6" fill="#ffffff" />
            <circle cx="11" cy="-10.5" r="1.2" fill="#ffffff" />
            <circle cx="-12" cy="11" r="1" fill="#ffffff" />
          </g>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className={`relative flex flex-col items-center justify-center select-none ${currentSize.container} ${className}`}
    >
      <svg
        viewBox="0 0 120 135"
        className="w-full h-full overflow-visible drop-shadow-[0_6px_16px_rgba(0,0,0,0.85)]"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* Dış Boğumlu Fırfır Degradesi */}
          <linearGradient id={`scallopGrad_${uniqueId}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={theme.primary} />
            <stop offset="100%" stopColor={theme.secondary} />
          </linearGradient>

          {/* İç Çember Degradesi */}
          <linearGradient id={`innerGrad_${uniqueId}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={theme.innerTop} />
            <stop offset="100%" stopColor={theme.innerBottom} />
          </linearGradient>

          {/* Kurdele degrade efekti */}
          <linearGradient id={`ribbonGrad_${uniqueId}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={theme.ribbonFill} />
            <stop offset="100%" stopColor={theme.contourColor} />
          </linearGradient>

          {/* İkon Gölge Filtresi */}
          <filter id={`iconShadow_${uniqueId}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2.5" stdDeviation="1.5" floodColor="#000000" floodOpacity="0.75" />
          </filter>
        </defs>

        {/* ============================================================== */}
        {/* 1. ARKADAKİ ÇİFT V-ÇENTİKLİ KURDELELER (KONTUR ÇİZGİLİ)         */}
        {/* ============================================================== */}
        {/* Sol Kurdele - Kalın Dış Kontur */}
        <path
          d="M 44,48 L 33,116 L 47,104 L 59,114 L 54,48 Z"
          fill="none"
          stroke={theme.contourColor}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {/* Sol Kurdele Gövde */}
        <path
          d="M 44,48 L 33,116 L 47,104 L 59,114 L 54,48 Z"
          fill={`url(#ribbonGrad_${uniqueId})`}
          stroke={theme.ribbonStroke}
          strokeWidth="1.2"
        />
        {/* Sol Kurdele İç Işık Katı */}
        <path d="M 47,50 L 47,104" stroke="rgba(255,255,255,0.3)" strokeWidth="1.2" />

        {/* Sağ Kurdele - Kalın Dış Kontur */}
        <path
          d="M 66,48 L 61,114 L 73,104 L 87,116 L 76,48 Z"
          fill="none"
          stroke={theme.contourColor}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {/* Sağ Kurdele Gövde */}
        <path
          d="M 66,48 L 61,114 L 73,104 L 87,116 L 76,48 Z"
          fill={`url(#ribbonGrad_${uniqueId})`}
          stroke={theme.ribbonStroke}
          strokeWidth="1.2"
        />
        {/* Sağ Kurdele İç Işık Katı */}
        <path d="M 73,50 L 73,104" stroke="rgba(255,255,255,0.3)" strokeWidth="1.2" />

        {/* ============================================================== */}
        {/* 2. 14 BOĞUMLU ROZET FIRFIRI - KALIN KONTUR ÇİZGİLİ             */}
        {/* ============================================================== */}
        {/* Kalın Dış Kontur Çizgisi */}
        <path
          d={scallopPath}
          fill="none"
          stroke={theme.contourColor}
          strokeWidth="4.2"
          strokeLinejoin="round"
        />

        {/* Fırfır Gövde Rengi */}
        <path
          d={scallopPath}
          fill={`url(#scallopGrad_${uniqueId})`}
          stroke={isUnlocked ? "rgba(255,255,255,0.75)" : "#3e4259"}
          strokeWidth="1.5"
        />

        {/* Fırfır Boğumları Arası Oyuk Kontur Çemberi */}
        <circle
          cx="60"
          cy="48"
          r="30.5"
          fill="none"
          stroke={theme.contourColor}
          strokeWidth="2.4"
        />

        {/* ============================================================== */}
        {/* 3. MERKEZ KUBBE & KONTURLU METALİK ÇERÇEVE DİSKİ               */}
        {/* ============================================================== */}
        {/* Merkez Daire Dış Kontur Çizgisi */}
        <circle
          cx="60"
          cy="48"
          r="26.5"
          fill={`url(#innerGrad_${uniqueId})`}
          stroke={theme.contourColor}
          strokeWidth="2.4"
        />

        {/* Merkez Daire İç Metalik Işık Halka Çizgisi */}
        <circle
          cx="60"
          cy="48"
          r="24.2"
          fill="none"
          stroke={theme.rimStroke}
          strokeWidth="1.8"
        />

        {/* Üst Cam Yansıma / Parlama Efekti */}
        <path
          d="M 40,38 A 21,21 0 0,1 80,38 A 20,9 0 0,0 40,38 Z"
          fill="#ffffff"
          opacity={isUnlocked ? "0.32" : "0.08"}
        />

        {/* ============================================================== */}
        {/* 4. MERKEZ İKON (A+, YILDIZ, TAÇ, KALKAN, ROKET, AMPUL)         */}
        {/* ============================================================== */}
        {renderDetailedIcon()}

        {/* ============================================================== */}
        {/* 5. KİLİTLİ ROZETLER: BEYAZ '?' VEYA MERKEZİ KİLİT SİMGESİ       */}
        {/* Kullanıcı kuralı: 'Açık olmayanların bazılarında soru işareti yok' */}
        {/* ============================================================== */}
        {!isUnlocked && showQuestionMark && (
          <text
            x="60"
            y="51"
            dominantBaseline="central"
            textAnchor="middle"
            fill="#ffffff"
            stroke="#000000"
            strokeWidth="3.5px"
            paintOrder="stroke fill"
            fontFamily="system-ui, -apple-system, 'Arial Black', sans-serif"
            fontWeight="900"
            fontSize="34"
            style={{
              filter: "drop-shadow(0 3px 5px rgba(0,0,0,0.95))",
            }}
          >
            ?
          </text>
        )}

        {/* Soru işareti olmayan kilitliler: Merkezde şık çelik asma kilit */}
        {!isUnlocked && !showQuestionMark && (
          <g transform="translate(60, 48)" filter={`url(#iconShadow_${uniqueId})`}>
            {/* Asma Kilit Halkası */}
            <path
              d="M -7,0 L -7,-7 C -7,-12 7,-12 7,-7 L 7,0"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            {/* Asma Kilit Gövdesi */}
            <rect
              x="-11"
              y="-1"
              width="22"
              height="17"
              rx="3.5"
              fill="#475569"
              stroke="#94a3b8"
              strokeWidth="1.6"
            />
            {/* Anahtar Deliği */}
            <circle cx="0" cy="5.5" r="2.2" fill="#0f172a" />
            <path d="M -1.2,6.5 L 1.2,6.5 L 0.8,11 L -0.8,11 Z" fill="#0f172a" />
          </g>
        )}
      </svg>

      {/* ============================================================== */}
      {/* 6. KİLİTLİ ROZETLER İÇİN KÖŞE ASMA KİLİT (🔒)                 */}
      {/* ============================================================== */}
      {!isUnlocked && (
        <div
          className={`absolute top-[2%] right-[2%] ${currentSize.lockBadge} rounded-full bg-[#181a28] border-2 border-slate-200 text-slate-100 flex items-center justify-center shadow-[0_2px_10px_rgba(0,0,0,0.95)] z-10 pointer-events-none`}
        >
          <Lock className={`${currentSize.lockIcon} text-white stroke-[3]`} />
        </div>
      )}
    </div>
  );
};

export default RibbonRosetteBadge;
