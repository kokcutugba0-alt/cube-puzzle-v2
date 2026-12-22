import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Trophy, X, Lock, CheckCircle2 } from "lucide-react";
import { PlayerStats, ACHIEVEMENTS_LIST } from "../utils/achievements";
import { RibbonRosetteBadge } from "./RibbonRosetteBadge";
import { audio } from "../utils/audio";

interface MyBadgesModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: PlayerStats;
  unlockedMap: Record<string, any>;
}

export interface CollectionBadgeItem {
  id: string;
  title: string;
  missionName: string;
  description: string;
  colorKey: string;
  iconName: string;
  target: number;
  unit: string;
  isUnlocked: boolean;
  progress: number;
  unlockedAt?: number;
}

// 26 Başarım için zengin ve canlı kurdeleli rozet temaları (AchievementsModal ile 1:1 uyumlu)
const BADGE_VISUAL_STYLES: Record<string, { color: string; icon: string }> = {
  // 1. SATIR TEMİZLEME (LINES)
  lines_10: { color: "blue", icon: "shield" },
  lines_50: { color: "emerald", icon: "shield" },
  lines_100: { color: "gold_shield", icon: "shield" },
  lines_250: { color: "red", icon: "shield" },
  lines_500: { color: "red", icon: "crown" },

  // 2. GÜNLÜK SERİ (STREAK)
  streak_1: { color: "purple_neon", icon: "star" },
  streak_3: { color: "emerald", icon: "crown" },
  streak_5: { color: "gold", icon: "star" },
  streak_7: { color: "red", icon: "star" },
  streak_14: { color: "cyan", icon: "crown" },

  // 3. SKOR REKORLARI (SCORE)
  score_1000: { color: "gold", icon: "aplus" },
  score_5000: { color: "cyan", icon: "shield" },
  score_10000: { color: "blue", icon: "crown" },
  score_25000: { color: "violet", icon: "star" },
  score_50000: { color: "purple_neon", icon: "crown" },

  // 4. KOMBO & ÇOKLU PATLAMA (COMBO)
  combo_2: { color: "violet", icon: "crown" },
  combo_3: { color: "gold", icon: "rocket" },
  combo_4: { color: "gold", icon: "lightbulb" },
  combo_5: { color: "cyan", icon: "rocket" },
  multi_3: { color: "emerald", icon: "rocket" },
  multi_4: { color: "purple_neon", icon: "sparkles" },

  // 5. ÖZEL VE MOD BAŞARILARI (SPECIAL)
  blocks_100: { color: "gold", icon: "aplus" },
  blocks_500: { color: "gold", icon: "lightbulb" },
  all_clear_1: { color: "red", icon: "star" },
  boss_slayer: { color: "gold_shield", icon: "crown" },
  ice_melter: { color: "emerald", icon: "shield-check" },
};

