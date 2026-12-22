import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Trophy, Crown, Sparkles, Star, Award, CheckCircle2, X } from "lucide-react";
import { audio } from "../utils/audio";

interface AllMissionsCompletedModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSpawnConfetti?: () => void;
}

export const AllMissionsCompletedModal: React.FC<AllMissionsCompletedModalProps> = ({
  isOpen,
  onClose,
  onSpawnConfetti,
}) => {
  const onSpawnConfettiRef = useRef(onSpawnConfetti);
  onSpawnConfettiRef.current = onSpawnConfetti;

  useEffect(() => {
    if (isOpen) {
      audio.playVictory();
      const spawn = () => onSpawnConfettiRef.current?.();
      if (onSpawnConfettiRef.current) {
        spawn();
        const t1 = setTimeout(spawn, 400);
        const t2 = setTimeout(spawn, 900);
        return () => {
          clearTimeout(t1);
          clearTimeout(t2);
        };
      }
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="all-missions-completed-backdrop"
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
          className="absolute inset-0 bg-slate-950/95 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-5 select-none"
        >
          <motion.div
            initial={{ scale: 0.9, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 30, opacity: 0 }}
            transition={{ duration: 0.24, ease: "easeInOut" }}
            className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#1c1445] via-[#100f2e] to-[#070818] border-2 border-amber-400/80 p-5 sm:p-6 text-center shadow-[0_0_60px_rgba(251,191,36,0.45)] flex flex-col items-center relative overflow-hidden"
          >
            {/* Ambient gold glow */}
            <div className="absolute -top-16 -left-16 w-36 h-36 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-16 -right-16 w-36 h-36 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

            {/* Close Button */}
            <button
              id="close-all-missions-modal-btn"
              onClick={() => {
                audio.playClick();
                onClose();
              }}
              className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-slate-900/80 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-all active:scale-90 cursor-pointer z-10"
              title="Kapat"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Grand Trophy Icon with Crown */}
            <div className="relative mt-2 mb-3">
              <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-3xl bg-gradient-to-tr from-amber-500 via-yellow-400 to-amber-600 p-0.5 shadow-[0_0_35px_rgba(251,191,36,0.7)] flex items-center justify-center animate-bounce">
                <div className="w-full h-full rounded-[22px] bg-slate-950/90 flex flex-col items-center justify-center relative overflow-hidden">
                  <Crown className="w-5 h-5 text-amber-300 absolute top-1.5 drop-shadow-[0_0_6px_rgba(251,191,36,0.8)]" />
                  <Trophy className="w-10 h-10 text-amber-400 mt-2.5 drop-shadow-[0_0_12px_rgba(251,191,36,0.9)]" />
                </div>
              </div>
              <Sparkles className="w-5 h-5 text-yellow-300 absolute -top-2 -left-2 animate-ping" />
              <Star className="w-4 h-4 text-amber-300 fill-amber-300 absolute -bottom-1 -right-1 animate-pulse" />
            </div>

            {/* Badge Pill */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/80 border border-amber-400/60 text-amber-300 text-xs font-black uppercase tracking-wider mb-2">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>EFSANEVİ BLOK USTASI</span>
            </div>

            {/* Main Title */}
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide font-display mb-1 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
              TÜM GÖREVLER TAMAMLANDI!
            </h2>

            <p className="text-xs text-amber-200/90 mb-4 px-2 leading-relaxed">
              Tebrikler! 100 görevin tamamını başarıyla bitirerek oyunun zirvesine ulaştın ve büyük usta ünvanını kazandın!
            </p>

            {/* Stats Summary Cards */}
            <div className="grid grid-cols-2 gap-2.5 w-full mb-4">
              <div className="p-2.5 rounded-2xl bg-slate-900/80 border border-amber-500/30 flex flex-col items-center justify-center">
                <span className="text-[10px] uppercase font-bold text-amber-300/80">Tamamlanan</span>
                <span className="text-lg font-black text-amber-400 font-mono flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  100 / 100
                </span>
              </div>
              <div className="p-2.5 rounded-2xl bg-slate-900/80 border border-amber-500/30 flex flex-col items-center justify-center">
                <span className="text-[10px] uppercase font-bold text-amber-300/80">Başarı Derecesi</span>
                <span className="text-lg font-black text-amber-400 font-mono flex items-center gap-1">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  %100 USTA
                </span>
              </div>
            </div>

            {/* Close Button */}
            <button
              id="confirm-all-missions-modal-btn"
              onClick={() => {
                audio.playClick();
                onClose();
              }}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm shadow-[0_0_25px_rgba(251,191,36,0.6)] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>HARİKASIN! KAPAT</span>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AllMissionsCompletedModal;
