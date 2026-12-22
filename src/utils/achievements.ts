export type AchievementTier = "BRONZE" | "SILVER" | "GOLD" | "DIAMOND" | "COSMIC";
export type AchievementCategory = "LINES" | "STREAK" | "SCORE" | "COMBO" | "SPECIAL";

export interface PlayerStats {
  totalLinesCleared: number;
  totalBlocksPlaced: number;
  highestScore: number;
  maxCombo: number;
  maxMultiClear: number;
  totalGamesPlayed: number;
  allClearCount: number;
  bossDefeatedCount: number;
  iceCellsMelted: number;
  currentStreak: number;
  maxStreak: number;
  lastPlayedDate: string; // YYYY-MM-DD
  playedDates: string[]; // List of historical date strings
}

export interface UnlockedAchievementData {
  id: string;
  unlockedAt: number; // timestamp
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  tier: AchievementTier;
  target: number;
  unit: string;
  iconName: "trophy" | "flame" | "zap" | "star" | "crown" | "shield" | "target" | "award" | "layers" | "sparkles" | "check";
  getProgress: (stats: PlayerStats) => number;
  isUnlocked: (stats: PlayerStats) => boolean;
}

export const ACHIEVEMENTS_LIST: Achievement[] = [
  // ==========================================
  // 1. SATIR TEMİZLEME KİLOMETRE TAŞLARI (LINES)
  // ==========================================
  {
    id: "lines_10",
    title: "İlk Çizgiler",
    description: "Toplam 10 satır veya sütun temizle.",
    category: "LINES",
    tier: "BRONZE",
    target: 10,
    unit: "Hat",
    iconName: "layers",
    getProgress: (s) => Math.min(s.totalLinesCleared, 10),
    isUnlocked: (s) => s.totalLinesCleared >= 10,
  },
  {
    id: "lines_50",
    title: "Hat Temizleyici",
    description: "Toplam 50 satır veya sütun temizle.",
    category: "LINES",
    tier: "SILVER",
    target: 50,
    unit: "Hat",
    iconName: "layers",
    getProgress: (s) => Math.min(s.totalLinesCleared, 50),
    isUnlocked: (s) => s.totalLinesCleared >= 50,
  },
  {
    id: "lines_100",
    title: "Yüz Hat Ustası",
    description: "Toplam 100 satır veya sütun temizle.",
    category: "LINES",
    tier: "GOLD",
    target: 100,
    unit: "Hat",
    iconName: "target",
    getProgress: (s) => Math.min(s.totalLinesCleared, 100),
    isUnlocked: (s) => s.totalLinesCleared >= 100,
  },
  {
    id: "lines_250",
    title: "Çizgi Generali",
    description: "Toplam 250 satır veya sütun temizle.",
    category: "LINES",
    tier: "DIAMOND",
    target: 250,
    unit: "Hat",
    iconName: "shield",
    getProgress: (s) => Math.min(s.totalLinesCleared, 250),
    isUnlocked: (s) => s.totalLinesCleared >= 250,
  },
  {
    id: "lines_500",
    title: "Matris Hükümdarı",
    description: "Toplam 500 satır veya sütun temizle.",
    category: "LINES",
    tier: "COSMIC",
    target: 500,
    unit: "Hat",
    iconName: "crown",
    getProgress: (s) => Math.min(s.totalLinesCleared, 500),
    isUnlocked: (s) => s.totalLinesCleared >= 500,
  },

  // ==========================================
  // 2. GÜNLÜK SERİ / ÜST ÜSTE OYNAMA (STREAK)
  // ==========================================
  {
    id: "streak_1",
    title: "İlk Adım",
    description: "Oyuna ilk gün giriş yap ve oyna.",
    category: "STREAK",
    tier: "BRONZE",
    target: 1,
    unit: "Gün",
    iconName: "flame",
    getProgress: (s) => Math.min(s.maxStreak, 1),
    isUnlocked: (s) => s.maxStreak >= 1,
  },
  {
    id: "streak_3",
    title: "Kararlı Oyuncu",
    description: "3 gün üst üste oyuna gir ve bulmaca çöz.",
    category: "STREAK",
    tier: "SILVER",
    target: 3,
    unit: "Gün",
    iconName: "flame",
    getProgress: (s) => Math.min(s.maxStreak, 3),
    isUnlocked: (s) => s.maxStreak >= 3,
  },
  {
    id: "streak_5",
    title: "5 Günlük Efsane",
    description: "5 gün üst üste kesintisiz oyuna giriş yap.",
    category: "STREAK",
    tier: "GOLD",
    target: 5,
    unit: "Gün",
    iconName: "trophy",
    getProgress: (s) => Math.min(s.maxStreak, 5),
    isUnlocked: (s) => s.maxStreak >= 5,
  },
  {
    id: "streak_7",
    title: "Haftalık Şampiyon",
    description: "7 gün boyunca her gün oyuna girerek haftayı tamamla.",
    category: "STREAK",
    tier: "DIAMOND",
    target: 7,
    unit: "Gün",
    iconName: "star",
    getProgress: (s) => Math.min(s.maxStreak, 7),
    isUnlocked: (s) => s.maxStreak >= 7,
  },
  {
    id: "streak_14",
    title: "Sadakat Zirvesi",
    description: "14 gün boyunca aralıksız her gün oyuna katıl.",
    category: "STREAK",
    tier: "COSMIC",
    target: 14,
    unit: "Gün",
    iconName: "crown",
    getProgress: (s) => Math.min(s.maxStreak, 14),
    isUnlocked: (s) => s.maxStreak >= 14,
  },

  // ==========================================
  // 3. SKOR REKORLARI (SCORE)
  // ==========================================
  {
    id: "score_1000",
    title: "Acemi Skorer",
    description: "Tek bir oyunda 1.000 puana ulaş.",
    category: "SCORE",
    tier: "BRONZE",
    target: 1000,
    unit: "Puan",
    iconName: "award",
    getProgress: (s) => Math.min(s.highestScore, 1000),
    isUnlocked: (s) => s.highestScore >= 1000,
  },
  {
    id: "score_5000",
    title: "Skor Avcısı",
    description: "Tek bir oyunda 5.000 puan barajını aş.",
    category: "SCORE",
    tier: "SILVER",
    target: 5000,
    unit: "Puan",
    iconName: "award",
    getProgress: (s) => Math.min(s.highestScore, 5000),
    isUnlocked: (s) => s.highestScore >= 5000,
  },
  {
    id: "score_10000",
    title: "Küp Ustası",
    description: "Tek bir oyunda 10.000 puana ulaşarak rekor kır.",
    category: "SCORE",
    tier: "GOLD",
    target: 10000,
    unit: "Puan",
    iconName: "trophy",
    getProgress: (s) => Math.min(s.highestScore, 10000),
    isUnlocked: (s) => s.highestScore >= 10000,
  },
  {
    id: "score_25000",
    title: "Büyük Üstat",
    description: "Tek bir oyunda 25.000 puan rekorunu elde et.",
    category: "SCORE",
    tier: "DIAMOND",
    target: 25000,
    unit: "Puan",
    iconName: "star",
    getProgress: (s) => Math.min(s.highestScore, 25000),
    isUnlocked: (s) => s.highestScore >= 25000,
  },
  {
    id: "score_50000",
    title: "Kozmik Efsane",
    description: "50.000 puana ulaşarak tahtanın efsanesi ol.",
    category: "SCORE",
    tier: "COSMIC",
    target: 50000,
    unit: "Puan",
    iconName: "crown",
    getProgress: (s) => Math.min(s.highestScore, 50000),
    isUnlocked: (s) => s.highestScore >= 50000,
  },

  // ==========================================
  // 4. KOMBO & ÇOKLU PATLAMA (COMBO)
  // ==========================================
  {
    id: "combo_2",
    title: "İkili Kıvılcım",
    description: "Arka arkaya 2x kombo yakala.",
    category: "COMBO",
    tier: "BRONZE",
    target: 2,
    unit: "x Kombo",
    iconName: "zap",
    getProgress: (s) => Math.min(s.maxCombo, 2),
    isUnlocked: (s) => s.maxCombo >= 2,
  },
  {
    id: "combo_3",
    title: "Üçlü Seri",
    description: "Kesintisiz 3x kombo serisine ulaş.",
    category: "COMBO",
    tier: "SILVER",
    target: 3,
    unit: "x Kombo",
    iconName: "flame",
    getProgress: (s) => Math.min(s.maxCombo, 3),
    isUnlocked: (s) => s.maxCombo >= 3,
  },
  {
    id: "combo_4",
    title: "Dörtlü Yıldırım",
    description: "Durmaksızın 4x kombo serisi yakala.",
    category: "COMBO",
    tier: "GOLD",
    target: 4,
    unit: "x Kombo",
    iconName: "zap",
    getProgress: (s) => Math.min(s.maxCombo, 4),
    isUnlocked: (s) => s.maxCombo >= 4,
  },
  {
    id: "combo_5",
    title: "Usta Kombo",
    description: "Efsanevi 5x kombo zinciri oluştur!",
    category: "COMBO",
    tier: "DIAMOND",
    target: 5,
    unit: "x Kombo",
    iconName: "sparkles",
    getProgress: (s) => Math.min(s.maxCombo, 5),
    isUnlocked: (s) => s.maxCombo >= 5,
  },
  {
    id: "multi_3",
    title: "Üçlü Şok",
    description: "Tek bir hamlede aynı anda 3 hat birden temizle.",
    category: "COMBO",
    tier: "SILVER",
    target: 3,
    unit: "Hat",
    iconName: "target",
    getProgress: (s) => Math.min(s.maxMultiClear, 3),
    isUnlocked: (s) => s.maxMultiClear >= 3,
  },
  {
    id: "multi_4",
    title: "Dört Boyutlu Patlama",
    description: "Tek hamlede aynı anda 4 veya daha fazla hat patlat.",
    category: "COMBO",
    tier: "GOLD",
    target: 4,
    unit: "Hat",
    iconName: "sparkles",
    getProgress: (s) => Math.min(s.maxMultiClear, 4),
    isUnlocked: (s) => s.maxMultiClear >= 4,
  },

  // ==========================================
  // 5. ÖZEL VE MOD BAŞARILARI (SPECIAL)
  // ==========================================
  {
    id: "blocks_100",
    title: "Usta İnşaatçı",
    description: "Tahtaya toplam 100 blok parçası yerleştir.",
    category: "SPECIAL",
    tier: "BRONZE",
    target: 100,
    unit: "Blok",
    iconName: "layers",
    getProgress: (s) => Math.min(s.totalBlocksPlaced, 100),
    isUnlocked: (s) => s.totalBlocksPlaced >= 100,
  },
  {
    id: "blocks_500",
    title: "Küp Mimarı",
    description: "Tahtaya toplam 500 blok parçası yerleştir.",
    category: "SPECIAL",
    tier: "GOLD",
    target: 500,
    unit: "Blok",
    iconName: "shield",
    getProgress: (s) => Math.min(s.totalBlocksPlaced, 500),
    isUnlocked: (s) => s.totalBlocksPlaced >= 500,
  },
  {
    id: "all_clear_1",
    title: "Kusursuz Tahta",
    description: "Tahtadaki tüm blokları patlatıp tamamen boşalt (All Clear).",
    category: "SPECIAL",
    tier: "GOLD",
    target: 1,
    unit: "Kez",
    iconName: "star",
    getProgress: (s) => Math.min(s.allClearCount, 1),
    isUnlocked: (s) => s.allClearCount >= 1,
  },
  {
    id: "boss_slayer",
    title: "Kral Katili",
    description: "Boss modunda Küp Kralı'nı mağlup et.",
    category: "SPECIAL",
    tier: "GOLD",
    target: 1,
    unit: "Zafer",
    iconName: "crown",
    getProgress: (s) => Math.min(s.bossDefeatedCount, 1),
    isUnlocked: (s) => s.bossDefeatedCount >= 1,
  },
  {
    id: "ice_melter",
    title: "Kutup Fatihi",
    description: "Buz modunda toplam 20 buz hücresini erit.",
    category: "SPECIAL",
    tier: "SILVER",
    target: 20,
    unit: "Buz",
    iconName: "target",
    getProgress: (s) => Math.min(s.iceCellsMelted, 20),
    isUnlocked: (s) => s.iceCellsMelted >= 20,
  },
];

