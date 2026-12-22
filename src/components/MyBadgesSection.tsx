import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Trophy,
  Flame,
  Zap,
  Star,
  Crown,
  Shield,
  Layers,
  Sparkles,
  Lock,
  CheckCircle2,
  X,
  ChevronDown,
  ChevronUp,
  Award
} from "lucide-react";
import { PlayerStats } from "../utils/achievements";
import { audio } from "../utils/audio";

export interface ColorBadge {
  id: string;
  badgeName: string;
  missionName: string; // "Hangi rozet görevinin rozeti olduğu"
  missionDesc: string;
  category: string;
  colorName: string;
  colorHex: string;
  gradientBg: string;
  borderColor: string;
  glowColor: string;
  icon: "layers" | "flame" | "trophy" | "zap" | "crown" | "shield" | "sparkles" | "star" | "award";
  target: number;
  unit: string;
  checkUnlocked: (stats: PlayerStats, unlockedMap: Record<string, any>) => boolean;
  getProgress: (stats: PlayerStats) => number;
}

export const COLOR_BADGES_LIST: ColorBadge[] = [
  {
    id: "badge_lines",
    badgeName: "Safir Hat Nişanı",
    missionName: "Hat Temizleme Görevi",
    missionDesc: "Toplam 50 satır veya sütun temizleyerek tahtayı ustaca kontrol et.",
    category: "HATLAR",
    colorName: "Safir Buz Mavisi",
    colorHex: "#0284c7",
    gradientBg: "from-sky-400 via-blue-500 to-indigo-600",
    borderColor: "border-sky-400",
    glowColor: "rgba(56, 189, 248, 0.6)",
    icon: "layers",
    target: 50,
    unit: "Hat",
    checkUnlocked: (s, u) => s.totalLinesCleared >= 50 || Boolean(u["lines_50"]) || Boolean(u["lines_100"]),
    getProgress: (s) => Math.min(s.totalLinesCleared, 50),
  },
  {
    id: "badge_streak",
    badgeName: "Kor Ateş Rozeti",
    missionName: "Günlük Seri Görevi",
    missionDesc: "Oyuna 5 gün üst üste kesintisiz girip blok patlat.",
    category: "SERİ",
    colorName: "Kor Alev Turuncusu",
    colorHex: "#ea580c",
    gradientBg: "from-amber-400 via-orange-500 to-rose-600",
    borderColor: "border-orange-400",
    glowColor: "rgba(249, 115, 22, 0.65)",
    icon: "flame",
    target: 5,
    unit: "Gün",
    checkUnlocked: (s, u) => s.currentStreak >= 5 || Boolean(u["streak_5"]),
    getProgress: (s) => Math.min(s.currentStreak, 5),
  },
  {
    id: "badge_score",
    badgeName: "İmparatorluk Altın Rozeti",
    missionName: "Skor Zirvesi Görevi",
    missionDesc: "Tek bir oyunda 5.000 puan barajını aş.",
    category: "SKOR",
    colorName: "Güneş Altını",
    colorHex: "#eab308",
    gradientBg: "from-yellow-300 via-amber-400 to-yellow-600",
    borderColor: "border-yellow-400",
    glowColor: "rgba(234, 179, 8, 0.7)",
    icon: "trophy",
    target: 5000,
    unit: "Puan",
    checkUnlocked: (s, u) => s.highestScore >= 5000 || Boolean(u["score_5000"]) || Boolean(u["score_10000"]),
    getProgress: (s) => Math.min(s.highestScore, 5000),
  },
  {
    id: "badge_combo",
    badgeName: "Yıldırım Zümrüt Rozeti",
    missionName: "Kombo Zinciri Görevi",
    missionDesc: "Arka arkaya kesintisiz 4x kombo patlaması gerçekleştir.",
    category: "KOMBO",
    colorName: "Zümrüt Yeşili",
    colorHex: "#10b981",
    gradientBg: "from-emerald-400 via-teal-500 to-green-600",
    borderColor: "border-emerald-400",
    glowColor: "rgba(16, 185, 129, 0.65)",
    icon: "zap",
    target: 4,
    unit: "x Kombo",
    checkUnlocked: (s, u) => s.maxCombo >= 4 || Boolean(u["combo_4"]) || Boolean(u["combo_5"]),
    getProgress: (s) => Math.min(s.maxCombo, 4),
  },
  {
    id: "badge_all_clear",
    badgeName: "Kozmik Ametist Rozeti",
    missionName: "Tahta Temizleme (All Clear) Görevi",
    missionDesc: "Tahtadaki tüm blokları patlatıp kusursuz boş zemin elde et.",
    category: "ÖZEL",
    colorName: "Kraliyet Ametisti",
    colorHex: "#a855f7",
    gradientBg: "from-purple-400 via-fuchsia-500 to-indigo-600",
    borderColor: "border-purple-400",
    glowColor: "rgba(168, 85, 247, 0.7)",
    icon: "crown",
    target: 1,
    unit: "Kez",
    checkUnlocked: (s, u) => s.allClearCount >= 1 || Boolean(u["special_all_clear"]),
    getProgress: (s) => Math.min(s.allClearCount, 1),
  },
  {
    id: "badge_frozen",
    badgeName: "Kutup Buzul Rozeti",
    missionName: "Buz Dünyası Eritme Görevi",
    missionDesc: "Buz dünyasında toplam 10 adet buz bloğunu erit.",
    category: "BUZ",
    colorName: "Kutup Camgöbeği",
    colorHex: "#06b6d4",
    gradientBg: "from-cyan-300 via-sky-400 to-teal-500",
    borderColor: "border-cyan-400",
    glowColor: "rgba(6, 182, 212, 0.65)",
    icon: "shield",
    target: 10,
    unit: "Buz",
    checkUnlocked: (s, u) => s.iceCellsMelted >= 10 || Boolean(u["special_frozen_10"]),
    getProgress: (s) => Math.min(s.iceCellsMelted, 10),
  },
  {
    id: "badge_multi",
    badgeName: "Yakut Süpernova Rozeti",
    missionName: "Çoklu Patlama Görevi",
    missionDesc: "Tek bir hamlede aynı anda en az 3 satır veya sütun patlat.",
    category: "PATLAMA",
    colorName: "Yakut Kırmızısı",
    colorHex: "#e11d48",
    gradientBg: "from-rose-400 via-red-500 to-pink-600",
    borderColor: "border-rose-400",
    glowColor: "rgba(225, 29, 72, 0.7)",
    icon: "sparkles",
    target: 3,
    unit: "Hat",
    checkUnlocked: (s) => s.maxMultiClear >= 3,
    getProgress: (s) => Math.min(s.maxMultiClear, 3),
  },
  {
    id: "badge_builder",
    badgeName: "Kehribar Mimar Rozeti",
    missionName: "Blok Yerleştirme Görevi",
    missionDesc: "Tahtaya toplam 50 blok parçası yerleştirerek ustalaş.",
    category: "İNŞA",
    colorName: "Kehribar Zirkon",
    colorHex: "#d97706",
    gradientBg: "from-amber-300 via-amber-500 to-yellow-600",
    borderColor: "border-amber-400",
    glowColor: "rgba(217, 119, 6, 0.65)",
    icon: "award",
    target: 50,
    unit: "Blok",
    checkUnlocked: (s) => s.totalBlocksPlaced >= 50,
    getProgress: (s) => Math.min(s.totalBlocksPlaced, 50),
  },
];

