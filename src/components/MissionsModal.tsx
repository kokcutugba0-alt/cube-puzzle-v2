import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Lock, CheckCircle2, Play, Trophy, Sparkles, Star } from "lucide-react";
import { GameMission, GAME_MISSIONS, getUnlockedMissionId, getCompletedMissionIds, MissionTier } from "../utils/missions";
import { audio } from "../utils/audio";

interface MissionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMission: (mission: GameMission) => void;
  currentActiveMissionId?: number | null;
}

export const MissionsModal: React.FC<MissionsModalProps> = ({
  isOpen,
  onClose,
  onSelectMission,
  currentActiveMissionId,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const activeNodeRef = useRef<HTMLDivElement>(null);
  const [activeTierTab, setActiveTierTab] = useState<MissionTier>("EASY");
  const [inspectMission, setInspectMission] = useState<GameMission | null>(null);

  const unlockedId = getUnlockedMissionId();
  const completedIds = new Set(getCompletedMissionIds());
  const completedCount = completedIds.size;
  const progressPercent = Math.round((completedCount / GAME_MISSIONS.length) * 100);

  // Modal açıldığında kullanıcının mevcut aktif görevine göre ilgili sekmeyi ve scroll'u ayarla
  useEffect(() => {
    if (isOpen) {
      if (unlockedId <= 25) {
        setActiveTierTab("EASY");
      } else if (unlockedId <= 75) {
        setActiveTierTab("MEDIUM");
      } else {
        setActiveTierTab("HARD");
      }

      const timer = setTimeout(() => {
        if (activeNodeRef.current && scrollContainerRef.current) {
          activeNodeRef.current.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
      }, 260);

      return () => clearTimeout(timer);
    }
  }, [isOpen, unlockedId]);

  const scrollToTier = (tier: MissionTier) => {
    audio.playClick();
    setActiveTierTab(tier);
    let targetId = 1;
    if (tier === "MEDIUM") targetId = 26;
    if (tier === "HARD") targetId = 76;

    const el = document.getElementById(`mission-node-${targetId}`);
    if (el && scrollContainerRef.current) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="missions-modal-backdrop"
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
          {/* Açılış ve Kapanış: Açılırken nasıl geldiyse (opacity 0, scale 0.9, y 24 -> normal), kapanırken TAM TERSİ/ZIDDI şekilde (normal -> opacity 0, scale 0.9, y 24) kapanır */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 24 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="w-full max-w-[430px] h-full max-h-[92vh] flex flex-col bg-[#0b0c20]/95 border-2 border-indigo-500/40 rounded-3xl shadow-[0_0_45px_rgba(99,102,241,0.35)] overflow-hidden relative"
          >
            {/* Header */}
            <div className="p-4 sm:p-4.5 pb-2.5 border-b border-indigo-950/80 bg-gradient-to-b from-[#131438] to-[#0b0c20] shrink-0 relative">
              {/* Close Button */}
              <button
                id="close-missions-modal-btn"
                onClick={() => {
                  audio.playClick();
                  onClose();
                }}
                className="absolute top-3.5 right-3.5 w-8.5 h-8.5 rounded-full bg-slate-900/80 border border-slate-700/80 flex items-center justify-center text-slate-400 hover:text-white transition-all active:scale-90 cursor-pointer"
                title="Kapat"
              >
                <X className="w-4.5 h-4.5" />
              </button>

              <div className="flex items-center space-x-2.5">
                <div className="w-8.5 h-8.5 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-indigo-600 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.5)]">
                  <Trophy className="w-4.5 h-4.5 text-white" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-white tracking-wide flex items-center gap-1.5 uppercase font-display">
                    <span>GÖREVLER YOLU</span>
                    <span className="text-[10px] sm:text-xs px-2 py-0.5 rounded-full bg-indigo-500/25 text-indigo-300 border border-indigo-500/40 font-bold">
                      100 Görev
                    </span>
                  </h2>
                  <p className="text-[10px] sm:text-[11px] text-slate-400">
                    Sırayla tüm görevleri bitir, efsanevi ustalığa ulaş!
                  </p>
                </div>
              </div>

              {/* İlerleme Çubuğu */}
              <div className="mt-3 bg-slate-900/90 rounded-2xl p-2 sm:p-2.5 border border-indigo-900/60 flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-[10px] sm:text-[11px] font-bold">
                  <span className="text-indigo-300 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    İlerleme: {completedCount} / 100 Tamamlandı
                  </span>
                  <span className="text-amber-400 font-mono">%{progressPercent}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 via-indigo-500 via-purple-500 to-amber-400 transition-all duration-500 rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Hızlı Kategori Atlama Butonları: Kolay (1-25) | Orta (26-75) | Zor (76-100) */}
              <div className="grid grid-cols-3 gap-1.5 mt-2.5">
                <button
                  onClick={() => scrollToTier("EASY")}
                  className={`py-1.5 px-1 rounded-xl text-[10px] sm:text-[11px] font-bold transition-all border flex items-center justify-center gap-1 cursor-pointer ${
                    activeTierTab === "EASY"
                      ? "bg-emerald-950/80 border-emerald-500/80 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.3)]"
                      : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  <span>🌱 Kolay</span>
                  <span className="text-[9px] opacity-75">(1-25)</span>
                </button>

                <button
                  onClick={() => scrollToTier("MEDIUM")}
                  className={`py-1.5 px-1 rounded-xl text-[10px] sm:text-[11px] font-bold transition-all border flex items-center justify-center gap-1 cursor-pointer ${
                    activeTierTab === "MEDIUM"
                      ? "bg-indigo-950/80 border-indigo-500/80 text-indigo-300 shadow-[0_0_10px_rgba(99,102,241,0.3)]"
                      : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  <span>⚡ Orta</span>
                  <span className="text-[9px] opacity-75">(26-75)</span>
                </button>

                <button
                  onClick={() => scrollToTier("HARD")}
                  className={`py-1.5 px-1 rounded-xl text-[10px] sm:text-[11px] font-bold transition-all border flex items-center justify-center gap-1 cursor-pointer ${
                    activeTierTab === "HARD"
                      ? "bg-rose-950/80 border-rose-500/80 text-rose-300 shadow-[0_0_10px_rgba(244,63,94,0.3)]"
                      : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  <span>🔥 Zor</span>
                  <span className="text-[9px] opacity-75">(76-100)</span>
                </button>
              </div>
            </div>

            {/* Dikeylemesine 100 Görev Haritası / Listesi (Scrollable Vertical Path) */}
            <div
              ref={scrollContainerRef}
              className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-2.5 custom-scrollbar"
              style={{
                scrollbarWidth: "thin",
                scrollbarColor: "#4f46e5 #0b0c20",
              }}
            >
              {GAME_MISSIONS.map((mission, index) => {
                const isCompleted = completedIds.has(mission.id);
                const isUnlocked = mission.id <= unlockedId;
                const isCurrentActive = mission.id === unlockedId && !isCompleted;

                // Bölüm Başlığı Ayracı Gösterimi
                const isSectionStart = mission.id === 1 || mission.id === 26 || mission.id === 76;
                let sectionTitle = "";
                let sectionDesc = "";
                let sectionBadge = "";
                let sectionBorder = "";
                let sectionBg = "";

                if (mission.id === 1) {
                  sectionTitle = "BÖLÜM 1: KOLAY SEVİYE (1 - 25)";
                  sectionDesc = "Temel mekanikler, rahat hedefler ve ısınma görevleri";
                  sectionBadge = "🌱 ACEMİ";
                  sectionBorder = "border-emerald-500/40";
                  sectionBg = "from-emerald-950/60 to-[#0b0c20]";
                } else if (mission.id === 26) {
                  sectionTitle = "BÖLÜM 2: ORTA SEVİYE (26 - 75)";
                  sectionDesc = "Taktik, çoklu patlama, sınırlı hamleler ve kombo zincirleri";
                  sectionBadge = "⚡ USTA ADAYI";
                  sectionBorder = "border-indigo-500/40";
                  sectionBg = "from-indigo-950/60 to-[#0b0c20]";
                } else if (mission.id === 76) {
                  sectionTitle = "BÖLÜM 3: ZOR SEVİYE (76 - 100)";
                  sectionDesc = "Usta seviyesi: Yüksek kombolar, dar hamleler ve kozmik zirve";
                  sectionBadge = "🔥 EFSANE";
                  sectionBorder = "border-rose-500/40";
                  sectionBg = "from-rose-950/60 to-[#0b0c20]";
                }

                return (
                  <React.Fragment key={mission.id}>
                    {isSectionStart && (
                      <div
                        id={`mission-node-${mission.id}`}
                        className={`mt-3 mb-2 p-2.5 rounded-2xl border ${sectionBorder} bg-gradient-to-r ${sectionBg} flex items-center justify-between text-left`}
                      >
                        <div>
                          <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-amber-300">
                            <span>{sectionBadge}</span>
                            <span>•</span>
                            <span>{sectionTitle}</span>
                          </div>
                          <p className="text-[10px] text-slate-300 mt-0.5">{sectionDesc}</p>
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded-lg bg-black/40 text-slate-300 font-mono font-bold">
                          #{mission.id} - #{mission.id === 1 ? 25 : mission.id === 26 ? 75 : 100}
                        </span>
                      </div>
                    )}

                    <div
                      id={`mission-card-${mission.id}`}
                      ref={isCurrentActive ? activeNodeRef : undefined}
                      className="relative flex flex-col"
                    >
                      {/* Dikey Bağlantı Çizgisi */}
                      {index < GAME_MISSIONS.length - 1 && (
                        <div
                          className={`absolute left-5.5 top-11 bottom-[-14px] w-[2.5px] z-0 transition-colors ${
                            isCompleted
                              ? "bg-gradient-to-b from-emerald-500 to-indigo-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"
                              : "bg-slate-800/80"
                          }`}
                        />
                      )}

                      {/* Görev Kartı */}
                      <div
                        onClick={() => {
                          if (!isUnlocked) {
                            audio.playClick();
                            setInspectMission(mission);
                          }
                        }}
                        className={`relative z-10 w-full rounded-2xl p-2.5 sm:p-3 border transition-all duration-200 flex items-center justify-between gap-2.5 ${
                          !isUnlocked
                            ? "bg-slate-950/40 border-slate-900 opacity-75 hover:opacity-100 hover:border-slate-700/80 cursor-pointer active:scale-[0.99]"
                            : isCurrentActive
                            ? "bg-gradient-to-r from-[#17143f] via-[#1c1242] to-[#12193b] border-2 border-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.45)]"
                            : isCompleted
                            ? "bg-slate-900/70 border-emerald-500/40 hover:border-emerald-400/70"
                            : "bg-slate-900/60 border-slate-800"
                        }`}
                      >
                        {/* Sol Bölüm: Sıra Rozeti & İkon */}
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-xs shrink-0 border shadow-md relative ${
                              !isUnlocked
                                ? "bg-slate-900 border-slate-800 text-slate-500 hover:text-amber-400"
                                : isCompleted
                                ? "bg-emerald-950/60 border-emerald-500/60 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.3)]"
                                : isCurrentActive
                                ? "bg-gradient-to-tr from-purple-600 to-indigo-500 border-indigo-300 text-white shadow-[0_0_15px_rgba(168,85,247,0.6)] animate-pulse"
                                : "bg-indigo-950/60 border-indigo-700/60 text-indigo-300"
                            }`}
                          >
                            {!isUnlocked ? (
                              <Lock className="w-4 h-4 text-slate-500" />
                            ) : isCompleted ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                            ) : (
                              <span className="font-mono text-sm">{mission.id}</span>
                            )}

                            {/* Rozet emojisi sağ alt minik nokta */}
                            {isUnlocked && (
                              <span className="absolute -bottom-1 -right-1 text-xs drop-shadow">
                                {mission.badge}
                              </span>
                            )}
                          </div>

                          {/* Görev Başlığı ve Detayı */}
                          <div className="min-w-0 text-left">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-indigo-400">
                                GÖREV #{mission.id}
                              </span>
                              {mission.tier === "EASY" && (
                                <span className="text-[8px] px-1 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/50">
                                  Kolay
                                </span>
                              )}
                              {mission.tier === "MEDIUM" && (
                                <span className="text-[8px] px-1 py-0.2 rounded bg-indigo-950 text-indigo-300 border border-indigo-700/50">
                                  Orta
                                </span>
                              )}
                              {mission.tier === "HARD" && (
                                <span className="text-[8px] px-1 py-0.2 rounded bg-rose-950 text-rose-300 border border-rose-700/50 font-bold">
                                  Zor
                                </span>
                              )}
                            </div>

                            <h4 className="text-xs sm:text-sm font-black text-white truncate mt-0.5">
                              {mission.title}
                            </h4>

                            <p className="text-[10px] sm:text-[10.5px] text-slate-300 leading-snug mt-0.5">
                              {mission.description}
                            </p>
                          </div>
                        </div>

                        {/* Sağ Bölüm: Buton / Kilit */}
                        <div className="shrink-0 flex items-center">
                          {!isUnlocked ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                audio.playClick();
                                setInspectMission(mission);
                              }}
                              className="px-2 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/50 text-[9px] font-bold text-slate-400 hover:text-amber-300 flex items-center gap-1 transition-all cursor-pointer"
                            >
                              <Lock className="w-3 h-3 text-amber-500/70" />
                              <span>KİLİTLİ</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                audio.playClick();
                                onSelectMission(mission);
                              }}
                              className={`px-3 py-1.5 sm:py-2 rounded-xl font-black text-xs transition-all active:scale-95 shadow-md flex items-center gap-1 cursor-pointer ${
                                isCurrentActive
                                  ? "bg-gradient-to-r from-purple-600 via-indigo-600 to-sky-500 hover:from-purple-500 hover:to-sky-400 text-white shadow-[0_0_15px_rgba(99,102,241,0.5)] border border-indigo-300/60"
                                  : isCompleted
                                  ? "bg-emerald-900/60 hover:bg-emerald-800/60 text-emerald-200 border border-emerald-500/50"
                                  : "bg-indigo-600 hover:bg-indigo-500 text-white"
                              }`}
                            >
                              <Play className="w-3 h-3 fill-current" />
                              <span>{isCompleted ? "TEKRAR" : "BAŞLAT"}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>

            {/* Footer Bar */}
            <div className="p-2.5 sm:p-3 bg-gradient-to-t from-[#0d0e28] to-[#0b0c20] border-t border-indigo-950/80 flex items-center justify-between text-[11px] text-slate-400 shrink-0">
              <span className="flex items-center gap-1 text-[10px] sm:text-[11px]">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                Sırayla 100 görevi tamamla!
              </span>
              <button
                onClick={() => {
                  audio.playClick();
                  onClose();
                }}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold text-xs active:scale-95 transition-all cursor-pointer"
              >
                Kapat
              </button>
            </div>

            {/* KULLANICI KURALI: Açılmamış görevlere tıklanınca rozetlerimdeki açılmamış rozetlere tıklanmış gibi olsun */}
            <AnimatePresence>
              {inspectMission && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setInspectMission(null)}
                  className="absolute inset-0 bg-slate-950/90 backdrop-blur-md z-60 flex items-center justify-center p-4"
                >
                  <motion.div
                    initial={{ scale: 0.85, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.85, y: 20 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-[320px] bg-gradient-to-b from-[#1c183d] via-[#10122a] to-[#0a0b18] border-2 border-indigo-500/60 rounded-3xl p-5 shadow-[0_0_40px_rgba(99,102,241,0.5)] flex flex-col items-center text-center relative"
                  >
                    {/* Kapat Butonu */}
                    <button
                      onClick={() => {
                        audio.playClick();
                        setInspectMission(null);
                      }}
                      className="absolute top-3 right-3 w-7 h-7 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-all cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>

                    {/* Kilitli Rozet İkonu */}
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 border-2 border-slate-700/80 shadow-[0_0_20px_rgba(99,102,241,0.3)] flex items-center justify-center relative my-2">
                      <Lock className="w-7 h-7 text-amber-400/90 drop-shadow-[0_2px_8px_rgba(245,158,11,0.5)]" />
                      <span className="absolute -bottom-1 -right-1 text-sm bg-slate-900 px-1 py-0.5 rounded border border-slate-700">
                        {inspectMission.badge}
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-950/80 border border-indigo-500/40 text-[10px] font-mono font-bold text-indigo-300 uppercase tracking-wider mb-1">
                      <span>GÖREV #{inspectMission.id}</span>
                      <span>•</span>
                      <span>{inspectMission.tier === "EASY" ? "KOLAY" : inspectMission.tier === "MEDIUM" ? "ORTA" : "ZOR"}</span>
                    </div>

                    <h3 className="text-base font-black text-white font-display">
                      {inspectMission.title}
                    </h3>

                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {inspectMission.description}
                    </p>

                    {/* Kilit Açma Koşulu */}
                    <div className="w-full mt-4 p-3 rounded-2xl bg-slate-950/80 border border-amber-500/30 flex flex-col items-center text-center">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300 mb-1">
                        <Lock className="w-3.5 h-3.5 text-amber-400" />
                        <span>Kilit Açma Koşulu</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-snug">
                        {inspectMission.id > 1
                          ? `Bu görevi açmak için önceki Görev #${inspectMission.id - 1}'i tamamlamalısın.`
                          : "Bu görev ilk görevdir, hemen başlayabilirsin!"}
                      </p>
                      <div className="mt-2 text-[10px] text-indigo-300 font-semibold bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-800/40">
                        Ödül: +{inspectMission.xpReward} XP & {inspectMission.badge} Rozeti
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        audio.playClick();
                        setInspectMission(null);
                      }}
                      className="w-full mt-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black text-xs uppercase tracking-wider active:scale-95 transition-all shadow-md cursor-pointer"
                    >
                      ANLADIM / KAPAT
                    </button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MissionsModal;