const STATS_STORAGE_KEY = "block_puzzle_stats_v1";
const UNLOCKED_STORAGE_KEY = "block_puzzle_unlocked_achievements_v1";

const DEFAULT_STATS: PlayerStats = {
  totalLinesCleared: 0,
  totalBlocksPlaced: 0,
  highestScore: 0,
  maxCombo: 0,
  maxMultiClear: 0,
  totalGamesPlayed: 0,
  allClearCount: 0,
  bossDefeatedCount: 0,
  iceCellsMelted: 0,
  currentStreak: 1,
  maxStreak: 1,
  lastPlayedDate: "",
  playedDates: [],
};

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getYesterdayDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Loads current player stats from LocalStorage
 */
export function loadPlayerStats(): PlayerStats {
  if (typeof window === "undefined") return { ...DEFAULT_STATS };
  try {
    const raw = localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATS,
      ...parsed,
      playedDates: Array.isArray(parsed.playedDates) ? parsed.playedDates : [],
    };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

/**
 * Saves current player stats to LocalStorage
 */
export function savePlayerStats(stats: PlayerStats) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Loads unlocked achievements list
 */
export function loadUnlockedAchievements(): Record<string, UnlockedAchievementData> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(UNLOCKED_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (typeof parsed === "object" && parsed !== null) {
      return parsed;
    }
    return {};
  } catch {
    return {};
  }
}

