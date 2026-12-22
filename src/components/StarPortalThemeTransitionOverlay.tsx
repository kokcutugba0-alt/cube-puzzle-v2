import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Star, Award, Zap } from "lucide-react";
import { audio } from "../utils/audio";

import { THEME_CYCLE, getNextTheme, type GameTheme } from "./DetailedBoardSweepOverlay";

export type { GameTheme };

export interface ThemeInfo {
  theme: GameTheme;
  name: string;
  badge: string;
  icon: string;
  accentColor: string;
  gradient: string;
  previewColor: string;
}

const THEME_PORTAL_VISUALS: Record<GameTheme, { gradient: string; previewColor: string }> = {
  BLUE: { gradient: "from-blue-600 via-sky-500 to-cyan-400", previewColor: "#183c7d" },
  GREEN: { gradient: "from-sky-400 via-blue-500 to-indigo-700", previewColor: "#8ad0ff" },
  CYAN: { gradient: "from-sky-400 via-teal-400 to-cyan-300", previewColor: "#def4f8" },
  PURPLE: { gradient: "from-purple-600 via-fuchsia-500 to-pink-500", previewColor: "#7e22ce" },
  ORANGE: { gradient: "from-amber-600 via-orange-500 to-yellow-500", previewColor: "#8a4223" },
  MINT: { gradient: "from-emerald-600 via-teal-500 to-emerald-400", previewColor: "#54786c" },
  SPACE: { gradient: "from-indigo-600 via-purple-600 to-sky-400", previewColor: "#05021a" },
};

export const THEME_TRANSITION_CYCLE: ThemeInfo[] = THEME_CYCLE.map((item) => ({
  ...item,
  ...THEME_PORTAL_VISUALS[item.theme],
}));

export function getNextThemeInCycle(currentTheme: GameTheme): ThemeInfo {
  const next = getNextTheme(currentTheme);
  return THEME_TRANSITION_CYCLE.find((t) => t.theme === next.theme) || THEME_TRANSITION_CYCLE[0];
}

interface StarPortalThemeTransitionOverlayProps {
  active: boolean;
  currentTheme: GameTheme;
  onThemeSwitch: (nextTheme: GameTheme) => void;
  onComplete: () => void;
  bonusPoints?: number;
}

