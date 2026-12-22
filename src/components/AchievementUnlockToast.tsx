import React, { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Trophy, X } from "lucide-react";
import { Achievement } from "../utils/achievements";
import AchievementBadge from "./AchievementBadge";
import { audio } from "../utils/audio";

interface AchievementUnlockToastProps {
  achievement: Achievement | null;
  onDismiss: () => void;
  onViewAchievements: () => void;
}

export const AchievementUnlockToast: React.FC<AchievementUnlockToastProps> = ({
  achievement,
  onDismiss,
  onViewAchievements,
}) => {
  useEffect(() => {
    if (!achievement) return;

    // Auto dismiss after 4.5 seconds
    const timer = setTimeout(() => {
      onDismiss();
    }, 4500);

    return () => clearTimeout(timer);
  }, [achievement, onDismiss]);

  return (
    <AnimatePresence>
      {achievement && (
        <motion.div
          initial={{ opacity: 0, y: -60, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -40, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="fixed top-4 inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-[390px] z-[9999] pointer-events-auto select-none"
        >
          <div 
            onClick={() => {
              audio.playClick();
              onViewAchievements();
            }}
            className="w-full p-3 rounded-2xl bg-gradient-to-r from-[#1f1708]/95 via-[#1a1532]/95 to-[#120d20]/95 border-2 border-amber-400 shadow-[0_10px_35px_rgba(245,158,11,0.6),0_0_15px_rgba(251,191,36,0.4)] backdrop-blur-md flex items-center space-x-3 cursor-pointer relative overflow-hidden group"
          >
            {/* Ambient Shimmer Light Effect */}
            <div 
              className="absolute inset-0 pointer-events-none opacity-30 animate-pulse"
              style={{
                background: "linear-gradient(90deg, transparent 0%, rgba(251,191,36,0.4) 50%, transparent 100%)",
              }}
            />

            {/* Visual Badge */}
            <div className="shrink-0 relative">
              <AchievementBadge
                iconName={achievement.iconName}
                tier={achievement.tier}
                isUnlocked={true}
                size="sm"
                animate={true}
              />
              <div className="absolute -top-1 -right-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300 animate-spin" />
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-1.5">
                <Trophy className="w-3 h-3 text-amber-400 fill-amber-400" />
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 font-display">
                  ROZET KAZANILDI!
                </span>
                <span className="text-[8px] font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-200 border border-amber-400/40 uppercase">
                  {achievement.tier}
                </span>
              </div>
              <h4 className="text-xs sm:text-sm font-black text-white truncate leading-tight mt-0.5">
                {achievement.title}
              </h4>
              <p className="text-[10px] text-amber-100/80 truncate leading-snug">
                {achievement.description}
              </p>
            </div>

            {/* Close Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDismiss();
              }}
              className="w-6 h-6 rounded-full bg-slate-900/80 border border-slate-700/80 flex items-center justify-center text-slate-400 hover:text-white shrink-0"
              aria-label="Kapat"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AchievementUnlockToast;