interface MyBadgesSectionProps {
  stats: PlayerStats;
  unlockedMap: Record<string, any>;
}

export const MyBadgesSection: React.FC<MyBadgesSectionProps> = ({ stats, unlockedMap }) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [inspectBadge, setInspectBadge] = useState<ColorBadge | null>(null);

  const renderBadgeIcon = (icon: ColorBadge["icon"], isUnlocked: boolean) => {
    const iconClass = "w-5 h-5 transition-transform drop-shadow";
    if (!isUnlocked) {
      return <Lock className="w-4 h-4 text-slate-500" />;
    }
    switch (icon) {
      case "layers":
        return <Layers className={iconClass} />;
      case "flame":
        return <Flame className={iconClass} />;
      case "trophy":
        return <Trophy className={iconClass} />;
      case "zap":
        return <Zap className={iconClass} />;
      case "crown":
        return <Crown className={iconClass} />;
      case "shield":
        return <Shield className={iconClass} />;
      case "sparkles":
        return <Sparkles className={iconClass} />;
      case "star":
        return <Star className={iconClass} />;
      case "award":
      default:
        return <Award className={iconClass} />;
    }
  };

  const unlockedCount = COLOR_BADGES_LIST.filter((b) => b.checkUnlocked(stats, unlockedMap)).length;

  return (
    <div className="flex flex-col p-3.5 bg-gradient-to-b from-slate-900/80 via-slate-950/90 to-slate-900/80 border border-slate-800/80 rounded-2xl shadow-lg relative overflow-hidden">
      {/* Header / Toggle Button */}
      <div className="flex items-center justify-between">
        <div className="text-left flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 p-0.5 shadow-[0_0_12px_rgba(245,158,11,0.4)] flex items-center justify-center">
            <Trophy className="w-4 h-4 text-white" />
          </div>
          <div>
            <h4 className="text-sm font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 uppercase tracking-wide flex items-center gap-1.5">
              <span>Rozetlerim</span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
                {unlockedCount}/{COLOR_BADGES_LIST.length}
              </span>
            </h4>
            <p className="text-[11px] text-slate-400">
              Kazanılan farklı renkli rozetler ve ait olduğu görevler
            </p>
          </div>
        </div>

        {/* Tıklayınca Açılan/Kapanan 'Rozetlerim' Tuşu (Kullanıcı İsteği) */}
        <button
          type="button"
          id="toggle-my-badges-btn"
          onClick={() => {
            audio.playClick();
            setIsExpanded(!isExpanded);
          }}
          className={`px-3.5 py-2 rounded-xl font-black text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-md active:scale-95 ${
            isExpanded
              ? "bg-gradient-to-r from-amber-400 to-yellow-500 text-amber-950 shadow-[0_0_14px_rgba(251,191,36,0.5)] border border-amber-300"
              : "bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 border border-amber-500/30"
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>ROZETLERİM</span>
          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Altında açılan Farklı Renkli Rozetler Bölümü */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: "easeInOut" }}
            className="overflow-hidden mt-3 pt-3 border-t border-slate-800/80"
          >
            <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1 custom-scrollbar" style={{ scrollbarWidth: "thin" }}>
              {COLOR_BADGES_LIST.map((badge) => {
                const isUnlocked = badge.checkUnlocked(stats, unlockedMap);
                const progress = badge.getProgress(stats);
                const progressPct = Math.min(100, Math.round((progress / badge.target) * 100));

                return (
                  <div
                    key={badge.id}
                    onClick={() => {
                      audio.playClick();
                      setInspectBadge(badge);
                    }}
                    className={`p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between text-left relative overflow-hidden group active:scale-98 ${
                      isUnlocked
                        ? `bg-slate-950/80 ${badge.borderColor} shadow-[0_2px_12px_rgba(0,0,0,0.5)] hover:brightness-110`
                        : "bg-slate-950/40 border-slate-900 opacity-65 hover:opacity-85 hover:border-slate-800"
                    }`}
                  >
                    {/* Üst Kısım: Renkli Rozet Madalyonu & İkon */}
                    <div className="flex items-center gap-2 mb-1.5">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border relative shadow-md ${
                          isUnlocked
                            ? `bg-gradient-to-tr ${badge.gradientBg} border-white/60 text-white shadow-[0_0_12px_${badge.glowColor}]`
                            : "bg-slate-900 border-slate-800 text-slate-500"
                        }`}
                      >
                        {renderBadgeIcon(badge.icon, isUnlocked)}
                        {isUnlocked && (
                          <div className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow">
                            <CheckCircle2 className="w-2.5 h-2.5 stroke-[3]" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <h5 className={`text-xs font-black truncate leading-tight ${
                          isUnlocked ? "text-white" : "text-slate-400"
                        }`}>
                          {badge.badgeName}
                        </h5>
                        <span className={`text-[9px] font-bold px-1 py-0.2 rounded inline-block mt-0.5 ${
                          isUnlocked ? "bg-white/10 text-slate-200" : "bg-slate-900 text-slate-500"
                        }`}>
                          {badge.colorName}
                        </span>
                      </div>
                    </div>

                    {/* Hangi Rozet Görevinin Rozeti Olduğu Bilgisi */}
                    <div className="mt-1 pt-1.5 border-t border-slate-800/60">
                      <p className="text-[9px] font-mono text-slate-400 uppercase tracking-tight">
                        Ait Olduğu Görev:
                      </p>
                      <p className={`text-[10px] font-bold truncate leading-tight ${
                        isUnlocked ? "text-amber-300" : "text-slate-500"
                      }`}>
                        {badge.missionName}
                      </p>
                    </div>

                    {/* İlerleme Çubuğu */}
                    <div className="w-full mt-1.5 flex items-center gap-1.5">
                      <div className="flex-1 h-1 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                        <div
                          className={`h-full rounded-full ${
                            isUnlocked ? `bg-gradient-to-r ${badge.gradientBg}` : "bg-slate-700"
                          }`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <span className="text-[8.5px] font-mono font-bold text-slate-400 shrink-0">
                        {isUnlocked ? "✓" : `${progress}/${badge.target}`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rozet Detay İnceleme Kartı Pop-up */}
      <AnimatePresence>
        {inspectBadge && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInspectBadge(null)}
            className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-60 flex items-center justify-center p-4 select-none"
          >
            <motion.div
              initial={{ scale: 0.85, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[320px] bg-gradient-to-b from-[#181534] via-[#101228] to-[#0a0a16] border-2 border-amber-400/60 rounded-3xl p-5 shadow-[0_0_40px_rgba(245,158,11,0.4)] flex flex-col items-center text-center relative"
            >
              <button
                onClick={() => {
                  audio.playClick();
                  setInspectBadge(null);
                }}
                className="absolute top-3 right-3 w-7 h-7 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              {/* Büyük Renkli Rozet Madalyonu */}
              {(() => {
                const isUnlocked = inspectBadge.checkUnlocked(stats, unlockedMap);
                return (
                  <div className="my-2">
                    <div
                      className={`w-20 h-20 rounded-3xl flex items-center justify-center border-2 relative shadow-xl ${
                        isUnlocked
                          ? `bg-gradient-to-tr ${inspectBadge.gradientBg} border-white/80 text-white shadow-[0_0_25px_${inspectBadge.glowColor}] animate-bounce`
                          : "bg-slate-900 border-slate-700 text-slate-500"
                      }`}
                    >
                      <div className="scale-150">
                        {renderBadgeIcon(inspectBadge.icon, isUnlocked)}
                      </div>
                    </div>
                  </div>
                );
              })()}

              <h3 className="text-base font-black text-white font-display mt-1">
                {inspectBadge.badgeName}
              </h3>

              <span className="text-[10px] font-bold text-amber-300 bg-amber-950/60 border border-amber-500/40 px-2 py-0.5 rounded-full mt-1">
                Renk: {inspectBadge.colorName}
              </span>

              {/* Hangi Rozet Görevinin Rozeti Olduğu */}
              <div className="w-full mt-3 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-left">
                <span className="text-[9.5px] font-mono text-slate-400 uppercase tracking-wider block">
                  Ait Olduğu Görev:
                </span>
                <span className="text-xs font-black text-amber-300 mt-0.5 block">
                  {inspectBadge.missionName}
                </span>
                <p className="text-[10.5px] text-slate-300 mt-1 leading-snug">
                  {inspectBadge.missionDesc}
                </p>
              </div>

              {/* İlerleme Bilgisi */}
              <div className="w-full mt-2.5 p-2 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs font-bold">
                <span className="text-slate-400">Hedef:</span>
                <span className="font-mono text-white">
                  {inspectBadge.getProgress(stats)} / {inspectBadge.target} {inspectBadge.unit}
                </span>
              </div>

              {inspectBadge.checkUnlocked(stats, unlockedMap) ? (
                <div className="mt-3 text-xs font-bold text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Rozet Başarıyla Kazanıldı!</span>
                </div>
              ) : (
                <div className="mt-3 text-xs font-bold text-amber-400/90 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Kazanmak için görevi tamamla</span>
                </div>
              )}

              <button
                onClick={() => {
                  audio.playClick();
                  setInspectBadge(null);
                }}
                className="w-full mt-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs uppercase tracking-wider active:scale-95 transition-all shadow-md cursor-pointer"
              >
                KAPAT
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MyBadgesSection;