/**
 * Saves unlocked achievements list
 */
export function saveUnlockedAchievements(data: Record<string, UnlockedAchievementData>) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(UNLOCKED_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore
  }
}

/**
 * Updates daily streak when app loads or game starts
 */
export function checkAndUpdateDailyStreak(): { stats: PlayerStats; newStreakCount: number; isNewStreakDay: boolean } {
  const stats = loadPlayerStats();
  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();

  let isNewStreakDay = false;

  if (!stats.lastPlayedDate) {
    stats.lastPlayedDate = today;
    stats.currentStreak = 1;
    stats.maxStreak = 1;
    stats.playedDates = [today];
    isNewStreakDay = true;
  } else if (stats.lastPlayedDate === today) {
    // Already played today, maintain streak
    if (!stats.playedDates.includes(today)) {
      stats.playedDates.push(today);
    }
  } else if (stats.lastPlayedDate === yesterday) {
    // Played yesterday! Streak increased!
    stats.currentStreak = (stats.currentStreak || 0) + 1;
    stats.maxStreak = Math.max(stats.maxStreak || 1, stats.currentStreak);
    stats.lastPlayedDate = today;
    if (!stats.playedDates.includes(today)) {
      stats.playedDates.push(today);
    }
    isNewStreakDay = true;
  } else {
    // Missed at least one day, reset streak to 1
    stats.currentStreak = 1;
    stats.lastPlayedDate = today;
    if (!stats.playedDates.includes(today)) {
      stats.playedDates.push(today);
    }
    isNewStreakDay = true;
  }

  savePlayerStats(stats);
  return {
    stats,
    newStreakCount: stats.currentStreak,
    isNewStreakDay,
  };
}

/**
 * Checks all achievements against current stats and unlocks newly achieved ones.
 * Returns newly unlocked achievements.
 */
export function evaluateAchievements(
  currentStats: PlayerStats,
  onUnlock?: (achievement: Achievement) => void
): Achievement[] {
  const unlocked = loadUnlockedAchievements();
  const newlyUnlocked: Achievement[] = [];
  let changed = false;

  ACHIEVEMENTS_LIST.forEach((ach) => {
    if (!unlocked[ach.id] && ach.isUnlocked(currentStats)) {
      unlocked[ach.id] = {
        id: ach.id,
        unlockedAt: Date.now(),
      };
      newlyUnlocked.push(ach);
      changed = true;
      if (onUnlock) {
        onUnlock(ach);
      }
    }
  });

  if (changed) {
    saveUnlockedAchievements(unlocked);
  }

  return newlyUnlocked;
}