export const StarPortalThemeTransitionOverlay: React.FC<StarPortalThemeTransitionOverlayProps> = ({
  active,
  currentTheme,
  onThemeSwitch,
  onComplete,
  bonusPoints = 5000,
}) => {
  const [phase, setPhase] = useState<"idle" | "intro" | "expanding" | "reveal" | "outro">("idle");
  const [nextThemeInfo, setNextThemeInfo] = useState<ThemeInfo>(() => getNextThemeInCycle(currentTheme));
  const hasSwitchedRef = useRef(false);
  const timersRef = useRef<NodeJS.Timeout[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    if (!active) {
      clearTimers();
      setPhase("idle");
      hasSwitchedRef.current = false;
      return;
    }

    clearTimers();
    hasSwitchedRef.current = false;
    const targetInfo = getNextThemeInCycle(currentTheme);
    setNextThemeInfo(targetInfo);

    // 1. FAZ: Giriş patlaması ve neon gökkuşağı yıldızı belirmesi
    setPhase("intro");
    audio.playVictory();

    // 2. FAZ: Yıldız portali genişlemeye başlar
    const t1 = setTimeout(() => {
      setPhase("expanding");
    }, 600);

    // 3. FAZ: Yıldız ekranın merkezini tamamen kaplarken tema geçişini gerçekleştir
    const t2 = setTimeout(() => {
      if (!hasSwitchedRef.current) {
        hasSwitchedRef.current = true;
        onThemeSwitch(targetInfo.theme);
      }
      setPhase("reveal");
    }, 1100);

    // 4. FAZ: Yıldız ekran dışına taşar ve pürüzsüzce kaybolur
    const t3 = setTimeout(() => {
      setPhase("outro");
    }, 1600);

    // 5. Bitiş: Animasyon tamamlanır, kullanıcı kontrolü geri verilir
    const t4 = setTimeout(() => {
      setPhase("idle");
      onComplete();
    }, 2050);

    timersRef.current = [t1, t2, t3, t4];

    return () => {
      clearTimers();
    };
  }, [active, currentTheme, onThemeSwitch, onComplete]);

  if (!active && phase === "idle") return null;

  return (
    <div
      id="star-portal-transition-container"
      className="absolute inset-0 z-50 pointer-events-none select-none overflow-hidden flex items-center justify-center"
      style={{ perspective: 1200 }}
    >
      {/* 1. Karartma ve Renkli Arka Işık Halesi */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{
          opacity: phase === "expanding" || phase === "reveal" ? 0.95 : 0.6,
        }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
      />

      {/* 2. Dönen Neon Gökkuşağı Enerji Işınları (Video 1'deki döner ışık huzmeleri) */}
      <motion.div
        animate={{
          rotate: 360,
          scale: phase === "expanding" ? [1, 2.4] : 1,
        }}
        transition={{
          rotate: { duration: 12, repeat: Infinity, ease: "linear" },
          scale: { duration: 0.7, ease: "easeInOut" },
        }}
        className="absolute w-[600px] h-[600px] pointer-events-none opacity-45"
        style={{
          background:
            "conic-gradient(from 0deg, #ec4899, #8b5cf6, #3b82f6, #06b6d4, #10b981, #eab308, #f97316, #ec4899)",
          filter: "blur(40px)",
          borderRadius: "50%",
        }}
      />

      {/* 3. Konsantrik Şok Dalgaları (Video 1'deki genişleyen neon halkalar) */}
      <AnimatePresence>
        {(phase === "intro" || phase === "expanding") && (
          <>
            <motion.div
              initial={{ scale: 0.2, opacity: 0.9 }}
              animate={{ scale: 2.2, opacity: 0 }}
              transition={{ duration: 1.1, repeat: Infinity, ease: "easeOut" }}
              className="absolute w-64 h-64 rounded-full border-4 border-amber-400 shadow-[0_0_30px_#fbbf24]"
            />
            <motion.div
              initial={{ scale: 0.2, opacity: 0.8 }}
              animate={{ scale: 2.8, opacity: 0 }}
              transition={{ duration: 1.3, delay: 0.2, repeat: Infinity, ease: "easeOut" }}
              className="absolute w-64 h-64 rounded-full border-4 border-cyan-400 shadow-[0_0_30px_#22d3ee]"
            />
            <motion.div
              initial={{ scale: 0.2, opacity: 0.7 }}
              animate={{ scale: 3.4, opacity: 0 }}
              transition={{ duration: 1.5, delay: 0.4, repeat: Infinity, ease: "easeOut" }}
              className="absolute w-64 h-64 rounded-full border-4 border-fuchsia-400 shadow-[0_0_30px_#e879f9]"
            />
          </>
        )}
      </AnimatePresence>

      {/* 4. Sol ve Sağ Kenarlardaki Parti Kornaları & Konfeti Patlayıcıları (Video 1 Detayı) */}
      <div className="absolute inset-x-3 inset-y-8 flex justify-between items-center pointer-events-none">
        {/* Sol Parti Kornası */}
        <motion.div
          initial={{ x: -100, scale: 0.5, rotate: -25 }}
          animate={{ x: 0, scale: 1, rotate: [ -25, -15, -25 ] }}
          transition={{ duration: 0.5, rotate: { repeat: Infinity, duration: 1.2 } }}
          className="flex flex-col items-center"
        >
          <div className="text-4xl sm:text-5xl drop-shadow-[0_0_15px_rgba(251,191,36,0.9)] animate-pulse">
            🎉
          </div>
          <div className="mt-1 px-2.5 py-0.5 rounded-full bg-amber-500/30 border border-amber-300 text-[10px] font-black text-amber-200 uppercase tracking-widest backdrop-blur-sm">
            TEBRİKLER!
          </div>
        </motion.div>

        {/* Sağ Parti Kornası */}
        <motion.div
          initial={{ x: 100, scale: 0.5, rotate: 25 }}
          animate={{ x: 0, scale: 1, rotate: [ 25, 15, 25 ] }}
          transition={{ duration: 0.5, rotate: { repeat: Infinity, duration: 1.2 } }}
          className="flex flex-col items-center"
        >
          <div className="text-4xl sm:text-5xl drop-shadow-[0_0_15px_rgba(34,211,238,0.9)] animate-pulse">
            🥳
          </div>
          <div className="mt-1 px-2.5 py-0.5 rounded-full bg-cyan-500/30 border border-cyan-300 text-[10px] font-black text-cyan-200 uppercase tracking-widest backdrop-blur-sm">
            MÜKEMMEL!
          </div>
        </motion.div>
      </div>

      {/* 5. VİDEO 1 ANA GEÇİŞ PORTALİ: GENİŞLEYEN GÖKKUŞAĞI NEON YILDIZI */}
      <motion.div
        initial={{ scale: 0, rotate: -180, opacity: 0 }}
        animate={{
          scale:
            phase === "intro"
              ? [0, 1.25, 1]
              : phase === "expanding"
              ? 3.2
              : phase === "reveal"
              ? 18
              : phase === "outro"
              ? 26
              : 0,
          rotate: phase === "expanding" ? 45 : phase === "reveal" ? 90 : 0,
          opacity: phase === "outro" ? 0 : 1,
        }}
        transition={{
          duration:
            phase === "intro"
              ? 0.55
              : phase === "expanding"
              ? 0.5
              : phase === "reveal"
              ? 0.55
              : 0.45,
          ease: phase === "reveal" ? "easeInOut" : "easeOut",
        }}
        className="relative z-20 flex items-center justify-center"
        style={{ transformOrigin: "center center" }}
      >
        {/* SVG Neon Gökkuşağı Yıldızı */}
        <svg
          viewBox="0 0 100 100"
          className="w-44 h-44 sm:w-56 sm:h-56 drop-shadow-[0_0_35px_rgba(251,191,36,0.95)]"
        >
          <defs>
            <linearGradient id="rainbowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ec4899" />
              <stop offset="20%" stopColor="#a855f7" />
              <stop offset="40%" stopColor="#3b82f6" />
              <stop offset="60%" stopColor="#06b6d4" />
              <stop offset="80%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
            <linearGradient id="goldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>

          {/* Dış Işıma Yıldızı */}
          <polygon
            points="50,2 62,34 98,34 68,56 79,90 50,70 21,90 32,56 2,34 38,34"
            fill="url(#rainbowGrad)"
            stroke="#ffffff"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* İç Altın Yıldız */}
          <polygon
            points="50,14 59,38 85,38 64,54 72,80 50,65 28,80 36,54 15,38 41,38"
            fill="url(#goldGrad)"
            stroke="#ffffff"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Merkez Yıldız Çekirdeği */}
          <circle cx="50" cy="50" r="9" fill="#ffffff" />
        </svg>
      </motion.div>

      {/* 6. KUTLAMA BAŞLIĞI & TEMA DÖNGÜSÜ BİLGİ KARTI */}
      <AnimatePresence>
        {(phase === "intro" || phase === "expanding") && (
          <motion.div
            initial={{ scale: 0.6, y: 50, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 1.15, y: -20, opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="absolute z-30 flex flex-col items-center pointer-events-none text-center px-4"
          >
            {/* Üst Taç İkonu */}
            <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-200 border-2 border-white shadow-[0_0_20px_rgba(251,191,36,0.9)] flex items-center justify-center text-amber-950 font-black mb-2 animate-bounce">
              <Star className="w-6 h-6 fill-amber-500 text-amber-900" />
            </div>

            {/* Büyük 3D Altın Başlık */}
            <h2
              className="text-3xl sm:text-4xl font-black tracking-wider uppercase text-transparent bg-clip-text bg-gradient-to-b from-white via-amber-200 to-yellow-500 drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]"
              style={{
                textShadow:
                  "0 0 25px rgba(251,191,36,0.8), 0 2px 4px rgba(0,0,0,0.9)",
              }}
            >
              MÜKEMMEL TEMİZLİK!
            </h2>

            {/* Bonus Puan Kapsülü */}
            <div className="mt-2 px-5 py-1.5 rounded-full bg-gradient-to-r from-amber-500/90 via-orange-500/90 to-yellow-500/90 border-2 border-white/90 shadow-[0_0_20px_rgba(245,158,11,0.7)] flex items-center gap-1.5 backdrop-blur-md">
              <Zap className="w-4 h-4 text-white fill-white animate-pulse" />
              <span className="text-white font-black text-sm sm:text-base tracking-wide drop-shadow-md">
                +{bonusPoints.toLocaleString("tr-TR")} TAHTA TEMİZLİĞİ
              </span>
            </div>

            {/* Gelecek Tema Bilgisi (Kullanıcı İsteği: Kendi içine geçilecek temaların sırası) */}
            <div className="mt-3 px-4 py-2 rounded-2xl bg-slate-900/90 border border-white/30 shadow-[0_8px_24px_rgba(0,0,0,0.7)] backdrop-blur-lg flex items-center gap-2.5">
              <span className="text-xl sm:text-2xl">{nextThemeInfo.icon}</span>
              <div className="text-left">
                <div className="text-[10px] font-black uppercase text-amber-300 tracking-wider">
                  SIRADAKİ TEMA YÜKLENİYOR
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-1">
                  <span>{nextThemeInfo.name}</span>
                  <span className="text-[10px] text-slate-300 font-normal">
                    ({nextThemeInfo.badge})
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 7. Yeni Temanın Parlak Açılış Rozeti (Reveal Fazı) */}
      <AnimatePresence>
        {phase === "reveal" && (
          <motion.div
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.2, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute z-40 flex flex-col items-center pointer-events-none text-center"
          >
            <div className="px-6 py-3 rounded-3xl bg-slate-950/85 border-2 border-white shadow-[0_0_35px_rgba(255,255,255,0.7)] backdrop-blur-xl flex items-center gap-3">
              <span className="text-3xl">{nextThemeInfo.icon}</span>
              <div className="text-left">
                <div className="text-[11px] font-black uppercase tracking-widest text-emerald-400">
                  TEMA DEĞİŞTİRİLDİ ✨
                </div>
                <div className="text-base sm:text-lg font-black text-white">
                  {nextThemeInfo.name}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StarPortalThemeTransitionOverlay;