export const MyBadgesModal: React.FC<MyBadgesModalProps> = ({
  isOpen,
  onClose,
  stats,
  unlockedMap,
}) => {
  const [inspectBadge, setInspectBadge] = useState<CollectionBadgeItem | null>(null);

  // ESC tuşu ile kapatma
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (inspectBadge) {
          setInspectBadge(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, inspectBadge, onClose]);

  // Rozet Görevleri ile 1:1 senkronize tam 26 adet rozet
  const badgesData: CollectionBadgeItem[] = useMemo(() => {
    return ACHIEVEMENTS_LIST.map((ach) => {
      const record = unlockedMap[ach.id];
      const isUnlocked = Boolean(record || ach.isUnlocked(stats));
      const progress = ach.getProgress(stats);
      const style = BADGE_VISUAL_STYLES[ach.id] || { color: "gold", icon: "star" };

      return {
        id: ach.id,
        title: ach.title,
        missionName: `${ach.title} Görevi`,
        description: ach.description,
        colorKey: isUnlocked ? style.color : "locked",
        iconName: isUnlocked ? style.icon : "lock",
        target: ach.target,
        unit: ach.unit,
        isUnlocked,
        progress,
        unlockedAt: record?.unlockedAt,
      };
    });
  }, [stats, unlockedMap]);

  // Açılan rozet sayısı (26 üzerinden hesaplanır)
  const totalCount = ACHIEVEMENTS_LIST.length; // 26
  const unlockedCount = useMemo(() => {
    return badgesData.filter((b) => b.isUnlocked).length;
  }, [badgesData]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="my-badges-modal-backdrop"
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
          {/* Görevlerin açılma şekli gibi animasyonlu kart (opacity 0, scale 0.9, y 24 -> normal) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 24 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="w-full max-w-[430px] h-full max-h-[92vh] flex flex-col bg-gradient-to-b from-[#0c1228] via-[#070b1a] to-[#040610] border-2 border-indigo-900/60 rounded-3xl shadow-[0_0_60px_rgba(3,7,18,0.95)] overflow-hidden relative"
          >
            {/* Çok hafif koyu mavi/mor derinlik halesi */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-36 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-96 h-40 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

            {/* ============================================================ */}
            {/* 1. ÜST BAŞLIK ALANI                                          */}
            {/* ============================================================ */}
            <div className="pt-3.5 pb-2.5 px-4 sm:px-5 flex items-center justify-between shrink-0 border-b border-indigo-950/80 relative z-10 bg-[#080d22]/95 backdrop-blur-md">
              <div className="flex items-center gap-3">
                {/* Sol: Şarap Kırmızısı / Fuşya Degrade Kupa Butonu */}
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#ea1e54] via-[#c21445] to-[#8c082e] p-0.5 shadow-[0_0_18px_rgba(234,30,84,0.45)] border border-pink-400/40 flex items-center justify-center shrink-0">
                  <Trophy className="w-5 h-5 text-white fill-white/20" />
                </div>

                {/* Başlık ve 26 Rozet Sayacı: Örn. 19/26 */}
                <div className="flex flex-col text-left">
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-black text-white uppercase tracking-wider font-display drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]">
                      ROZETLERİM
                    </h1>
                    {/* 26 Üzerinden Sayaç Kapsülü */}
                    <span className="px-2.5 py-0.5 rounded-full bg-[#3b172a] border border-[#6b263b] text-xs font-mono font-black text-[#f87171] shadow-inner">
                      {unlockedCount}/{totalCount}
                    </span>
                  </div>
                  <p className="text-xs text-blue-100/75 mt-0.5 font-medium leading-none">
                    Tüm açılan ve kilitli başarı rozetleri koleksiyonu
                  </p>
                </div>
              </div>

              {/* Sağ: Mavi Dairesel Kapatma (X) Butonu */}
              <button
                onClick={() => {
                  audio.playClick();
                  onClose();
                }}
                className="w-9 h-9 rounded-full bg-[#1e3373] hover:bg-[#284396] text-white flex items-center justify-center active:scale-95 transition-all cursor-pointer border border-[#3956b3] shadow-md shrink-0"
                aria-label="Kapat"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            {/* ============================================================ */}
            {/* 2. TAM 26 ADET BÜYÜK ROZET IZGARASI (4 SÜTUN)                 */}
            {/* ============================================================ */}
            <div className="flex-1 overflow-y-auto px-2 sm:px-3 py-3 scrollbar-thin scrollbar-thumb-blue-900/50 flex flex-col items-center relative z-10">
              <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5 place-items-center w-full max-w-[420px] my-auto py-2">
                {badgesData.map((badge) => {
                  return (
                    <motion.button
                      key={badge.id}
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.92 }}
                      onClick={() => {
                        audio.playClick();
                        setInspectBadge(badge);
                      }}
                      className="relative flex flex-col items-center justify-center p-0 cursor-pointer focus:outline-none transition-transform"
                      aria-label={badge.title}
                    >
                      <RibbonRosetteBadge
                        isUnlocked={badge.isUnlocked}
                        colorKey={badge.colorKey}
                        iconName={badge.iconName}
                        size="sm"
                        showQuestionMark={true}
                      />
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Alt hafif bilgi ipucu */}
            <div className="py-2.5 text-center text-xs text-indigo-200/70 font-medium shrink-0 border-t border-indigo-950/80 bg-[#060a18]/95">
              Detayları ve görev hedeflerini görmek için rozete dokunun
            </div>
          </motion.div>

          {/* ============================================================== */}
          {/* ROZET DETAY İNCELEME POPUP'I                                   */}
          {/* ============================================================== */}
          <AnimatePresence>
            {inspectBadge && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setInspectBadge(null)}
                className="fixed inset-0 bg-black/80 backdrop-blur-md z-60 flex items-center justify-center p-4"
              >
                <motion.div
                  initial={{ scale: 0.88, y: 15 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.88, y: 15 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-[340px] bg-gradient-to-b from-[#182a63] via-[#111f4d] to-[#0a1438] border-2 border-blue-400/60 rounded-3xl p-5 shadow-[0_0_65px_rgba(59,130,246,0.5)] flex flex-col items-center text-center relative"
                >
                  <button
                    onClick={() => setInspectBadge(null)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#1e3475] hover:bg-[#274499] text-white flex items-center justify-center active:scale-95 transition-all cursor-pointer border border-blue-300/40"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  {/* Rozet Medalyonu: Kilitlilerde aynı fırfırlı kurdeleli şekil ve BEYAZ '?' */}
                  <div className="my-2">
                    <RibbonRosetteBadge
                      isUnlocked={inspectBadge.isUnlocked}
                      colorKey={inspectBadge.colorKey}
                      iconName={inspectBadge.iconName}
                      size="md"
                      showQuestionMark={true}
                    />
                  </div>

                  {/* Rozet Başlığı */}
                  <h3 className="text-base font-black text-white mt-1">
                    {inspectBadge.title}
                  </h3>

                  {/* Ait Olduğu Görev */}
                  <div className="mt-1 px-3 py-1 rounded-full bg-blue-950/80 border border-blue-400/40 text-[10px] font-bold text-amber-300">
                    {inspectBadge.missionName}
                  </div>

                  {/* Açıklama */}
                  <p className="text-xs text-blue-100/90 mt-2 leading-relaxed">
                    {inspectBadge.description}
                  </p>

                  {/* Durum & İlerleme */}
                  <div className="mt-3.5 w-full p-2.5 rounded-xl bg-[#0d173d]/90 border border-blue-800/60 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-blue-200/70">İlerleme:</span>
                      <span className="font-mono text-white">
                        {inspectBadge.progress} / {inspectBadge.target} {inspectBadge.unit}
                      </span>
                    </div>

                    <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-blue-900/60">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-400 to-yellow-300"
                        style={{
                          width: `${Math.min(100, Math.round((inspectBadge.progress / inspectBadge.target) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Durum Butonu: Kilitli rozette ASLA 'Rozet Açıldı' yazmaz! */}
                  <div className="mt-4 w-full">
                    {inspectBadge.isUnlocked ? (
                      <div className="w-full py-2.5 rounded-xl bg-emerald-600/90 border border-emerald-400 text-xs font-black text-white uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/30">
                        <CheckCircle2 className="w-4 h-4 text-emerald-200 stroke-[3]" />
                        <span>Rozet Açıldı!</span>
                      </div>
                    ) : (
                      <div className="w-full py-2.5 rounded-xl bg-[#131d3f] border border-[#2d4080] text-xs font-bold text-slate-300 flex items-center justify-center gap-2 shadow-inner">
                        <Lock className="w-4 h-4 text-amber-400" />
                        <span className="text-amber-200/90 font-semibold">Kilitli • Görevi Tamamlayarak Aç</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MyBadgesModal;
