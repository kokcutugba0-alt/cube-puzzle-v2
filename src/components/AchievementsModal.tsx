import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, Trophy, Flame, Sparkles, CheckCircle2, Lock, Filter, Star, Crown, ChevronRight
} from "lucide-react";
import { 
  Achievement, ACHIEVEMENTS_LIST, PlayerStats, UnlockedAchievementData
} from "../utils/achievements";
import AchievementBadge from "./AchievementBadge";
import { audio } from "../utils/audio";

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: PlayerStats;
  unlockedMap: Record<string, UnlockedAchievementData>;
  onOpenMyBadges?: () => void;
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  isOpen,
  onClose,
  stats,
  unlockedMap,
  onOpenMyBadges,
}) => {
  const [activeFilter, setActiveFilter] = useState<"ALL" | "UNLOCKED" | "LOCKED">("UNLOCKED");
  const [inspectAchievement, setInspectAchievement] = useState<Achievement | null>(null);

  // Modal her açıldığında doğrudan kullanıcının kazandığı/aldığı rozetleri (UNLOCKED) göstersin
  useEffect(() => {
    if (isOpen) {
      setActiveFilter("UNLOCKED");
    }
  }, [isOpen]);

  const totalCount = ACHIEVEMENTS_LIST.length;
  const unlockedCount = ACHIEVEMENTS_LIST.filter(
    (ach) => Boolean(unlockedMap[ach.id] || ach.isUnlocked(stats))
  ).length;
  const progressPercent = Math.round((unlockedCount / totalCount) * 100);

  // Filter list (Sadece Kazanılan, Tümü, Kilitli)
  const filteredAchievements = ACHIEVEMENTS_LIST.filter((ach) => {
    const isUnlocked = Boolean(unlockedMap[ach.id] || ach.isUnlocked(stats));
    if (activeFilter === "UNLOCKED" && !isUnlocked) return false;
    if (activeFilter === "LOCKED" && isUnlocked) return false;
    return true;
  });

  const getFormattedDate = (timestamp?: number) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="achievements-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: "easeInOut" }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              audio.playClick();
              onClose();
            }
          }}
          className="absolute inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex flex-col items-center justify-center p-2.5 sm:p-4 select-none"
        >
          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="w-full max-w-[440px] h-full max-h-[92vh] flex flex-col bg-[#0b0c20]/95 border-2 border-amber-500/40 rounded-3xl shadow-[0_0_50px_rgba(245,158,11,0.35)] overflow-hidden relative"
          >
            {/* Header */}
            <div className="p-3.5 sm:p-4 pb-3 border-b border-amber-950/80 bg-gradient-to-b from-[#1c130b] via-[#150f1f] to-[#0b0c20] shrink-0 relative">
              {/* Close Button */}
              <button
                id="close-achievements-modal-btn"
                onClick={() => {
                  audio.playClick();
                  onClose();
                }}
                className="absolute top-3.5 right-3.5 w-8.5 h-8.5 rounded-full bg-slate-900/80 border border-slate-700/80 flex items-center justify-center text-slate-400 hover:text-white transition-all active:scale-90 cursor-pointer z-10"
                aria-label="Kapat"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-between pr-9">
                <div className="flex items-center space-x-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-b from-indigo-500 via-purple-600 to-indigo-800 border border-indigo-300/40 flex items-center justify-center shadow-[0_0_16px_rgba(99,102,241,0.5)]">
                    <Trophy className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-purple-200 to-white font-display uppercase tracking-wider leading-tight">
                      ROZET GÖREVLERİM
                    </h2>
                    <p className="text-[10px] sm:text-[11px] text-indigo-200/80 font-medium leading-tight">
                      Görevleri tamamla, özel madalya rozetlerini aç!
                    </p>
                  </div>
                </div>

                {onOpenMyBadges && (
                  <button
                    onClick={() => {
                      audio.playClick();
                      onClose();
                      onOpenMyBadges();
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-black text-[10px] sm:text-xs shadow-md shadow-amber-500/20 active:scale-95 transition-all flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <span>ROZETLERİM ➔</span>
                  </button>
                )}
              </div>

              {/* Overall Progress Bar */}
              <div className="mt-3 p-2 rounded-xl bg-slate-950/60 border border-amber-500/25 flex flex-col space-y-1">
                <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-black">
                  <span className="text-amber-300 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    Koleksiyon İlerlemesi
                  </span>
                  <span className="font-mono text-white">
                    {unlockedCount} / {totalCount} ({progressPercent}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.8)]"
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>
              </div>

              {/* Status Filter (Kazanılanlar / Tümü / Kilitliler) */}
              <div className="grid grid-cols-3 gap-1.5 mt-2.5">
                {[
                  { id: "UNLOCKED", label: `KAZANILAN (${unlockedCount})` },
                  { id: "ALL", label: `TÜMÜ (${totalCount})` },
                  { id: "LOCKED", label: `KİLİTLİ (${totalCount - unlockedCount})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      audio.playClick();
                      setActiveFilter(tab.id as any);
                    }}
                    className={`py-1.5 rounded-xl text-[10px] font-black uppercase transition-all cursor-pointer border ${
                      activeFilter === tab.id
                        ? "bg-amber-500/25 text-amber-200 border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.35)]"
                        : "bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Scrollable Badges List */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5 scrollbar-thin scrollbar-thumb-indigo-900/50">
              {/* Special Spotlight: Daily Streak Banner */}
              {(activeFilter === "ALL" || activeFilter === "UNLOCKED") && (
                <div className="p-3 rounded-2xl bg-gradient-to-r from-orange-950/60 via-amber-950/40 to-slate-900/80 border border-orange-500/40 shadow-md relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <div className="w-9 h-9 rounded-xl bg-orange-500/20 border border-orange-400/60 flex items-center justify-center shadow-[0_0_12px_rgba(249,115,22,0.4)]">
                        <Flame className="w-5 h-5 text-orange-400 fill-orange-400 animate-pulse" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <span className="text-[11px] sm:text-xs font-black text-orange-300 uppercase">
                            Günlük Seri:
                          </span>
                          <span className="text-xs sm:text-sm font-black font-mono text-white">
                            {stats.currentStreak} GÜN ÜST ÜSTE
                          </span>
                        </div>
                        <p className="text-[9.5px] text-slate-300 leading-tight">
                          {stats.currentStreak >= 5 
                            ? "🎉 Muhteşem! 5 günlük efsane rozetini kazandın!" 
                            : `5 gün rozetine kalan: ${Math.max(1, 5 - stats.currentStreak)} gün!`}
                        </p>
                      </div>
                    </div>
                    {/* Days Bubbles */}
                    <div className="flex items-center space-x-1">
                      {[1, 2, 3, 4, 5].map((day) => {
                        const isDone = stats.currentStreak >= day;
                        return (
                          <div
                            key={`streak-dot-${day}`}
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black border ${
                              isDone
                                ? "bg-orange-500 border-orange-300 text-white shadow-[0_0_8px_rgba(249,115,22,0.6)]"
                                : "bg-slate-900 border-slate-700 text-slate-500"
                            }`}
                          >
                            {isDone ? "✓" : day}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Achievements Cards */}
              {filteredAchievements.length === 0 ? (
                <div className="py-10 px-4 text-center text-slate-400 bg-slate-900/50 border border-slate-800 rounded-2xl flex flex-col items-center">
                  <Trophy className="w-10 h-10 text-amber-500/40 mb-2 animate-pulse" />
                  <p className="text-xs font-bold text-white mb-1">
                    {activeFilter === "UNLOCKED" ? "Henüz Kazanılmış Rozet Bulunmuyor" : "Bu filtreye uygun rozet bulunamadı."}
                  </p>
                  <p className="text-[10px] text-slate-400 max-w-xs mb-3">
                    {activeFilter === "UNLOCKED"
                      ? "Tahtada satır patlatıp serileri koruyarak ilk rozetlerini açabilirsin!"
                      : "Farklı bir kategori veya filtre seçebilirsin."}
                  </p>
                  {activeFilter === "UNLOCKED" && (
                    <button
                      onClick={() => {
                        audio.playClick();
                        setActiveFilter("ALL");
                      }}
                      className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-xs font-black hover:brightness-110 transition-all cursor-pointer shadow-md"
                    >
                      Tüm Rozetleri Gör ({totalCount})
                    </button>
                  )}
                </div>
              ) : (
                filteredAchievements.map((achievement) => {
                  const unlockedData = unlockedMap[achievement.id];
                  const isUnlocked = Boolean(unlockedData || achievement.isUnlocked(stats));
                  const progress = achievement.getProgress(stats);
                  const progressPct = Math.min(100, Math.round((progress / achievement.target) * 100));

                  return (
                    <motion.div
                      key={achievement.id}
                      onClick={() => {
                        audio.playClick();
                        setInspectAchievement(achievement);
                      }}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      className={`p-2.5 sm:p-3 rounded-2xl border transition-all cursor-pointer flex items-center space-x-3 relative overflow-hidden group ${
                        isUnlocked
                          ? "bg-gradient-to-r from-[#171530]/90 via-[#101228]/95 to-[#0e1022]/90 border-amber-500/40 shadow-[0_4px_16px_rgba(0,0,0,0.4)] hover:border-amber-400"
                          : "bg-[#0c0d1c]/80 border-slate-800/80 opacity-85 hover:border-slate-700"
                      }`}
                    >
                      {/* Left: Visual SVG Badge */}
                      <div className="shrink-0">
                        <AchievementBadge
                          iconName={achievement.iconName}
                          tier={achievement.tier}
                          isUnlocked={isUnlocked}
                          size="sm"
                        />
                      </div>

                      {/* Middle: Content & Progress */}
                      <div className="flex-1 min-w-0 pr-1">
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <h3 className={`text-xs sm:text-sm font-black truncate leading-tight ${
                            isUnlocked ? "text-white" : "text-slate-300"
                          }`}>
                            {achievement.title}
                          </h3>
                          <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded border leading-none shrink-0 ${
                            achievement.tier === "COSMIC" ? "bg-purple-950 text-purple-300 border-purple-500/50" :
                            achievement.tier === "DIAMOND" ? "bg-sky-950 text-sky-300 border-sky-400/50" :
                            achievement.tier === "GOLD" ? "bg-amber-950 text-amber-300 border-amber-500/50" :
                            achievement.tier === "SILVER" ? "bg-slate-800 text-slate-200 border-slate-400/50" :
                            "bg-orange-950 text-orange-300 border-orange-600/50"
                          }`}>
                            {achievement.tier}
                          </span>
                        </div>

                        <p className="text-[10px] text-slate-400 leading-snug line-clamp-1 mb-1.5">
                          {achievement.description}
                        </p>

                        {/* Progress Bar & Value */}
                        <div className="flex items-center space-x-2">
                          <div className="flex-1 h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                isUnlocked
                                  ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                                  : "bg-gradient-to-r from-indigo-500 to-sky-400"
                              }`}
                              style={{ width: `${progressPct}%` }}
                            />
                          </div>
                          <span className="text-[9px] font-mono font-bold text-slate-300 shrink-0">
                            {progress} / {achievement.target} {achievement.unit}
                          </span>
                        </div>

                        {/* Unlocked Date or Status */}
                        {isUnlocked && unlockedData && (
                          <div className="flex items-center space-x-1 mt-1 text-[9px] font-bold text-emerald-400">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            <span>Kazanıldı: {getFormattedDate(unlockedData.unlockedAt)}</span>
                          </div>
                        )}
                      </div>

                      {/* Right: Arrow */}
                      <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-300 transition-colors shrink-0" />
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Footer Summary */}
            <div className="p-3 border-t border-indigo-950/80 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400">
              <span className="text-[10px] sm:text-xs font-mono">
                Toplam Hat: <strong className="text-white">{stats.totalLinesCleared}</strong>
              </span>
              <span className="text-[10px] sm:text-xs font-mono">
                En Yüksek Seri: <strong className="text-orange-400">{stats.maxStreak} Gün</strong>
              </span>
              <button
                onClick={() => {
                  audio.playClick();
                  onClose();
                }}
                className="px-3 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs active:scale-95 transition-all cursor-pointer"
              >
                Tamam
              </button>
            </div>
          </motion.div>

          {/* Inspect Badge Modal Overlay */}
          <AnimatePresence>
            {inspectAchievement && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setInspectAchievement(null)}
                className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-60 flex items-center justify-center p-4"
              >
                <motion.div
                  initial={{ scale: 0.8, y: 15 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.8, y: 15 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-[320px] bg-gradient-to-b from-[#1b193d] via-[#101229] to-[#090a16] border-2 border-amber-400/60 rounded-3xl p-5 shadow-[0_0_40px_rgba(245,158,11,0.5)] flex flex-col items-center text-center relative"
                >
                  <button
                    onClick={() => setInspectAchievement(null)}
                    className="absolute top-3 right-3 w-7 h-7 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>

                  <div className="my-2">
                    <AchievementBadge
                      iconName={inspectAchievement.iconName}
                      tier={inspectAchievement.tier}
                      isUnlocked={Boolean(unlockedMap[inspectAchievement.id])}
                      size="xl"
                      showTierTag={true}
                    />
                  </div>

                  <h3 className="text-base sm:text-lg font-black text-white mt-2 font-display">
                    {inspectAchievement.title}
                  </h3>

                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    {inspectAchievement.description}
                  </p>

                  <div className="w-full mt-4 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col space-y-1">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-slate-400">İlerleme:</span>
                      <span className="font-mono text-amber-300">
                        {inspectAchievement.getProgress(stats)} / {inspectAchievement.target} {inspectAchievement.unit}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 rounded-full"
                        style={{
                          width: `${Math.min(100, Math.round((inspectAchievement.getProgress(stats) / inspectAchievement.target) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>

                  {unlockedMap[inspectAchievement.id] ? (
                    <div className="mt-3 text-xs font-bold text-emerald-400 flex items-center space-x-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Bu rozet açıldı!</span>
                    </div>
                  ) : (
                    <div className="mt-3 text-xs font-bold text-amber-400/90 flex items-center space-x-1">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Kazanmak için görevi tamamla</span>
                    </div>
                  )}

                  <button
                    onClick={() => setInspectAchievement(null)}
                    className="w-full mt-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs uppercase tracking-wider active:scale-95 transition-all shadow-md cursor-pointer"
                  >
                    Kapat
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AchievementsModal;
