import React from "react";
import { 
  Trophy, Flame, Zap, Star, Crown, Shield, Target, Award, Layers, Sparkles, Check, Lock
} from "lucide-react";
import { AchievementTier } from "../utils/achievements";

interface AchievementBadgeProps {
  iconName: "trophy" | "flame" | "zap" | "star" | "crown" | "shield" | "target" | "award" | "layers" | "sparkles" | "check";
  tier: AchievementTier;
  isUnlocked: boolean;
  size?: "sm" | "md" | "lg" | "xl";
  showTierTag?: boolean;
  animate?: boolean;
  className?: string;
}

export const AchievementBadge: React.FC<AchievementBadgeProps> = ({
  iconName,
  tier,
  isUnlocked,
  size = "md",
  showTierTag = false,
  animate = false,
  className = "",
}) => {
  // Dimensions
  const dimMap = {
    sm: "w-11 h-11",
    md: "w-16 h-16 sm:w-20 sm:h-20",
    lg: "w-24 h-24 sm:w-28 sm:h-28",
    xl: "w-32 h-32 sm:w-36 sm:h-36",
  };

  const iconDimMap = {
    sm: "w-5 h-5",
    md: "w-7 h-7 sm:w-9 sm:h-9",
    lg: "w-11 h-11 sm:w-13 sm:h-13",
    xl: "w-14 h-14 sm:w-16 sm:h-16",
  };

  // Color & Gradient definitions based on Tier
  const tierConfig = {
    BRONZE: {
      outerStroke: "#9a3412",
      borderGrad: "from-[#d97706] via-[#b45309] to-[#78350f]",
      rimColor: "#d97706",
      innerBg: "radial-gradient(circle, #78350f 0%, #451a03 70%, #290f03 100%)",
      glowColor: "rgba(217, 119, 6, 0.4)",
      iconColor: "#fdba74",
      accent: "#ea580c",
      label: "BRONZ",
      labelBg: "bg-amber-950/80 text-amber-300 border-amber-700/50",
    },
    SILVER: {
      outerStroke: "#94a3b8",
      borderGrad: "from-[#f1f5f9] via-[#cbd5e1] to-[#64748b]",
      rimColor: "#e2e8f0",
      innerBg: "radial-gradient(circle, #475569 0%, #1e293b 70%, #0f172a 100%)",
      glowColor: "rgba(226, 232, 240, 0.45)",
      iconColor: "#f8fafc",
      accent: "#94a3b8",
      label: "GÜMÜŞ",
      labelBg: "bg-slate-800/80 text-slate-200 border-slate-500/50",
    },
    GOLD: {
      outerStroke: "#ca8a04",
      borderGrad: "from-[#fef08a] via-[#eab308] to-[#a16207]",
      rimColor: "#fde047",
      innerBg: "radial-gradient(circle, #854d0e 0%, #543105 70%, #2d1800 100%)",
      glowColor: "rgba(234, 179, 8, 0.6)",
      iconColor: "#fef08a",
      accent: "#f59e0b",
      label: "ALTIN",
      labelBg: "bg-yellow-950/80 text-amber-200 border-yellow-500/50",
    },
    DIAMOND: {
      outerStroke: "#0284c7",
      borderGrad: "from-[#bae6fd] via-[#38bdf8] to-[#0369a1]",
      rimColor: "#7dd3fc",
      innerBg: "radial-gradient(circle, #0369a1 0%, #082f49 70%, #031c2d 100%)",
      glowColor: "rgba(56, 189, 248, 0.65)",
      iconColor: "#e0f2fe",
      accent: "#38bdf8",
      label: "ELMAS",
      labelBg: "bg-cyan-950/80 text-cyan-200 border-cyan-400/50",
    },
    COSMIC: {
      outerStroke: "#7c3aed",
      borderGrad: "from-[#e9d5ff] via-[#c084fc] to-[#6b21a8]",
      rimColor: "#d8b4fe",
      innerBg: "radial-gradient(circle, #581c87 0%, #3b0764 70%, #1e0538 100%)",
      glowColor: "rgba(192, 132, 252, 0.7)",
      iconColor: "#f3e8ff",
      accent: "#a855f7",
      label: "KOZMİK",
      labelBg: "bg-purple-950/80 text-purple-200 border-purple-500/50",
    },
  }[tier];

  // Pick Icon Component
  const renderIcon = () => {
    const iconClass = `${iconDimMap[size]} transition-all duration-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]`;
    if (!isUnlocked) {
      return <Lock className={`${iconClass} text-slate-500/80`} />;
    }

    switch (iconName) {
      case "flame":
        return <Flame className={`${iconClass}`} style={{ color: tierConfig.iconColor, fill: `${tierConfig.iconColor}55` }} />;
      case "zap":
        return <Zap className={`${iconClass}`} style={{ color: tierConfig.iconColor, fill: `${tierConfig.iconColor}55` }} />;
      case "star":
        return <Star className={`${iconClass}`} style={{ color: tierConfig.iconColor, fill: `${tierConfig.iconColor}55` }} />;
      case "crown":
        return <Crown className={`${iconClass}`} style={{ color: tierConfig.iconColor, fill: `${tierConfig.iconColor}55` }} />;
      case "shield":
        return <Shield className={`${iconClass}`} style={{ color: tierConfig.iconColor, fill: `${tierConfig.iconColor}55` }} />;
      case "target":
        return <Target className={`${iconClass}`} style={{ color: tierConfig.iconColor }} />;
      case "award":
        return <Award className={`${iconClass}`} style={{ color: tierConfig.iconColor, fill: `${tierConfig.iconColor}55` }} />;
      case "layers":
        return <Layers className={`${iconClass}`} style={{ color: tierConfig.iconColor }} />;
      case "sparkles":
        return <Sparkles className={`${iconClass}`} style={{ color: tierConfig.iconColor }} />;
      case "check":
        return <Check className={`${iconClass}`} style={{ color: tierConfig.iconColor }} />;
      case "trophy":
      default:
        return <Trophy className={`${iconClass}`} style={{ color: tierConfig.iconColor, fill: `${tierConfig.iconColor}55` }} />;
    }
  };

  return (
    <div className={`flex flex-col items-center justify-center relative select-none ${className}`}>
      {/* Outer Shield/Medallion Container */}
      <div 
        className={`relative ${dimMap[size]} flex items-center justify-center transition-all duration-300 ${
          animate && isUnlocked ? "hover:scale-105 active:scale-95" : ""
        }`}
      >
        {/* Ambient Glow Aura when Unlocked */}
        {isUnlocked && (
          <div 
            className="absolute -inset-1 sm:-inset-1.5 rounded-full blur-md opacity-80 pointer-events-none transition-opacity duration-300"
            style={{ backgroundColor: tierConfig.glowColor }}
          />
        )}

        {/* Custom Ornate 12-Point Star Medallion SVG with ample viewBox padding to prevent edge clipping */}
        <svg
          viewBox="-6 -6 112 112"
          className="w-full h-full overflow-visible drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)]"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {/* Metallic Gradients */}
            <linearGradient id={`grad-border-${tier}-${isUnlocked}`} x1="0%" y1="0%" x2="100%" y2="100%">
              {isUnlocked ? (
                <>
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                  <stop offset="30%" stopColor={tierConfig.rimColor} />
                  <stop offset="70%" stopColor={tierConfig.outerStroke} />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0.8" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#64748b" stopOpacity="0.6" />
                  <stop offset="50%" stopColor="#334155" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#1e293b" stopOpacity="0.8" />
                </>
              )}
            </linearGradient>

            <linearGradient id={`inner-bevel-${tier}-${isUnlocked}`} x1="0%" y1="0%" x2="0%" y2="100%">
              {isUnlocked ? (
                <>
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
                  <stop offset="50%" stopColor={tierConfig.rimColor} stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0.6" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#475569" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#0f172a" stopOpacity="0.8" />
                </>
              )}
            </linearGradient>

            {/* Shimmer linear gradient */}
            <linearGradient id={`shimmer-${tier}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="transparent" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.4)" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>

          {/* Outer Octagon / Medallion Rim with Chamfered Crests */}
          <path
            d="M 50,4 
               L 63,14 L 79,9 L 85,25 L 97,35 L 92,51 L 97,67 L 85,77 L 79,93 L 63,88 L 50,98 
               L 37,88 L 21,93 L 15,77 L 3,67 L 8,51 L 3,35 L 15,25 L 21,9 L 37,14 Z"
            fill={isUnlocked ? `url(#grad-border-${tier}-${isUnlocked})` : "#1e293b"}
            stroke={isUnlocked ? tierConfig.outerStroke : "#334155"}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Inner Recessed Circle */}
          <circle
            cx="50"
            cy="51"
            r="35"
            fill={isUnlocked ? tierConfig.outerStroke : "#0f172a"}
            opacity={isUnlocked ? "0.9" : "0.95"}
          />

          <circle
            cx="50"
            cy="50"
            r="33"
            fill={isUnlocked ? `url(#inner-bevel-${tier}-${isUnlocked})` : "#090d16"}
            stroke={isUnlocked ? "#ffffff" : "#475569"}
            strokeWidth={isUnlocked ? "1.5" : "1"}
            strokeOpacity={isUnlocked ? "0.6" : "0.3"}
          />

          {/* Beveled Top Edge Sheen */}
          <path
            d="M 22,46 A 30,30 0 0,1 78,46 A 28,16 0 0,0 22,46 Z"
            fill="white"
            opacity={isUnlocked ? "0.22" : "0.04"}
          />

          {/* Stars on Top / Bottom Rim for Gold/Diamond/Cosmic */}
          {isUnlocked && (tier === "GOLD" || tier === "DIAMOND" || tier === "COSMIC") && (
            <>
              <circle cx="50" cy="11" r="2.2" fill="#ffffff" />
              <circle cx="28" cy="17" r="1.8" fill="#ffffff" opacity="0.9" />
              <circle cx="72" cy="17" r="1.8" fill="#ffffff" opacity="0.9" />
            </>
          )}
        </svg>

        {/* Centered Icon Container */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {renderIcon()}
        </div>

        {/* Sparkle badge for cosmic / unlocked */}
        {isUnlocked && (tier === "COSMIC" || tier === "DIAMOND") && (
          <div className="absolute -top-1 -right-1 pointer-events-none animate-pulse">
            <Sparkles className="w-3.5 h-3.5 text-amber-200 fill-amber-200" />
          </div>
        )}
      </div>

      {/* Optional Tier Label Tag underneath */}
      {showTierTag && (
        <span 
          className={`mt-1.5 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider border shadow-sm ${
            isUnlocked ? tierConfig.labelBg : "bg-slate-900/90 text-slate-500 border-slate-800"
          }`}
        >
          {isUnlocked ? tierConfig.label : "KİLİTLİ"}
        </span>
      )}
    </div>
  );
};

export default AchievementBadge;
