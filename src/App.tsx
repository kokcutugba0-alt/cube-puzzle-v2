import React, { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Play, RotateCcw, Volume2, Volume1, VolumeX, Plus, Minus, Settings, X, Trophy, AlertTriangle, 
  Home, Sparkles, Crown, Pause, Clock, Flame, ShieldAlert, Award, 
  ChevronRight, ChevronDown, HelpCircle, Monitor, Smartphone, Tablet, Hand, Bomb, Snowflake,
  Maximize2, Minimize2, Hourglass, Timer, Gamepad2, Music, BookOpen, CheckCircle2, Check, Eye, Zap,
  Vibrate, Lightbulb
} from "lucide-react";
import CosmicPlanetaryBackground from "./components/CosmicPlanetaryBackground";
import cosmicSpaceBg from "./assets/images/cosmic_space_stars_clean_1795178490346.jpg";
import menuExactBg from "./assets/images/menu_exact_bg_1795112282538.jpg";

// Ana menü arka planını bellekte kalıcı olarak önceden yükle (1 karelik bile değişim/boşluk olmasın)
if (typeof window !== "undefined") {
  const _preloadedMenuBg = new Image();
  _preloadedMenuBg.decoding = "sync";
  _preloadedMenuBg.src = menuExactBg;
}
import { CosmicCubeHeroWordmark } from "./components/MenuPlushArt";
import TwilightBlueBackground from "./components/TwilightBlueBackground";
import WoodBackground from "./components/WoodBackground";
import SunsetWoodBackground from "./components/SunsetWoodBackground";
import { BlockShape, GameState, ScorePopup } from "./types";
import { getThreeRandomShapes, getSmartThreeShapes, canFitAt, anyShapeCanFit, COLOR_POOL } from "./utils/shapes";
import { audio, PraiseType } from "./utils/audio";
import ParticleCanvas from "./components/ParticleCanvas";
import BlockTile, { getThemeColor } from "./components/BlockTile";
import MeteorExplosionOverlay, { MeteorExplosionData, RocketExplosionData } from "./components/MeteorExplosionOverlay";
import BlockBlastExplosion, { BlockBlastExplosionData, ExplodingCellData } from "./components/BlockBlastExplosion";
import ComboWaveExplosionOverlay, { ComboWaveData } from "./components/ComboWaveExplosionOverlay";
import DetailedBoardSweepOverlay, { THEME_CYCLE, getNextTheme, preloadAllMascotSprites } from "./components/DetailedBoardSweepOverlay";
import Video3BoardSweepOverlay from "./components/Video3BoardSweepOverlay";
import MissionsModal from "./components/MissionsModal";
import { GameMission, GAME_MISSIONS, markMissionCompleted, getUnlockedMissionId } from "./utils/missions";
import AchievementsModal from "./components/AchievementsModal";
import MyBadgesModal from "./components/MyBadgesModal";
import AllMissionsCompletedModal from "./components/AllMissionsCompletedModal";
import AchievementUnlockToast from "./components/AchievementUnlockToast";
import { 
  PlayerStats, 
  Achievement, 
  loadPlayerStats, 
  savePlayerStats, 
  loadUnlockedAchievements, 
  checkAndUpdateDailyStreak, 
  evaluateAchievements,
  UnlockedAchievementData 
} from "./utils/achievements";
import ComboBanner, { ComboEvent } from "./components/ComboBanner";
import { PUZZLE_LEVELS } from "./utils/levels";

export const GAME_TIPS = [
  {
    title: "Geniş Bloklar İçin Boşluk Tut",
    desc: "Tahtada her zaman geniş açık bir alan bırak. Büyük bloklar geldiğinde oyunun aniden bitmesini engellersin.",
  },
  {
    title: "Çoklu Hat Patlat (Multi-Clear)",
    desc: "Aynı anda 2 veya 3 satırı/sütunu birden patlatmak, tek tek patlatmaya göre 4 kata kadar daha fazla bonus puan verir.",
  },
  {
    title: "Kombo Serisini Devam Ettir",
    desc: "Her hamlede en az bir hat temizlemeye çalış. Kombo serisi x2, x3 ve x4 çarpanıyla puanını katlar.",
  },
  {
    title: "3 Bloğu Önceden Planla",
    desc: "Aşağıda bekleyen 3 bloğu tahtaya koymadan önce sırasını zihninde canlandır. Rastgele yerleşim yapma.",
  },
  {
    title: "Tahtanın Merkezini Açık Bırak",
    desc: "Blokları merkezde rastgele yığmak yerine kenarlara doğru inşa et. Açık bir merkez geniş hareket alanı sağlar.",
  },
  {
    title: "Uzun Çubuklar İçin Koridor Hazırla",
    desc: "4'lü ve 5'li düz çubuk bloklar geldiğinde hemen temizlenebilmesi için 1 hücre genişliğinde düz koridorlar oluştur.",
  },
  {
    title: "Tahta Yüzeyini Düz Tut",
    desc: "Tek hücrelik derin çukurlar ve yüksek çıkıntılar oluşturmaktan kaçın. Düz yüzeylere blok koymak çok daha kolaydır.",
  },
  {
    title: "Köşelerden Başlayarak Kur",
    desc: "Yerleşimi köşelerden içeriye doğru inşa etmek, tahtanın bölünmesini ve çıkmaz sokaklara girmesini engeller.",
  },
  {
    title: "Kriz Anında Temizliğe Odaklan",
    desc: "Tahta dolmaya başladığında yüksek puan hedeflemeyi bırak, sadece alanı ferahlatacak temizlik hamlelerine yönel.",
  },
  {
    title: "L ve T Blokları Kenarlara Kilitle",
    desc: "L ve T biçimli blokları dış kenarlara oturtarak iç bölgelerde boş alan kaybı yaşanmasını önle.",
  },
  {
    title: "Çapraz Adalar Oluşturma",
    desc: "Blokları çapraz ayrık koymak tahtayı böler. Her zaman birbirine bitişik ve düzenli blok grupları oluştur.",
  },
  {
    title: "Tek Hücrelik Boşlukları Doldur",
    desc: "1x1 veya küçük parçalar geldiğinde derin boşlukları doldurarak tahtayı düzleştir ve büyük bloklara hazırla.",
  },
  {
    title: "Satır ve Sütun Dengesini Koru",
    desc: "Sadece yatay satırlara odaklanma; dikey sütunları da takip ederek çift yönlü temizlik fırsatları yakala.",
  },
  {
    title: "Büyük Parçaları İlk Hamlede Kullan",
    desc: "Geniş veya 3'lü şekilleri tahta sakinken ilk hamlede yerleştir, küçük esnek parçaları sona sakla.",
  },
  {
    title: "Gereksiz Yüksekliklerden Kaçın",
    desc: "Bir sütunu diğerlerinden çok yüksek inşa etmek blok yerleştirmeyi zorlaştırır; dengeli bir seviye koru.",
  },
  {
    title: "Gelecek Tur İçin Alan Tasarla",
    desc: "Mevcut 3 bloğu yerleştirirken bir sonraki turda gelebilecek zorlu şekilleri mutlaka hesaba kat.",
  },
  {
    title: "Riskli Blokları Erken Temizle",
    desc: "Tahtanın kritik bir noktasını tıkayan taşları sonraki turlara bırakmadan en hızlı şekilde patlat.",
  },
  {
    title: "Acele Etme ve Sakin Düşün",
    desc: "Hamle yapmadan önce tahtadaki tüm alternatif noktaları tara ve en risksiz konuma karar ver.",
  },
];

// Her maç farklı ve taze bir öneri getiren dinamik usta öneri seçici
export function selectNextTip(
  board: (string | null)[][],
  tray: (BlockShape | null)[],
  maxCombo: number,
  multiClearsCount: number,
  movesCount: number,
  lastIndex: number
): number {
  const activeShapes = tray.filter((b): b is BlockShape => b !== null);
  const candidates: number[] = [];

  // Koşullara göre aday ipuçları topla
  const hasLargeBlock = activeShapes.some(s => s.matrix.length * s.matrix[0].length >= 6);
  if (hasLargeBlock) candidates.push(0);

  const hasLongBar = activeShapes.some(s => 
    (s.matrix.length === 1 && s.matrix[0].length >= 4) || 
    (s.matrix.length >= 4 && s.matrix[0].length === 1)
  );
  if (hasLongBar) candidates.push(5);

  let filledCount = 0;
  let centerFilledCount = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] !== null) {
        filledCount++;
        if (r >= 2 && r <= 5 && c >= 2 && c <= 5) centerFilledCount++;
      }
    }
  }

  if (filledCount >= 42) candidates.push(8, 13, 16);
  if (centerFilledCount >= 10) candidates.push(4, 9);
  if (maxCombo <= 1 && movesCount > 6) candidates.push(2);
  if (multiClearsCount === 0 && movesCount > 8) candidates.push(1);
  if (movesCount < 8) candidates.push(3, 17);

  // Genel kaliteli strateji havuzunu da ekle
  const generalPool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
  candidates.push(...generalPool);

  // Bir önceki maçla aynı olmaması için filtrele
  const filtered = candidates.filter(idx => idx !== lastIndex && idx < GAME_TIPS.length);
  if (filtered.length > 0) {
    const chosen = filtered[Math.floor(Math.random() * filtered.length)];
    return chosen;
  }

  return (lastIndex + 1) % GAME_TIPS.length;
}

export interface GameOverMistakeTip {
  title: string;
  mistakeDesc: string;
  advice: string;
}

function formatGameOverNumber(val: number): string {
  const safe = Math.max(0, Math.floor(val));
  return safe >= 10000 ? safe.toLocaleString("en-US") : String(safe);
}

function analyzeGameMistakes(
  board: (string | null)[][],
  tray: (BlockShape | null)[],
  isolatedHolesCreated: number,
  centerClutterMoves: number,
  comboBreaks: number,
  maxMissStreak: number,
  multiClears: number,
  movesCount: number
): GameOverMistakeTip {
  const activeShapes = tray.filter((b): b is BlockShape => b !== null);
  let totalFilled = 0;
  let centerFilled = 0;
  let trapped1x1Pockets = 0;
  const colHeights: number[] = Array(8).fill(0);

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r]?.[c] !== null) {
        totalFilled++;
        if (r >= 2 && r <= 5 && c >= 2 && c <= 5) centerFilled++;
        colHeights[c]++;
      } else {
        const up = r === 0 || board[r - 1]?.[c] !== null;
        const down = r === 7 || board[r + 1]?.[c] !== null;
        const left = c === 0 || board[r]?.[c - 1] !== null;
        const right = c === 7 || board[r]?.[c + 1] !== null;
        if (up && down && left && right) {
          trapped1x1Pockets++;
        }
      }
    }
  }

  const maxColFill = Math.max(...colHeights);
  const minColFill = Math.min(...colHeights);

  const hasLongBarBlocked = activeShapes.some(
    (s) => (s.matrix.length === 1 && s.matrix[0].length >= 4) || (s.matrix.length >= 4 && s.matrix[0].length === 1)
  );
  const hasLargeSquareOrRectBlocked = activeShapes.some(
    (s) =>
      (s.matrix.length >= 3 && s.matrix[0].length >= 3) ||
      s.matrix.reduce((acc, row) => acc + row.filter((v) => v === 1).length, 0) >= 6
  );

  // 1. Sıkışmış tek hücrelik boşluklar
  if (isolatedHolesCreated >= 3 || trapped1x1Pockets >= 4) {
    return {
      title: "Kapalı Tek Hücrelik Boşluklar Oluştu",
      mistakeDesc: `Bu oyunda blokları aralıklı yerleştirdiğin için etrafı kapalı ${Math.max(trapped1x1Pockets, isolatedHolesCreated)} adet sıkışmış tek hücre boşluğu oluştu ve büyük parçalar sığamadı.`,
      advice: "Blokları mümkün olduğunca birbirine bitişik yerleştirip içeride 1x1 kapalı çukurlar bırakmamaya çalış.",
    };
  }

  // 2. Uzun düz çubuklar için koridor kalmadı
  if (hasLongBarBlocked && maxColFill >= 6) {
    return {
      title: "Uzun Çubuklar İçin Koridor Kapanmış",
      mistakeDesc: "Elde kalan uzun çubuk blok için tahtada kesintisiz düz bir hat kalmadığı için hamle şansın tükendi.",
      advice: "Kenarlardan en az bir satır veya sütunu 4-5 hücre boyunca düz ve açık tutarak uzun bloklara yer ayır.",
    };
  }

  // 3. Geniş (3x3 / 2x3) bloklar için açık alan kalmadı
  if (hasLargeSquareOrRectBlocked) {
    return {
      title: "Büyük Bloklar İçin Açık Alan Kalmadı",
      mistakeDesc: "Tahtadaki dolu hücreler dağınık şekilde yayıldığı için elindeki geniş bloğun sığacağı 3x3 büyüklüğünde boş bölge kalmadı.",
      advice: "Büyük bloklar gelmeden önce tahtanın bir köşesinde veya kenarında en az 3x3'lük toplu bir boş alan koru.",
    };
  }

  // 4. Tahtanın merkezi erken tıkandı
  if (centerClutterMoves >= 5 || centerFilled >= 12) {
    return {
      title: "Tahtanın Merkezi Erken Tıkandı",
      mistakeDesc: "Hamlelerin çoğunda blokları tahtanın orta bölgesine yığdığın için alan ikiye bölündü ve esnekliğin azaldı.",
      advice: "Önce köşe ve dış kenarlardan başlayarak yerleşim kur; merkezi olabildiğince son turlara kadar açık tut.",
    };
  }

  // 5. Kombo serisi sık bozuldu veya uzun süre hat temizlenmedi
  if (comboBreaks >= 2 || maxMissStreak >= 6) {
    return {
      title: "Hat Temizliği Uzun Süre Gecikti",
      mistakeDesc:
        comboBreaks >= 2
          ? `Bu oyunda kombo serin ${comboBreaks} kez kesintiye uğradı ve bloklar arka arkaya temizlenemeden tahta doldu.`
          : `Üst üste ${maxMissStreak} hamle boyunca hiç hat patlatamadığın için tahta hızla sıkıştı.`,
      advice: "Aşağıdaki 3 bloğu koymadan önce hangisinin bir satır ya da sütunu tamamlayacağını belirleyip son hamleyi patlatmaya ayır.",
    };
  }

  // 6. Çoklu hat yerine tekli temizlik / dengesiz yığılma
  if (maxColFill - minColFill >= 5 || (multiClears === 0 && movesCount >= 8)) {
    return {
      title: "Satır ve Sütun Dengesi Bozuldu",
      mistakeDesc:
        maxColFill - minColFill >= 5
          ? "Bloklar tahtanın tek bir tarafında daha yüksek biriktiği için diğer taraftaki boşluklar değerlendirilemedi."
          : "Hamlelerin yalnızca tekli temizlikte kaldığı için tahta biriken taşlardan yeterince arınamadı.",
      advice: "Yüksek yığılan sütunları eritmeye öncelik ver ve mümkün olduğunda iki hattı aynı hamlede patlatacak kurulumlar yap.",
    };
  }

  // 7. Erken tur / genel hamle sıralaması
  return {
    title: "3 Bloğu Sıraya Koyarak Yerleştir",
    mistakeDesc: `Bu oyun ${movesCount} hamlede tahta yerleşimi sıkıştığı için sona erdi (doluluk: ${totalFilled}/64 hücre).`,
    advice: "Alttaki 3 parçayı tek tek değil bir bütün olarak değerlendir; önce en büyük veya köşeli parçaya yer açıp küçükleri sona bırak.",
  };
}

// Skora ve rekor büyüklüğüne göre dinamik metin boyutu:
// Kullanıcı kuralı: Sayılar dediği dikey orta çizgi sınırına (100.000+ puana) ulaşana kadar yazılar ASLA küçülmez.
// Sadece orta çizgi tavanına dayandığında kutu daha fazla büyüyemeyeceği için orantılı küçülür.
function getScoreTextClass(val: number): string {
  const str = val.toLocaleString("tr-TR");
  const len = str.length;
  // Dikey orta çizgiye dayanana kadar (0 - 99.999 puan arası, 6 karakter ve altı) yazı ASLA küçülmez!
  if (len <= 6) return "text-[15px] sm:text-[17px] font-black"; 
  // Sadece orta dikey çizgi sınırına dayandığında (100.000+ puan) kutu daha fazla büyüyemeyeceği için orantılı küçülür
  if (len <= 7) return "text-[12.5px] sm:text-[14px] font-black tracking-tight"; // 100.000 - 999.999
  return "text-[10px] sm:text-[11.5px] font-black tracking-tighter"; // 1.000.000+
}

function getGameOverScoreTextClass(val: number): string {
  const str = val.toLocaleString("tr-TR");
  const len = str.length;
  if (len <= 4) return "text-2xl sm:text-3xl font-black font-mono";
  if (len <= 6) return "text-xl sm:text-2xl font-black font-mono";
  if (len <= 7) return "text-lg sm:text-xl font-black font-mono tracking-tight";
  return "text-base sm:text-lg font-black font-mono tracking-tighter";
}

// Oyun başlangıcı ve tahta tamamen süpürüldüğünde kullanılan canlı renk paleti
const NORMAL_PALETTE = [
  "#f57715", // Vivid Orange
  "#e97089", // Candy Pink
  "#7654c6", // Violet Purple
  "#2f6af5", // Royal Blue
  "#22c55e", // Emerald Green
  "#f5a623", // Amber Yellow
  "#ef4444", // Crimson Red
];

export default function App() {
  // Game States
  const [gameState, setGameState] = useState<GameState>("MENU");
  const [isGameOverPending, setIsGameOverPending] = useState<boolean>(false);
  const [isGameStarting, setIsGameStarting] = useState<boolean>(false);
  const [isStarPortalTransitionActive, setIsStarPortalTransitionActive] = useState<boolean>(false);
  const isStarPortalTransitionActiveRef = useRef<boolean>(false);
  const [boardSweepCount, setBoardSweepCount] = useState<number>(1);
  const boardSweepCountRef = useRef<number>(0);
  const [sweepVariant, setSweepVariant] = useState<"CHARACTERS" | "VIDEO3">("CHARACTERS");
  const sweepVariantRef = useRef<"CHARACTERS" | "VIDEO3">("CHARACTERS");
  const [sweepOriginTheme, setSweepOriginTheme] = useState<"SPACE" | "BLUE" | "GREEN" | "ORANGE" | "PURPLE" | "CYAN" | "MINT" | null>(null);
  const [disableCssThemeTransition, setDisableCssThemeTransition] = useState<boolean>(false);
  const video3TraySyncedRef = useRef<boolean>(false);
  const [video3TraySwitched, setVideo3TraySwitched] = useState<boolean>(false);
  const totalBoardSweepsRef = useRef<number>(0);
  const activeExplosionSeqRef = useRef<number>(0);
  const pendingClearCoordsRef = useRef<Map<string, number>>(new Map());
  const [hasPlacedFirstBlock, setHasPlacedFirstBlock] = useState<boolean>(false);
  const [board, setBoard] = useState<(string | null)[][]>(
    Array(8).fill(null).map(() => Array(8).fill(null))
  );
  const boardRef = useRef<(string | null)[][]>(
    Array(8).fill(null).map(() => Array(8).fill(null))
  );
  const [trayBlocks, setTrayBlocks] = useState<(BlockShape | null)[]>([]);
  const [score, setScore] = useState<number>(0);
  const [displayScore, setDisplayScore] = useState<number>(0);
  const [pendingSweepBonusDisplay, setPendingSweepBonusDisplay] = useState<number>(0);
  const displayScoreRef = useRef<number>(0);
  displayScoreRef.current = displayScore;

  // Puan Tablosu: Sayı eklenince veya tahta temizleme bonusu sayaca ulaşınca akıcı şekilde yükselir
  useEffect(() => {
    const targetScore = Math.max(0, score - pendingSweepBonusDisplay);
    if (score === 0) {
      setDisplayScore(0);
      return;
    }
    const startScore = displayScoreRef.current;
    const diff = targetScore - startScore;

    if (diff === 0) return;
    if (diff < 0) {
      setDisplayScore(targetScore);
      return;
    }

    let animFrameId: number;
    // Küçük farklarda hızlıca birer birer, büyük bonuslarda akıcı ve belirgin sayaç yükselmesi
    const duration =
      diff >= 1000
        ? Math.min(760, Math.max(480, Math.round(diff * 0.14)))
        : Math.min(480, Math.max(160, diff * 12));
    const startTime = performance.now();

    const updateScoreTicker = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = diff >= 1000 ? 1 - Math.pow(1 - progress, 2) : progress;
      const current = Math.min(targetScore, Math.round(startScore + diff * eased));
      setDisplayScore(current);

      if (progress < 1 && current < targetScore) {
        animFrameId = requestAnimationFrame(updateScoreTicker);
      } else {
        setDisplayScore(targetScore);
      }
    };

    animFrameId = requestAnimationFrame(updateScoreTicker);
    return () => cancelAnimationFrame(animFrameId);
  }, [score, pendingSweepBonusDisplay]);

  const [highScore, setHighScore] = useState<number>(0);
  const [sessionStartHighScore, setSessionStartHighScore] = useState<number>(0);
  const sessionStartHighScoreRef = useRef<number>(0);
  sessionStartHighScoreRef.current = sessionStartHighScore;

  // REKOR ve PUAN tabloları: Yüksek puan yaptıkça (yan yana rakam arttıkça) eşit miktarda genişler.
  // Oyun sırasında yeni rekor kırılıp ilerlemeye devam edildikçe REKOR da PUAN gibi 1'er 1'er akıcı şekilde artar.
  const effectiveDisplayHighScore =
    gameState === "PLAYING"
      ? Math.max(sessionStartHighScore, displayScore)
      : Math.max(highScore, displayScore);
  const maxScoreDigits = Math.max(
    displayScore.toLocaleString("tr-TR").length,
    effectiveDisplayHighScore.toLocaleString("tr-TR").length
  );

  const scoreCardWidthClass = useMemo(() => {
    if (maxScoreDigits <= 3) return "w-[76px] sm:w-[88px]";
    if (maxScoreDigits <= 5) return "w-[88px] sm:w-[100px]";
    if (maxScoreDigits <= 6) return "w-[98px] sm:w-[110px]";
    return "w-[104px] sm:w-[116px]"; // Ekranın dikey orta çizgisini asla geçemeyen tavan sınır
  }, [maxScoreDigits]);
  const [comboCount, setComboCount] = useState<number>(0);
  const comboStreakRef = useRef<number>(0);
  const [missesSinceClear, setMissesSinceClear] = useState<number>(0);
  const missesSinceClearRef = useRef<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(() => audio.getMuted());
  const [sfxVolume, setSfxVolume] = useState<number>(() => audio.getVolume());
  const [currentTempoFactor, setCurrentTempoFactor] = useState<number>(1.0);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState<boolean>(true);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showMissions, setShowMissions] = useState<boolean>(false);
  const [activeMission, setActiveMission] = useState<GameMission | null>(null);
  const activeMissionRef = useRef<GameMission | null>(null);
  useEffect(() => {
    activeMissionRef.current = activeMission;
  }, [activeMission]);
  const gameStateRef = useRef<GameState>(gameState);
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);
  const missionCompletedRef = useRef<boolean>(false);
  const missionFailTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const iceSpawnRetryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [missionLinesCleared, setMissionLinesCleared] = useState<number>(0);
  const [missionIceCleared, setMissionIceCleared] = useState<number>(0);
  const [missionBlocksPlaced, setMissionBlocksPlaced] = useState<number>(0);
  const [missionCompletedModal, setMissionCompletedModal] = useState<GameMission | null>(null);
  const [missionFailedModal, setMissionFailedModal] = useState<GameMission | null>(null);
  const [showControlsGuide, setShowControlsGuide] = useState<boolean>(false);
  const [showAchievements, setShowAchievements] = useState<boolean>(false);
  const [showMyBadges, setShowMyBadges] = useState<boolean>(false);
  const [showAllMissionsCompleted, setShowAllMissionsCompleted] = useState<boolean>(false);
  const [playerStats, setPlayerStats] = useState<PlayerStats>(() => loadPlayerStats());
  const [unlockedAchievementsMap, setUnlockedAchievementsMap] = useState<Record<string, UnlockedAchievementData>>(() => loadUnlockedAchievements());
  const [currentUnlockedToast, setCurrentUnlockedToast] = useState<Achievement | null>(null);
  const unlockQueueRef = useRef<Achievement[]>([]);

  const processNextUnlockToast = useCallback(() => {
    if (unlockQueueRef.current.length > 0) {
      const nextAch = unlockQueueRef.current.shift()!;
      setCurrentUnlockedToast(nextAch);
    } else {
      setCurrentUnlockedToast(null);
    }
  }, []);

  const handleDismissUnlockToast = useCallback(() => {
    setCurrentUnlockedToast(null);
    setTimeout(() => {
      processNextUnlockToast();
    }, 250);
  }, [processNextUnlockToast]);

  const SILENT_BADGE_TOAST_LIMIT = 10;

  const triggerAchievementCheck = useCallback((statsUpdater: (prev: PlayerStats) => PlayerStats) => {
    setPlayerStats((prev) => {
      const nextStats = statsUpdater(prev);
      savePlayerStats(nextStats);

      let runningUnlockedCount = Object.keys(loadUnlockedAchievements()).length;
      const newUnlocks = evaluateAchievements(nextStats, (newAch) => {
        runningUnlockedCount += 1;
        // İlk 10 açılan rozette yukarıdan bildirim gösterme
        if (runningUnlockedCount > SILENT_BADGE_TOAST_LIMIT) {
          unlockQueueRef.current.push(newAch);
        }
      });

      if (newUnlocks.length > 0) {
        setUnlockedAchievementsMap(loadUnlockedAchievements());
        setCurrentUnlockedToast((curr) => {
          if (!curr && unlockQueueRef.current.length > 0) {
            return unlockQueueRef.current.shift() || null;
          }
          return curr;
        });
      }

      return nextStats;
    });
  }, []);

  // Check Daily Streak on mount and evaluate achievements
  useEffect(() => {
    const { stats } = checkAndUpdateDailyStreak();
    setPlayerStats(stats);
    const alreadyUnlocked = loadUnlockedAchievements();
    setUnlockedAchievementsMap(alreadyUnlocked);

    let runningUnlockedCount = Object.keys(alreadyUnlocked).length;
    const newUnlocks = evaluateAchievements(stats, (newAch) => {
      runningUnlockedCount += 1;
      // İlk 10 açılan rozette yukarıdan bildirim gösterme
      if (runningUnlockedCount > SILENT_BADGE_TOAST_LIMIT) {
        unlockQueueRef.current.push(newAch);
      }
    });
    if (newUnlocks.length > 0) {
      setUnlockedAchievementsMap(loadUnlockedAchievements());
      if (unlockQueueRef.current.length > 0) {
        setCurrentUnlockedToast(unlockQueueRef.current.shift() || null);
      }
    }

    const unlockAudio = () => {
      audio.preloadVideoBlastSounds();
      preloadAllMascotSprites();
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("touchstart", unlockAudio);
      window.removeEventListener("click", unlockAudio);
    };
    window.addEventListener("pointerdown", unlockAudio, { passive: true });
    window.addEventListener("touchstart", unlockAudio, { passive: true });
    window.addEventListener("click", unlockAudio, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("touchstart", unlockAudio);
      window.removeEventListener("click", unlockAudio);
    };
  }, []);
  const [isFirstVisit, setIsFirstVisit] = useState<boolean>(false);
  const [deviceType, setDeviceType] = useState<"PHONE" | "TABLET" | "PC" | null>(null);
  const [showDeviceSelection, setShowDeviceSelection] = useState<boolean>(false);
  const [currentTipIndex, setCurrentTipIndex] = useState<number>(0);
  const [gameOverVariant, setGameOverVariant] = useState<"BLUE_LOGO" | "PURPLE_CROWN" | "NEW_RECORD">("BLUE_LOGO");
  const gameOverCountRef = useRef<number>((() => {
    try {
      const saved = parseInt(localStorage.getItem("cube_puzzle_gameover_count") || "0", 10);
      return Number.isFinite(saved) && saved >= 0 ? saved : 0;
    } catch {
      return 0;
    }
  })());
  const [animatedGameOverScore, setAnimatedGameOverScore] = useState<number>(0);
  const [showGameOverMenu, setShowGameOverMenu] = useState<boolean>(false);
  const [showGameOverHintModal, setShowGameOverHintModal] = useState<boolean>(false);
  const [gameOverMistakeTip, setGameOverMistakeTip] = useState<GameOverMistakeTip>({
    title: "3 Bloğu Önceden Planla",
    mistakeDesc: "Tahtada yeni blokların sığacağı boş alan kalmadığı için oyun sona erdi.",
    advice: "Alttaki 3 bloğu sırasıyla planlayıp büyük parçalar için daima açık bir alan koru.",
  });
  const [gameMode, setGameMode] = useState<"CLASSIC" | "TIME_ATTACK" | "FROZEN" | "BOSS">("CLASSIC");
  const [timeLeft, setTimeLeft] = useState<number>(300); // 5 minutes for Time Attack
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [frozenCells, setFrozenCells] = useState<{[key: string]: number}>({}); // "r,c" -> ice level (1)
  const [fallingIceCells, setFallingIceCells] = useState<Record<string, boolean>>({}); // "r,c" -> animated falling drop
  const [frozenSpawns, setFrozenSpawns] = useState<number>(0);                 // count of spawn rounds (max 5)
  const [frozenCooldown, setFrozenCooldown] = useState<number>(0);               // seconds left until next spawn
  const [frozenSpawnTimerActive, setFrozenSpawnTimerActive] = useState<boolean>(false);
  const frozenCellsRef = useRef<Record<string, number>>({});
  const frozenSpawnsRef = useRef<number>(0);
  const frozenCooldownRef = useRef<number>(0);
  const [bossHealth, setBossHealth] = useState<number>(15);
  const [bossMaxHealth] = useState<number>(15);
  const [bossState, setBossState] = useState<"IDLE" | "HURT" | "DEFEATED">("IDLE");
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isTouchLandscapeBlocked, setIsTouchLandscapeBlocked] = useState<boolean>(false);
  const [isBoardMuted, setIsBoardMuted] = useState<boolean>(false);
  const isBoardMutedRef = useRef<boolean>(false);
  const sweepVibrateTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [isVibrationEnabled, setIsVibrationEnabled] = useState<boolean>(() => {
    try {
      const enabled = localStorage.getItem("cube_puzzle_vibration") !== "false";
      audio.setVibrationEnabled(enabled);
      return enabled;
    } catch {
      return true;
    }
  });
  const isVibrationEnabledRef = useRef<boolean>(isVibrationEnabled);
  isVibrationEnabledRef.current = isVibrationEnabled;

  const clearSweepVibration = useCallback(() => {
    sweepVibrateTimersRef.current.forEach((t) => clearTimeout(t));
    sweepVibrateTimersRef.current = [];
  }, []);

  const triggerBoardSweepVibration = useCallback(
    (variant: "VIDEO3" | "CHARACTERS") => {
      if (!isVibrationEnabledRef.current) return;
      const startDelayMs = variant === "VIDEO3" ? 115 : 250;
      const pattern = variant === "VIDEO3" ? [70, 35, 110, 40, 140] : [80, 40, 120, 45, 160];

      clearSweepVibration();
      const tStart = setTimeout(() => {
        if (!isVibrationEnabledRef.current) return;
        if (typeof window !== "undefined" && "navigator" in window && navigator.vibrate) {
          try {
            navigator.vibrate(pattern);
          } catch {}
        }
      }, startDelayMs);
      sweepVibrateTimersRef.current.push(tStart);
    },
    [clearSweepVibration]
  );

  const toggleVibration = useCallback(() => {
    setIsVibrationEnabled((prev) => {
      const next = !prev;
      isVibrationEnabledRef.current = next;
      audio.setVibrationEnabled(next);
      try {
        localStorage.setItem("cube_puzzle_vibration", next ? "true" : "false");
      } catch {}
      if (!next) {
        clearSweepVibration();
        if (typeof window !== "undefined" && "navigator" in window && navigator.vibrate) {
          try {
            navigator.vibrate(0);
          } catch {}
        }
      } else if (typeof window !== "undefined" && "navigator" in window && navigator.vibrate) {
        try {
          navigator.vibrate([40, 30, 40]);
        } catch {}
      }
      return next;
    });
  }, [clearSweepVibration]);
  const [showModeSelector, setShowModeSelector] = useState<boolean>(false);

  // Dragging States
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [draggingIndex, setDraggingIndex] = useState<number>(-1);
  const [dragPosition, setDragPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragPositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const rafIdRef = useRef<number | null>(null);
  const isSnappingBackRef = useRef<boolean>(false);
  const snapBackTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Hover Projection States
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [hoveredCol, setHoveredCol] = useState<number | null>(null);
  const [isHoveredFit, setIsHoveredFit] = useState<boolean>(false);

  // Visual Effects States
  const [boardGlowFlash, setBoardGlowFlash] = useState<string | null>(null);
  const [clearingColor, setClearingColor] = useState<string>("#38bdf8");

  // 15 Saniye Hareketsizlik İpucu Sistemi (En Uygun Hamleyi Gösteren Gölge/Işıma Efekti)
  const [hint, setHint] = useState<{
    trayIndex: number;
    shape: BlockShape;
    row: number;
    col: number;
  } | null>(null);
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Tahtanın blok koyunca veya patlama olunca ASLA hareket etmemesi için no-op fonksiyon
  const triggerBoardImpact = (_type: "PLACE" | "CLEAR", _intensity: number = 1) => {
    // Kullanıcı isteği: Blok koyunca ve patlama yapınca tahta KESİNLİKLE hareket etmesin
  };

  const [rocketExplosion, setRocketExplosion] = useState<RocketExplosionData | null>(null);
  const rocketExplosionRef = useRef<RocketExplosionData | null>(null);

  const [blockExplosion, setBlockExplosion] = useState<BlockBlastExplosionData | null>(null);
  const blockExplosionRef = useRef<BlockBlastExplosionData | null>(null);
  const [sweepingBlastCells, setSweepingBlastCells] = useState<Set<string>>(new Set());

  const [comboWave, setComboWave] = useState<ComboWaveData | null>(null);
  const comboWaveRef = useRef<ComboWaveData | null>(null);

  // 3x8 ve üzeri patlama sonunda tahta tamamen süpürülecekse tahta süpürme animasyonunu patlamadan sonra başlatma ve tepsiyi kilitli tutma bayrağı
  const [isSweepPending, setIsSweepPending] = useState<boolean>(false);
  const isSweepPendingRef = useRef<boolean>(false);

  const updateRocketExplosion = (val: RocketExplosionData | null | ((prev: RocketExplosionData | null) => RocketExplosionData | null)) => {
    setRocketExplosion(prev => {
      const next = typeof val === "function" ? val(prev) : val;
      rocketExplosionRef.current = next;
      return next;
    });
  };

  const updateBlockExplosion = (val: BlockBlastExplosionData | null | ((prev: BlockBlastExplosionData | null) => BlockBlastExplosionData | null)) => {
    setBlockExplosion(prev => {
      const next = typeof val === "function" ? val(prev) : val;
      blockExplosionRef.current = next;
      return next;
    });
    if (val === null) {
      setSweepingBlastCells(new Set());
    }
  };

  const updateComboWave = (val: ComboWaveData | null) => {
    comboWaveRef.current = val;
    setComboWave(val);
  };

  // Kullanıcı Kuralı: Normal görevlerde veya oyunlarda bloklar sanki patlama animasyonu varmış gibi kullanılamamazlık yapmasın
  const isLineExploding = (_r: number, _c: number): boolean => {
    return false;
  };
  const [comboBanner, setComboBanner] = useState<ComboEvent | null>(null);
  const [justPlacedCells, setJustPlacedCells] = useState<Set<string>>(new Set());
  const [temporaryLikeCells, setTemporaryLikeCells] = useState<Set<string>>(new Set());
  const comboZoneSequenceRef = useRef<number>(0);
  const clearFlightCountRef = useRef<number>(0);
  const recentPlacementsRef = useRef<{ r: number; c: number }[]>([]);
  const [isComboWaveEnabled, setIsComboWaveEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("cube_puzzle_3x8_explosion");
      return saved !== null ? saved === "true" : true;
    } catch {
      return true;
    }
  });

  const toggleComboWave = () => {
    audio.playClick();
    setIsComboWaveEnabled(prev => {
      const next = !prev;
      try {
        localStorage.setItem("cube_puzzle_3x8_explosion", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const [isDiagonalSweepEnabled, setIsDiagonalSweepEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("cube_puzzle_diagonal_sweep");
      return saved !== null ? saved === "true" : true;
    } catch {
      return true;
    }
  });

  const toggleDiagonalSweep = () => {
    audio.playClick();
    setIsDiagonalSweepEnabled(prev => {
      const next = !prev;
      try {
        localStorage.setItem("cube_puzzle_diagonal_sweep", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Her 3 blok konulduğunda yeni 3 bloğun gelme animasyonu için parti anahtarı
  const [trayBatchKey, setTrayBatchKey] = useState<number>(0);

  const [scorePopups, setScorePopups] = useState<ScorePopup[]>([]);
  const [floatingText, setFloatingText] = useState<{
    id: string;
    text: string;
    subText?: string;
    color: string;
    glowColor?: string;
    badgeIcon?: string;
  } | null>(null);

  // Theme Settings (Varsayılan tema: GECE MAVİSİ - image_b8c80ad2.png)
  const [theme, setTheme] = useState<"SPACE" | "BLUE" | "GREEN" | "ORANGE" | "PURPLE" | "CYAN" | "MINT">("BLUE");
  const themeRef = useRef<"SPACE" | "BLUE" | "GREEN" | "ORANGE" | "PURPLE" | "CYAN" | "MINT">("BLUE");
  themeRef.current = theme;
  const viewportRef = useRef<HTMLDivElement>(null);
  const [isLowPerfMode, setIsLowPerfMode] = useState<boolean>(false);

  const effectiveTileTheme = theme;

  // İpucu için önerilen bloğun temaya göre geçerli rengi (Görsel 1 ve Görsel 2'de kullanılır)
  const hintEffectiveColor = useMemo(() => {
    if (!hint || !hint.shape) return "#22c55e";
    return getThemeColor(hint.shape.color, effectiveTileTheme);
  }, [hint, effectiveTileTheme]);

  const themeStyles = {
    SPACE: {
      viewportBg: "bg-[#030213]",
      frameBg: "bg-[#05021a]",
      boardContainer: "bg-transparent border-2 border-sky-300/60 shadow-[0_12px_32px_rgba(0,0,0,0.55)]",
      emptyCell: "bg-transparent border border-sky-300/25 rounded-[6px]",
      primaryButton: "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500",
      accentText: "text-indigo-400",
      textGradient: "bg-gradient-to-b from-white via-indigo-100 to-violet-300",
      panelBg: "bg-slate-900/40 border-slate-800/40",
    },
    BLUE: {
      viewportBg: "bg-[linear-gradient(180deg,#554ea3_0%,#524b9e_30%,#50499a_62%,#4c4392_84%,#4a3f8b_100%)]",
      frameBg: "bg-[#50499a]",
      boardContainer: "bg-[#18154a] border-[2.5px] border-[#463bbb] shadow-[0_14px_32px_rgba(10,8,40,0.52)] rounded-[14px] p-1.5 sm:p-2",
      emptyCell: "bg-[#1e1b59] border border-[#161346] rounded-[3px]",
      primaryButton: "bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-400 hover:to-blue-500 text-white shadow-[0_8px_20px_rgba(55,48,163,0.45)]",
      accentText: "text-indigo-200",
      textGradient: "bg-gradient-to-b from-white via-indigo-100 to-indigo-200",
      panelBg: "bg-[#18154a]/92 border-[#463bbb]/65",
    },
    // ORMAN YEŞİLİ (Paylaşılan Görsel: Gök Mavisi Arka Plan, Açık Buz Grid Tahta & Açık Lacivert/Mavi 3D Bloklar)
    GREEN: {
      viewportBg: "bg-[linear-gradient(180deg,#8ad0ff_0%,#82cbfa_28%,#7bc1fa_55%,#70bbf9_78%,#6ab5f8_100%)]",
      frameBg: "bg-[#7bc1fa]",
      boardContainer: "bg-[#7dbad5] border-[4px] sm:border-[5px] border-[#5d9fe0] shadow-[0_0_0_1px_rgba(175,226,255,0.55),0_10px_26px_rgba(32,102,175,0.28)] rounded-[12px] p-1",
      emptyCell: "bg-[#a6e3ff] border-[0.5px] border-[#7dbad5] rounded-none",
      primaryButton: "bg-gradient-to-r from-[#1269f0] to-[#0f48df] hover:from-[#267af8] hover:to-[#1a56ec] text-white",
      accentText: "text-sky-950",
      textGradient: "bg-gradient-to-b from-white via-sky-50 to-sky-200",
      panelBg: "bg-[#dff4ff]/95 border-[#5d9fe0]/80 text-sky-950",
    },
    // 2. GÖRSEL: KUZEY IŞIKLARI (Buz Akua Açık Mavi Arka Plan & Temiz Açık Buz Tablosu)
    CYAN: {
      viewportBg: "bg-gradient-to-b from-[#7de7f4] via-[#6be0f1] to-[#5ad8ec]",
      frameBg: "bg-[#6be0f1]",
      boardContainer: "bg-[#def4f8] border-[3.5px] border-white/80 shadow-[0_12px_32px_rgba(50,175,195,0.35)] rounded-[20px] p-1.5 sm:p-2",
      emptyCell: "bg-[#def4f8] border border-[#9de2ec] rounded-[2px]",
      primaryButton: "bg-gradient-to-r from-sky-400 to-teal-400 hover:from-sky-300 hover:to-teal-300 text-sky-950 font-bold",
      accentText: "text-sky-950",
      textGradient: "bg-gradient-to-b from-sky-950 via-teal-900 to-cyan-900",
      panelBg: "bg-[#def4f8]/95 border-white/80 text-sky-950 shadow-md",
    },
    // 3. GÖRSEL: KOZMETİK AMETİST (KULLANICI İSTEĞİ: Tema Arka Planı: MOR, Tahtası: AÇIK MOR)
    PURPLE: {
      viewportBg: "bg-[#250542]",
      frameBg: "bg-[#250542]",
      boardContainer: "bg-[#b57edc]/40 border-[3.5px] border-[#d8b4fe] shadow-[0_0_28px_rgba(216,180,254,0.45),0_12px_36px_rgba(59,7,100,0.6)] rounded-2xl p-2 sm:p-2.5",
      emptyCell: "bg-[#c084fc]/35 border border-[#d8b4fe]/60 rounded-[5px]",
      primaryButton: "bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-500 hover:from-purple-500 hover:to-pink-400 shadow-[0_4px_16px_rgba(196,181,253,0.4)]",
      accentText: "text-purple-200",
      textGradient: "bg-gradient-to-b from-white via-purple-100 to-pink-200",
      panelBg: "bg-[#3b0764]/95 border-[#d8b4fe]/60",
    },
    // 4. GÖRSEL: GÜN BATIMI (Sıcak Ahşap Masa, Orijinal Ahşap Çerçeve, Koyu Çikolata Zemin, Ahşap Lifli Bloklar)
    ORANGE: {
      viewportBg: "bg-[#7d3314]",
      frameBg: "bg-[#7d3314]",
      boardContainer: "bg-[#25120a] border-[7px] border-[#8a4223] shadow-[0_16px_36px_rgba(30,10,4,0.65),inset_0_5px_14px_rgba(0,0,0,0.85),inset_0_1px_3px_rgba(0,0,0,0.95)] rounded-[22px] p-2",
      emptyCell: "bg-[#1c0c05] border border-[#2d1408] shadow-[inset_0_1px_2px_rgba(0,0,0,0.7)] rounded-[5px]",
      primaryButton: "bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500",
      accentText: "text-amber-300",
      textGradient: "bg-gradient-to-b from-white via-amber-100 to-orange-100",
      panelBg: "bg-[#25120a]/90 border-[#8a4223]/70",
    },
    // 5. GÖRSEL: NANE YEŞİLİ (Koyu Yeşil Arka Plan & Toz Yeşili Oyun Tahtası & 4K Kristal Bloklar)
    MINT: {
      viewportBg: "bg-[#05140f]",
      frameBg: "bg-[#05140f]",
      boardContainer: "bg-[#54786c] border-[3.5px] border-[#709587] shadow-[0_16px_36px_rgba(3,15,10,0.55),inset_0_2px_5px_rgba(255,255,255,0.22),inset_0_-2px_5px_rgba(0,0,0,0.3)] rounded-[20px] p-2",
      emptyCell: "bg-[#486b5e] border border-[#5d8374] shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.3)] rounded-[5px]",
      primaryButton: "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-[0_4px_16px_rgba(16,185,129,0.35)]",
      accentText: "text-emerald-300",
      textGradient: "bg-gradient-to-b from-white via-emerald-100 to-teal-200",
      panelBg: "bg-[#09231a]/95 border-[#54786c]/60",
    },
  };

  // Temalara göre gelen her 3'lü blok setinin parçalarının renkleri:
  // - Kuzey Işıkları (CYAN): Somon mercan pembe, altın sarısı, açık buz mavisi
  // - Kozmetik Ametist (PURPLE): KULLANICI İSTEĞİ: Mor (#7e22ce), Açık Mor (#c084fc), Toz Pembe (#f497b6) olarak 3 adet her gelişte farklı 3 renk
  const ensureThemeDistinctColors = (
    shapes: (BlockShape | null)[],
    currentTheme: string
  ): (BlockShape | null)[] => {
    if (currentTheme === "CYAN") {
      const cyanColors = ["#ef7878", "#f5ad26", "#4ec3e0"];
      const shuffled = [...cyanColors].sort(() => Math.random() - 0.5);
      return shapes.map((shape, idx) => {
        if (!shape) return null;
        return {
          ...shape,
          color: shuffled[idx % shuffled.length],
        };
      });
    }
    if (currentTheme === "BLUE") {
      // Gece Mavisi: Paylaşılan görseldeki tüm 7 canlı Block Blast rengi (Turuncu, Mavi, Sarı, Kırmızı, Mor, Yeşil, Camgöbeği)
      const bluePalette = ["#f8742b", "#407dfd", "#f3c40c", "#ec2e35", "#e235fd", "#0fd00d", "#19c3f0"];
      const shuffled = [...bluePalette].sort(() => Math.random() - 0.5);
      return shapes.map((shape, idx) => {
        if (!shape) return null;
        return {
          ...shape,
          color: shuffled[idx % shuffled.length],
        };
      });
    }
    if (currentTheme === "ORANGE") {
      // Gün Batımı: Orijinal sıcak ahşap renkleri (Kullanıcı isteği: Yeşil kaldırıldı)
      const orangePalette = ["#edab14", "#e76b0b", "#d1272b", "#2965d8", "#9336b7"];
      const shuffled = [...orangePalette].sort(() => Math.random() - 0.5);
      return shapes.map((shape, idx) => {
        if (!shape) return null;
        return {
          ...shape,
          color: shuffled[idx % shuffled.length],
        };
      });
    }
    if (currentTheme === "PURPLE") {
      // Kozmetik Ametist: 3 renk -> Mor (#7e22ce), Açık Mor (#c084fc), Toz Pembe (#f497b6)
      const amethystColors = ["#7e22ce", "#c084fc", "#f497b6"];
      const shuffled = [...amethystColors].sort(() => Math.random() - 0.5);
      return shapes.map((shape, idx) => {
        if (!shape) return null;
        return {
          ...shape,
          color: shuffled[idx % shuffled.length],
        };
      });
    }
    if (currentTheme === "GREEN") {
      // Orman Yeşili: Canlı Açık Lacivert (#0f48df) ve Canlı Mavi (#1269f0) 2 renk
      const greenBluePair = ["#1269f0", "#0f48df", Math.random() < 0.5 ? "#1269f0" : "#0f48df"];
      const shuffled = [...greenBluePair].sort(() => Math.random() - 0.5);
      return shapes.map((shape, idx) => {
        if (!shape) return null;
        return {
          ...shape,
          color: shuffled[idx % shuffled.length],
        };
      });
    }
    return shapes;
  };

  // KULLANICI KURALI: Başka bir temaya geçildiğinde Kozmetik Ametist'in renkleri kesinlikle o temaya sirayet etmez; orijinal palete döner!
  const restoreDefaultThemeColors = (shapes: (BlockShape | null)[]): (BlockShape | null)[] => {
    const chosenColors: string[] = [];
    return shapes.map((shape) => {
      if (!shape) return null;
      const available = NORMAL_PALETTE.filter(c => !chosenColors.includes(c));
      const col = available[Math.floor(Math.random() * available.length)] || NORMAL_PALETTE[0];
      chosenColors.push(col);
      return {
        ...shape,
        color: col,
      };
    });
  };

  const syncTrayColorsForTheme = (
    newTheme: "SPACE" | "BLUE" | "GREEN" | "ORANGE" | "PURPLE" | "CYAN" | "MINT"
  ) => {
    if (newTheme === "CYAN" || newTheme === "PURPLE" || newTheme === "BLUE" || newTheme === "ORANGE" || newTheme === "GREEN") {
      setTrayBlocks(prev => ensureThemeDistinctColors(prev, newTheme));
    } else {
      setTrayBlocks(prev => restoreDefaultThemeColors(prev));
    }
  };

  const changeTheme = (
    newTheme: "SPACE" | "BLUE" | "GREEN" | "ORANGE" | "PURPLE" | "CYAN" | "MINT",
    deferTraySync = false
  ) => {
    if (!deferTraySync) {
      setDisableCssThemeTransition(false);
    }
    setTheme(newTheme);
    localStorage.setItem("block_blast_theme", newTheme);
    if (!deferTraySync) {
      syncTrayColorsForTheme(newTheme);
    }
  };

  // Kullanıcı Kuralı: Oyun tahtamızın etrafını dolayan ışık ana tema hariç diğerleri kendi tema rengi olarak değişir
  const getBoardThemeVisual = (targetTheme: "SPACE" | "BLUE" | "GREEN" | "ORANGE" | "PURPLE" | "CYAN" | "MINT") => {
    switch (targetTheme) {
      case "BLUE":
        return {
          borderColor: "border-[#463bbb]",
          containerBg: "bg-[#18154a]",
          boxShadow: "0 14px 32px rgba(10, 8, 40, 0.52), inset 0 1px 0 rgba(165, 162, 245, 0.24), inset 0 -1px 0 rgba(12, 10, 44, 0.7)",
          glowHex: "#463bbb",
          emptyCell: "bg-[#1e1b59] border border-[#161346] shadow-[inset_0_1px_1px_rgba(10,8,36,0.42)]",
        };
      case "GREEN":
        return {
          borderColor: "border-[#5d9fe0]",
          containerBg: "bg-[#7dbad5]",
          boxShadow: "0 0 0 1px rgba(175, 226, 255, 0.55), 0 10px 26px rgba(32, 102, 175, 0.28), inset 0 2px 4px rgba(30, 88, 155, 0.32)",
          glowHex: "#1269f0",
          emptyCell: "bg-[#a6e3ff] border-[0.5px] border-[#7dbad5]",
        };
      case "CYAN":
        return {
          borderColor: "border-[#45bed3]",
          containerBg: "bg-[#8bd7e4]",
          boxShadow: "0 0 0 1px rgba(215, 250, 255, 0.65), 0 10px 26px rgba(24, 134, 156, 0.24), inset 0 2px 4px rgba(22, 118, 140, 0.24)",
          glowHex: "#4ec3e0",
          emptyCell: "bg-[#e4fafd] border-[0.5px] border-[#8bd7e4]",
        };
      case "PURPLE":
        return {
          borderColor: "border-[#d8b4fe]",
          containerBg: "bg-[#b57edc]/45",
          boxShadow: "0 0 28px rgba(216,180,254,0.45), 0 12px 36px rgba(59,7,100,0.6)",
          glowHex: "#d8b4fe",
          emptyCell: "bg-[#c084fc]/35 border border-[#d8b4fe]/60",
        };
      case "ORANGE":
        return {
          borderColor: "border-[#deb297]",
          containerBg: "bg-[#33150d]",
          boxShadow: "0 14px 35px rgba(50,15,5,0.6), inset 0 2px 4px rgba(255,230,210,0.3)",
          glowHex: "#deb297",
          emptyCell: "bg-[#290f07] border border-[#401a0c]",
        };
      case "MINT":
        return {
          borderColor: "border-[#709587]",
          containerBg: "bg-[#54786c]",
          boxShadow: "0 0 24px rgba(84,120,108,0.35), 0 16px 36px rgba(3,15,10,0.55)",
          glowHex: "#709587",
          emptyCell: "bg-[#486b5e] border border-[#5d8374]",
        };
      case "SPACE":
      default:
        return {
          borderColor: "border-sky-300/65",
          containerBg: "bg-transparent",
          boxShadow: "0 0 26px rgba(56,189,248,0.42), 0 14px 32px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(186,230,253,0.22)",
          glowHex: "#38bdf8",
          emptyCell: "bg-transparent border border-sky-300/26",
        };
    }
  };

  const themeBoardLight = useMemo(() => getBoardThemeVisual(theme), [theme]);

  const getBoardContainerSizeClass = (t: "SPACE" | "BLUE" | "GREEN" | "ORANGE" | "PURPLE" | "CYAN" | "MINT") =>
    t === "BLUE"
      ? "p-1.5 sm:p-2 max-w-[412px] sm:max-w-[422px]"
      : t === "GREEN" || t === "CYAN"
      ? "p-1 sm:p-1.5 max-w-[404px] sm:max-w-[414px]"
      : "p-2.5 sm:p-3.5 max-w-[400px] sm:max-w-[410px]";

  const getBoardContainerBorderClass = (t: "SPACE" | "BLUE" | "GREEN" | "ORANGE" | "PURPLE" | "CYAN" | "MINT") =>
    t === "ORANGE"
      ? "rounded-[22px] sm:rounded-[26px] border-[6px] sm:border-[8px]"
      : t === "BLUE"
      ? "rounded-[14px] sm:rounded-[16px] border-[2.5px]"
      : t === "GREEN" || t === "CYAN"
      ? "rounded-[12px] sm:rounded-[14px] border-[4px] sm:border-[5px]"
      : "rounded-[26px] sm:rounded-[30px] border-2";

  const getBoardContainerFrameInsetClass = (t: "SPACE" | "BLUE" | "GREEN" | "ORANGE" | "PURPLE" | "CYAN" | "MINT") =>
    t === "ORANGE"
      ? "-inset-[6px] sm:-inset-[8px]"
      : t === "BLUE"
      ? "-inset-[2.5px]"
      : t === "GREEN" || t === "CYAN"
      ? "-inset-[4px] sm:-inset-[5px]"
      : "-inset-[2px]";

  const getBoardEmptyCellClass = (
    t: "SPACE" | "BLUE" | "GREEN" | "ORANGE" | "PURPLE" | "CYAN" | "MINT",
    visual: ReturnType<typeof getBoardThemeVisual>
  ) =>
    t === "BLUE"
      ? `rounded-[4px] sm:rounded-[5px] ${visual.emptyCell}`
      : t === "ORANGE"
      ? `rounded-[5px] sm:rounded-[6px] ${visual.emptyCell} shadow-[inset_0_2px_4px_rgba(0,0,0,0.85)]`
      : t === "GREEN" || t === "CYAN"
      ? `rounded-none ${visual.emptyCell}`
      : t === "SPACE"
      ? `rounded-[6px] sm:rounded-[7px] ${visual.emptyCell}`
      : `rounded-[6px] sm:rounded-[7px] ${visual.emptyCell} shadow-[inset_0_1.5px_3.5px_rgba(0,0,0,0.45)]`;

  // Refs
  const frameRef = useRef<HTMLDivElement>(null);
  const boardRectRef = useRef<DOMRect | null>(null);
  const frameRectRef = useRef<DOMRect | null>(null);
  const [spaceTrayMetrics, setSpaceTrayMetrics] = useState<{
    frameW: number;
    frameH: number;
    slots: { dx: number; dy: number }[];
  } | null>(null);
  const isPlacingRef = useRef<boolean>(false);
  const praiseIndexRef = useRef<number>(0);
  const movesCountRef = useRef<number>(0);
  const missionBlocksPlacedRef = useRef<number>(0);
  const hasPlacedThisDragRef = useRef<boolean>(false);
  const missionLinesRef = useRef<number>(0);
  const missionIceRef = useRef<number>(0);
  const maxComboRef = useRef<number>(0);
  const multiClearsRef = useRef<number>(0);
  const isolatedHolesCreatedRef = useRef<number>(0);
  const centerClutterMovesRef = useRef<number>(0);
  const comboBreaksCountRef = useRef<number>(0);
  const maxMissStreakRef = useRef<number>(0);
  const currentMissStreakRef = useRef<number>(0);
  const consecutiveNonExplodingBlocksRef = useRef<number>(0);
  const particleRef = useRef<{
    spawnBurst: (x: number, y: number, color: string, count?: number, isRainbow?: boolean) => void;
    spawnConfetti: (color: string) => void;
  } | null>(null);
  const newRecordParticleRef = useRef<{
    spawnBurst: (x: number, y: number, color: string, count?: number, isRainbow?: boolean) => void;
    spawnConfetti: (color: string) => void;
  } | null>(null);
  const newRecordConfettiFiredRef = useRef<boolean>(false);
  const handleNewRecordParticleRef = useCallback(
    (ref: {
      spawnBurst: (x: number, y: number, color: string, count?: number, isRainbow?: boolean) => void;
      spawnConfetti: (color: string) => void;
    }) => {
      newRecordParticleRef.current = ref;
      if (!newRecordConfettiFiredRef.current) {
        newRecordConfettiFiredRef.current = true;
        requestAnimationFrame(() => {
          ref.spawnConfetti("#fbbf24");
          ref.spawnConfetti("#f43f5e");
          ref.spawnConfetti("#10b981");
          ref.spawnConfetti("#22d3ee");
        });
      }
    },
    []
  );

  const getFrameOffset = () => {
    if (frameRectRef.current) {
      return { x: frameRectRef.current.left, y: frameRectRef.current.top };
    }
    if (frameRef.current) {
      const rect = frameRef.current.getBoundingClientRect();
      frameRectRef.current = rect;
      return { x: rect.left, y: rect.top };
    }
    return { x: 0, y: 0 };
  };

  // Helper to retrieve the high score key based on current game mode
  const getHighScoreKey = (mode: "CLASSIC" | "TIME_ATTACK" | "FROZEN" | "BOSS") => {
    if (mode === "CLASSIC") return "block_blast_highscore";
    return `block_blast_highscore_${mode}`;
  };

  // Load mode-specific High Score on mode switch and clear cached rects
  useEffect(() => {
    boardRectRef.current = null;
    frameRectRef.current = null;
    const key = getHighScoreKey(gameMode);
    const savedHighScore = localStorage.getItem(key);
    if (savedHighScore) {
      const scoreNum = parseInt(savedHighScore, 10);
      setHighScore(scoreNum);
      setSessionStartHighScore(scoreNum);
      sessionStartHighScoreRef.current = scoreNum;
    } else {
      setHighScore(0);
      setSessionStartHighScore(0);
      sessionStartHighScoreRef.current = 0;
    }
  }, [gameMode]);

  // Initialize Sound and Preferences
  useEffect(() => {
    const savedMute = localStorage.getItem("block_blast_muted");
    if (savedMute) {
      const muted = savedMute === "true";
      setIsMuted(muted);
      audio.setMute(muted);
    }
    const savedVoice = localStorage.getItem("block_blast_voice");
    if (savedVoice !== null) {
      const voiceEnabled = savedVoice === "true";
      setIsVoiceEnabled(voiceEnabled);
      audio.setVoiceEnabled(voiceEnabled);
    }
    const savedTheme = localStorage.getItem("block_blast_theme");
    if (savedTheme === "SPACE" || savedTheme === "BLUE" || savedTheme === "GREEN" || savedTheme === "ORANGE" || savedTheme === "PURPLE" || savedTheme === "CYAN" || savedTheme === "MINT") {
      setTheme(savedTheme);
      if (savedTheme === "CYAN" || savedTheme === "PURPLE" || savedTheme === "BLUE" || savedTheme === "ORANGE" || savedTheme === "GREEN") {
        setTrayBlocks(prev => ensureThemeDistinctColors(prev, savedTheme));
      }
    } else {
      setTheme("BLUE");
      setTrayBlocks(prev => ensureThemeDistinctColors(prev, "BLUE"));
    }
    const savedLowPerf = localStorage.getItem("cube_puzzle_low_perf");
    if (savedLowPerf) {
      setIsLowPerfMode(savedLowPerf === "true");
    }

    // First visit check for controls guide
    const isFirst = localStorage.getItem("cube_puzzle_first_time") !== "done";
    if (isFirst) {
      setIsFirstVisit(true);
      setShowControlsGuide(true);
    }

    // Automatic Device Detection on launch (Phone / Tablet / PC)
    const savedDevice = localStorage.getItem("cube_puzzle_device_type");
    if (savedDevice === "PHONE" || savedDevice === "TABLET" || savedDevice === "PC") {
      setDeviceType(savedDevice as any);
    } else {
      const ua = navigator.userAgent || "";
      const isMobileUa = /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
      const isTabletUa = /iPad|Tablet/i.test(ua);
      const maxTouch = navigator.maxTouchPoints || 0;
      const width = window.innerWidth;
      let detected: "PHONE" | "TABLET" | "PC" = "PC";
      if (isMobileUa || (maxTouch > 0 && width < 640)) {
        detected = "PHONE";
      } else if (isTabletUa || (maxTouch > 0 && width >= 640 && width < 1024)) {
        detected = "TABLET";
      } else {
        detected = "PC";
      }
      setDeviceType(detected);
      localStorage.setItem("cube_puzzle_device_type", detected);
    }
    setShowDeviceSelection(false);

    // Warm up Web Audio context on first interaction to eliminate initial audio lag
    const handleWarmup = () => {
      audio.playClick();
      window.removeEventListener("pointerdown", handleWarmup);
      window.removeEventListener("touchstart", handleWarmup);
    };
    window.addEventListener("pointerdown", handleWarmup);
    window.addEventListener("touchstart", handleWarmup);

    return () => {
      window.removeEventListener("pointerdown", handleWarmup);
      window.removeEventListener("touchstart", handleWarmup);
    };
  }, []);

  // Fullscreen & Strict Mobile/Tablet Portrait Orientation Lock
  const isTouchMobileOrTablet = useCallback((): boolean => {
    if (typeof window === "undefined") return false;
    const ua = navigator.userAgent || "";
    const isMobileOrTabletUa = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Tablet/i.test(ua);
    const isIpadOs = navigator.platform === "MacIntel" && (navigator.maxTouchPoints || 0) > 1;
    const isCoarsePointer = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
    const hasTouch = (navigator.maxTouchPoints || 0) > 0;
    const shortSide = Math.min(window.screen?.width || window.innerWidth, window.screen?.height || window.innerHeight);
    return isMobileOrTabletUa || isIpadOs || (isCoarsePointer && hasTouch && shortSide <= 1024);
  }, []);

  const attemptPortraitLock = useCallback(() => {
    try {
      const orientation = (screen as Screen & { orientation?: { lock?: (mode: string) => Promise<void> } }).orientation;
      if (orientation && typeof orientation.lock === "function") {
        orientation.lock("portrait").catch(() => {});
      }
    } catch {
      // Orientation lock API not supported on this browser
    }
  }, []);

  const enterFullscreenAndLockPortrait = useCallback(() => {
    if (!isTouchMobileOrTablet()) return;
    const element = document.documentElement;
    if (!document.fullscreenElement) {
      if (element.requestFullscreen) {
        element
          .requestFullscreen()
          .then(() => attemptPortraitLock())
          .catch(() => attemptPortraitLock());
        return;
      }
      if ((element as any).webkitRequestFullscreen) {
        try {
          (element as any).webkitRequestFullscreen();
        } catch {}
      } else if ((element as any).msRequestFullscreen) {
        try {
          (element as any).msRequestFullscreen();
        } catch {}
      }
    }
    attemptPortraitLock();
  }, [attemptPortraitLock, isTouchMobileOrTablet]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const activeFs = !!document.fullscreenElement;
      setIsFullscreen(activeFs);
      if (activeFs && isTouchMobileOrTablet()) {
        attemptPortraitLock();
      }
    };

    const handleOrientationCheck = () => {
      boardRectRef.current = null;
      frameRectRef.current = null;
      if (isTouchMobileOrTablet()) {
        const isLandscape = window.innerWidth > window.innerHeight;
        setIsTouchLandscapeBlocked(isLandscape);
      } else {
        setIsTouchLandscapeBlocked(false);
      }
    };

    handleOrientationCheck();
    attemptPortraitLock();

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("mozfullscreenchange", handleFullscreenChange);
    document.addEventListener("MSFullscreenChange", handleFullscreenChange);
    window.addEventListener("resize", handleOrientationCheck);
    window.addEventListener("orientationchange", handleOrientationCheck);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
      document.removeEventListener("mozfullscreenchange", handleFullscreenChange);
      document.removeEventListener("MSFullscreenChange", handleFullscreenChange);
      window.removeEventListener("resize", handleOrientationCheck);
      window.removeEventListener("orientationchange", handleOrientationCheck);
    };
  }, [attemptPortraitLock, isTouchMobileOrTablet]);

  // Ultra-responsive fast touch and mouse click handler to eliminate mobile browser 300ms delays
  const handleFastClick = (action: () => void) => (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button === 0 || e.pointerType === "touch") {
      e.preventDefault();
      action();
    }
  };

  // Game over bottom-to-top sweep filling animation timers
  const gameOverTimersRef = useRef<NodeJS.Timeout[]>([]);

  const clearGameOverTimers = () => {
    gameOverTimersRef.current.forEach((t) => clearTimeout(t));
    gameOverTimersRef.current = [];
  };

  // Game start bottom-to-top sweep filling animation timers
  const gameStartTimersRef = useRef<NodeJS.Timeout[]>([]);

  const clearGameStartTimers = () => {
    gameStartTimersRef.current.forEach((t) => clearTimeout(t));
    gameStartTimersRef.current = [];
  };

  // Post-explosion sweep delay & watchdog timers
  const sweepDelayTimerRef = useRef<NodeJS.Timeout | null>(null);
  const sweepWatchdogTimerRef = useRef<NodeJS.Timeout | null>(null);

  const clearSweepDelayTimer = () => {
    if (sweepDelayTimerRef.current) {
      clearTimeout(sweepDelayTimerRef.current);
      sweepDelayTimerRef.current = null;
    }
    if (sweepWatchdogTimerRef.current) {
      clearTimeout(sweepWatchdogTimerRef.current);
      sweepWatchdogTimerRef.current = null;
    }
  };

  // Tahtada hiç blok kalmayacak patlama yapıldığında Video 1 Yıldız Portali Geçiş Animasyonu ve Tema Değişimi
  const triggerStarPortalTransition = () => {
    if (isStarPortalTransitionActiveRef.current) return;
    isStarPortalTransitionActiveRef.current = true;
    clearSweepDelayTimer();

    const activeTheme = themeRef.current;
    const nextTotalSweep = totalBoardSweepsRef.current + 1;
    totalBoardSweepsRef.current = nextTotalSweep;

    if (nextTotalSweep % 3 === 0) {
      // 3. tahta süpürme (Video 3) başladığı anda devam eden patlama animasyonunu direkt yok et
      updateRocketExplosion(null);
      updateBlockExplosion(null);
      updateComboWave(null);
      setSweepingBlastCells(new Set());

      if (pendingClearCoordsRef.current.size > 0) {
        const pendingCoords: [number, number][] = [];
        for (const coord of pendingClearCoordsRef.current.keys()) {
          const [r, c] = coord.split(",").map(Number);
          pendingCoords.push([r, c]);
        }
        pendingClearCoordsRef.current.clear();

        if (boardRef.current && boardRef.current.length === 8) {
          const syncBoard = boardRef.current.map(row => [...row]);
          for (const [r, c] of pendingCoords) {
            syncBoard[r][c] = null;
          }
          boardRef.current = syncBoard;
        }

        setBoard(prev => {
          const updated = prev.map(row => [...row]);
          for (const [r, c] of pendingCoords) {
            updated[r][c] = null;
          }
          return updated;
        });
      }

      setComboBanner(null);
      const nextThemeItem = getNextTheme(activeTheme);
      viewportRef.current?.style.setProperty("--v3-bg-alpha", "0");
      frameRef.current?.style.setProperty("--v3-bg-alpha", "0");
      video3TraySyncedRef.current = false;
      setVideo3TraySwitched(false);
      setDisableCssThemeTransition(true);
      setSweepOriginTheme(activeTheme);
      changeTheme(nextThemeItem.theme, true);
      sweepVariantRef.current = "VIDEO3";
      setSweepVariant("VIDEO3");
      setIsStarPortalTransitionActive(true);
      triggerBoardSweepVibration("VIDEO3");
    } else {
      const nextSweepNum = (boardSweepCountRef.current % 7) + 1;
      boardSweepCountRef.current = nextSweepNum;
      setBoardSweepCount(nextSweepNum);
      setDisableCssThemeTransition(false);
      setSweepOriginTheme(null);
      sweepVariantRef.current = "CHARACTERS";
      setSweepVariant("CHARACTERS");
      setIsStarPortalTransitionActive(true);
      triggerBoardSweepVibration("CHARACTERS");
    }

    isPlacingRef.current = true;
  };

  // Karakterli süpürme patlama animasyonu bittikten hemen sonra (20ms), 3. süpürme (Video 3) normal patlama animasyonu başladıktan 50ms sonra gelir
  const schedulePostExplosionSweep = (customDelayMs?: number) => {
    if (!isSweepPendingRef.current || isStarPortalTransitionActiveRef.current) return;
    if (customDelayMs === undefined && sweepDelayTimerRef.current) return;
    clearSweepDelayTimer();
    const isVideo3Next = (totalBoardSweepsRef.current + 1) % 3 === 0;
    const delayMs = customDelayMs ?? (isVideo3Next ? 50 : 20);
    sweepDelayTimerRef.current = setTimeout(() => {
      sweepDelayTimerRef.current = null;
      if (!isSweepPendingRef.current || isBoardMutedRef.current || isStarPortalTransitionActiveRef.current) return;
      if (!isVideo3Next) {
        particleRef.current?.spawnConfetti("#fbbf24");
        particleRef.current?.spawnConfetti("#f43f5e");
        particleRef.current?.spawnConfetti("#10b981");
        particleRef.current?.spawnConfetti("#22d3ee");
        triggerComboFloater("MÜKEMMEL TEMİZLİK!", `Tahta Temizleme Bonusu! +5.000 Puan`, "#fbbf24", "#eab308");
      }
      triggerStarPortalTransition();
    }, delayMs);
  };

  const handleStarPortalTransitionComplete = () => {
    clearSweepDelayTimer();
    viewportRef.current?.style.setProperty("--v3-bg-alpha", "1");
    frameRef.current?.style.setProperty("--v3-bg-alpha", "1");
    if (sweepVariantRef.current === "VIDEO3" && !video3TraySyncedRef.current) {
      video3TraySyncedRef.current = true;
      setVideo3TraySwitched(true);
      syncTrayColorsForTheme(themeRef.current);
    }
    isStarPortalTransitionActiveRef.current = false;
    setIsStarPortalTransitionActive(false);
    clearSweepVibration();
    setPendingSweepBonusDisplay(0);
    setSweepOriginTheme(null);
    setVideo3TraySwitched(false);
    isSweepPendingRef.current = false;
    setIsSweepPending(false);
    isPlacingRef.current = false;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!isStarPortalTransitionActiveRef.current) {
          setDisableCssThemeTransition(false);
        }
      });
    });
  };

  const handleV3ThemeSwitchRef = useRef((nextTheme: "SPACE" | "BLUE" | "GREEN" | "ORANGE" | "PURPLE" | "CYAN" | "MINT") => {
    changeTheme(nextTheme);
  });
  handleV3ThemeSwitchRef.current = (nextTheme) => changeTheme(nextTheme);
  const handleV3ThemeSwitch = useCallback((nextTheme: "SPACE" | "BLUE" | "GREEN" | "ORANGE" | "PURPLE" | "CYAN" | "MINT") => {
    handleV3ThemeSwitchRef.current(nextTheme);
  }, []);

  const handleV3BgAlphaProgressRef = useRef((alpha: number) => {
    const val = alpha.toFixed(3);
    viewportRef.current?.style.setProperty("--v3-bg-alpha", val);
    frameRef.current?.style.setProperty("--v3-bg-alpha", val);
    if (alpha >= 0.4 && !video3TraySyncedRef.current) {
      video3TraySyncedRef.current = true;
      setVideo3TraySwitched(true);
      syncTrayColorsForTheme(themeRef.current);
    }
  });
  handleV3BgAlphaProgressRef.current = (alpha) => {
    const val = alpha.toFixed(3);
    viewportRef.current?.style.setProperty("--v3-bg-alpha", val);
    frameRef.current?.style.setProperty("--v3-bg-alpha", val);
    if (alpha >= 0.4 && !video3TraySyncedRef.current) {
      video3TraySyncedRef.current = true;
      setVideo3TraySwitched(true);
      syncTrayColorsForTheme(themeRef.current);
    }
  };
  const handleV3BgAlphaProgress = useCallback((alpha: number) => {
    handleV3BgAlphaProgressRef.current(alpha);
  }, []);

  const handleV3BonusScoreLandRef = useRef(() => {});
  handleV3BonusScoreLandRef.current = () => {
    setPendingSweepBonusDisplay(0);
    if (!video3TraySyncedRef.current) {
      video3TraySyncedRef.current = true;
      setVideo3TraySwitched(true);
      syncTrayColorsForTheme(themeRef.current);
    }
  };
  const handleV3BonusScoreLand = useCallback(() => {
    handleV3BonusScoreLandRef.current();
  }, []);

  const handleV3CompleteRef = useRef(handleStarPortalTransitionComplete);
  handleV3CompleteRef.current = handleStarPortalTransitionComplete;
  const handleV3Complete = useCallback(() => {
    handleV3CompleteRef.current();
  }, []);

  // 100 Görev Sistemi: Görev Seçme, Başlatma ve Tamamlama
  const handleSelectMission = (mission: GameMission) => {
    setShowMissions(false);
    setMissionLinesCleared(0);
    setMissionIceCleared(0);
    setMissionBlocksPlaced(0);
    missionLinesRef.current = 0;
    missionIceRef.current = 0;
    missionBlocksPlacedRef.current = 0;
    movesCountRef.current = 0;
    isolatedHolesCreatedRef.current = 0;
    centerClutterMovesRef.current = 0;
    comboBreaksCountRef.current = 0;
    maxMissStreakRef.current = 0;
    currentMissStreakRef.current = 0;
    hasPlacedThisDragRef.current = false;
    missionCompletedRef.current = false;
    if (missionFailTimerRef.current) {
      clearTimeout(missionFailTimerRef.current);
      missionFailTimerRef.current = null;
    }
    if (iceSpawnRetryTimerRef.current) {
      clearTimeout(iceSpawnRetryTimerRef.current);
      iceSpawnRetryTimerRef.current = null;
    }
    setMissionCompletedModal(null);
    setMissionFailedModal(null);
    handleStartGame(mission);
  };

  const handleCompleteCurrentMission = (mission: GameMission) => {
    if (missionCompletedRef.current) return;
    missionCompletedRef.current = true;
    if (missionFailTimerRef.current) {
      clearTimeout(missionFailTimerRef.current);
      missionFailTimerRef.current = null;
    }
    if (iceSpawnRetryTimerRef.current) {
      clearTimeout(iceSpawnRetryTimerRef.current);
      iceSpawnRetryTimerRef.current = null;
    }
    setFrozenSpawnTimerActive(false);
    setFrozenCooldown(0);
    frozenCooldownRef.current = 0;
    markMissionCompleted(mission.id);

    // Görev bitince oyundaki tüm sesler aniden kesilir, sadece görev bitti müziği kalır
    audio.silenceAllGameSounds();
    isBoardMutedRef.current = true;
    setIsBoardMuted(true);
    setPendingSweepBonusDisplay(0);

    audio.playVictory();
    particleRef.current?.spawnConfetti("#fbbf24");
    particleRef.current?.spawnConfetti("#f43f5e");
    particleRef.current?.spawnConfetti("#10b981");
    particleRef.current?.spawnConfetti("#22d3ee");

    if (mission.id === 25 || mission.id === 75) {
      setTimeout(() => {
        particleRef.current?.spawnConfetti("#fbbf24");
        particleRef.current?.spawnConfetti("#f43f5e");
        particleRef.current?.spawnConfetti("#10b981");
        particleRef.current?.spawnConfetti("#38bdf8");
      }, 250);
    }

    triggerComboFloater("GÖREV TAMAMLANDI! 🎉", `${mission.title} Başarıldı!`, "#10b981", "#34d399");
    setMissionCompletedModal(mission);
  };

  const handleStartNextMission = () => {
    if (!activeMission) return;
    const nextMission = GAME_MISSIONS.find((m) => m.id === activeMission.id + 1);
    if (nextMission) {
      handleSelectMission(nextMission);
    } else {
      setMissionCompletedModal(null);
      setShowAllMissionsCompleted(true);
    }
  };

  const handleRetryCurrentMission = () => {
    if (activeMission) {
      handleSelectMission(activeMission);
    }
  };

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      clearGameOverTimers();
      clearGameStartTimers();
      clearSweepDelayTimer();
      if (missionFailTimerRef.current) {
        clearTimeout(missionFailTimerRef.current);
        missionFailTimerRef.current = null;
      }
      if (iceSpawnRetryTimerRef.current) {
        clearTimeout(iceSpawnRetryTimerRef.current);
        iceSpawnRetryTimerRef.current = null;
      }
      isStarPortalTransitionActiveRef.current = false;
      setIsStarPortalTransitionActive(false);
    };
  }, []);

  /**
   * Oyun Bitti Ekranı gelmeden önce:
   * Alttan yukarıya doğru (7. satırdan 0. satıra) yatay 8 blokluk alanların boş bölgeleri
   * oyunumuzun normal blokları ile dolacak, ardından oyun bitti ekranı açılacak.
   */
  const triggerGameOverAnimation = (
    currentBoard: (string | null)[][],
    finalScore: number,
    finalTray?: (BlockShape | null)[]
  ) => {
    setIsGameOverPending(true);
    clearGameOverTimers();
    clearSweepDelayTimer();
    pendingClearCoordsRef.current.clear();
    isSweepPendingRef.current = false;
    setIsSweepPending(false);
    setFrozenSpawnTimerActive(false);
    setFrozenCooldown(0);
    frozenCooldownRef.current = 0;
    isStarPortalTransitionActiveRef.current = false;
    setIsStarPortalTransitionActive(false);
    setPendingSweepBonusDisplay(0);
    audio.silenceAllGameSounds();
    isBoardMutedRef.current = true;
    setIsBoardMuted(true);
    updateRocketExplosion(null);
    updateBlockExplosion(null);
    setComboWave(null);
    comboWaveRef.current = null;
    // Oyun bittiğinde veya bloklar dolarken Combo yazısı kesinlikle görünmesin
    setComboBanner(null);
    setComboCount(0);
    comboStreakRef.current = 0;
    missesSinceClearRef.current = 0;
    setMissesSinceClear(0);

    // Tahtadaki tüm hover, sürükleme ve geçici temizleme kalıntılarını sıfırla (tüm hücrelerin dolmasını engellemesin)
    setDraggingId(null);
    setDraggingIndex(-1);
    setHoveredRow(null);
    setHoveredCol(null);
    setIsHoveredFit(false);
    setJustPlacedCells(new Set());
    setFallingIceCells({});
    const overlayEl = document.getElementById("drag-floating-overlay");
    if (overlayEl) {
      overlayEl.style.display = "none";
    }

    // Akıllı Usta Önerisini ve bu oyundaki hatalara göre özel ipucu analizini hazırla
    const trayForTips = finalTray || trayBlocks;
    const activeTray = trayForTips.filter((b): b is BlockShape => b !== null);
    const tailoredIdx = selectNextTip(
      currentBoard,
      activeTray,
      maxComboRef.current,
      multiClearsRef.current,
      movesCountRef.current,
      currentTipIndex
    );
    setCurrentTipIndex(tailoredIdx);
    const mistakeAnalysis = analyzeGameMistakes(
      currentBoard,
      activeTray,
      isolatedHolesCreatedRef.current,
      centerClutterMovesRef.current,
      comboBreaksCountRef.current,
      maxMissStreakRef.current,
      multiClearsRef.current,
      movesCountRef.current
    );
    setGameOverMistakeTip(mistakeAnalysis);

    // Oyunumuzun normal blok renk paleti (Block Blast 3D blok tasarımıyla birebir uyumlu)
    const NORMAL_PALETTE = [
      "#f57715", // Vivid Orange
      "#e97089", // Candy Pink
      "#7654c6", // Violet Purple
      "#2f6af5", // Royal Blue
      "#22c55e", // Emerald Green
      "#f5a623", // Amber Yellow
      "#ef4444", // Crimson Red
    ];

    // Alttan yukarıya doğru yatay 8 blokluk satırlar (7, 6, 5, 4, 3, 2, 1, 0)
    const rowOrder = [7, 6, 5, 4, 3, 2, 1, 0];
    const rowIntervalMs = 90; // Her satır için akıcı ve ritmik dolum süresi

    rowOrder.forEach((r, stepIdx) => {
      const timer = setTimeout(() => {
        setBoard((prev) => {
          const next = prev.map((row) => [...row]);
          for (let c = 0; c < 8; c++) {
            // Boş veya geçersiz olan her hücreyi oyunumuzun canlı renkleri ile doldur
            if (!next[r][c] || typeof next[r][c] !== "string" || !next[r][c].startsWith("#")) {
              const color = theme === "BLUE"
                ? ["#0fd00d", "#f8742b", "#407dfd", "#19c3f0", "#f3c40c", "#ec2e35", "#e235fd"][(r * 3 + c) % 7]
                : theme === "ORANGE"
                ? ["#edab14", "#e76b0b", "#d1272b", "#2965d8", "#9336b7"][(r * 3 + c) % 5]
                : theme === "GREEN"
                ? ["#1269f0", "#0f48df", "#0f48df", "#1269f0", "#1269f0", "#0f48df"][(r * 2 + c) % 6]
                : theme === "CYAN"
                ? ["#4ec3e0", "#ef7878", "#f5ad26"][(r * 2 + c) % 3]
                : theme === "PURPLE"
                ? ["#7e22ce", "#c084fc", "#ec4899"][(r * 2 + c) % 3]
                : NORMAL_PALETTE[(r * 3 + c) % NORMAL_PALETTE.length];
              next[r][c] = color;
            }
          }
          boardRef.current = next;
          return next;
        });

        // Alttan yukarıya doğru adım adım yükselen tık / melodi tonu
        audio.playGameOverRowFill(stepIdx);
      }, 70 + stepIdx * rowIntervalMs);

      gameOverTimersRef.current.push(timer);
    });

    // 8 satırın tamamı dolduktan sonra biraz bekle ve Oyun Bitti ekranını aç
    const totalFillDuration = 70 + rowOrder.length * rowIntervalMs + 520;
    const finishTimer = setTimeout(() => {
      // Tahtanın 64 hücresinin tamamının eksiksiz bloklarla dolu olduğunu garanti et
      setBoard((prev) => {
        const next = prev.map((row) => [...row]);
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            if (!next[r][c] || typeof next[r][c] !== "string" || !next[r][c].startsWith("#")) {
              const color = theme === "BLUE"
                ? ["#0fd00d", "#f8742b", "#407dfd", "#19c3f0", "#f3c40c", "#ec2e35", "#e235fd"][(r * 3 + c) % 7]
                : theme === "ORANGE"
                ? ["#edab14", "#e76b0b", "#d1272b", "#2965d8", "#9336b7"][(r * 3 + c) % 5]
                : theme === "GREEN"
                ? ["#1269f0", "#0f48df", "#0f48df", "#1269f0", "#1269f0", "#0f48df"][(r * 2 + c) % 6]
                : theme === "CYAN"
                ? ["#4ec3e0", "#ef7878", "#f5ad26"][(r * 2 + c) % 3]
                : theme === "PURPLE"
                ? ["#7e22ce", "#c084fc", "#ec4899"][(r * 2 + c) % 3]
                : NORMAL_PALETTE[(r * 3 + c) % NORMAL_PALETTE.length];
              next[r][c] = color;
            }
          }
        }
        boardRef.current = next;
        return next;
      });

      const nextLossCount = gameOverCountRef.current + 1;
      gameOverCountRef.current = nextLossCount;
      try {
        localStorage.setItem("cube_puzzle_gameover_count", String(nextLossCount));
      } catch {}
      const isRec =
        finalScore > sessionStartHighScoreRef.current ||
        (sessionStartHighScoreRef.current === 0 && finalScore > 0);
      setGameOverVariant(
        isRec ? "NEW_RECORD" : nextLossCount % 3 === 0 ? "PURPLE_CROWN" : "BLUE_LOGO"
      );
      setShowGameOverMenu(false);
      setShowGameOverHintModal(false);
      setAnimatedGameOverScore(0);
      setGameState("GAMEOVER");
      setIsGameOverPending(false);

      if (isRec) {
        audio.playNewRecordFanfare();
      } else {
        audio.playGameOver();
      }

      if (activeMissionRef.current && !missionCompletedRef.current) {
        setMissionFailedModal(activeMissionRef.current);
      }
    }, totalFillDuration);

    gameOverTimersRef.current.push(finishTimer);
  };

  // Time Attack Timer Effect
  useEffect(() => {
    let interval: any = null;
    if (gameState === "PLAYING" && gameMode === "TIME_ATTACK" && !isPaused && !isGameOverPending && !isGameStarting) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            triggerGameOverAnimation(boardRef.current, score);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [gameState, gameMode, isPaused, isGameOverPending, isGameStarting, score]);

  // Oyun Bitti ekranında puanın 0'dan hızlıca artarak tamamlanması ve yeni rekor konfetisi sıfırlama
  useEffect(() => {
    if (gameState !== "GAMEOVER") {
      newRecordConfettiFiredRef.current = false;
      return;
    }
    if (score <= 0) {
      setAnimatedGameOverScore(0);
      return;
    }
    let rafId = 0;
    const startTime = performance.now();
    const durationMs = Math.min(640, Math.max(320, 320 + Math.round(Math.sqrt(score) * 3)));
    setAnimatedGameOverScore(0);

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedGameOverScore(Math.round(score * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setAnimatedGameOverScore(score);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [gameState, score]);

  // Kullanıcı İsteği: Oyun modlarının arka planındaki synthesizer müziği tamamen kaldırıldı.
  useEffect(() => {
    audio.setBgmTrack("NONE");
    audio.stopBgm();
  }, [gameState, gameMode]);

  // Helper to pick the smartest & safest positions for ice blocks to land:
  // "buz blokları zorunlu kalmadıkça geldikleri satıra geldikleri gibi patlama yapamaz"
  // Rules:
  // 1. Strictly avoids rows or columns that are heavily occupied (5, 6, 7 blocks full) unless forced.
  // 2. Maximizes available empty space in both row and col (at least 4+ empty cells preferred).
  // 3. Ensures the 2 ice blocks don't land in the same row or column as each other (unless forced).
  const getSmartIceSpawnPositions = (
    currentBoard: (string | null)[][],
    count: number = 2
  ): { r: number; c: number }[] => {
    const selectedCoords: { r: number; c: number }[] = [];
    const simulatedBoard = currentBoard.map(row => [...row]);
    const simulatedFrozen: Record<string, boolean> = {};

    for (let step = 0; step < count; step++) {
      interface Candidate {
        r: number;
        c: number;
        emptyInRow: number;
        emptyInCol: number;
        minEmpty: number;
        totalEmpty: number;
        sharesRowOrColWithOtherSelected: boolean;
      }

      const allCandidates: Candidate[] = [];

      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const coordKey = `${r},${c}`;
          if (simulatedBoard[r][c] === null && !simulatedFrozen[coordKey]) {
            let emptyInRow = 0;
            for (let cc = 0; cc < 8; cc++) {
              if (simulatedBoard[r][cc] === null && !simulatedFrozen[`${r},${cc}`]) emptyInRow++;
            }
            let emptyInCol = 0;
            for (let rr = 0; rr < 8; rr++) {
              if (simulatedBoard[rr][c] === null && !simulatedFrozen[`${rr},${c}`]) emptyInCol++;
            }

            const shares = selectedCoords.some(coord => coord.r === r || coord.c === c);

            allCandidates.push({
              r,
              c,
              emptyInRow,
              emptyInCol,
              minEmpty: Math.min(emptyInRow, emptyInCol),
              totalEmpty: emptyInRow + emptyInCol,
              sharesRowOrColWithOtherSelected: shares,
            });
          }
        }
      }

      if (allCandidates.length === 0) break;

      // Group candidates into strict safety tiers:
      // Tier 1: Very safe (minEmpty >= 4, does not share row/col with other selected ice)
      // Tier 2: Safe (minEmpty >= 3, does not share row/col)
      // Tier 3: Acceptable (minEmpty >= 3)
      // Tier 4: Minimum safe (minEmpty >= 2)
      // Tier 5: Fallback (forced / zorunlu kalmadıkça)
      const tier1 = allCandidates.filter(c => c.minEmpty >= 4 && !c.sharesRowOrColWithOtherSelected);
      const tier2 = allCandidates.filter(c => c.minEmpty >= 3 && !c.sharesRowOrColWithOtherSelected);
      const tier3 = allCandidates.filter(c => c.minEmpty >= 3);
      const tier4 = allCandidates.filter(c => c.minEmpty >= 2);

      const chosenPool =
        tier1.length > 0 ? tier1 :
        tier2.length > 0 ? tier2 :
        tier3.length > 0 ? tier3 :
        tier4.length > 0 ? tier4 :
        allCandidates;

      // Pick randomly among the best candidates in the top tier
      const chosen = chosenPool[Math.floor(Math.random() * chosenPool.length)];
      selectedCoords.push({ r: chosen.r, c: chosen.c });
      simulatedBoard[chosen.r][chosen.c] = "#38bdf8";
      simulatedFrozen[`${chosen.r},${chosen.c}`] = true;
    }

    return selectedCoords;
  };

  // Spawns falling ice blocks dropping from the sky onto safe EMPTY grid positions only
  // GUARANTEE: Never spawns in a position that would accidentally fill/complete an entire row or column of 8!
  const spawnRandomFallingIceBlocks = (count: number = 2) => {
    if (gameStateRef.current !== "PLAYING") return;
    if (
      activeMissionRef.current &&
      (activeMissionRef.current.type !== "FROZEN_CLEAR" ||
        missionCompletedRef.current ||
        missionIceRef.current >= activeMissionRef.current.target)
    ) {
      return;
    }
    // Patlama veya temizleme animasyonu çalışırken çakışmayı önlemek için ertele
    if (isPlacingRef.current) {
      if (iceSpawnRetryTimerRef.current) clearTimeout(iceSpawnRetryTimerRef.current);
      iceSpawnRetryTimerRef.current = setTimeout(() => {
        iceSpawnRetryTimerRef.current = null;
        spawnRandomFallingIceBlocks(count);
      }, 300);
      return;
    }

    const currentBoard = boardRef.current;
    const nextBoard = currentBoard.map((row) => [...row]);
    const newlyFalling: Record<string, boolean> = {};
    const newlyFrozen: Record<string, number> = {};

    const chosenPositions = getSmartIceSpawnPositions(currentBoard, count);
    if (chosenPositions.length === 0) return;

    for (const pos of chosenPositions) {
      const coordKey = `${pos.r},${pos.c}`;
      nextBoard[pos.r][pos.c] = "#38bdf8";
      newlyFrozen[coordKey] = 1;
      newlyFalling[coordKey] = true;
    }

    // Synchronously update both Ref and State
    boardRef.current = nextBoard;
    setBoard(nextBoard);

    // Update frozen blocks (guarantees exactly the new ice blocks)
    frozenCellsRef.current = newlyFrozen;
    setFrozenCells(newlyFrozen);
    setFallingIceCells(newlyFalling);

    audio.playGrab();
    triggerComboFloater("BUZ DÜŞTÜ! ❄️", "2 yeni buz bloğu indi! Satır veya sütununu patlatarak yok edin!", "#38bdf8", "#0284c7");

    setTimeout(() => {
      setFallingIceCells({});
    }, 700);
  };

  // Frozen Mode Spawning Countdown Timer (Runs when countdown is active and 0 ice remaining on board)
  useEffect(() => {
    let interval: any = null;
    if (gameState === "PLAYING" && gameMode === "FROZEN" && !isPaused && frozenSpawnTimerActive) {
      interval = setInterval(() => {
        // Strict guard: If there are ANY ice blocks on the board, NEVER count down or spawn new ice!
        if (Object.keys(frozenCellsRef.current).length > 0) {
          setFrozenSpawnTimerActive(false);
          setFrozenCooldown(0);
          frozenCooldownRef.current = 0;
          return;
        }

        if (frozenCooldownRef.current <= 1) {
          clearInterval(interval);
          setFrozenSpawnTimerActive(false);
          setFrozenCooldown(0);
          frozenCooldownRef.current = 0;

          if (activeMissionRef.current) {
            // Görev modunda: Hedefe ulaşılana kadar 15 saniye arayla 2 rastgele yeni buz düşür
            if (activeMissionRef.current.type === "FROZEN_CLEAR" && missionIceRef.current < activeMissionRef.current.target) {
              spawnRandomFallingIceBlocks(2);
            }
          } else {
            // Normal Buz Modunda: En fazla 5 dalgaya kadar 30 saniye arayla 2 buz düşür
            if (frozenSpawnsRef.current < 5) {
              frozenSpawnsRef.current += 1;
              setFrozenSpawns(frozenSpawnsRef.current);
              spawnRandomFallingIceBlocks(2);
            }
          }
          return;
        }

        frozenCooldownRef.current -= 1;
        setFrozenCooldown(frozenCooldownRef.current);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [gameState, gameMode, isPaused, frozenSpawnTimerActive]);

  // Tepsideki blokların her zaman en güncel referansını tutar
  const trayBlocksRef = useRef(trayBlocks);
  useEffect(() => {
    trayBlocksRef.current = trayBlocks;
  }, [trayBlocks]);

  // 15 Saniye Hareketsizlik İpucu Sistemi: Tahtada en yüksek puan getirecek en uygun hamleyi tespit eder
  const calculateBestMove = useCallback(
    (currentBoard: (string | null)[][], currentTray: (BlockShape | null)[]) => {
      let bestMove: {
        trayIndex: number;
        shape: BlockShape;
        row: number;
        col: number;
      } | null = null;
      let bestScore = -999999;

      currentTray.forEach((shape, trayIdx) => {
        if (!shape) return;
        const sRows = shape.matrix.length;
        const sCols = shape.matrix[0].length;

        for (let r = 0; r <= 8 - sRows; r++) {
          for (let c = 0; c <= 8 - sCols; c++) {
            if (!canFitAt(shape.matrix, currentBoard, r, c)) continue;

            // Tahtada sanal yerleşim yap ve patlama sayısını ölç
            let linesCount = 0;
            let cellCount = 0;
            const temp = currentBoard.map((row) => [...row]);

            for (let sr = 0; sr < sRows; sr++) {
              for (let sc = 0; sc < sCols; sc++) {
                if (shape.matrix[sr][sc] === 1) {
                  temp[r + sr][c + sc] = shape.color;
                  cellCount++;
                }
              }
            }

            for (let tr = 0; tr < 8; tr++) {
              if (temp[tr].every((cell) => cell !== null)) linesCount++;
            }
            for (let tc = 0; tc < 8; tc++) {
              let full = true;
              for (let tr = 0; tr < 8; tr++) {
                if (temp[tr][tc] === null) {
                  full = false;
                  break;
                }
              }
              if (full) linesCount++;
            }

            // Puanlama: Patlama potansiyeli en yüksek öncelik, ardından hücre yoğunluğu ve köşe/kenar uyumu
            const score = linesCount * 10000 + cellCount * 10 - (Math.abs(r - 3.5) + Math.abs(c - 3.5));

            if (score > bestScore) {
              bestScore = score;
              bestMove = {
                trayIndex: trayIdx,
                shape,
                row: r,
                col: c,
              };
            }
          }
        }
      });

      return bestMove;
    },
    []
  );

  // 15 saniye boyunca oyuncu hiçbir şey yapmadığında Görsel 1 ve Görsel 2'deki gibi sabit (yanıp sönmeyen) ipucu rehberini göster
  const resetIdleTimer = useCallback(() => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    setHint(null);

    if (
      gameState === "PLAYING" &&
      !isGameOverPending &&
      !isGameStarting &&
      !isPaused &&
      !isStarPortalTransitionActive &&
      !isSweepPending
    ) {
      idleTimerRef.current = setTimeout(() => {
        if (!isGameOverPending && !isGameStarting && !isPaused) {
          const best = calculateBestMove(boardRef.current, trayBlocksRef.current);
          if (best) {
            setHint(best);
          }
        }
      }, 15000); // 15 saniye hareketsizlik
    }
  }, [gameState, isGameOverPending, isGameStarting, isPaused, isStarPortalTransitionActive, isSweepPending, calculateBestMove]);

  // Tahta veya tepsi değiştiğinde, oyun duraklatıldığında veya kullanıcı hamle yaptığında 15 saniye sayacını sıfırla
  useEffect(() => {
    resetIdleTimer();
    return () => {
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
    };
  }, [resetIdleTimer, board, trayBlocks, isPaused, gameState]);

  // Handle Mute Toggle
  const toggleMute = () => {
    const newVal = audio.toggleMute();
    setIsMuted(newVal);
    setSfxVolume(audio.getVolume());
    localStorage.setItem("block_blast_muted", newVal.toString());
    if (!newVal) {
      audio.playClick();
    }
  };

  // Handle Volume Increase (+)
  const handleIncreaseVolume = () => {
    let newVol: number;
    if (isMuted || sfxVolume === 0) {
      audio.setMute(false);
      setIsMuted(false);
      const target = sfxVolume === 0 ? 0.2 : sfxVolume;
      newVol = audio.setVolume(target);
    } else {
      newVol = audio.changeVolume(0.1);
    }
    setSfxVolume(newVol);
    setIsMuted(newVol === 0);
    audio.playClick();
  };

  // Handle Volume Decrease (-)
  const handleDecreaseVolume = () => {
    const newVol = audio.changeVolume(-0.1);
    setSfxVolume(newVol);
    setIsMuted(newVol === 0);
    if (newVol > 0) {
      audio.playClick();
    }
  };

  // Handle Direct Volume Select
  const handleSetVolume = (target: number) => {
    audio.setMute(false);
    setIsMuted(false);
    const newVol = audio.setVolume(target);
    setSfxVolume(newVol);
    audio.playClick();
  };

  // Handle Voice Announcement Toggle (Harika, Mükemmel, vb.)
  const toggleVoice = () => {
    const nextVal = !isVoiceEnabled;
    setIsVoiceEnabled(nextVal);
    audio.setVoiceEnabled(nextVal);
    localStorage.setItem("block_blast_voice", nextVal.toString());
    audio.playClick();
  };

  // Toggle Pause/Play
  const togglePause = () => {
    if (isGameStarting) return;
    audio.playClick();
    setIsPaused(prev => !prev);
  };

  // Toggle Fullscreen
  const toggleFullscreen = () => {
    audio.playClick();
    if (!document.fullscreenElement) {
      const element = document.documentElement;
      if (element.requestFullscreen) {
        element
          .requestFullscreen()
          .then(() => {
            if (isTouchMobileOrTablet()) attemptPortraitLock();
          })
          .catch((err) => {
            console.warn(`Fullscreen error: ${err.message}`);
          });
      } else if ((element as any).webkitRequestFullscreen) {
        (element as any).webkitRequestFullscreen();
        if (isTouchMobileOrTablet()) attemptPortraitLock();
      } else if ((element as any).msRequestFullscreen) {
        (element as any).msRequestFullscreen();
        if (isTouchMobileOrTablet()) attemptPortraitLock();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if ((document as any).webkitExitFullscreen) {
        (document as any).webkitExitFullscreen();
      } else if ((document as any).msExitFullscreen) {
        (document as any).msExitFullscreen();
      }
    }
  };

  // Start a new game with selected mode (Varsayılan olarak normal modlar oynanır, görev modu sadece özel görev seçildiğinde başlar)
  const handleStartGame = (missionToStart?: GameMission | null, modeOverride?: "CLASSIC" | "TIME_ATTACK" | "FROZEN" | "BOSS") => {
    audio.playClick();
    if (isTouchMobileOrTablet()) {
      enterFullscreenAndLockPortrait();
    }
    setShowModeSelector(false);
    const effectiveMode = modeOverride || missionToStart?.gameMode || (missionToStart ? "CLASSIC" : gameMode);
    setGameMode(effectiveMode);

    if (missionToStart) {
      setActiveMission(missionToStart);
      setMissionLinesCleared(0);
      setMissionIceCleared(0);
      setMissionBlocksPlaced(0);
      missionLinesRef.current = 0;
      missionIceRef.current = 0;
      missionBlocksPlacedRef.current = 0;
      movesCountRef.current = 0;
      hasPlacedThisDragRef.current = false;
    } else {
      setActiveMission(null);
      setMissionLinesCleared(0);
      setMissionIceCleared(0);
      setMissionBlocksPlaced(0);
      missionLinesRef.current = 0;
      missionIceRef.current = 0;
      missionBlocksPlacedRef.current = 0;
      movesCountRef.current = 0;
      hasPlacedThisDragRef.current = false;
      setMissionCompletedModal(null);
      setMissionFailedModal(null);
    }
    missionCompletedRef.current = false;
    if (missionFailTimerRef.current) {
      clearTimeout(missionFailTimerRef.current);
      missionFailTimerRef.current = null;
    }
    if (iceSpawnRetryTimerRef.current) {
      clearTimeout(iceSpawnRetryTimerRef.current);
      iceSpawnRetryTimerRef.current = null;
    }
    setIsPaused(false);
    clearGameOverTimers();
    clearGameStartTimers();
    clearSweepDelayTimer();
    pendingClearCoordsRef.current.clear();
    isSweepPendingRef.current = false;
    setIsSweepPending(false);
    isPlacingRef.current = false;
    updateBlockExplosion(null);
    setSweepOriginTheme(null);
    setDisableCssThemeTransition(false);
    isStarPortalTransitionActiveRef.current = false;
    setIsStarPortalTransitionActive(false);
    clearSweepVibration();
    setPendingSweepBonusDisplay(0);
    setIsGameOverPending(false);
    setIsGameStarting(true);
    setHasPlacedFirstBlock(false);
    consecutiveNonExplodingBlocksRef.current = 0;
    isBoardMutedRef.current = false;
    setIsBoardMuted(false);
    
    // Clear cached layout rects to force recalculating on new mode / game mount.
    // They will safely lazy-load on the first pointerdown dragging event.
    boardRectRef.current = null;
    frameRectRef.current = null;
    
    const initialBoard: (string | null)[][] = Array(8).fill(null).map(() => Array(8).fill(null));
    boardRef.current = initialBoard;
    setBoard(initialBoard);
    setFrozenCells({});
    frozenCellsRef.current = {};
    setFallingIceCells({});

    if (effectiveMode === "TIME_ATTACK") {
      setTimeLeft(300); // 5 minutes
    }

    if (effectiveMode === "BOSS") {
      setBossHealth(15);
      setBossState("IDLE");
    }

    recentPlacementsRef.current = [];
    setTrayBlocks(ensureThemeDistinctColors(getSmartThreeShapes(boardRef.current), theme));
    setTrayBatchKey(prev => prev + 1);
    setScore(0);
    setDisplayScore(0);
    setSessionStartHighScore(highScore);
    sessionStartHighScoreRef.current = highScore;
    setComboCount(0);
    comboStreakRef.current = 0;
    boardSweepCountRef.current = 0;
    setBoardSweepCount(1);
    totalBoardSweepsRef.current = 0;
    sweepVariantRef.current = "CHARACTERS";
    setSweepVariant("CHARACTERS");
    missesSinceClearRef.current = 0;
    setMissesSinceClear(0);
    setComboBanner(null);
    comboZoneSequenceRef.current = 0;
    movesCountRef.current = 0;
    maxComboRef.current = 0;
    multiClearsRef.current = 0;
    isolatedHolesCreatedRef.current = 0;
    centerClutterMovesRef.current = 0;
    comboBreaksCountRef.current = 0;
    maxMissStreakRef.current = 0;
    currentMissStreakRef.current = 0;
    setShowGameOverMenu(false);
    setShowGameOverHintModal(false);
    setHoveredRow(null);
    setHoveredCol(null);
    setIsHoveredFit(false);
    setDraggingId(null);
    setDraggingIndex(-1);
    isSnappingBackRef.current = false;
    if (snapBackTimerRef.current) {
      clearTimeout(snapBackTimerRef.current);
      snapBackTimerRef.current = null;
    }
    setRocketExplosion(null);
    setComboWave(null);
    comboWaveRef.current = null;
    audio.stopFlightSound();
    audio.preloadVideo3SweepSound();
    setGameState("PLAYING");
    triggerAchievementCheck(prev => ({
      ...prev,
      totalGamesPlayed: prev.totalGamesPlayed + 1,
    }));

    // =========================================================================
    // OYUN BAŞLAMADAN ÖNCE: OYUN BİTTİ EKRANI GİBİ BLOKLAR DOLSUN
    // 1. Alttan yukarıya doğru (7. satırdan 0. satıra) satır satır bloklar dolar
    // 2. Tahta tamamen dolduktan sonra kısa bir bekleme ve süpürme efektiyle temizlenir
    // 3. Ardından oyun başlar ("BAŞLA!")
    // =========================================================================
    const rowOrder = [7, 6, 5, 4, 3, 2, 1, 0];
    const fillIntervalMs = 60; // Her satır için akıcı dolum süresi

    // 1. FAZ: Satır satır alttan yukarıya bloklar dolar
    rowOrder.forEach((r, stepIdx) => {
      const timer = setTimeout(() => {
        setBoard((prev) => {
          const next = prev.map((row) => [...row]);
          for (let c = 0; c < 8; c++) {
            const color = theme === "BLUE"
              ? ["#0fd00d", "#f8742b", "#407dfd", "#19c3f0", "#f3c40c", "#ec2e35", "#e235fd"][(r * 3 + c) % 7]
              : theme === "ORANGE"
              ? ["#edab14", "#e76b0b", "#d1272b", "#2965d8", "#9336b7"][(r * 3 + c) % 5]
              : theme === "GREEN"
              ? ["#1269f0", "#0f48df", "#0f48df", "#1269f0", "#1269f0", "#0f48df"][(r * 2 + c) % 6]
              : theme === "CYAN"
              ? ["#4ec3e0", "#ef7878", "#f5ad26"][(r * 2 + c) % 3]
              : theme === "PURPLE"
              ? ["#7e22ce", "#c084fc", "#ec4899"][(r * 2 + c) % 3]
              : NORMAL_PALETTE[(r * 3 + c) % NORMAL_PALETTE.length];
            next[r][c] = color;
          }
          boardRef.current = next;
          return next;
        });

        // Adım adım yükselen ses tonu
        audio.playGameOverRowFill(stepIdx);
      }, 40 + stepIdx * fillIntervalMs);

      gameStartTimersRef.current.push(timer);
    });

    // 2. FAZ: Tamamı dolduktan tam 0,50 sn (500ms) sonra yukarıdan aşağıya doğru yok olmaya başlar
    const fillFinishMs = 40 + rowOrder.length * fillIntervalMs; // ~520ms
    const clearStartMs = fillFinishMs + 500; // Tam 0,50 sn sonra başlar
    const clearOrder = [0, 1, 2, 3, 4, 5, 6, 7]; // Yukarıdan aşağıya doğru (0'dan 7'ye)
    const clearIntervalMs = 40;

    clearOrder.forEach((r, stepIdx) => {
      const timer = setTimeout(() => {
        setBoard((prev) => {
          const next = prev.map((row) => [...row]);
          for (let c = 0; c < 8; c++) {
            next[r][c] = null;
          }
          boardRef.current = next;
          return next;
        });

        // Yukarıdan aşağıya silinen blokların sesi
        audio.playStartRowClear(stepIdx);
      }, clearStartMs + stepIdx * clearIntervalMs);

      gameStartTimersRef.current.push(timer);
    });

    // 3. FAZ: Temizlik tamamlandı, oyun başlar
    const totalDuration = clearStartMs + clearOrder.length * clearIntervalMs + 40;
    const startReadyTimer = setTimeout(() => {
      setIsGameStarting(false);

      if (effectiveMode === "FROZEN") {
        frozenSpawnsRef.current = 1;
        setFrozenSpawns(1);
        frozenCooldownRef.current = 0;
        setFrozenCooldown(0);
        setFrozenSpawnTimerActive(false);

        const initialFrozen: Record<string, number> = {};
        const initialFalling: Record<string, boolean> = {};
        const emptyForIce = Array(8).fill(null).map(() => Array(8).fill(null));
        const initialPositions = getSmartIceSpawnPositions(emptyForIce, 2);
        for (const pos of initialPositions) {
          const coordKey = `${pos.r},${pos.c}`;
          emptyForIce[pos.r][pos.c] = "#38bdf8";
          initialFrozen[coordKey] = 1;
          initialFalling[coordKey] = true;
        }

        boardRef.current = emptyForIce;
        setBoard(emptyForIce);
        setFrozenCells(initialFrozen);
        frozenCellsRef.current = initialFrozen;
        setFallingIceCells(initialFalling);

        setTimeout(() => {
          setFallingIceCells({});
        }, 700);
      } else {
        frozenSpawnsRef.current = 0;
        setFrozenSpawns(0);
        setFrozenCooldown(0);
        setFrozenSpawnTimerActive(false);
      }

      audio.playPlace();
      triggerComboFloater("BAŞLA! 🚀", "İyi oyunlar!", "#38bdf8", "#0284c7");
    }, totalDuration);

    gameStartTimersRef.current.push(startReadyTimer);
  };

  // Return to Main Menu
  const handleGoToMenu = () => {
    audio.playClick();
    clearGameOverTimers();
    clearGameStartTimers();
    clearSweepDelayTimer();
    pendingClearCoordsRef.current.clear();
    isSweepPendingRef.current = false;
    setIsSweepPending(false);
    isPlacingRef.current = false;
    updateBlockExplosion(null);
    updateRocketExplosion(null);
    updateComboWave(null);
    setSweepOriginTheme(null);
    setDisableCssThemeTransition(false);
    isStarPortalTransitionActiveRef.current = false;
    setIsStarPortalTransitionActive(false);
    setPendingSweepBonusDisplay(0);
    setComboCount(0);
    comboStreakRef.current = 0;
    missesSinceClearRef.current = 0;
    setMissesSinceClear(0);
    setComboBanner(null);
    setIsGameOverPending(false);
    setIsGameStarting(false);
    setHasPlacedFirstBlock(false);
    setActiveMission(null); // Görev modundan tamamen çıkılır, normal oyun modlarına dönülür
    setFrozenSpawnTimerActive(false);
    setFrozenCooldown(0);
    frozenCooldownRef.current = 0;
    setMissionLinesCleared(0);
    setMissionIceCleared(0);
    isBoardMutedRef.current = false;
    setIsBoardMuted(false);
    missionCompletedRef.current = false;
    if (missionFailTimerRef.current) {
      clearTimeout(missionFailTimerRef.current);
      missionFailTimerRef.current = null;
    }
    if (iceSpawnRetryTimerRef.current) {
      clearTimeout(iceSpawnRetryTimerRef.current);
      iceSpawnRetryTimerRef.current = null;
    }
    setMissionCompletedModal(null);
    setMissionFailedModal(null);
    setGameState("MENU");
    setShowSettings(false);
    setIsPaused(false);
  };

  // Spawn visual floating messages for combos with rich graphics and glow
  const triggerComboFloater = (text: string, subText: string, color: string, glowColor?: string) => {
    const id = Math.random().toString();
    setFloatingText({ id, text, subText, color, glowColor: glowColor || color });
    
    // Auto-clear
    setTimeout(() => {
      setFloatingText(null);
    }, 1600);
  };

  // Check board columns/rows and fit criteria
  const placeBlock = (row: number, col: number, shape: BlockShape, trayIdx: number) => {
    if (isPlacingRef.current) return;
    isPlacingRef.current = true;

    // Tepside bu blok zaten yerleştirilmişse tekrar işleme (çifte tetikleme koruması)
    if (!trayBlocks[trayIdx]) {
      const trayBlockEl = document.getElementById(`tray-block-${shape.id}`);
      if (trayBlockEl) {
        trayBlockEl.style.opacity = "1";
      }
      isPlacingRef.current = false;
      return;
    }

    const currentBoard = boardRef.current && boardRef.current.length === 8 ? boardRef.current : board;
    if (!canPlaceShapeOnBoardNow(shape, row, col, currentBoard)) {
      snapBackToTray(shape, trayIdx);
      isPlacingRef.current = false;
      return;
    }
    const newBoard = currentBoard.map(r => [...r]);
    const shapeRows = shape.matrix.length;
    const shapeCols = shape.matrix[0].length;
    let cellsPlaced = 0;
    const placedCoords: { r: number; c: number }[] = [];

    // Apply block cells to grid
    for (let r = 0; r < shapeRows; r++) {
      for (let c = 0; c < shapeCols; c++) {
        if (shape.matrix[r][c] === 1) {
          newBoard[row + r][col + c] = shape.color;
          pendingClearCoordsRef.current.delete(`${row + r},${col + c}`);
          cellsPlaced++;
          placedCoords.push({ r: row + r, c: col + c });
        }
      }
    }

    setHasPlacedFirstBlock(true);

    // Render placed block on board immediately so user sees it land on the board (videodaki gibi!)
    boardRef.current = newBoard;
    setBoard(newBoard);

    // Trigger bouncy landing animation on newly placed cells
    const placedKeys = new Set(placedCoords.map(c => `${c.r},${c.c}`));
    setJustPlacedCells(placedKeys);
    recentPlacementsRef.current.push(...placedCoords);
    if (recentPlacementsRef.current.length > 24) {
      recentPlacementsRef.current = recentPlacementsRef.current.slice(-24);
    }
    setTimeout(() => {
      setJustPlacedCells(new Set());
    }, 220);

    // Score from placing block (Kullanıcı kuralı: 30 - 50 arası puan)
    const placePoints = Math.floor(Math.random() * 21) + 30; // 30 - 50
    let gainedPoints = placePoints;

    // Remove placed block from tray
    const newTray = [...trayBlocks];
    newTray[trayIdx] = null;

    // Check complete rows and columns
    const cellsToClear = new Set<string>(); // "r,c" format to avoid duplicates

    // Row check (Full completed rows of 8 cells)
    const completedRows: number[] = [];
    for (let r = 0; r < 8; r++) {
      if (newBoard[r].every(cell => cell !== null)) {
        completedRows.push(r);
      }
    }

    // Column check (Full completed columns of 8 cells)
    const completedCols: number[] = [];
    for (let c = 0; c < 8; c++) {
      let isColFull = true;
      for (let r = 0; r < 8; r++) {
        if (newBoard[r][c] === null) {
          isColFull = false;
          break;
        }
      }
      if (isColFull) {
        completedCols.push(c);
      }
    }

    // Add completed cells to clear
    completedRows.forEach(r => {
      for (let c = 0; c < 8; c++) {
        cellsToClear.add(`${r},${c}`);
      }
    });

    completedCols.forEach(c => {
      for (let r = 0; r < 8; r++) {
        cellsToClear.add(`${r},${c}`);
      }
    });

    const linesCleared = completedRows.length + completedCols.length;

    // KULLANICI KURALI:
    // "her 3de 1 de like gelsin bloklara ve patlama yapan bloğa like gelmeyecek"
    if (linesCleared > 0) {
      // Patlama yapan bloğa kesinlikle like gelmez!
      consecutiveNonExplodingBlocksRef.current = 0;
    } else {
      // Patlama yapmayan normal yerleştirme: her 3 blokta bir (1, 2 -> 3. blokta like)
      consecutiveNonExplodingBlocksRef.current += 1;
      if (consecutiveNonExplodingBlocksRef.current >= 3) {
        // 3. blokta parçaların üzerine toz mavi like gelir, 1 sn sonra yok olur
        const placedKeyList = placedCoords.map(c => `${c.r},${c.c}`);
        setTemporaryLikeCells(prev => {
          const next = new Set(prev);
          placedKeyList.forEach(k => next.add(k));
          return next;
        });
        setTimeout(() => {
          setTemporaryLikeCells(prev => {
            const next = new Set(prev);
            placedKeyList.forEach(k => next.delete(k));
            return next;
          });
        }, 1000);

        // 3'lük döngü tamamlandı, sıfırlanır
        consecutiveNonExplodingBlocksRef.current = 0;
      }
    }

    // Kullanıcı kuralı: Patlama oluyorsa sadece piyano çalsın, çift tık olmasın; patlama yoksa normal yerleştirme sesi çalsın
    if (linesCleared === 0) {
      audio.playPlace();
    }

    movesCountRef.current += 1;
    missionBlocksPlacedRef.current += 1;
    const currentMissionBlocks = missionBlocksPlacedRef.current;
    setMissionBlocksPlaced(currentMissionBlocks);
    triggerAchievementCheck((prev) => ({
      ...prev,
      totalBlocksPlaced: prev.totalBlocksPlaced + 1,
    }));

    // Tahtadaki patlayan hücrelerin temizlenmiş halini hesapla
    const finalCleanBoard = newBoard.map(r => [...r]);
    cellsToClear.forEach(coord => {
      const [r, c] = coord.split(",").map(Number);
      finalCleanBoard[r][c] = null;
    });

    // Bu hamlede yapılan hataları analiz için kaydet (kapalı 1x1 çukur, merkez yığılması, temizliksiz seri)
    if (linesCleared === 0) {
      currentMissStreakRef.current += 1;
      if (currentMissStreakRef.current > maxMissStreakRef.current) {
        maxMissStreakRef.current = currentMissStreakRef.current;
      }
      const centerPlacedCount = placedCoords.filter(
        (pt) => pt.r >= 2 && pt.r <= 5 && pt.c >= 2 && pt.c <= 5
      ).length;
      if (placedCoords.length > 0 && centerPlacedCount >= Math.ceil(placedCoords.length * 0.6)) {
        centerClutterMovesRef.current += 1;
      }
      const checkedNeighborHoles = new Set<string>();
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      for (const pt of placedCoords) {
        for (const [dr, dc] of dirs) {
          const nr = pt.r + dr;
          const nc = pt.c + dc;
          if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
          const key = `${nr},${nc}`;
          if (checkedNeighborHoles.has(key)) continue;
          checkedNeighborHoles.add(key);
          if (finalCleanBoard[nr][nc] === null) {
            const enclosed =
              (nr === 0 || finalCleanBoard[nr - 1][nc] !== null) &&
              (nr === 7 || finalCleanBoard[nr + 1][nc] !== null) &&
              (nc === 0 || finalCleanBoard[nr][nc - 1] !== null) &&
              (nc === 7 || finalCleanBoard[nr][nc + 1] !== null);
            if (enclosed) {
              isolatedHolesCreatedRef.current += 1;
            }
          }
        }
      }
    } else {
      currentMissStreakRef.current = 0;
    }

    // Check if board is completely empty for PERFECT CLEAR bonus (also ignore cells already queued for visual clearing by an overlapping prior move)
    let isBoardCompletelyEmpty = true;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (finalCleanBoard[r][c] !== null && !pendingClearCoordsRef.current.has(`${r},${c}`)) {
          isBoardCompletelyEmpty = false;
          break;
        }
      }
      if (!isBoardCompletelyEmpty) break;
    }

    if (cellsToClear.size > 0) {
      // KULLANICI KURALI: Great ile birlikte arkada çalan müzik durmayacak, kesintisiz akar

      // Blokların kendi orijinal renklerini koru - kullanıcı kuralı: Bazı bloklar kendi kendine renk değiştirmesin
      setClearingColor(shape.color);
      setBoardGlowFlash(null);
      boardRef.current = newBoard;
      setBoard(newBoard);

      if (linesCleared >= 2) {
        multiClearsRef.current += 1;
      }
      if (gameMode === "BOSS") {
        const damage = linesCleared;
        if (damage > 0) {
          const nextHealth = Math.max(0, bossHealth - damage);
          setBossHealth(nextHealth);
          if (nextHealth <= 0) {
            setBossState("DEFEATED");
            setIsGameOverPending(true);
            audio.silenceAllGameSounds();
            isBoardMutedRef.current = true;
            setIsBoardMuted(true);
            triggerAchievementCheck((prev) => ({
              ...prev,
              bossDefeatedCount: prev.bossDefeatedCount + 1,
            }));
            setTimeout(() => {
              setGameState("VICTORY");
              audio.playVictory();
            }, 1200);
          } else {
            setBossState("HURT");
            setTimeout(() => setBossState("IDLE"), 800);
          }
          // Kullanıcı kuralı: Eski boss modundaki ekran patlama yapınca gelmesin!
        }
      }

      // SARI IŞIK / KOMBO MEKANİĞİ:
      // Bu sarı ışık patlamanın sesinin inceleceğini veya en baştan başlayacağını belirler.
      // Eğer sarı şey varken patlama yaparsak patlama sesi incelir (nextCombo >= 2),
      // yoksa en baştan başlar (nextCombo = 1).
      const hadYellowStreak = comboStreakRef.current > 0;
      const nextCombo = hadYellowStreak ? comboStreakRef.current + 1 : 1;
      comboStreakRef.current = nextCombo;
      setComboCount(nextCombo);
      missesSinceClearRef.current = 0;
      setMissesSinceClear(0);
      if (nextCombo > maxComboRef.current) {
        maxComboRef.current = nextCombo;
      }
      triggerAchievementCheck((prev) => ({
        ...prev,
        totalLinesCleared: prev.totalLinesCleared + linesCleared,
        maxMultiClear: Math.max(prev.maxMultiClear, linesCleared),
        maxCombo: Math.max(prev.maxCombo, nextCombo),
        allClearCount: isBoardCompletelyEmpty ? prev.allClearCount + 1 : prev.allClearCount,
      }));

      // Block Blast Darbe Fiziği: Hat patlayınca kombo şiddetine göre zemin sarsılsın
      triggerBoardImpact("CLEAR", nextCombo);

      // Her patlama yapınca Combo yazısı bir sıra ile konumunu tekrar etsin (0 -> 1 -> 2 -> 0 -> 1 -> 2...):
      // Bölge 0: Orta-Sol (32%, 54%)
      // Bölge 1: Sağ-Üst (68%, 30%)
      // Bölge 2: Sağ-Alt (62%, 68%)
      const targetZoneIdx = comboZoneSequenceRef.current % 3;
      comboZoneSequenceRef.current += 1;

      // KULLANICI KURALI: 5 ve 7. patlamada Great desin, 6 ve 8'de great tamamen kesilsin
      let bannerText = "COMBO";
      const normalizedCombo = ((nextCombo - 1) % 8) + 1;
      if (normalizedCombo === 5 || normalizedCombo === 7) {
        bannerText = "GREAT!";
      } else if (normalizedCombo === 6 || normalizedCombo === 8) {
        bannerText = "COMBO";
      } else if (linesCleared >= 4) {
        bannerText = "LEGENDARY";
      } else if (linesCleared === 3 || normalizedCombo === 4) {
        bannerText = "UNBELIEVABLE";
      } else if (linesCleared === 2 || normalizedCombo === 3) {
        bannerText = "PERFECT";
      } else if (normalizedCombo === 2) {
        bannerText = "COMBO";
      } else {
        bannerText = comboZoneSequenceRef.current % 2 === 0 ? "COOL" : "COMBO";
      }

      if (isBoardCompletelyEmpty && ((totalBoardSweepsRef.current + 1) % 3 === 0)) {
        setComboBanner(null);
      } else {
        setComboBanner({
          id: "combo-" + Date.now(),
          count: nextCombo,
          positionIndex: targetZoneIdx,
          text: bannerText,
        });
      }

      // PUAN SİSTEMİ (Kullanıcı Kuralı):
      // Tekli patlamalar: 150 - 300 arası puan
      // İkili patlamalar: 700 - 1000 arası puan
      // Üçlü ve üzeri patlamalar: 2000 - 3000 arası puan
      let baseExplosionScore = 0;
      if (linesCleared === 1) {
        baseExplosionScore = Math.floor(Math.random() * 151) + 150; // 150 - 300
      } else if (linesCleared === 2) {
        baseExplosionScore = Math.floor(Math.random() * 301) + 700; // 700 - 1000
      } else {
        // linesCleared >= 3
        const tripleBase = Math.floor(Math.random() * 1001) + 2000; // 2000 - 3000
        const extraLines = linesCleared - 3;
        baseExplosionScore = tripleBase + extraLines * 1000;
      }

      // Kombo Çarpanı:
      let clearScore = baseExplosionScore;
      if (nextCombo === 2) {
        clearScore = Math.round(baseExplosionScore * 1.5);
      } else if (nextCombo === 3) {
        clearScore = Math.round(baseExplosionScore * 2.0);
      } else if (nextCombo >= 4) {
        clearScore = Math.round(baseExplosionScore * 2.5);
      }
      gainedPoints += clearScore;

      // Patlama Animasyonları Yönetimi:
      const clearSeq = ++activeExplosionSeqRef.current;
      cellsToClear.forEach((coord) => {
        pendingClearCoordsRef.current.set(coord, clearSeq);
      });
      const explosionId = Math.random().toString();
      // Patlayan bloğun gerçek rengi (asla varsayılan kırmızıya zorlanmaz)
      const explosionColor = shape.color || "#38bdf8";
      let is3x8OrMore = false;

      // Kullanıcı kuralı: SADECE yan yana uzun kenarları birleşik olan 3x8 ve üzeri patlamalarda 3x8 animasyonu gelecek
      if (linesCleared > 0) {

        // Yan yana uzun kenarları birleşik olan (en az 3 ardışık satır veya en az 3 ardışık sütun) patlamaları tespit et
        const sortedRows = [...completedRows].sort((a, b) => a - b);
        let maxConsecutiveRows = sortedRows.length > 0 ? 1 : 0;
        let curConsecRows = 1;
        for (let i = 1; i < sortedRows.length; i++) {
          if (sortedRows[i] === sortedRows[i - 1] + 1) {
            curConsecRows++;
            if (curConsecRows > maxConsecutiveRows) maxConsecutiveRows = curConsecRows;
          } else {
            curConsecRows = 1;
          }
        }

        const sortedCols = [...completedCols].sort((a, b) => a - b);
        let maxConsecutiveCols = sortedCols.length > 0 ? 1 : 0;
        let curConsecCols = 1;
        for (let i = 1; i < sortedCols.length; i++) {
          if (sortedCols[i] === sortedCols[i - 1] + 1) {
            curConsecCols++;
            if (curConsecCols > maxConsecutiveCols) maxConsecutiveCols = curConsecCols;
          } else {
            curConsecCols = 1;
          }
        }

        is3x8OrMore = maxConsecutiveRows >= 3 || maxConsecutiveCols >= 3 || linesCleared >= 3;
        const isVideo3SweepPending = isBoardCompletelyEmpty && ((totalBoardSweepsRef.current + 1) % 3 === 0);
        const skipExplosionForDirectVideo3 = is3x8OrMore && isVideo3SweepPending;
        const willRunComboWaveNow = is3x8OrMore && isComboWaveEnabled && !skipExplosionForDirectVideo3;

        if (theme === "SPACE" && !willRunComboWaveNow && !skipExplosionForDirectVideo3) {
          // Ana tema (SPACE): 1'li patlamada DAİMA roket, 2'li patlamada METEOR
          const isMeteor = linesCleared >= 2;
          const newRocket: RocketExplosionData = {
            id: explosionId,
            seq: clearSeq,
            rows: completedRows.length > 0 ? [...completedRows] : [],
            cols: completedCols.length > 0 ? [...completedCols] : [],
            color: explosionColor || shape?.color || "#38bdf8",
            variant: isMeteor ? "meteor" : "rocket",
          };
          updateRocketExplosion(newRocket);
        } else {
          updateRocketExplosion(null);
        }

        if (willRunComboWaveNow) {
          // 3x8 ve üzeri patlamalar: Yalnızca 3 ve üzeri satırda ComboWave dalgası animasyonu çalışır
          updateBlockExplosion(null);
          const newWave: ComboWaveData = {
            id: explosionId,
            seq: clearSeq,
            linesCleared,
            rows: completedRows.length > 0 ? [...completedRows] : [],
            cols: completedCols.length > 0 ? [...completedCols] : [],
            color: explosionColor,
          };
          updateComboWave(newWave);
        } else {
          updateComboWave(null);
        }
      } else {
        updateRocketExplosion(null);
        updateComboWave(null);
      }

      const isVideo3SweepPending = isBoardCompletelyEmpty && ((totalBoardSweepsRef.current + 1) % 3 === 0);
      const skipExplosionForDirectVideo3 = is3x8OrMore && isVideo3SweepPending;
      const willRunComboWave = is3x8OrMore && isComboWaveEnabled && !skipExplosionForDirectVideo3;
      const willRunRocket = theme === "SPACE" && !willRunComboWave && !skipExplosionForDirectVideo3;
      const willRunBlockBlast = !willRunComboWave && theme !== "SPACE" && !skipExplosionForDirectVideo3;

      // Standart patlamalarda (1 veya 2 satır/sütun): Ana temada (SPACE) bloklar havaya uçmaz, roketle yok olur
      if (willRunBlockBlast) {
        const explodingCellsList: ExplodingCellData[] = [];
        const triggerColor = explosionColor || shape?.color || "#38bdf8";
        const isSunset = theme === "ORANGE";
        const isMint = theme === "MINT";
        const isBlue = theme === "BLUE";
        const horizStepMs = isSunset ? 18 : isMint ? 20 : isBlue ? 20 : 20;
        const vertStepMs = isSunset ? 18 : isMint ? 20 : isBlue ? 24 : 20;

        cellsToClear.forEach(coord => {
          const [r, c] = coord.split(",").map(Number);
          let delay = 0;
          const inRow = completedRows.includes(r);
          const inCol = completedCols.includes(c);

          const horizDelay = c * horizStepMs;
          const vertDelay = isBlue ? (7 - r) * vertStepMs : r * vertStepMs;

          if (inRow && inCol) {
            delay = Math.min(horizDelay, vertDelay);
          } else if (inRow) {
            delay = horizDelay;
          } else {
            delay = vertDelay;
          }

          const rawCell = boardRef.current[r]?.[c];
          const cellActualColor = (theme === "BLUE" || theme === "CYAN" || theme === "GREEN" || theme === "ORANGE")
            ? triggerColor
            : (typeof rawCell === "string" ? rawCell : (rawCell as any)?.color || triggerColor);
          const resolvedCellColor = getThemeColor(cellActualColor, theme);

          explodingCellsList.push({
            r,
            c,
            color: resolvedCellColor,
            delayMs: delay,
          });
        });

        const blastData: BlockBlastExplosionData = {
          id: explosionId,
          rows: [...completedRows],
          cols: [...completedCols],
          cells: explodingCellsList,
          primaryColor: getThemeColor(triggerColor, theme),
        };
        setSweepingBlastCells(theme === "CYAN" || theme === "GREEN" ? new Set() : new Set(cellsToClear));
        updateBlockExplosion(blastData);
      } else {
        setSweepingBlastCells(new Set());
        updateBlockExplosion(null);
      }

      // Kombo seviyesine göre melodik patlama sesi ve titreşim (3x8 ve üzeri ise 6. patlama sesini çalar; 3. süpürmeye direkt geçiliyorsa patlama sesi çalınmaz)
      if (!skipExplosionForDirectVideo3) {
        audio.playClear(nextCombo, linesCleared, undefined, is3x8OrMore);
      }

      // Calculate average cleared cell position for floating score pill
      let sumRow = 0;
      let sumCol = 0;
      cellsToClear.forEach(coord => {
        const [r, c] = coord.split(",").map(Number);
        sumRow += r;
        sumCol += c;
      });
      const avgRow = sumRow / cellsToClear.size;
      const avgCol = sumCol / cellsToClear.size;
      const percentX = Math.round(((avgCol + 0.5) / 8) * 100);
      const percentY = Math.round(((avgRow + 0.5) / 8) * 100);

      // Blokların sırayla patlayıp temizlenmesi
      const sortedRowsForClear = [...completedRows].sort((a, b) => a - b);
      let maxConsecRowsForClear = sortedRowsForClear.length > 0 ? 1 : 0;
      let curRForClear = 1;
      for (let i = 1; i < sortedRowsForClear.length; i++) {
        if (sortedRowsForClear[i] === sortedRowsForClear[i - 1] + 1) {
          curRForClear++;
          if (curRForClear > maxConsecRowsForClear) maxConsecRowsForClear = curRForClear;
        } else {
          curRForClear = 1;
        }
      }
      const sortedColsForClear = [...completedCols].sort((a, b) => a - b);
      let maxConsecColsForClear = sortedColsForClear.length > 0 ? 1 : 0;
      let curCForClear = 1;
      for (let i = 1; i < sortedColsForClear.length; i++) {
        if (sortedColsForClear[i] === sortedColsForClear[i - 1] + 1) {
          curCForClear++;
          if (curCForClear > maxConsecColsForClear) maxConsecColsForClear = curCForClear;
        } else {
          curCForClear = 1;
        }
      }
      const isAdjacentClear = maxConsecRowsForClear >= 3 || maxConsecColsForClear >= 3;

      const clearCoordsSafely = (coords: Iterable<string>) => {
        const coordsToClearNow: [number, number][] = [];
        for (const coord of coords) {
          if (pendingClearCoordsRef.current.get(coord) === clearSeq) {
            pendingClearCoordsRef.current.delete(coord);
            const [r, c] = coord.split(",").map(Number);
            coordsToClearNow.push([r, c]);
          }
        }
        if (coordsToClearNow.length === 0) return;

        if (boardRef.current && boardRef.current.length === 8) {
          const syncBoard = boardRef.current.map(row => [...row]);
          for (const [r, c] of coordsToClearNow) {
            syncBoard[r][c] = null;
          }
          boardRef.current = syncBoard;
        }

        setBoard(prev => {
          const updated = prev.map(row => [...row]);
          for (const [r, c] of coordsToClearNow) {
            updated[r][c] = null;
          }
          return updated;
        });
      };

      if (skipExplosionForDirectVideo3) {
        clearCoordsSafely(cellsToClear);
        setSweepingBlastCells(new Set());
      } else if (isAdjacentClear && !willRunRocket) {
        setTimeout(() => {
          clearCoordsSafely(cellsToClear);
          if (activeExplosionSeqRef.current === clearSeq) {
            if (!willRunRocket) {
              updateRocketExplosion(null);
            }
            if (!willRunBlockBlast) {
              updateBlockExplosion(null);
            }
            if (!isSweepPendingRef.current) {
              isPlacingRef.current = false;
            }
          }
        }, 15);
      } else {
        // Hücreler fırlama / roket anında temizlenir
        if (theme === "SPACE") {
          // Kullanıcı Kuralı: Ana temada (SPACE) bloklar havaya uçmaz; roket / meteor üzerlerinden geçerken sırayla yok olurlar
          const rocketStartDelay = 40;
          const rocketStepDelay = 40;
          for (let i = 0; i < 8; i++) {
            setTimeout(() => {
              const stepCoords: string[] = [];
              completedRows.forEach(r => stepCoords.push(`${r},${i}`));
              completedCols.forEach(c => stepCoords.push(`${i},${c}`));
              clearCoordsSafely(stepCoords);
            }, rocketStartDelay + i * rocketStepDelay);
          }
        } else if (!willRunComboWave) {
          if (theme === "CYAN" || theme === "GREEN") {
            clearCoordsSafely(cellsToClear);
            setSweepingBlastCells(new Set());
          } else {
            // Diğer temalarda 3D blok patlaması: anında atomik temizleme
            setTimeout(() => {
              clearCoordsSafely(cellsToClear);
              if (activeExplosionSeqRef.current === clearSeq) {
                setSweepingBlastCells(new Set());
              }
            }, 15);
          }
        } else {
          const stepDelay = 38;
          const initialDelay = 70;
          for (let i = 0; i < 8; i++) {
            setTimeout(() => {
              const stepCoords: string[] = [];
              completedRows.forEach(r => stepCoords.push(`${r},${i}`));
              completedCols.forEach(c => stepCoords.push(`${i},${c}`));
              clearCoordsSafely(stepCoords);
            }, initialDelay + i * stepDelay);
          }
        }

        setTimeout(() => {
          clearCoordsSafely(cellsToClear);
          if (activeExplosionSeqRef.current === clearSeq) {
            if (!willRunRocket) {
              updateRocketExplosion(null);
            }
            if (!willRunBlockBlast) {
              updateBlockExplosion(null);
            }
            if (!isSweepPendingRef.current) {
              isPlacingRef.current = false;
            }
          }
        }, theme === "SPACE" ? 440 : theme === "BLUE" ? 450 : theme === "PURPLE" || theme === "MINT" ? 450 : (theme === "CYAN" || theme === "GREEN") && !willRunComboWave ? 350 : (!willRunComboWave ? 450 : 420));
      }

      if (isBoardCompletelyEmpty) {
        const perfectBonus = 5000;
        gainedPoints += perfectBonus;
        setPendingSweepBonusDisplay((prev) => prev + perfectBonus);
        isPlacingRef.current = true;
        isSweepPendingRef.current = true;
        setIsSweepPending(true);

        const hasActiveExplosionOverlay = willRunComboWave || willRunRocket || willRunBlockBlast;
        const isVideo3Next = (totalBoardSweepsRef.current + 1) % 3 === 0;

        if (skipExplosionForDirectVideo3) {
          // 3'lü patlama sonrasında 3. tahta süpürme geliyorsa patlama animasyonu olmadan direkt süpürmeye geçilir
          triggerStarPortalTransition();
        } else if (isVideo3Next) {
          // 3. süpürme (Video 3): normal patlama animasyonu başladıktan 50ms sonra gelir ve patlamayı direkt yok eder
          schedulePostExplosionSweep(hasActiveExplosionOverlay ? 50 : 15);
        } else if (!hasActiveExplosionOverlay) {
          schedulePostExplosionSweep();
        } else {
          // Karakterli süpürme: mevcut patlama animasyonunun tamamlanmasının hemen ardından başlar
          const maxExplosionWaitMs = willRunComboWave
            ? 1160
            : willRunRocket
            ? 410
            : theme === "CYAN" || theme === "GREEN"
            ? 380
            : theme === "BLUE"
            ? 700
            : 620;
          if (sweepWatchdogTimerRef.current) {
            clearTimeout(sweepWatchdogTimerRef.current);
          }
          sweepWatchdogTimerRef.current = setTimeout(() => {
            sweepWatchdogTimerRef.current = null;
            if (isSweepPendingRef.current && !isStarPortalTransitionActiveRef.current && !sweepDelayTimerRef.current && !isBoardMutedRef.current) {
              updateRocketExplosion(null);
              updateBlockExplosion(null);
              updateComboWave(null);
              schedulePostExplosionSweep();
            }
          }, maxExplosionWaitMs);
        }
      }


      // SESLİ GERİ BİLDİRİM & SPİKER ANONS SİSTEMİ:
      // Hepsi eşit sayıda ve sırayla gelir (1:1:1:1:1 döngüsel sıra)
      const PRAISE_POOL: {
        category: PraiseType;
        title: string;
        color: string;
        glowColor: string;
      }[] = [
        { category: "COOL", title: "COOL!", color: "#10b981", glowColor: "#34d399" },
        { category: "GREAT", title: "UNBELIEVABLE!", color: "#0ea5e9", glowColor: "#38bdf8" },
        { category: "PERFECT", title: "PERFECT!", color: "#8b5cf6", glowColor: "#a78bfa" },
        { category: "COMBO", title: "COMBO!", color: "#ec4899", glowColor: "#f472b6" },
        { category: "LEGENDARY", title: "LEGENDARY!", color: "#f59e0b", glowColor: "#fbbf24" },
      ];

      const currentPraiseItem = PRAISE_POOL[praiseIndexRef.current % PRAISE_POOL.length];
      praiseIndexRef.current += 1;

      const praiseCategory: PraiseType = currentPraiseItem.category;
      const praiseTitle = currentPraiseItem.title;
      const praiseColor = currentPraiseItem.color;
      const praiseGlowColor = currentPraiseItem.glowColor;

      let praiseSub = `+${clearScore.toLocaleString("en-US")} PTS`;
      if (nextCombo > 1) {
        praiseSub = `x${nextCombo} Streak! +${clearScore.toLocaleString("en-US")} PTS`;
      }
      if (praiseCategory === "LEGENDARY") {
        praiseSub = `🏆 EFSANEVİ HAMLE! +${clearScore.toLocaleString("en-US")} PTS`;
      }

      // PATLAMADAN 0.50 SANİYE SONRA SESLİ GERİ BİLDİRİM VE ÖZEL KUTLAMA EFEKTLERİ:
      setTimeout(() => {
        // Eğer görev tamamlandıysa veya tahta susturulduysa sesleri ve efektleri çalma
        if (isBoardMutedRef.current) return;

        // Trigger extra confetti celebration for High Combo / Legendary (tahta temizleme süpürmesi açık değilse)
        if (!isBoardCompletelyEmpty) {
          if (praiseCategory === "LEGENDARY") {

            particleRef.current?.spawnConfetti("#fbbf24");
            particleRef.current?.spawnConfetti("#f97316");
            particleRef.current?.spawnConfetti("#e11d48");
            particleRef.current?.spawnConfetti("#ffffff");
          } else if (praiseCategory === "COMBO") {
            particleRef.current?.spawnConfetti("#f472b6");
            particleRef.current?.spawnConfetti("#c084fc");
          } else if (praiseCategory === "PERFECT") {
            particleRef.current?.spawnConfetti("#a855f7");
          }
        }
      }, 1000);

    } else {
      // Block Blast Darbe Fiziği: Normal parça inişinde tok çökme ve geri yaylanma hissi
      triggerBoardImpact("PLACE");
      
      // SARI IŞIK / KOMBO SERİSİ TOLERANSI:
      // Kullanıcı kuralı: Üç blok koyduktan sonra 4. blokda da patlama yapamazsak yok olsun!
      if (comboStreakRef.current > 0) {
        missesSinceClearRef.current += 1;
        const currentMisses = missesSinceClearRef.current;
        if (currentMisses <= 3) {
          // 1., 2. veya 3. blok koyulduğunda seri devam eder, sarı ışık yanmaya devam eder
          setMissesSinceClear(currentMisses);
        } else {
          // 4. blokta da patlama yapamadık: sarı ışık yok olur, seri sıfırlanır
          comboBreaksCountRef.current += 1;
          comboStreakRef.current = 0;
          setComboCount(0);
          missesSinceClearRef.current = 0;
          setMissesSinceClear(0);
          setComboBanner(null);
        }
      }
    }

    // Handle Frozen Mode State Progress
    if (gameMode === "FROZEN") {
      const updatedFrozen = { ...frozenCellsRef.current };
      let thawedAny = false;
      let thawedCount = 0;
      
      cellsToClear.forEach(coord => {
        if (updatedFrozen[coord] !== undefined) {
          // Single pop: completely destroyed and melted!
          delete updatedFrozen[coord];
          thawedAny = true;
          thawedCount++;
        }
      });
      
      frozenCellsRef.current = updatedFrozen;
      setFrozenCells(updatedFrozen);

      if (thawedCount > 0) {
        missionIceRef.current += thawedCount;
        setMissionIceCleared(missionIceRef.current);
        triggerAchievementCheck((prev) => ({
          ...prev,
          iceCellsMelted: prev.iceCellsMelted + thawedCount,
        }));
        if (activeMission && activeMission.type === "FROZEN_CLEAR" && missionIceRef.current >= activeMission.target) {
          handleCompleteCurrentMission(activeMission);
        }
      }
      
      if (thawedAny) {
        audio.playHoverSnap(); // Gentle tactile snap for thawed ice without triggering duplicate explosion sound
        
        // STRICT RULE: ONLY when ALL ice blocks on the board are completely destroyed (0 ice remaining):
        const remainingIceCount = Object.keys(updatedFrozen).length;
        if (remainingIceCount === 0) {
          if (!activeMission) {
            if (frozenSpawnsRef.current < 5) {
              frozenCooldownRef.current = 30;
              setFrozenCooldown(30);
              setFrozenSpawnTimerActive(true);
              triggerComboFloater("BUZLAR ERİDİ! ❄️", "30 saniye sonra 2 yeni buz bloğu düşecek!", "#22d3ee");
            } else {
              // All 5 waves cleared! Trigger VICTORY!
              audio.silenceAllGameSounds();
              isBoardMutedRef.current = true;
              setIsBoardMuted(true);
              setGameState("VICTORY");
              audio.playNewRecordFanfare();
              particleRef.current?.spawnConfetti("#38bdf8");
              particleRef.current?.spawnConfetti("#fbbf24");
              particleRef.current?.spawnConfetti("#ffffff");
              triggerComboFloater("KAZANDIN! 🏆", "Tüm 5 dalga buz bloğunu erittiniz!", "#22d3ee");
            }
          } else if (activeMission.type === "FROZEN_CLEAR" && missionIceRef.current < activeMission.target) {
            // Görev modunda buz görevlerinde iki buz yok edildikten sonra normalde 30 sn beklenirken sadece görevlerde 15 sn olsun
            frozenCooldownRef.current = 15;
            setFrozenCooldown(15);
            setFrozenSpawnTimerActive(true);
            triggerComboFloater("BUZLAR ERİDİ! ❄️", "15 saniye sonra 2 yeni buz bloğu düşecek!", "#22d3ee");
          }
        }
      }
    }

    // Refresh layout states if no clearing animation is running
    if (cellsToClear.size === 0) {
      boardRef.current = newBoard;
      setBoard(newBoard);
      isPlacingRef.current = false;
    }

    // Score update
    const finalScore = score + gainedPoints;
    setScore(finalScore);
    if (finalScore > highScore) {
      setHighScore(finalScore);
      localStorage.setItem(getHighScoreKey(gameMode), finalScore.toString());
    }
    triggerAchievementCheck((prev) => ({
      ...prev,
      highestScore: Math.max(prev.highestScore, finalScore),
    }));

    // 100 Görev Kontrolü & İlerleme
    if (activeMission && !missionCompletedRef.current) {
      const currentMoves = movesCountRef.current;
      missionLinesRef.current += linesCleared;
      const totalMissionLines = missionLinesRef.current;
      setMissionLinesCleared(totalMissionLines);

      // Hat patlatıldığında güncel kombo seviyesi comboStreakRef.current ile kesin olarak senkron okunur
      const currentEffectiveCombo = linesCleared > 0 ? comboStreakRef.current : 0;

      if (activeMission.type === "SCORE") {
        if (finalScore >= activeMission.target) {
          handleCompleteCurrentMission(activeMission);
        }
      } else if (activeMission.type === "LINES") {
        if (totalMissionLines >= activeMission.target) {
          handleCompleteCurrentMission(activeMission);
        }
      } else if (activeMission.type === "COMBO") {
        if (linesCleared > 0 && currentEffectiveCombo >= activeMission.target) {
          handleCompleteCurrentMission(activeMission);
        }
      } else if (activeMission.type === "MULTI_CLEAR") {
        if (linesCleared >= activeMission.target) {
          handleCompleteCurrentMission(activeMission);
        }
      } else if (activeMission.type === "BLOCKS_PLACED") {
        if (missionBlocksPlacedRef.current >= activeMission.target) {
          handleCompleteCurrentMission(activeMission);
        }
      } else if (activeMission.type === "ALL_CLEAR") {
        if (linesCleared > 0 && isBoardCompletelyEmpty) {
          handleCompleteCurrentMission(activeMission);
        }
      } else if (activeMission.type === "MOVES_SCORE") {
        if (finalScore >= activeMission.target) {
          handleCompleteCurrentMission(activeMission);
        } else if (currentMoves >= (activeMission.maxMoves || 15)) {
          const failedMission = activeMission;
          if (missionFailTimerRef.current) clearTimeout(missionFailTimerRef.current);
          missionFailTimerRef.current = setTimeout(() => {
            missionFailTimerRef.current = null;
            if (!missionCompletedRef.current && activeMissionRef.current?.id === failedMission.id && gameStateRef.current === "PLAYING") {
              setMissionFailedModal(failedMission);
            }
          }, 600);
        }
      } else if (activeMission.type === "MOVES_LINES") {
        if (totalMissionLines >= activeMission.target) {
          handleCompleteCurrentMission(activeMission);
        } else if (currentMoves >= (activeMission.maxMoves || 20)) {
          const failedMission = activeMission;
          if (missionFailTimerRef.current) clearTimeout(missionFailTimerRef.current);
          missionFailTimerRef.current = setTimeout(() => {
            missionFailTimerRef.current = null;
            if (!missionCompletedRef.current && activeMissionRef.current?.id === failedMission.id && gameStateRef.current === "PLAYING") {
              setMissionFailedModal(failedMission);
            }
          }, 600);
        }
      }
    }

    // Generate 3 new shapes if all tray slots are empty (Near-Miss zeka algoritması ile tahtaya göre üretir)
    let nextTray = [...newTray];
    const allEmpty = nextTray.every(item => item === null);
    if (allEmpty) {
      const generated = getSmartThreeShapes(finalCleanBoard, comboStreakRef.current, recentPlacementsRef.current);
      nextTray = ensureThemeDistinctColors(generated, theme);
      recentPlacementsRef.current = [];
      setTrayBatchKey(prev => prev + 1);
    }
    setTrayBlocks(nextTray);

    // Reset Drag state parameters
    setDraggingId(null);
    setDraggingIndex(-1);
    setHoveredRow(null);
    setHoveredCol(null);
    setIsHoveredFit(false);

    // Immediately hide drag floating overlay so no lingering drag ghost appears
    const overlayEl = document.getElementById("drag-floating-overlay");
    if (overlayEl) {
      overlayEl.style.display = "none";
    }

    // Run game over checks
    const activeBlocks = nextTray.filter((b): b is BlockShape => b !== null);
    if (activeBlocks.length > 0) {
      const movesLeft = anyShapeCanFit(activeBlocks, finalCleanBoard);
      if (!movesLeft) {
        setComboBanner(null);
        setComboCount(0);
        comboStreakRef.current = 0;
        missesSinceClearRef.current = 0;
        setMissesSinceClear(0);
        const delayMs = cellsToClear.size > 0 ? 550 : 50;
        setTimeout(() => {
          triggerGameOverAnimation(finalCleanBoard, finalScore, nextTray);
        }, delayMs);
      }
    }

    // Blok yerleştirme tamamlandı; süpürme beklemiyorsa yeni yerleştirmelerin kilitlenmesini engelle
    if (!isSweepPendingRef.current) {
      isPlacingRef.current = false;
    }
  };

  const spawnCellBurst = (r: number, c: number, color: string) => {
    let boardRect = boardRectRef.current;
    if (!boardRect) {
      const boardEl = document.getElementById("game-board");
      if (!boardEl) return;
      boardRect = boardEl.getBoundingClientRect();
      boardRectRef.current = boardRect;
    }
    let frameRect = frameRectRef.current;
    if (!frameRect && frameRef.current) {
      frameRect = frameRef.current.getBoundingClientRect();
      frameRectRef.current = frameRect;
    }
    const cellW = boardRect.width / 8;
    const cellH = boardRect.height / 8;
    const absX = boardRect.left - (frameRect ? frameRect.left : 0) + (c + 0.5) * cellW;
    const absY = boardRect.top - (frameRect ? frameRect.top : 0) + (r + 0.5) * cellH;
    // Multi-colored rainbow LED particles
    particleRef.current?.spawnBurst(absX, absY, color, 14, true);
  };

  const isCellInActiveComboWave = (r: number, c: number): boolean => {
    const activeWave = comboWaveRef.current;
    if (!activeWave) return false;
    return Boolean(
      (activeWave.rows && activeWave.rows.includes(r)) ||
      (activeWave.cols && activeWave.cols.includes(c))
    );
  };

  const canPlaceShapeOnBoardNow = (
    shape: BlockShape,
    row: number,
    col: number,
    boardToCheck?: (string | null)[][]
  ): boolean => {
    const activeBoard =
      boardToCheck || (boardRef.current && boardRef.current.length === 8 ? boardRef.current : board);
    const shapeRows = shape.matrix.length;
    const shapeCols = shape.matrix[0].length;
    if (row < 0 || row > 8 - shapeRows || col < 0 || col > 8 - shapeCols) {
      return false;
    }
    for (let r = 0; r < shapeRows; r++) {
      for (let c = 0; c < shapeCols; c++) {
        if (shape.matrix[r][c] === 1) {
          const targetR = row + r;
          const targetC = col + c;
          if (activeBoard[targetR][targetC] !== null || isCellInActiveComboWave(targetR, targetC)) {
            return false;
          }
        }
      }
    }
    return true;
  };

  // Helper calculation during drag positioning
  const calculateBoardHover = (
    clientX: number,
    clientY: number,
    shape: BlockShape,
    offsetX: number,
    offsetY: number
  ) => {
    // Use cached rect if available for 60fps lag-free rendering
    let boardRect = boardRectRef.current;
    if (!boardRect) {
      const boardEl = document.getElementById("game-board");
      if (boardEl) {
        boardRect = boardEl.getBoundingClientRect();
        boardRectRef.current = boardRect;
      }
    }
    if (!boardRect) return;

    const cellW = boardRect.width / 8;
    const cellH = boardRect.height / 8;

    // Projected top-left coordinates
    const shapeLeft = clientX - offsetX;
    const shapeTop = clientY - offsetY;

    // Find grid row and column index
    const col = Math.round((shapeLeft - boardRect.left) / cellW);
    const row = Math.round((shapeTop - boardRect.top) / cellH);

    const shapeRows = shape.matrix.length;
    const shapeCols = shape.matrix[0].length;

    if (row >= 0 && row <= 8 - shapeRows && col >= 0 && col <= 8 - shapeCols) {
      const activeBoard = boardRef.current && boardRef.current.length === 8 ? boardRef.current : board;
      const fits = canPlaceShapeOnBoardNow(shape, row, col, activeBoard);

      if (hoveredRow !== row || hoveredCol !== col || isHoveredFit !== fits) {
        if (fits && (hoveredRow !== row || hoveredCol !== col || !isHoveredFit)) {
          audio.playHoverSnap();
        }
        setHoveredRow(row);
        setHoveredCol(col);
        setIsHoveredFit(fits);
      }
    } else {
      if (hoveredRow !== null || hoveredCol !== null || isHoveredFit !== false) {
        setHoveredRow(null);
        setHoveredCol(null);
        setIsHoveredFit(false);
      }
    }
  };

  // Restricts dragged items strictly inside the game screen (preventing blocks from going off-screen while allowing movement everywhere inside)
  const clampPosition = (clientX: number, clientY: number, activeShape?: BlockShape | null) => {
    let frameRect = frameRectRef.current;
    if (!frameRect && frameRef.current) {
      frameRect = frameRef.current.getBoundingClientRect();
      frameRectRef.current = frameRect;
    }
    const containerLeft = frameRect ? frameRect.left : 0;
    const containerWidth = frameRect ? frameRect.width : window.innerWidth;
    const containerTop = frameRect ? frameRect.top : 0;
    const containerHeight = frameRect ? frameRect.height : window.innerHeight;

    const shape = activeShape ?? (draggingIndex !== -1 ? trayBlocks[draggingIndex] : null);
    if (!shape) {
      return {
        x: Math.max(containerLeft, Math.min(containerLeft + containerWidth, clientX)),
        y: Math.max(containerTop, Math.min(containerTop + containerHeight, clientY))
      };
    }
    const shapeCols = shape.matrix[0].length;
    const shapeRows = shape.matrix.length;
    const dragGap = effectiveTileTheme === "GREEN" || effectiveTileTheme === "CYAN" ? 0 : 1;
    let targetCellSize = 40;
    let boardRect = boardRectRef.current;
    if (!boardRect) {
      const boardEl = document.getElementById("game-board");
      if (boardEl) {
        boardRect = boardEl.getBoundingClientRect();
        boardRectRef.current = boardRect;
      }
    }
    if (boardRect) {
      targetCellSize = (boardRect.width - 7 * dragGap) / 8;
    }
    const blockW = shapeCols * targetCellSize + (shapeCols - 1) * dragGap;
    const blockH = shapeRows * targetCellSize + (shapeRows - 1) * dragGap;

    // Keep the block's rendered rectangle strictly inside the visible game screen (padding 2px)
    // so blocks can travel anywhere on screen (header, board, tray, edges) without leaving the screen.
    const padding = 2;
    const minX = containerLeft + dragOffsetRef.current.x + padding;
    const maxX = containerLeft + containerWidth - blockW + dragOffsetRef.current.x - padding;
    const minY = containerTop + dragOffsetRef.current.y + padding;
    const maxY = containerTop + containerHeight - blockH + dragOffsetRef.current.y - padding;

    const finalMinX = Math.min(minX, maxX);
    const finalMaxX = Math.max(minX, maxX);
    const finalMinY = Math.min(minY, maxY);
    const finalMaxY = Math.max(minY, maxY);

    return {
      x: Math.max(finalMinX, Math.min(finalMaxX, clientX)),
      y: Math.max(finalMinY, Math.min(finalMaxY, clientY))
    };
  };

  // Helper check if pointer is currently physically over the board boundaries
  const isPointerOverBoardAt = (x: number, y: number) => {
    const rect = boardRectRef.current;
    if (!rect) return false;
    return (
      x >= rect.left &&
      x <= rect.right &&
      y >= rect.top &&
      y <= rect.bottom
    );
  };

  // Legacy fallback check
  const isPointerOverBoard = () => {
    return isPointerOverBoardAt(dragPositionRef.current.x, dragPositionRef.current.y);
  };

  // Blok konulmayacağı bir yere bırakıldığında yavaş ama hızlı bir şekilde blok haznesine geçsin
  const snapBackToTray = (shape: BlockShape | null, slotIndex: number) => {
    isSnappingBackRef.current = true;
    isPlacingRef.current = false;

    // Tahta ön izleme çizimini anında kaldır
    setHoveredRow(null);
    setHoveredCol(null);
    setIsHoveredFit(false);

    const overlayEl = document.getElementById("drag-floating-overlay");
    const slotEl =
      document.getElementById(`tray-slot-${slotIndex}`) ||
      (shape ? document.getElementById(`tray-block-${shape.id}`) : null);

    if (!overlayEl || !slotEl || !shape) {
      if (overlayEl) {
        overlayEl.style.display = "none";
      }
      setDraggingId(null);
      setDraggingIndex(-1);
      isSnappingBackRef.current = false;
      return;
    }

    // Blok yerine dönerken sessizce akması için ses çalınmaz (kullanıcı talebi)

    const frameOffset = getFrameOffset();
    const currentTx = dragPositionRef.current.x - frameOffset.x - dragOffsetRef.current.x;
    const currentTy = dragPositionRef.current.y - frameOffset.y - dragOffsetRef.current.y;

    const slotRect = slotEl.getBoundingClientRect();
    const overlayRect = overlayEl.getBoundingClientRect();

    // Haznedeki yuvanın frame'e göre merkez koordinatları
    const slotCenterX = slotRect.left + slotRect.width / 2 - frameOffset.x;
    const slotCenterY = slotRect.top + slotRect.height / 2 - frameOffset.y;

    // Overlay'in merkezini slotun merkezine oturtacak hedef tx ve ty
    const overlayW = overlayRect.width;
    const overlayH = overlayRect.height;
    const targetTx = slotCenterX - overlayW / 2;
    const targetTy = slotCenterY - overlayH / 2;

    // Hazne ölçeği oranı (38px * trayScale / cellSize)
    let cellSize = 40;
    if (boardRectRef.current) {
      cellSize = boardRectRef.current.width / 8;
    }
    const isDesktop = window.innerWidth >= 640;
    const trayScale = isDesktop ? 0.55 : 0.42;
    const targetScale = Math.min(1, Math.max(0.35, (38 * trayScale) / cellSize));

    // Web Animations API: Doğrudan GPU Compositor thread üzerinde çalışır, React re-render'larından asla etkilenmez ve 0 takılma ile 60/120 FPS akar
    const anim = overlayEl.animate(
      [
        {
          transform: `translate3d(${currentTx}px, ${currentTy}px, 0) scale(1)`,
          opacity: 1,
        },
        {
          transform: `translate3d(${targetTx}px, ${targetTy}px, 0) scale(${targetScale})`,
          opacity: 1,
        },
      ],
      {
        duration: 180,
        easing: "cubic-bezier(0.2, 0.9, 0.3, 1)",
        fill: "forwards",
      }
    );

    let finished = false;
    const finishSnapBack = () => {
      if (finished) return;
      finished = true;
      if (snapBackTimerRef.current) {
        clearTimeout(snapBackTimerRef.current);
        snapBackTimerRef.current = null;
      }

      // 1. Önce haznedeki asıl bloğu DOM üzerinden anında görünür (opacity: 1) yapıyoruz.
      // Bu sayede overlay gizlendiğinde React re-render'ı beklenirken veya CSS geçişi sırasında en ufak bir siyahlık/boşluk oluşmaz.
      const trayBlockEl = shape ? document.getElementById(`tray-block-${shape.id}`) : null;
      if (trayBlockEl) {
        trayBlockEl.style.opacity = "1";
      }

      // 2. Overlay'i anında gizliyoruz ve ardından animasyonu temizliyoruz
      if (overlayEl) {
        overlayEl.style.display = "none";
        overlayEl.style.transform = "none";
        overlayEl.style.opacity = "1";
      }
      try {
        anim.cancel();
      } catch {}

      // 3. React durumlarını sıfırlıyoruz
      setDraggingId(null);
      setDraggingIndex(-1);
      isSnappingBackRef.current = false;
    };

    anim.onfinish = finishSnapBack;

    if (snapBackTimerRef.current) {
      clearTimeout(snapBackTimerRef.current);
    }
    snapBackTimerRef.current = setTimeout(finishSnapBack, 200);
  };

  // Global Pointer Handlers for ultra-responsive dragging across the entire screen
  const handleGlobalPointerMove = (e: React.PointerEvent) => {
    if (isSnappingBackRef.current) return;
    if (gameState !== "PLAYING" || isGameOverPending || isGameStarting || isStarPortalTransitionActive || isStarPortalTransitionActiveRef.current) {
      if (draggingId !== null) {
        setDraggingId(null);
        setDraggingIndex(-1);
        setHoveredRow(null);
        setHoveredCol(null);
        setIsHoveredFit(false);
      }
      return;
    }
    if (draggingId === null || draggingIndex === -1) return;
    const activeBlock = trayBlocks[draggingIndex];
    if (!activeBlock) return;

    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafIdRef.current === null) {
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        
        const { x, y } = clampPosition(clientX, clientY, activeBlock);
        dragPositionRef.current = { x, y };

        // Update DOM element directly for butter-smooth lag-free dragging (bypass React re-render for 60+ FPS)
        const overlayEl = document.getElementById("drag-floating-overlay");
        if (overlayEl) {
          const offset = getFrameOffset();
          const tx = x - offset.x - dragOffsetRef.current.x;
          const ty = y - offset.y - dragOffsetRef.current.y;
          overlayEl.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
          overlayEl.style.opacity = "1";
        }

        calculateBoardHover(x, y, activeBlock, dragOffsetRef.current.x, dragOffsetRef.current.y);
      });
    }
  };

  const handleGlobalPointerUp = (e: React.PointerEvent) => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (isSnappingBackRef.current) return;

    // Enable placing blocks on global pointer up if pointer/touch capture is lost (highly common on mobile)
    if (draggingId !== null && draggingIndex !== -1 && !hasPlacedThisDragRef.current) {
      hasPlacedThisDragRef.current = true;
      const shape = trayBlocks[draggingIndex];
      const targetRow = hoveredRow;
      const targetCol = hoveredCol;
      const targetFit = isHoveredFit;
      const targetIndex = draggingIndex;

      if (
        shape &&
        targetRow !== null &&
        targetCol !== null &&
        targetFit &&
        canPlaceShapeOnBoardNow(shape, targetRow, targetCol)
      ) {
        const overlayEl = document.getElementById("drag-floating-overlay");
        if (overlayEl) {
          overlayEl.style.display = "none";
        }
        setDraggingId(null);
        setDraggingIndex(-1);
        setHoveredRow(null);
        setHoveredCol(null);
        setIsHoveredFit(false);
        placeBlock(targetRow, targetCol, shape, targetIndex);
      } else {
        // Blok konulmayacağı bir yere bırakıldığında yavaş ama hızlı bir şekilde blok haznesine geçsin
        snapBackToTray(shape, targetIndex);
      }
    } else if (draggingId !== null) {
      const shape = trayBlocks[draggingIndex];
      snapBackToTray(shape, draggingIndex);
    }
  };

  // Pointer Grab Handlers (supports responsive drag offsets)
  const handleBlockPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    shape: BlockShape,
    index: number
  ) => {
    if (isSnappingBackRef.current || isBoardMutedRef.current || missionCompletedModal !== null || gameState !== "PLAYING" || isPaused || isGameOverPending || isGameStarting || isStarPortalTransitionActive || isStarPortalTransitionActiveRef.current || isSweepPending || isSweepPendingRef.current) return;
    isPlacingRef.current = false;
    hasPlacedThisDragRef.current = false;

    // Oyuncu bir bloğa dokunduğunda veya hamle yapmaya başladığında ipucunu derhal kapat ve 15 saniyelik sayacı sıfırla
    setHint(null);
    resetIdleTimer();

    // Grab handlers for mouse input (Left-click only on PC / mouse)
    if (e.pointerType === "mouse") {
      if (e.button !== 0) {
        return;
      }
    }
    e.preventDefault();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);

    audio.playGrab();

    // Cache the board and frame rectangles to prevent reflows during pointer move (lag fix)
    const boardEl = document.getElementById("game-board");
    if (boardEl) {
      boardRectRef.current = boardEl.getBoundingClientRect();
    }
    let fX = 0;
    let fY = 0;
    if (frameRef.current) {
      const rect = frameRef.current.getBoundingClientRect();
      frameRectRef.current = rect;
      fX = rect.left;
      fY = rect.top;
    }

    setDraggingId(shape.id);
    setDraggingIndex(index);
    const trayBlockEl = document.getElementById(`tray-block-${shape.id}`);
    if (trayBlockEl) {
      trayBlockEl.style.opacity = "0";
    }
    setDragPosition({ x: e.clientX, y: e.clientY });
    dragPositionRef.current = { x: e.clientX, y: e.clientY };

    const shapeCols = shape.matrix[0].length;
    const shapeRows = shape.matrix.length;

    // Compute layout cell width
    let targetCellSize = 40;
    if (boardRectRef.current) {
      targetCellSize = boardRectRef.current.width / 8;
    }

    const blockW = shapeCols * targetCellSize;
    const blockH = shapeRows * targetCellSize;

    // Direct, ultra-responsive tactile dragging positioning
    // Kullanıcı isteği: Blok elimize alınınca çok az daha uzağa/ileriye gitsin
    let upOffset = 86;
    if (deviceType === "PHONE") {
      upOffset = 110; // Mobil dokunmatikte parmağın biraz daha uzağında durur
    } else if (deviceType === "TABLET") {
      upOffset = 98;
    } else {
      upOffset = 86; // Görsel 4'teki gibi fare imlecinin biraz daha uzağında durur
    }

    const offsetVal = {
      x: blockW / 2,
      y: blockH / 2 + upOffset,
    };
    dragOffsetRef.current = offsetVal;
    setDragOffset(offsetVal);

    const clampedInitial = clampPosition(e.clientX, e.clientY, shape);
    dragPositionRef.current = clampedInitial;
    setDragPosition(clampedInitial);

    // Direct initial positioning to prevent floating overlay jumping on first frame
    const overlayEl = document.getElementById("drag-floating-overlay");
    if (overlayEl) {
      overlayEl.style.transition = "none";
      overlayEl.style.display = "";
      const tx = clampedInitial.x - fX - offsetVal.x;
      const ty = clampedInitial.y - fY - offsetVal.y;
      overlayEl.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      overlayEl.style.opacity = "1";
    }

    // Initial hover assessment
    calculateBoardHover(clampedInitial.x, clampedInitial.y, shape, offsetVal.x, offsetVal.y);
  };

  const handleBlockPointerMove = (e: React.PointerEvent<HTMLDivElement>, shape: BlockShape) => {
    if (isSnappingBackRef.current || draggingId !== shape.id) return;
    e.preventDefault();
    e.stopPropagation(); // Avoid double execution from bubbling up to viewport!

    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafIdRef.current === null) {
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        
        const { x, y } = clampPosition(clientX, clientY, shape);
        dragPositionRef.current = { x, y };

        // Update DOM element directly for butter-smooth lag-free dragging (bypass React re-render for 60+ FPS)
        const overlayEl = document.getElementById("drag-floating-overlay");
        if (overlayEl) {
          overlayEl.style.transition = "none";
          const offset = getFrameOffset();
          const tx = x - offset.x - dragOffsetRef.current.x;
          const ty = y - offset.y - dragOffsetRef.current.y;
          overlayEl.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
          overlayEl.style.opacity = "1";
        }

        calculateBoardHover(x, y, shape, dragOffsetRef.current.x, dragOffsetRef.current.y);
      });
    }
  };

  const handleBlockPointerUp = (e: React.PointerEvent<HTMLDivElement>, shape: BlockShape) => {
    if (draggingId !== shape.id) return;
    e.preventDefault();
    e.stopPropagation();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}

    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }

    if (isSnappingBackRef.current) return;

    if (!hasPlacedThisDragRef.current) {
      hasPlacedThisDragRef.current = true;
      const targetRow = hoveredRow;
      const targetCol = hoveredCol;
      const targetFit = isHoveredFit;
      const targetIndex = draggingIndex;

      if (
        targetRow !== null &&
        targetCol !== null &&
        targetFit &&
        canPlaceShapeOnBoardNow(shape, targetRow, targetCol)
      ) {
        const overlayEl = document.getElementById("drag-floating-overlay");
        if (overlayEl) {
          overlayEl.style.display = "none";
        }
        setDraggingId(null);
        setDraggingIndex(-1);
        setHoveredRow(null);
        setHoveredCol(null);
        setIsHoveredFit(false);
        placeBlock(targetRow, targetCol, shape, targetIndex);
      } else {
        // Blok konulmayacağı bir yere bırakıldığında yavaş ama hızlı bir şekilde blok haznesine geçsin
        snapBackToTray(shape, targetIndex);
      }
    } else if (draggingId !== null) {
      snapBackToTray(shape, draggingIndex);
    }
  };

  // Helper checks if a cell is being highlighted by a hover preview
  const isCellHoveredPreview = (r: number, c: number): { active: boolean; fit: boolean } => {
    if (draggingId === null || hoveredRow === null || hoveredCol === null) {
      return { active: false, fit: false };
    }

    const shape = trayBlocks[draggingIndex];
    if (!shape) return { active: false, fit: false };

    const relativeRow = r - hoveredRow;
    const relativeCol = c - hoveredCol;

    if (
      relativeRow >= 0 &&
      relativeRow < shape.matrix.length &&
      relativeCol >= 0 &&
      relativeCol < shape.matrix[0].length
    ) {
      if (shape.matrix[relativeRow][relativeCol] === 1) {
        return { active: true, fit: isHoveredFit };
      }
    }

    return { active: false, fit: false };
  };

  // Calculate which rows and columns will explode if currently dragged shape is placed at hoveredRow, hoveredCol
  const hoverClearingData = useMemo(() => {
    if (draggingIndex === -1 || hoveredRow === null || hoveredCol === null || !isHoveredFit) {
      return { rows: [] as number[], cols: [] as number[], cells: new Set<string>() };
    }
    const shape = trayBlocks[draggingIndex];
    if (!shape) return { rows: [] as number[], cols: [] as number[], cells: new Set<string>() };

    const shapeRows = shape.matrix.length;
    const shapeCols = shape.matrix[0].length;

    // Check if placement is strictly inside bounds and doesn't overlap existing blocks
    for (let r = 0; r < shapeRows; r++) {
      for (let c = 0; c < shapeCols; c++) {
        if (shape.matrix[r][c] === 1) {
          const targetR = hoveredRow + r;
          const targetC = hoveredCol + c;
          if (targetR < 0 || targetR >= 8 || targetC < 0 || targetC >= 8) {
            return { rows: [] as number[], cols: [] as number[], cells: new Set<string>() };
          }
          if (board[targetR][targetC] !== null) {
            return { rows: [] as number[], cols: [] as number[], cells: new Set<string>() };
          }
        }
      }
    }

    // Build hypothetical board
    const tempBoard = board.map(row => [...row]);
    for (let r = 0; r < shapeRows; r++) {
      for (let c = 0; c < shapeCols; c++) {
        if (shape.matrix[r][c] === 1) {
          tempBoard[hoveredRow + r][hoveredCol + c] = shape.color;
        }
      }
    }

    const completedRows: number[] = [];
    for (let r = 0; r < 8; r++) {
      if (tempBoard[r].every(cell => cell !== null)) {
        completedRows.push(r);
      }
    }

    const completedCols: number[] = [];
    for (let c = 0; c < 8; c++) {
      let isColFull = true;
      for (let r = 0; r < 8; r++) {
        if (tempBoard[r][c] === null) {
          isColFull = false;
          break;
        }
      }
      if (isColFull) {
        completedCols.push(c);
      }
    }

    const cells = new Set<string>();
    completedRows.forEach(r => {
      for (let c = 0; c < 8; c++) cells.add(`${r},${c}`);
    });
    completedCols.forEach(c => {
      for (let r = 0; r < 8; r++) cells.add(`${r},${c}`);
    });

    return { rows: completedRows, cols: completedCols, cells };
  }, [draggingIndex, hoveredRow, hoveredCol, isHoveredFit, trayBlocks, board]);

  // Hover Preview Clearing Rows & Cols
  const activeClearingRows = useMemo(() => {
    return hoverClearingData.rows;
  }, [hoverClearingData.rows]);

  const activeClearingCols = useMemo(() => {
    return hoverClearingData.cols;
  }, [hoverClearingData.cols]);

  const isV3BgBlendActive = Boolean(
    gameState !== "MENU" &&
      isStarPortalTransitionActive &&
      sweepVariant === "VIDEO3" &&
      sweepOriginTheme &&
      sweepOriginTheme !== theme
  );

  const effectiveBoardVisual = isV3BgBlendActive
    ? getBoardThemeVisual(sweepOriginTheme || theme)
    : themeBoardLight;

  const effectiveTrayTheme =
    isV3BgBlendActive && !video3TraySwitched && sweepOriginTheme
      ? sweepOriginTheme
      : theme;

  useLayoutEffect(() => {
    if (gameState !== "PLAYING" || effectiveTrayTheme !== "SPACE") return;

    const measure = () => {
      const frameEl = frameRef.current;
      if (!frameEl) return;
      const frameRect = frameEl.getBoundingClientRect();
      if (frameRect.width <= 0 || frameRect.height <= 0) return;
      const slots = [0, 1, 2].map((idx) => {
        const slotEl = document.getElementById(`tray-slot-${idx}`);
        if (!slotEl) return { dx: 0, dy: 0 };
        const r = slotEl.getBoundingClientRect();
        return { dx: r.left - frameRect.left, dy: r.top - frameRect.top };
      });
      setSpaceTrayMetrics((prev) => {
        if (
          prev &&
          Math.abs(prev.frameW - frameRect.width) < 0.5 &&
          Math.abs(prev.frameH - frameRect.height) < 0.5 &&
          prev.slots.every(
            (s, i) =>
              Math.abs(s.dx - slots[i].dx) < 0.5 &&
              Math.abs(s.dy - slots[i].dy) < 0.5
          )
        ) {
          return prev;
        }
        return { frameW: frameRect.width, frameH: frameRect.height, slots };
      });
    };

    measure();
    window.addEventListener("resize", measure);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(measure);
      if (frameRef.current) ro.observe(frameRef.current);
      const trayEl = document.getElementById("game-tray-panel");
      if (trayEl) ro.observe(trayEl);
    }

    return () => {
      window.removeEventListener("resize", measure);
      if (ro) ro.disconnect();
    };
  }, [gameState, effectiveTrayTheme]);

  const getBgLayerProps = (layerTheme: "SPACE" | "BLUE" | "GREEN" | "ORANGE" | "PURPLE" | "CYAN" | "MINT") => {
    if (isV3BgBlendActive) {
      if (layerTheme === theme) {
        return {
          className: "",
          style: { zIndex: 1, opacity: "var(--v3-bg-alpha, 0)" } as React.CSSProperties,
        };
      }
      if (layerTheme === sweepOriginTheme) {
        return {
          className: "",
          style: { zIndex: 0, opacity: "calc(1 - var(--v3-bg-alpha, 0))" } as React.CSSProperties,
        };
      }
      return {
        className: "",
        style: { zIndex: 0, opacity: 0 } as React.CSSProperties,
      };
    }

    const isVisible = theme === layerTheme;
    return {
      className: disableCssThemeTransition ? "" : "transition-opacity duration-[90ms] ease-in-out",
      style: { zIndex: isVisible ? 1 : 0, opacity: isVisible ? 1 : 0 } as React.CSSProperties,
    };
  };

  const spaceLayer = getBgLayerProps("SPACE");
  const blueLayer = getBgLayerProps("BLUE");
  const greenLayer = getBgLayerProps("GREEN");
  const cyanLayer = getBgLayerProps("CYAN");
  const purpleLayer = getBgLayerProps("PURPLE");
  const orangeLayer = getBgLayerProps("ORANGE");
  const mintLayer = getBgLayerProps("MINT");

  return (
    <div
      id="game-viewport"
      ref={viewportRef}
      onPointerMove={handleGlobalPointerMove}
      onPointerUp={handleGlobalPointerUp}
      onPointerCancel={handleGlobalPointerUp}
      className="relative w-screen h-[100dvh] overflow-hidden bg-black flex items-center justify-center font-sans"
    >
      {/* Main Unified Frame wrapper - Full Screen on Mobile, Centered Vertical Column with Pure Black Sidebars on PC */}
      <div 
        id="game-frame" 
        ref={frameRef} 
        style={
          gameState === "MENU"
            ? {
                backgroundImage: `url(${menuExactBg}), linear-gradient(180deg, #0a42b8 0%, #1ea6f8 52%, #0a3ca8 100%)`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : undefined
        }
        className={`game-container w-full h-full max-w-[450px] ${
          gameState === "MENU"
            ? "rounded-none bg-[#1574e8]"
            : isV3BgBlendActive && sweepOriginTheme
            ? `rounded-none ${themeStyles[sweepOriginTheme].frameBg}`
            : `rounded-none ${themeStyles[theme].frameBg}${disableCssThemeTransition ? "" : " transition-colors duration-[90ms] ease-in-out"}`
        } relative z-10 flex flex-col justify-between p-3.5 sm:p-5 overflow-hidden mx-auto`}
      >
        {/* 60FPS Particles Canvas clipped strictly inside #game-frame */}
        <ParticleCanvas onRef={(ref) => (particleRef.current = ref)} isLowPerfMode={isLowPerfMode} />
        {gameState !== "MENU" && isV3BgBlendActive && (
          <div
            aria-hidden="true"
            style={{ opacity: "var(--v3-bg-alpha, 0)" }}
            className={`absolute inset-0 pointer-events-none z-0 rounded-none ${themeStyles[theme].frameBg}`}
          />
        )}
        {/* KALICI UZAY ARKA PLANI (Sadece oyun içi SPACE teması için; menüde asla gösterilmez) */}
        {gameState !== "MENU" && (
          <CosmicPlanetaryBackground
            opacityClass={spaceLayer.className}
            className=""
            style={spaceLayer.style}
          />
        )}

        {/* TEMA ARKA PLAN KATMANLARI: 3. süpürmede bloklarla eşzamanlı alttan yukarı süpürülür */}
        {gameState !== "MENU" && (
          <>
            {/* GECE MAVİSİ TEMASI */}
            <div
              aria-hidden="true"
              style={blueLayer.style}
              className={`absolute inset-0 pointer-events-none ${blueLayer.className}`}
            >
              <TwilightBlueBackground />
            </div>

            {/* ORMAN YEŞİLİ */}
            <div
              aria-hidden="true"
              style={greenLayer.style}
              className={`absolute inset-0 pointer-events-none overflow-hidden ${greenLayer.className}`}
            >
              <div className="absolute inset-0 bg-[#7bc1fa]" />
              <div
                className="absolute inset-0"
                style={{
                  background: "linear-gradient(180deg, #8ad0ff 0%, #82cbfa 26%, #7bc1fa 54%, #70bbf9 78%, #6ab5f8 100%)",
                }}
              />
            </div>

            {/* KUZEY IŞIKLARI */}
            <div
              aria-hidden="true"
              style={cyanLayer.style}
              className={`absolute inset-0 pointer-events-none overflow-hidden ${cyanLayer.className}`}
            >
              <div className="absolute inset-0 bg-[#6be0f1]" />
              <div
                className="absolute inset-0"
                style={{
                  background: "linear-gradient(to bottom, #7de7f4 0%, #6be0f1 50%, #5ad8ec 100%)",
                }}
              />
            </div>

            {/* KOZMETİK AMETİST */}
            <div
              aria-hidden="true"
              style={purpleLayer.style}
              className={`absolute inset-0 pointer-events-none overflow-hidden ${purpleLayer.className}`}
            >
              <div className="absolute inset-0 bg-[#250542]" />
              <div
                className="absolute inset-0"
                style={{
                  background: "radial-gradient(closest-side at 50% 32%, #6b21a8 0%, #4c1d95 48%, #3b0764 80%, #250542 100%)",
                }}
              />
              <div
                className="absolute inset-0 pointer-events-none opacity-40"
                style={{
                  background: "radial-gradient(closest-side at 50% 32%, rgba(192, 132, 252, 0.36) 0%, transparent 100%)",
                }}
              />
            </div>

            {/* GÜN BATIMI */}
            <div
              aria-hidden="true"
              style={orangeLayer.style}
              className={`absolute inset-0 pointer-events-none ${orangeLayer.className}`}
            >
              <SunsetWoodBackground />
            </div>

            {/* NANE YEŞİLİ */}
            <div
              aria-hidden="true"
              style={mintLayer.style}
              className={`absolute inset-0 pointer-events-none overflow-hidden ${mintLayer.className}`}
            >
              <div className="absolute inset-0 bg-[#05140f]" />
              <div
                className="absolute inset-0"
                style={{
                  background: "radial-gradient(closest-side at 50% 32%, #0f382a 0%, #09231a 60%, #05140f 100%)",
                }}
              />
            </div>
          </>
        )}

        {/* ==================================
            1. MAIN MENU SCREEN (MATCHED TO SCREENSHOT)
           ================================== */}
        <AnimatePresence>
          {gameState === "MENU" && (
            <motion.div
              id="menu-screen"
              initial={{ opacity: 1, scale: 1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.14 } }}
              style={{
                backgroundImage: `url(${menuExactBg}), linear-gradient(180deg, #0a42b8 0%, #1ea6f8 52%, #0a3ca8 100%)`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
              className="absolute inset-0 flex flex-col justify-between py-3.5 px-3.5 sm:py-5 sm:px-5 z-20 overflow-hidden bg-[#1574e8]"
            >
              {/* Sabit Mavi Küplü Menü Arka Planı (Geçişlerde bile eski uzay teması asla görünmez) */}
              <img
                src={menuExactBg}
                alt=""
                aria-hidden="true"
                loading="eager"
                decoding="sync"
                fetchPriority="high"
                className="w-full h-full object-cover object-center absolute inset-0 z-0 select-none pointer-events-none"
              />
              {/* Top: Premium Pill + Floating 3D Cube Puzzle Hero + Subtitle */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="flex flex-col items-center pt-0.5 sm:pt-1 z-10 select-none shrink-0"
              >
                {/* Premium Sürüm Capsule */}
                <div className="flex items-center space-x-1.5 bg-[#0c1030]/88 border border-cyan-400/40 rounded-full px-3.5 py-1 mb-1.5 sm:mb-2 shadow-[0_0_18px_rgba(56,189,248,0.25),inset_0_1px_0_rgba(255,255,255,0.2)]">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                  <span className="text-[10.5px] sm:text-xs font-bold uppercase tracking-[0.14em] text-cyan-100 whitespace-nowrap">
                    PREMIUM SÜRÜM
                  </span>
                </div>

                {/* 3D Glossy Cube Puzzle Wordmark */}
                <CosmicCubeHeroWordmark />

                <p className="text-[11.5px] sm:text-[13px] text-white -mt-0.5 tracking-wide text-center font-semibold drop-shadow-[0_1.5px_3px_rgba(7,48,88,0.55)]">
                  Bağımlılık Yapan Zeka Bulmacası
                </p>
              </motion.div>

              {/* High Score Cosmic Glass Card */}
              <div
                id="menu-highscore-box"
                className="w-full cosmic-menu-glass rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between relative z-10 shrink-0 overflow-hidden"
              >
                {/* Subtle Amber Top Accent Line */}
                <div className="absolute inset-x-6 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-400/75 to-transparent pointer-events-none" />

                <div className="flex items-center space-x-3 sm:space-x-3.5 min-w-0">
                  {/* 3D Beveled Amber Trophy Block */}
                  <div
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 relative overflow-hidden shadow-[0_4px_14px_rgba(245,158,11,0.35)]"
                    style={{
                      backgroundColor: "#f59e0b",
                      borderTop: "3px solid #fef08a",
                      borderLeft: "2.5px solid #fcd34d",
                      borderRight: "2.5px solid #d97706",
                      borderBottom: "3px solid #92400e",
                    }}
                  >
                    <Trophy className="w-5 h-5 sm:w-5.5 sm:h-5.5 text-white drop-shadow-[0_1.5px_2px_rgba(120,53,15,0.85)]" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] sm:text-[11px] font-bold text-indigo-300/85 uppercase tracking-[0.1em] whitespace-nowrap">
                      EN YÜKSEK SKOR
                    </p>
                    <p className="text-[23px] sm:text-[27px] font-black font-mono text-white tracking-tight leading-none mt-0.5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]">
                      {highScore > 0 ? highScore.toLocaleString("tr-TR") : "3.094"}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 pl-2">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-indigo-500/20 border border-indigo-400/35 text-[10.5px] sm:text-xs font-bold font-mono text-indigo-200 uppercase tracking-wider whitespace-nowrap">
                    {gameMode === "CLASSIC"
                      ? "KLASİK"
                      : gameMode === "TIME_ATTACK"
                      ? "ZAMAN"
                      : gameMode === "FROZEN"
                      ? "BUZ"
                      : "BOSS"}
                  </span>
                </div>
              </div>

              {/* Game Modes Panel */}
              <div className="w-full cosmic-menu-glass rounded-2xl p-2.5 sm:p-3.5 flex flex-col space-y-2 z-10 relative overflow-hidden shrink-0">
                {/* Header */}
                <div className="flex items-center space-x-1.5 text-cyan-300 px-1 pt-0.5">
                  <Flame className="w-4 h-4 shrink-0" />
                  <span className="text-[11px] sm:text-xs font-black uppercase tracking-[0.09em] whitespace-nowrap">
                    OYUN MODLARI
                  </span>
                </div>

                {/* Modes List with 3D Beveled Block Tiles */}
                <div className="flex flex-col space-y-2">
                  {[
                    {
                      id: "CLASSIC",
                      name: "KLASİK MOD",
                      desc: "Sınırsız Süre & Rahatlatıcı Bulmaca",
                      icon: Sparkles,
                      blockStyle: {
                        backgroundColor: "#7e22ce",
                        borderTop: "3px solid #e9d5ff",
                        borderLeft: "2.5px solid #a855f7",
                        borderRight: "2.5px solid #6b21a8",
                        borderBottom: "3px solid #4c1d95",
                      },
                      activeGlow:
                        "border-purple-400/80 bg-gradient-to-r from-[#1c1646]/95 via-[#191544]/95 to-[#121338]/95 shadow-[0_0_20px_rgba(168,85,247,0.35),inset_0_1px_0_rgba(255,255,255,0.2)]",
                      dotColor: "bg-purple-400 shadow-[0_0_8px_#c084fc]",
                    },
                    {
                      id: "TIME_ATTACK",
                      name: "ZAMANLA YARIŞ",
                      desc: "5 dakika içinde en yüksek rekor",
                      icon: Clock,
                      blockStyle: {
                        backgroundColor: "#e11d48",
                        borderTop: "3px solid #fecdd3",
                        borderLeft: "2.5px solid #fb7185",
                        borderRight: "2.5px solid #be123c",
                        borderBottom: "3px solid #881337",
                      },
                      activeGlow:
                        "border-rose-400/80 bg-gradient-to-r from-[#2c1230]/95 via-[#1d1439]/95 to-[#121338]/95 shadow-[0_0_20px_rgba(244,63,94,0.35),inset_0_1px_0_rgba(255,255,255,0.2)]",
                      dotColor: "bg-rose-400 shadow-[0_0_8px_#fb7185]",
                    },
                    {
                      id: "FROZEN",
                      name: "BUZ MODU",
                      desc: "Buz kütlelerini eritin ve hayatta kalın",
                      icon: Snowflake,
                      blockStyle: {
                        backgroundColor: "#06b6d4",
                        borderTop: "3px solid #cffafe",
                        borderLeft: "2.5px solid #67e8f9",
                        borderRight: "2.5px solid #0891b2",
                        borderBottom: "3px solid #155e75",
                      },
                      activeGlow:
                        "border-cyan-400/85 bg-gradient-to-r from-[#0e264a]/95 via-[#111e44]/95 to-[#121338]/95 shadow-[0_0_20px_rgba(34,211,238,0.35),inset_0_1px_0_rgba(255,255,255,0.22)]",
                      dotColor: "bg-cyan-300 shadow-[0_0_8px_#67e8f9]",
                    },
                    {
                      id: "BOSS",
                      name: "BOSS MODU",
                      desc: "15 patlama yaparak Küp Kralı'nı yen!",
                      icon: Crown,
                      blockStyle: {
                        backgroundColor: "#f59e0b",
                        borderTop: "3px solid #fef08a",
                        borderLeft: "2.5px solid #fcd34d",
                        borderRight: "2.5px solid #d97706",
                        borderBottom: "3px solid #92400e",
                      },
                      activeGlow:
                        "border-amber-400/85 bg-gradient-to-r from-[#281c2e]/95 via-[#1b173c]/95 to-[#121338]/95 shadow-[0_0_20px_rgba(245,158,11,0.35),inset_0_1px_0_rgba(255,255,255,0.22)]",
                      dotColor: "bg-amber-400 shadow-[0_0_8px_#fbbf24]",
                    },
                  ].map((mode) => {
                    const isSelected = gameMode === mode.id;
                    const IconComp = mode.icon;
                    return (
                      <button
                        key={mode.id}
                        onPointerDown={handleFastClick(() => {
                          audio.playClick();
                          setActiveMission(null);
                          setGameMode(mode.id as any);
                        })}
                        className={`w-full rounded-xl border px-2.5 py-2 sm:px-3 sm:py-2.5 flex items-center text-left transition-all duration-150 active:scale-[0.985] relative overflow-hidden group ${
                          isSelected
                            ? mode.activeGlow
                            : "bg-[#0d1130]/75 border-indigo-900/55 hover:border-indigo-500/45 hover:bg-[#131942]/85"
                        }`}
                      >
                        {/* 3D Beveled Cube Tile Icon */}
                        <div
                          className="w-9 h-9 sm:w-10 sm:h-10 rounded-[9px] flex items-center justify-center mr-3 shrink-0 relative overflow-hidden shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
                          style={mode.blockStyle}
                        >
                          <div
                            className="absolute inset-x-1 top-0.5 h-[22%] pointer-events-none opacity-45 rounded-t-sm"
                            style={{
                              background:
                                "linear-gradient(180deg, rgba(255,255,255,0.65) 0%, transparent 100%)",
                            }}
                          />
                          <IconComp className="relative z-10 w-4.5 h-4.5 sm:w-5 sm:h-5 text-white drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.55)]" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <span className="text-[13px] sm:text-sm font-black text-white tracking-wide uppercase block truncate font-display">
                            {mode.name}
                          </span>
                          <p className="text-[10.5px] sm:text-[11px] text-slate-300/80 leading-tight truncate mt-0.5">
                            {mode.desc}
                          </p>
                        </div>

                        {isSelected && (
                          <div className={`w-2.5 h-2.5 rounded-full ml-2 shrink-0 ${mode.dotColor}`} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bottom 3D Arcade Action Controls */}
              <div className="flex flex-col space-y-2.5 sm:space-y-3 pb-1 z-10 shrink-0">
                {/* Primary Row: 3D Book Missions Button + Wide 3D OYNA Button */}
                <div className="flex items-center space-x-2.5 sm:space-x-3 w-full">
                  <button
                    id="menu-book-guide-btn"
                    aria-label="Görevler Yolu (100 Görev)"
                    onPointerDown={handleFastClick(() => {
                      audio.playClick();
                      setShowMissions(true);
                    })}
                    className="w-[50px] h-[50px] sm:w-[54px] sm:h-[54px] rounded-2xl cosmic-book-btn shrink-0 flex items-center justify-center transition-all duration-150 relative overflow-hidden group"
                  >
                    <BookOpen className="w-5 h-5 sm:w-[22px] sm:h-[22px] text-white group-hover:scale-110 transition-transform drop-shadow-[0_1.5px_3px_rgba(0,0,0,0.45)]" />
                  </button>

                  <button
                    id="play-button"
                    onPointerDown={handleFastClick(() => handleStartGame(null))}
                    className="flex-1 h-[50px] sm:h-[54px] rounded-2xl cosmic-oyna-btn flex items-center justify-center space-x-2.5 transition-all duration-150 relative overflow-hidden group"
                  >
                    <Play className="w-5 h-5 fill-white text-white drop-shadow-[0_2px_4px_rgba(30,10,60,0.5)]" />
                    <span className="font-black text-[18px] sm:text-[20px] text-white tracking-[0.08em] font-display uppercase drop-shadow-[0_2px_4px_rgba(30,10,60,0.5)] whitespace-nowrap">
                      OYNA
                    </span>
                  </button>
                </div>

                {/* Secondary Row: Cosmic Glass AYARLAR & SES */}
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  <button
                    id="menu-settings-btn"
                    onPointerDown={handleFastClick(() => {
                      audio.playClick();
                      setShowSettings(true);
                    })}
                    className="w-full h-[46px] sm:h-[48px] rounded-2xl cosmic-secondary-btn flex items-center justify-center space-x-2 px-2 transition-all duration-150 group"
                  >
                    <Settings className="w-[18px] h-[18px] text-indigo-200 group-hover:rotate-45 transition-transform duration-300 shrink-0" />
                    <span className="font-extrabold text-xs sm:text-[13.5px] text-white tracking-[0.08em] uppercase font-display whitespace-nowrap">
                      AYARLAR
                    </span>
                  </button>

                  <button
                    id="menu-mute-btn"
                    onPointerDown={handleFastClick(toggleMute)}
                    className="w-full h-[46px] sm:h-[48px] rounded-2xl cosmic-secondary-btn flex items-center justify-center space-x-2 px-2 transition-all duration-150 group"
                  >
                    {isMuted ? (
                      <>
                        <VolumeX className="w-[18px] h-[18px] text-rose-400 shrink-0" />
                        <span className="font-extrabold text-[11.5px] sm:text-[13px] text-rose-200 tracking-[0.06em] uppercase font-display whitespace-nowrap">
                          SES KAPALI
                        </span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-[18px] h-[18px] text-cyan-300 shrink-0" />
                        <span className="font-extrabold text-xs sm:text-[13.5px] text-white tracking-[0.08em] uppercase font-display whitespace-nowrap">
                          SES
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ==================================
            2. PLAYING GAMEPLAY SCREEN
           ================================== */}
        <AnimatePresence>
          {gameState === "PLAYING" && (
            <motion.div
              id="gameplay-screen"
              initial={{ opacity: 1 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col justify-between py-3.5 px-3.5 sm:py-4 sm:px-4 z-10 overflow-hidden"
            >
              {/* Arka plandaki dönen 3D gezegenli uzay teması game-frame içinde kalıcı katmandan gelir */}

              {/* Gameplay Header */}
              <div id="game-header" className="flex items-center justify-between z-10">
                  {/* Score Indicators - REKOR & PUAN: Skor ve rekor büyüdükçe eşit miktarda genişler, ekranın orta dikey çizgisini asla geçemez */}
                  <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0 max-w-[calc(50%-6px)]">
                    {/* Card 1: REKOR */}
                    <div className="relative flex flex-col items-center shrink-0">
                      <div className={`bg-gradient-to-b from-sky-100/95 via-sky-200/85 to-sky-300/75 border-2 border-white/90 rounded-2xl px-2 py-1.5 shadow-[0_4px_16px_rgba(56,189,248,0.4),inset_0_1px_2px_rgba(255,255,255,0.95)] flex flex-col items-center justify-center ${scoreCardWidthClass} h-[52px] sm:h-[54px] shrink-0 overflow-hidden transition-all duration-300`}>
                        <span className="text-[11px] font-black text-[#0369a1] tracking-wider uppercase leading-none select-none">
                          REKOR
                        </span>
                        <span className={`font-mono text-[#0c4a6e] leading-none mt-1 max-w-full truncate text-center select-none ${getScoreTextClass(effectiveDisplayHighScore)}`}>
                          {effectiveDisplayHighScore.toLocaleString("tr-TR")}
                        </span>
                      </div>
                    </div>

                    {/* Card 2: PUAN - Yalnızca aktif kombo serisi varken sarı yanar (3 hamleye kadar korunur, 4. patlamasız hamlede söner) */}
                    {(() => {
                      const isScoreGlowing =
                        comboCount > 0 &&
                        !isGameStarting &&
                        !isGameOverPending &&
                        gameState === "PLAYING";
                      return (
                        <div
                          style={isScoreGlowing ? {
                            boxShadow: "0 0 22px rgba(250, 204, 21, 0.95), 0 0 42px rgba(234, 179, 8, 0.65), inset 0 0 12px rgba(254, 240, 138, 0.85)",
                            borderColor: "#facc15"
                          } : undefined}
                          className={`${
                            isScoreGlowing
                              ? "bg-gradient-to-b from-amber-100 via-yellow-200 to-amber-300 border-2 border-yellow-400"
                              : "bg-gradient-to-b from-sky-100/95 via-sky-200/85 to-sky-300/75 border-2 border-white/90 shadow-[0_4px_16px_rgba(56,189,248,0.4),inset_0_1px_2px_rgba(255,255,255,0.95)]"
                          } rounded-2xl px-2 py-1.5 flex flex-col items-center justify-center ${scoreCardWidthClass} h-[52px] sm:h-[54px] shrink-0 overflow-hidden transition-all duration-200`}
                        >
                          <span className={`text-[11px] font-black ${isScoreGlowing ? "text-amber-800 drop-shadow-[0_0_6px_rgba(250,204,21,0.8)]" : "text-[#0369a1]"} tracking-wider uppercase leading-none flex items-center justify-center gap-0.5 select-none`}>
                            <Crown className={`w-3 h-3 ${isScoreGlowing ? "text-amber-600 fill-amber-500" : "text-amber-500 fill-amber-400"} shrink-0`} />
                            <span>PUAN</span>
                          </span>
                          <span className={`font-mono ${isScoreGlowing ? "text-amber-950 drop-shadow-[0_0_8px_rgba(250,204,21,0.75)] font-black" : "text-[#0c4a6e]"} leading-none mt-1 max-w-full truncate text-center select-none ${getScoreTextClass(displayScore)}`}>
                            {displayScore.toLocaleString("tr-TR")}
                          </span>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Control Panel: 3 Rounded Glossy Square Buttons (Pause, Settings, Music - No speaker icon) */}
                  <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
                    {/* 1. Pause Button: Periwinkle Glossy Rounded Square */}
                    <button
                      id="game-pause-btn"
                      aria-label={isPaused ? "Oyunu Devam Ettir" : "Oyunu Duraklat"}
                      onPointerDown={handleFastClick(togglePause)}
                      className="w-10 h-10 rounded-2xl bg-gradient-to-b from-[#93c5fd] to-[#6366f1] border-2 border-white/90 shadow-[0_4px_14px_rgba(99,102,241,0.5),inset_0_1.5px_2px_rgba(255,255,255,0.85)] flex items-center justify-center text-white active:scale-95 transition-all"
                    >
                      {isPaused ? <Play className="w-4 h-4 text-white fill-white" /> : <Pause className="w-4 h-4 text-white fill-white" />}
                    </button>

                    {/* 2. Settings Button: Mint/Teal Glossy Rounded Square */}
                    <button
                      id="game-settings-btn"
                      aria-label="Ayarlar"
                      onPointerDown={handleFastClick(() => {
                        audio.playClick();
                        setShowSettings(true);
                      })}
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-b from-[#5eead4] to-[#0d9488] border-2 border-white/90 shadow-[0_4px_14px_rgba(20,184,166,0.5),inset_0_1.5px_2px_rgba(255,255,255,0.85)] flex items-center justify-center text-white active:scale-95 transition-all"
                    >
                      <Settings className="w-4 h-4 text-white" />
                    </button>

                    {/* 3. Music Button: Pink/Magenta Glossy Rounded Square with Dynamic Tempo Badge */}
                    <div className="relative">
                      <button
                        id="game-music-btn"
                        aria-label={isMuted ? "Sesi Aç" : "Sesi Kapat"}
                        onPointerDown={handleFastClick(toggleMute)}
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-b from-[#f472b6] to-[#c084fc] border-2 border-white/90 shadow-[0_4px_14px_rgba(192,132,252,0.5),inset_0_1.5px_2px_rgba(255,255,255,0.85)] flex items-center justify-center text-white active:scale-95 transition-all ${
                          isMuted ? "opacity-60 saturate-50" : ""
                        }`}
                      >
                        <Music className="w-4 h-4 text-white fill-white/80" />
                      </button>
                      {/* Canlı Tempo / Hızlandırma Rozeti (Sadece Boss, Zaman ve Buz Şarkılarında, Görev modunda gelmez) */}
                      {!isMuted && gameMode !== "CLASSIC" && currentTempoFactor > 1.05 && !activeMission && (
                        <div
                          title={`Müzik Temposu: ${currentTempoFactor}x`}
                          className="absolute -top-1.5 -right-1.5 px-1 py-0.5 bg-gradient-to-r from-amber-400 via-rose-500 to-purple-600 text-[8px] font-black text-white rounded-full border border-white/90 shadow-[0_0_8px_rgba(245,158,11,0.9)] animate-pulse pointer-events-none flex items-center gap-0.5 leading-none z-10"
                        >
                          <span>⚡</span>
                          <span>{currentTempoFactor}x</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

              {/* 👑 BOSS GÖSTERGESİ (Görevler modundaki banner tarzında) */}
              {gameMode === "BOSS" && !activeMission && (
                <div
                  id="boss-hud-bar"
                  className="w-full mt-1 px-3 py-1.5 sm:py-2 min-h-[46px] rounded-xl bg-gradient-to-r from-indigo-950/80 via-purple-950/70 to-slate-900/85 border border-indigo-500/40 shadow-md flex items-center justify-between gap-2.5 z-10 shrink-0 transition-all duration-200"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="text-lg shrink-0 self-center">
                      {bossState === "HURT" ? "💥" : bossState === "DEFEATED" ? "💀" : "👑"}
                    </span>
                    <div className="text-left min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-black text-amber-300 uppercase tracking-wider shrink-0">
                          Boss Modu
                        </span>
                        <span className="text-[11px] sm:text-[11.5px] font-bold text-white leading-tight">
                          Küp Kralı
                        </span>
                      </div>
                      <div className="mt-1 w-full h-1.5 bg-slate-950/80 rounded-full overflow-hidden border border-indigo-400/30">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-rose-500 via-orange-400 to-amber-400"
                          initial={{ width: "100%" }}
                          animate={{ width: `${(bossHealth / bossMaxHealth) * 100}%` }}
                          transition={{ type: "spring", stiffness: 100, damping: 15 }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-lg bg-indigo-900/60 border border-indigo-400/40 text-[10px] font-mono font-bold text-amber-300 whitespace-nowrap">
                      {bossHealth}/{bossMaxHealth} Can
                    </span>
                  </div>
                </div>
              )}

              {/* ❄️ BUZ SAYACI (Görevler modundaki banner tarzında) */}
              {gameMode === "FROZEN" && !activeMission && (
                <div
                  id="frozen-hud-bar"
                  className="w-full mt-1 px-3 py-1.5 sm:py-2 min-h-[46px] rounded-xl bg-gradient-to-r from-indigo-950/80 via-purple-950/70 to-slate-900/85 border border-indigo-500/40 shadow-md flex items-center justify-between gap-2.5 z-10 shrink-0 transition-all duration-200"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="text-lg shrink-0 self-center">❄️</span>
                    <div className="text-left min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-black text-amber-300 uppercase tracking-wider shrink-0">
                          Buz Modu
                        </span>
                        <span className="text-[11px] sm:text-[11.5px] font-bold text-white leading-tight">
                          Buz Kütleleri
                        </span>
                      </div>
                      <p className="text-[9.5px] sm:text-[10px] text-slate-200/90 leading-snug break-words">
                        {frozenSpawns >= 5 && Object.keys(frozenCells).length === 0
                          ? "Tüm buzlar eritildi ✓"
                          : "Buzları erit ve tahtayı açık tut"}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-lg bg-indigo-900/60 border border-indigo-400/40 text-[10px] font-mono font-bold text-indigo-200 whitespace-nowrap">
                      {frozenSpawns >= 5 && Object.keys(frozenCells).length === 0
                        ? "BİTTİ ✓"
                        : `${frozenSpawns}/5 Tur`}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-cyan-900/60 border border-cyan-400/40 text-[10px] font-mono font-bold text-cyan-200 whitespace-nowrap">
                      {Object.keys(frozenCells).length} Buz
                    </span>
                    {frozenSpawnTimerActive && frozenCooldown > 0 && (
                      <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/25 border border-cyan-400/60 text-[10px] font-mono font-bold text-cyan-300 animate-pulse flex items-center gap-1 shadow-[0_0_8px_rgba(6,182,212,0.4)] whitespace-nowrap">
                        <Snowflake className="w-2.5 h-2.5 text-cyan-300 animate-spin" />
                        {frozenCooldown}s
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* ⏱️ ZAMAN SAYACI (Görevler modundaki banner tarzında) */}
              {gameMode === "TIME_ATTACK" && !activeMission && (
                <div
                  id="timeattack-hud-bar"
                  className="w-full mt-1 px-3 py-1.5 sm:py-2 min-h-[46px] rounded-xl bg-gradient-to-r from-indigo-950/80 via-purple-950/70 to-slate-900/85 border border-indigo-500/40 shadow-md flex items-center justify-between gap-2.5 z-10 shrink-0 transition-all duration-200"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="text-lg shrink-0 self-center">⏱️</span>
                    <div className="text-left min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-black text-amber-300 uppercase tracking-wider shrink-0">
                          Zaman Modu
                        </span>
                        <span className="text-[11px] sm:text-[11.5px] font-bold text-white leading-tight">
                          5 Dakika Rekoru
                        </span>
                      </div>
                      <p className="text-[9.5px] sm:text-[10px] text-slate-200/90 leading-snug break-words">
                        {timeLeft < 30
                          ? "Süre bitiyor, hızlı oyna!"
                          : "Süre dolmadan en yüksek skoru yap"}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-lg border text-[10px] font-mono font-bold flex items-center gap-1 whitespace-nowrap ${
                        timeLeft < 30
                          ? "bg-rose-900/70 border-rose-400/60 text-rose-200 animate-pulse"
                          : "bg-indigo-900/60 border-indigo-400/40 text-indigo-200"
                      }`}
                    >
                      <Clock className="w-2.5 h-2.5 shrink-0" />
                      {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
                    </span>
                  </div>
                </div>
              )}
              {activeMission && (
                <div
                  id="active-mission-banner"
                  className="w-full mt-1 px-3 py-1.5 sm:py-2 min-h-[46px] rounded-xl bg-gradient-to-r from-indigo-950/80 via-purple-950/70 to-slate-900/85 border border-indigo-500/40 shadow-md flex items-center justify-between gap-2.5 z-10 shrink-0 transition-all duration-200"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="text-lg shrink-0 self-center">{activeMission.badge || "🎯"}</span>
                    <div className="text-left min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-black text-amber-300 uppercase tracking-wider shrink-0">
                          Görev #{activeMission.id}
                        </span>
                        <span className="text-[11px] sm:text-[11.5px] font-bold text-white leading-tight">
                          {activeMission.title}
                        </span>
                      </div>
                      <p className="text-[9.5px] sm:text-[10px] text-slate-200/90 leading-snug break-words">
                        {activeMission.description}
                      </p>
                    </div>
                  </div>

                  {/* İlerleme / Kalan Bilgisi */}
                  <div className="shrink-0 flex items-center gap-1.5">
                    {activeMission.type === "SCORE" && (
                      <span className="px-2 py-0.5 rounded-lg bg-indigo-900/60 border border-indigo-400/40 text-[10px] font-mono font-bold text-indigo-200">
                        {score}/{activeMission.target} PTS
                      </span>
                    )}
                    {activeMission.type === "MOVES_SCORE" && (
                      <span className="px-2 py-0.5 rounded-lg bg-indigo-900/60 border border-indigo-400/40 text-[10px] font-mono font-bold text-indigo-200">
                        {score}/{activeMission.target} (Hamle: {Math.max(0, (activeMission.maxMoves || 15) - movesCountRef.current)})
                      </span>
                    )}
                    {activeMission.type === "LINES" && (
                      <span className="px-2 py-0.5 rounded-lg bg-indigo-900/60 border border-indigo-400/40 text-[10px] font-mono font-bold text-indigo-200">
                        {missionLinesCleared}/{activeMission.target} Hat
                      </span>
                    )}
                    {activeMission.type === "MOVES_LINES" && (
                      <span className="px-2 py-0.5 rounded-lg bg-indigo-900/60 border border-indigo-400/40 text-[10px] font-mono font-bold text-indigo-200">
                        {missionLinesCleared}/{activeMission.target} (Hamle: {Math.max(0, (activeMission.maxMoves || 20) - movesCountRef.current)})
                      </span>
                    )}
                    {activeMission.type === "COMBO" && (
                      <span className="px-2 py-0.5 rounded-lg bg-indigo-900/60 border border-indigo-400/40 text-[10px] font-mono font-bold text-amber-300">
                        {comboCount}x / {activeMission.target}x
                      </span>
                    )}
                    {activeMission.type === "MULTI_CLEAR" && (
                      <span className="px-2 py-0.5 rounded-lg bg-indigo-900/60 border border-indigo-400/40 text-[10px] font-mono font-bold text-cyan-300">
                        Hedef: {activeMission.target} Hat
                      </span>
                    )}
                    {activeMission.type === "FROZEN_CLEAR" && (
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-lg bg-cyan-900/60 border border-cyan-400/40 text-[10px] font-mono font-bold text-cyan-200">
                          {missionIceCleared}/{activeMission.target} Buz
                        </span>
                        {frozenSpawnTimerActive && (
                          <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/25 border border-cyan-400/60 text-[10px] font-mono font-bold text-cyan-300 animate-pulse flex items-center gap-1 shadow-[0_0_8px_rgba(6,182,212,0.4)]">
                            <Snowflake className="w-2.5 h-2.5 text-cyan-300 animate-spin" />
                            {frozenCooldown}s
                          </span>
                        )}
                      </div>
                    )}
                    {activeMission.type === "BLOCKS_PLACED" && (
                      <span className="px-2 py-0.5 rounded-lg bg-indigo-900/60 border border-indigo-400/40 text-[10px] font-mono font-bold text-indigo-200">
                        {missionBlocksPlaced}/{activeMission.target} Blok
                      </span>
                    )}
                    {activeMission.type === "ALL_CLEAR" && (
                      <span className="px-2 py-0.5 rounded-lg bg-amber-900/60 border border-amber-400/40 text-[10px] font-mono font-bold text-amber-200">
                        Tahtayı Temizle
                      </span>
                    )}

                    {/* Harita Butonu */}
                    <button
                      onClick={() => {
                        audio.playClick();
                        setShowMissions(true);
                      }}
                      className="p-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
                      title="Görevler Yolunu Aç"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                    </button>

                    {/* Görevden Çıkış Butonu */}
                    <button
                      onClick={() => {
                        audio.playClick();
                        handleGoToMenu();
                      }}
                      className="p-1 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 hover:text-white border border-rose-500/30 transition-all cursor-pointer"
                      title="Görevden Çık ve Menüye Dön"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Main 8x8 Board Stage */}
              <div className={`flex justify-center my-auto w-full px-1 ${isStarPortalTransitionActive ? "z-40 overflow-visible" : theme === "BLUE" ? "z-30 overflow-visible" : "z-10"}`}>
                <div
                  id="game-board-container"
                  style={{
                    boxShadow: boardGlowFlash 
                      ? `0 0 35px ${boardGlowFlash}aa, 0 16px 36px rgba(0,0,0,0.7)` 
                      : isV3BgBlendActive
                      ? "none"
                      : effectiveBoardVisual.boxShadow
                  }}
                  className={`relative ${getBoardContainerSizeClass(theme)} w-full ${getBoardContainerBorderClass(theme)} ${
                    isV3BgBlendActive
                      ? "bg-transparent border-transparent"
                      : `${effectiveBoardVisual.containerBg} ${effectiveBoardVisual.borderColor}`
                  }${
                    disableCssThemeTransition
                      ? ""
                      : " transition-[background-color,border-color,box-shadow] duration-[90ms] ease-in-out"
                  } ${theme === "BLUE" || theme === "ORANGE" || theme === "CYAN" || theme === "GREEN" || draggingIndex !== -1 || isStarPortalTransitionActive ? "overflow-visible" : "overflow-hidden"} ${
                    isBoardMuted || missionCompletedModal !== null || isGameOverPending || gameState !== "PLAYING"
                      ? "pointer-events-none"
                      : ""
                  }`}
                >
                  {/* Video 3 Blokları Temizlenirken Kaynak ve Hedef Tahta Çerçeveleri Eşzamanlı Cross-Fade Yapar */}
                  {isV3BgBlendActive && sweepOriginTheme && (() => {
                    const targetVisual = getBoardThemeVisual(theme);
                    const frameInset = getBoardContainerFrameInsetClass(theme);
                    return (
                      <>
                        <div
                          aria-hidden="true"
                          style={{
                            opacity: "calc(1 - var(--v3-bg-alpha, 0))",
                            boxShadow: effectiveBoardVisual.boxShadow,
                          }}
                          className={`absolute ${frameInset} ${getBoardContainerBorderClass(sweepOriginTheme)} ${effectiveBoardVisual.containerBg} ${effectiveBoardVisual.borderColor} pointer-events-none z-[0]`}
                        />
                        <div
                          aria-hidden="true"
                          style={{
                            opacity: "var(--v3-bg-alpha, 0)",
                            boxShadow: targetVisual.boxShadow,
                          }}
                          className={`absolute ${frameInset} ${getBoardContainerBorderClass(theme)} ${targetVisual.containerBg} ${targetVisual.borderColor} pointer-events-none z-[1]`}
                        />
                      </>
                    );
                  })()}

                  <div
                    id="game-board"
                    className={`grid grid-cols-8 grid-rows-8 ${effectiveTileTheme === "GREEN" || effectiveTileTheme === "CYAN" ? "gap-0" : "gap-[1px]"} w-full aspect-square relative z-[2] overflow-visible`}
                  >
                    {/* Video 3 Temizlenme Sırasında Kaynak ve Hedef Boş Kare Izgaraları Eşzamanlı Cross-Fade Yapar */}
                    {isV3BgBlendActive && sweepOriginTheme && (() => {
                      const targetVisual = getBoardThemeVisual(theme);
                      const originCellStyle = getBoardEmptyCellClass(sweepOriginTheme, effectiveBoardVisual);
                      const targetCellStyle = getBoardEmptyCellClass(theme, targetVisual);
                      return (
                        <>
                          <div
                            aria-hidden="true"
                            style={{ opacity: "calc(1 - var(--v3-bg-alpha, 0))" }}
                            className={`absolute inset-0 grid grid-cols-8 grid-rows-8 ${sweepOriginTheme === "GREEN" || sweepOriginTheme === "CYAN" ? "gap-0" : "gap-[1px]"} pointer-events-none z-[1]`}
                          >
                            {Array.from({ length: 64 }).map((_, originIdx) => (
                              <div
                                key={`v3-origin-grid-${originIdx}`}
                                className={`w-full h-full aspect-square ${originCellStyle}`}
                              />
                            ))}
                          </div>
                          <div
                            aria-hidden="true"
                            style={{ opacity: "var(--v3-bg-alpha, 0)" }}
                            className={`absolute inset-0 grid grid-cols-8 grid-rows-8 ${theme === "GREEN" || theme === "CYAN" ? "gap-0" : "gap-[1px]"} pointer-events-none z-[2]`}
                          >
                            {Array.from({ length: 64 }).map((_, targetIdx) => (
                              <div
                                key={`v3-target-grid-${targetIdx}`}
                                className={`w-full h-full aspect-square ${targetCellStyle}`}
                              />
                            ))}
                          </div>
                        </>
                      );
                    })()}
                    {/* Sadece parça sürüklenirken patlayacak hatları gösteren temiz hat aydınlatması (Gece Mavisi ve Gün Batımında parlamaz) */}
                    {draggingIndex !== -1 && isHoveredFit && effectiveTileTheme !== "BLUE" && effectiveTileTheme !== "ORANGE" && (
                      <div className={`absolute inset-0 pointer-events-none z-15 grid grid-cols-8 grid-rows-8 ${effectiveTileTheme === "GREEN" || effectiveTileTheme === "CYAN" ? "gap-0" : "gap-[1px]"} overflow-visible`}>
                        {/* Unified Rows Backlit Radiance: Arkadan hafifçe sızan yumuşak arka ışık */}
                        {activeClearingRows.map(r => {
                          const currentColor = getThemeColor(trayBlocks[draggingIndex]?.color || "#38bdf8", effectiveTileTheme);
                          return (
                            <div
                              key={`clearing-row-unified-${r}`}
                              style={{
                                gridRowStart: r + 1,
                                gridRowEnd: r + 2,
                                gridColumnStart: 1,
                                gridColumnEnd: 9,
                              }}
                              className="relative w-full h-full pointer-events-none overflow-visible"
                            >
                              {/* 1. Arkadan hafifçe dışarı sızan yumuşak arka ışık aurası */}
                              <div
                                className="absolute -inset-x-3 -inset-y-2 rounded-[12px] pointer-events-none blur-[8px] sm:blur-[10px]"
                                style={{
                                  background: `radial-gradient(ellipse at center, ${currentColor}a8 0%, ${currentColor}66 42%, ${currentColor}24 72%, transparent 100%)`,
                                  boxShadow: `0 0 14px ${currentColor}72, 0 0 26px ${currentColor}3d`,
                                }}
                              />
                              {/* 2. Hat arkasında sıcak dolgu ışıltısı */}
                              <div
                                className="absolute -inset-x-1.5 -inset-y-1 rounded-[8px] pointer-events-none blur-[3.5px] sm:blur-[5px]"
                                style={{
                                  background: `radial-gradient(ellipse at center, ${currentColor}85 0%, ${currentColor}44 55%, transparent 95%)`,
                                }}
                              />
                            </div>
                          );
                        })}

                        {/* Unified Columns Backlit Radiance: Arkadan hafifçe sızan yumuşak arka ışık */}
                        {activeClearingCols.map(c => {
                          const currentColor = getThemeColor(trayBlocks[draggingIndex]?.color || "#38bdf8", effectiveTileTheme);
                          return (
                            <div
                              key={`clearing-col-unified-${c}`}
                              style={{
                                gridColumnStart: c + 1,
                                gridColumnEnd: c + 2,
                                gridRowStart: 1,
                                gridRowEnd: 9,
                              }}
                              className="relative w-full h-full pointer-events-none overflow-visible"
                            >
                              {/* 1. Arkadan hafifçe dışarı sızan yumuşak arka ışık aurası */}
                              <div
                                className="absolute -inset-y-3 -inset-x-2 rounded-[12px] pointer-events-none blur-[8px] sm:blur-[10px]"
                                style={{
                                  background: `radial-gradient(ellipse at center, ${currentColor}a8 0%, ${currentColor}66 42%, ${currentColor}24 72%, transparent 100%)`,
                                  boxShadow: `0 0 14px ${currentColor}72, 0 0 26px ${currentColor}3d`,
                                }}
                              />
                              {/* 2. Hat arkasında sıcak dolgu ışıltısı */}
                              <div
                                className="absolute -inset-y-1.5 -inset-x-1 rounded-[8px] pointer-events-none blur-[3.5px] sm:blur-[5px]"
                                style={{
                                  background: `radial-gradient(ellipse at center, ${currentColor}85 0%, ${currentColor}44 55%, transparent 95%)`,
                                }}
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {board.map((rowArr, rIdx) =>
                      rowArr.map((cellColor, cIdx) => {
                        const { active, fit } = isCellHoveredPreview(rIdx, cIdx);
                        const isFilled = cellColor !== null;
                        const shape = draggingIndex !== -1 ? trayBlocks[draggingIndex] : null;
                        const coordKey = `${rIdx},${cIdx}`;
                        const isClearingCell = hoverClearingData.cells.has(coordKey) || activeClearingRows.includes(rIdx) || activeClearingCols.includes(cIdx);
                        const isBlastSweepingCell = Boolean(
                          blockExplosion !== null &&
                          sweepingBlastCells.has(coordKey)
                        );
                        const isRocketSweepingCell = Boolean(
                          rocketExplosion !== null &&
                          (rocketExplosion.rows.includes(rIdx) || rocketExplosion.cols.includes(cIdx)) &&
                          (rocketExplosion.seq === undefined || pendingClearCoordsRef.current.get(coordKey) === rocketExplosion.seq)
                        );
                        const isComboWaveSweepingCell = Boolean(
                          comboWave !== null &&
                          (comboWave.rows?.includes(rIdx) || comboWave.cols?.includes(cIdx)) &&
                          (comboWave.seq === undefined || pendingClearCoordsRef.current.get(coordKey) === comboWave.seq)
                        );
                        const isClearingOrSweeping = isClearingCell || isBlastSweepingCell || isRocketSweepingCell || isComboWaveSweepingCell;

                        const placingColor = shape?.color || (draggingIndex !== -1 ? trayBlocks[draggingIndex]?.color : null);
                        const effectiveExplosionColor = (isClearingCell && placingColor)
                          ? placingColor
                          : (isRocketSweepingCell && rocketExplosion?.color)
                          ? rocketExplosion.color
                          : (isComboWaveSweepingCell && comboWave?.color)
                          ? comboWave.color
                          : (shape?.color || (draggingIndex !== -1 ? trayBlocks[draggingIndex]?.color : "#38bdf8"));

                        // Patlama ön izlemesinde patlayacak hücreler patlama yapan bloğun rengine döner:
                        const effectiveTileColor = (isClearingCell && placingColor)
                          ? placingColor
                          : (isRocketSweepingCell && rocketExplosion?.color)
                          ? rocketExplosion.color
                          : (isComboWaveSweepingCell && comboWave?.color)
                          ? comboWave.color
                          : cellColor!;

                        const isPreviewCell = Boolean(active && shape && fit);

                        // 15 saniye hareketsizlik ipucu hücresi
                        const isHintCell = Boolean(
                          hint &&
                          hint.shape &&
                          rIdx >= hint.row &&
                          rIdx < hint.row + hint.shape.matrix.length &&
                          cIdx >= hint.col &&
                          cIdx < hint.col + hint.shape.matrix[0].length &&
                          hint.shape.matrix[rIdx - hint.row][cIdx - hint.col] === 1 &&
                          !isFilled &&
                          !isPreviewCell
                        );

                        // KULLANICI KURALI: "gölge efekti kapanma hızı ile gölge efekti eklenme ( patlama olunca kazanılan ) hızı birbirine eşit olsun"
                        // Alttaki hücre patlarken (satır veya sütun patlaması başladığı anda) alt komşu yok sayılır ve gölge efekti tam 0.15s sürede kazanılır.
                        // Sürükleme ön izlemesinde erken tetiklenmez, patlama anında (patlama ile kazanılan) tam vaktinde 0.15s geçişle gelir.
                        const isBottomClearing = Boolean(
                          (blockExplosion !== null && sweepingBlastCells.has(`${rIdx + 1},${cIdx}`)) ||
                          (rocketExplosion !== null && (
                            rocketExplosion.rows.includes(rIdx + 1) ||
                            rocketExplosion.cols.includes(cIdx)
                          )) ||
                          (comboWave !== null && (
                            (comboWave.rows && comboWave.rows.includes(rIdx + 1)) ||
                            (comboWave.cols && comboWave.cols.includes(cIdx))
                          ))
                        );

                        // Altında blok olup olmadığını hem yerleşmiş bloklar hem de sürüklenen önizleme blokları için kontrol et
                        const hasBottomNeighbor = Boolean(
                          !isBottomClearing && (
                            (rIdx < 7 && board[rIdx + 1][cIdx] !== null) ||
                            (rIdx < 7 && isCellHoveredPreview(rIdx + 1, cIdx).active && fit)
                          )
                        );

                        const isPreviewBottomNeighbor = Boolean(
                          !isBottomClearing && rIdx < 7 && (
                            board[rIdx + 1][cIdx] !== null ||
                            (isCellHoveredPreview(rIdx + 1, cIdx).active && fit)
                          )
                        );

                        const emptyTransition = (isStarPortalTransitionActive && draggingIndex === -1 && !disableCssThemeTransition)
                          ? " transition-[background-color,border-color] duration-[90ms] ease-in-out"
                          : "";

                        return (
                          <div
                            key={`cell-${rIdx}-${cIdx}`}
                            id={`cell-${rIdx}-${cIdx}`}
                            style={{
                              zIndex: isPreviewCell
                                ? 50
                                : isFilled
                                ? (isClearingOrSweeping ? 40 : (hasBottomNeighbor ? 10 : 16 + (7 - rIdx)))
                                : (isHintCell && (effectiveTileTheme === "BLUE" || effectiveTileTheme === "ORANGE") ? 25 : 3),
                            }}
                            className={`aspect-square w-full h-full relative ${
                              isClearingOrSweeping || isPreviewCell || isHintCell || isFilled ? "overflow-visible" : "overflow-hidden"
                            } ${
                              isFilled || isPreviewCell
                                ? "rounded-none border-transparent"
                                : isV3BgBlendActive
                                ? "rounded-none border-transparent bg-transparent"
                                : `${getBoardEmptyCellClass(theme, effectiveBoardVisual)}${emptyTransition}`
                            }`}
                          >
                            {/* 15 saniye hareketsizlik ipucu: Gece Mavisi ve Gün Batımında üstünde blok olsa da tam kare üst kenar çizgisi net görünür */}
                            {isHintCell && hint && (
                              (effectiveTileTheme === "BLUE" || effectiveTileTheme === "ORANGE") ? (
                                <svg
                                  viewBox="0 0 100 100"
                                  className="absolute inset-0 w-full h-full z-25 pointer-events-none overflow-visible"
                                  style={{
                                    filter: `drop-shadow(0 0 4px ${hintEffectiveColor}) drop-shadow(0 0 8px ${hintEffectiveColor}99)`,
                                  }}
                                >
                                  <rect
                                    x="2.5"
                                    y="2.5"
                                    width="95"
                                    height="95"
                                    rx={effectiveTileTheme === "BLUE" ? 8.5 : 16}
                                    ry={effectiveTileTheme === "BLUE" ? 8.5 : 16}
                                    fill="none"
                                    stroke={hintEffectiveColor}
                                    strokeWidth="4.6"
                                    strokeDasharray="8.5 6.5"
                                    strokeLinecap="round"
                                  />
                                </svg>
                              ) : (
                                <div
                                  className="absolute inset-0 z-25 pointer-events-none rounded-[6px] sm:rounded-[7px]"
                                  style={{
                                    backgroundColor: `${hintEffectiveColor}22`,
                                    border: `2px dashed ${hintEffectiveColor}`,
                                    boxShadow: `0 0 16px ${hintEffectiveColor}aa, 0 0 24px ${hintEffectiveColor}55, inset 0 0 8px ${hintEffectiveColor}44`,
                                  }}
                                />
                              )
                            )}

                            {/* Render already placed cell blocks: strictly tam kare */}
                            {isFilled && (() => {
                              const isColClearing = (hoverClearingData.cols?.includes(cIdx) ?? false) || activeClearingCols.includes(cIdx) || (comboWave?.cols?.includes(cIdx) ?? false) || (rocketExplosion?.cols?.includes(cIdx) ?? false);
                              const clearPreviewDirection = isClearingOrSweeping
                                ? (isColClearing
                                    ? (rIdx % 2 === 0 ? "right-first" : "left-first")
                                    : (cIdx % 2 === 0 ? "right-first" : "left-first"))
                                : null;
                              const cellBlockColor = getThemeColor(effectiveTileColor, effectiveTileTheme);
                              const blastTriggerColor = (draggingIndex !== -1 && trayBlocks[draggingIndex])
                                ? getThemeColor(trayBlocks[draggingIndex].color, effectiveTileTheme)
                                : cellBlockColor;
                              return (
                                <div
                                  style={{ zIndex: isClearingOrSweeping ? 38 : (hasBottomNeighbor ? 10 : 16 + (7 - rIdx)) }}
                                  className={`absolute inset-0 aspect-square ${
                                    isClearingOrSweeping
                                      ? (effectiveTileTheme === "BLUE" || effectiveTileTheme === "ORANGE" ? "overflow-visible rounded-[7px]" : "overflow-visible")
                                      : fallingIceCells[coordKey]
                                      ? "animate-ice-drop"
                                      : justPlacedCells.has(coordKey)
                                      ? "animate-block-land"
                                      : ""
                                  }`}
                                >
                                  <div className="relative z-10 w-full h-full aspect-square">
                                    <BlockTile
                                      color={effectiveTileColor}
                                      glow={isClearingOrSweeping}
                                      isFrozen={gameMode === "FROZEN" && frozenCells[coordKey] !== undefined}
                                      frozenRemaining={frozenCells[coordKey] || 0}
                                      isClearingPreview={isClearingOrSweeping}
                                      clearPreviewDirection={clearPreviewDirection}
                                      theme={effectiveTileTheme}
                                      hasLike={temporaryLikeCells.has(coordKey)}
                                      hasBottomNeighbor={hasBottomNeighbor}
                                      isBottomRow={rIdx === 7}
                                      previewGlowColor={blastTriggerColor}
                                    />
                                  </div>
                                </div>
                              );
                            })()}

                            {/* Render Realistic Hover Preview with shape's normal block styling */}
                            {isPreviewCell && (() => {
                              const isColClearing = (hoverClearingData.cols?.includes(cIdx) ?? false) || activeClearingCols.includes(cIdx) || (comboWave?.cols?.includes(cIdx) ?? false) || (rocketExplosion?.cols?.includes(cIdx) ?? false);
                              const clearPreviewDirection = isClearingOrSweeping
                                ? (isColClearing
                                    ? (rIdx % 2 === 0 ? "right-first" : "left-first")
                                    : (cIdx % 2 === 0 ? "right-first" : "left-first"))
                                : null;
                              const previewBlockColor = getThemeColor(shape.color, effectiveTileTheme);
                              const isBlueOrOrangeTheme = effectiveTileTheme === "BLUE" || effectiveTileTheme === "ORANGE";
                              return (
                                <div className={`absolute inset-0 ${isClearingOrSweeping ? "z-38" : "z-35"} pointer-events-none aspect-square ${isClearingOrSweeping && isBlueOrOrangeTheme ? "rounded-[7px]" : isClearingOrSweeping ? "rounded-[14px]" : "rounded-none"} overflow-visible`}>
                                  <div className={`relative z-10 w-full h-full aspect-square ${isClearingOrSweeping && isBlueOrOrangeTheme ? "rounded-[7px]" : isClearingOrSweeping ? "rounded-[14px]" : "rounded-none"}`}>
                                    <BlockTile
                                      color={shape.color}
                                      isGhost={false}
                                      glow={isClearingOrSweeping}
                                      className={`opacity-100 ${isClearingOrSweeping && isBlueOrOrangeTheme ? "rounded-[7px]" : isClearingOrSweeping ? "rounded-[14px]" : "rounded-none"}`}
                                      theme={effectiveTileTheme}
                                      hasLike={false}
                                      isClearingPreview={isClearingOrSweeping}
                                      clearPreviewDirection={clearPreviewDirection}
                                      hasBottomNeighbor={isPreviewBottomNeighbor}
                                      isBottomRow={rIdx === 7}
                                      previewGlowColor={previewBlockColor}
                                    />
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        );
                      })
                    )}

                    {/* 3D Blok Patlama, Havaya Fırlama, Dönme & Şerit İçi Eriyerek Yok Oluş Animasyonu */}
                    <BlockBlastExplosion
                      data={blockExplosion}
                      theme={effectiveTileTheme}
                      onComplete={() => {
                        updateBlockExplosion(null);
                        schedulePostExplosionSweep();
                      }}
                    />

                    {/* Kahverengimsi Gri Meteor / Roket Patlama Animasyonu */}
                    {rocketExplosion && (
                      <MeteorExplosionOverlay
                        data={rocketExplosion}
                        onComplete={() => {
                          updateRocketExplosion(null);
                          schedulePostExplosionSweep();
                        }}
                      />
                    )}

                    {/* 3x8 ve Üzeri Patlamalar İçin Özel Dalga Doldurma: Nane Yeşili temasında ana temanın (SPACE) aynısı */}
                    <ComboWaveExplosionOverlay
                      data={comboWave}
                      theme={effectiveTileTheme === "MINT" ? "SPACE" : effectiveTileTheme}
                      onComplete={() => {
                        updateComboWave(null);
                        schedulePostExplosionSweep();
                      }}
                    />

                    {/* Her 3 tahta süpürmesinde 1 kez Video 3 animasyonu (1. karakterli, 2. karakterli, 3. videodaki) */}
                    {sweepVariant === "VIDEO3" ? (
                      <Video3BoardSweepOverlay
                        active={isStarPortalTransitionActive}
                        currentTheme={theme}
                        originTheme={sweepOriginTheme}
                        comboCount={Math.max(1, comboCount)}
                        onThemeSwitch={handleV3ThemeSwitch}
                        onBgAlphaProgress={handleV3BgAlphaProgress}
                        onBonusScoreLand={handleV3BonusScoreLand}
                        onComplete={handleV3Complete}
                        bonusPoints={5000}
                      />
                    ) : (
                      <DetailedBoardSweepOverlay
                        active={isStarPortalTransitionActive}
                        currentTheme={theme}
                        onThemeSwitch={(nextTheme) => changeTheme(nextTheme)}
                        onBonusScoreLand={() => {
                          setPendingSweepBonusDisplay(0);
                        }}
                        onComplete={handleStarPortalTransitionComplete}
                        comboMultiplier={boardSweepCount}
                        bonusPoints={5000}
                      />
                    )}
                  </div>

                  {/* Eski mavi-beyaz Combo x1 Banner (Video 3 tahta süpürmesi açıkken kesinlikle görünmez) */}
                  {!(isStarPortalTransitionActive && sweepVariant === "VIDEO3") && (
                    <ComboBanner combo={comboBanner} />
                  )}
                </div>
              </div>

              {/* Block Selection Tray area - With glowing guide capsule, hand pointer, and 3 separate frosted glass cards matching screenshot */}
              <div id="game-tray-panel" className="relative w-full max-w-[400px] sm:max-w-[410px] mx-auto mt-1 sm:mt-2 mb-1 z-10">
                {/* Glowing Capsule Pill: 'Bir bloğu sürükle ve yerleştir!' - Mutlak konumlu, yer kaplamaz; ilk blok konunca kaybolur ve ekran ASLA hareket etmez */}
                <AnimatePresence>
                  {!hasPlacedFirstBlock && movesCountRef.current === 0 && score === 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, transition: { duration: 0.15 } }}
                      className="absolute bottom-[calc(100%+4px)] sm:bottom-[calc(100%+8px)] left-0 right-0 flex flex-col items-center justify-center pointer-events-none select-none z-30"
                    >
                      <div className="relative px-5 py-1.5 sm:px-6 sm:py-2 rounded-full bg-gradient-to-r from-purple-500/85 via-sky-400/90 to-indigo-500/85 border-2 border-white shadow-[0_0_20px_rgba(56,189,248,0.85),0_0_35px_rgba(168,85,247,0.6)] backdrop-blur-md flex items-center justify-center">
                        <span className="text-white font-extrabold text-xs sm:text-sm tracking-wide drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)] whitespace-nowrap">
                          {isGameStarting ? "Oyun Başlıyor... ✨" : "Bir bloğu sürükle ve yerleştir!"}
                        </span>
                      </div>
                      {/* Dotted arc with white hand pointer and sparkles */}
                      <div className="flex items-center justify-center gap-1.5 mt-1 text-white/70">
                        <span className="text-[10px] tracking-widest text-sky-200/80 select-none font-mono">● ◦ ● ● ◦ ●</span>
                        <div className="relative">
                          <Hand className="w-5 h-5 text-white fill-white/20 -rotate-12 drop-shadow-[0_0_8px_rgba(255,255,255,0.9)] animate-pulse" />
                          <Sparkles className="w-2.5 h-2.5 text-sky-200 absolute -top-1 -right-1 animate-ping" />
                        </div>
                        <span className="text-[10px] tracking-widest text-sky-200/80 select-none font-mono">● ◦ ● ● ◦ ●</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Blok Haznesi (CYAN ve GREEN için buz cam haznesi, diğer temalar için standart grid) */}
                <div
                  className={`w-full relative ${
                    effectiveTrayTheme === "CYAN" || effectiveTrayTheme === "GREEN"
                      ? "p-1.5 sm:p-2 rounded-[18px] sm:rounded-[20px]"
                      : ""
                  }`}
                >
                  {/* Kuzey Işıkları (CYAN) Buz Akua Hazne Çerçevesi */}
                  {effectiveTrayTheme === "CYAN" && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 rounded-[18px] sm:rounded-[20px] overflow-hidden pointer-events-none z-0 bg-gradient-to-b from-[#bff6fc]/62 to-[#8fe9f5]/50 border-[1.5px] border-[#e8fbfe]/85 shadow-[0_8px_22px_-4px_rgba(28,148,172,0.24),inset_0_1.5px_3px_rgba(255,255,255,0.82),inset_0_-2px_4px_rgba(78,195,224,0.22)]"
                    >
                      <div className="absolute top-0 inset-x-5 h-[1.5px] bg-gradient-to-r from-transparent via-white/90 to-transparent pointer-events-none" />
                    </div>
                  )}

                  {/* Orman Yeşili (GREEN) Buz Gökyüzü Hazne Çerçevesi */}
                  {effectiveTrayTheme === "GREEN" && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 rounded-[18px] sm:rounded-[20px] overflow-hidden pointer-events-none z-0 bg-gradient-to-b from-[#b4e6ff]/58 to-[#8ed3ff]/48 border-[1.5px] border-[#d9f3ff]/80 shadow-[0_8px_22px_-4px_rgba(20,88,170,0.24),inset_0_1.5px_3px_rgba(255,255,255,0.75),inset_0_-2px_4px_rgba(64,142,220,0.22)]"
                    >
                      <div className="absolute top-0 inset-x-5 h-[1.5px] bg-gradient-to-r from-transparent via-white/85 to-transparent pointer-events-none" />
                    </div>
                  )}

                  {/* Blok Hazneleri (Blokları birbirinden ayıran hafif şeffaf hazneler - her zaman sabit bulanık) */}
                  <div className={`grid grid-cols-3 gap-2.5 sm:gap-3.5 h-24 sm:h-28 items-center justify-items-center relative z-10 opacity-100 scale-100 ${
                    (isGameStarting || isStarPortalTransitionActive || isSweepPending)
                      ? "pointer-events-none"
                      : ""
                  }`}>
                    {trayBlocks.map((block, idx) => {
                      const isHintSlot = Boolean(hint && hint.trayIndex === idx && block);
                      const isTrayBlockDimmed =
                        !(isStarPortalTransitionActive && sweepVariant === "VIDEO3") &&
                        (isGameStarting || isStarPortalTransitionActive || isSweepPending);
                      return (
                        <div
                          key={`tray-slot-${idx}`}
                          id={`tray-slot-${idx}`}
                          onPointerDown={(e) => {
                            if (block) {
                              handleBlockPointerDown(e, block, idx);
                            }
                          }}
                          onPointerMove={(e) => {
                            if (block) {
                              handleBlockPointerMove(e, block);
                            }
                          }}
                          onPointerUp={(e) => {
                            if (block) {
                              handleBlockPointerUp(e, block);
                            }
                          }}
                          onPointerCancel={(e) => {
                            if (block) {
                              handleBlockPointerUp(e, block);
                            }
                          }}
                          className={`w-full h-full ${
                            effectiveTrayTheme === "GREEN" || effectiveTrayTheme === "CYAN"
                              ? "rounded-[14px] sm:rounded-[16px]"
                              : "rounded-2xl sm:rounded-[24px]"
                          } flex items-center justify-center relative select-none ${
                            block ? "cursor-grab active:cursor-grabbing" : ""
                          }`}
                        >
                          {/* İzole Arka Plan Katmanı: SPACE için backdrop-filter yerine doğrudan hizalanmış statik bulanık uzay görseli kullanılır */}
                          {effectiveTrayTheme === "SPACE" && (
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 rounded-2xl sm:rounded-[24px] overflow-hidden pointer-events-none z-0 bg-[#030516]"
                            >
                              {spaceTrayMetrics && spaceTrayMetrics.slots[idx] && (
                                <img
                                  src={cosmicSpaceBg}
                                  alt=""
                                  aria-hidden="true"
                                  className="absolute max-w-none object-cover object-center pointer-events-none select-none"
                                  style={{
                                    width: `${spaceTrayMetrics.frameW}px`,
                                    height: `${spaceTrayMetrics.frameH}px`,
                                    left: `${-spaceTrayMetrics.slots[idx].dx}px`,
                                    top: `${-spaceTrayMetrics.slots[idx].dy}px`,
                                    filter: "blur(11px)",
                                  }}
                                />
                              )}
                              <div className="absolute inset-0 bg-white/[0.06]" />
                            </div>
                          )}
                          <div
                            aria-hidden="true"
                            className={`absolute inset-0 ${
                              effectiveTrayTheme === "GREEN" || effectiveTrayTheme === "CYAN"
                                ? "rounded-[14px] sm:rounded-[16px]"
                                : "rounded-2xl sm:rounded-[24px]"
                            } pointer-events-none z-[1] ${
                              effectiveTrayTheme === "CYAN"
                                ? "bg-gradient-to-b from-[#eefbfd]/86 to-[#ccf2f8]/76 border-[1.5px] border-white/90 shadow-[0_4px_12px_rgba(32,155,180,0.16),inset_0_1.5px_2px_rgba(255,255,255,0.95),inset_0_-1.5px_3px_rgba(78,195,224,0.24)]"
                                : effectiveTrayTheme === "GREEN"
                                ? "bg-gradient-to-b from-[#dcf4ff]/84 to-[#bde8ff]/74 border-[1.5px] border-white/85 shadow-[0_4px_12px_rgba(24,96,178,0.16),inset_0_1.5px_2px_rgba(255,255,255,0.90),inset_0_-1.5px_3px_rgba(93,159,224,0.24)]"
                                : effectiveTrayTheme === "BLUE"
                                ? "bg-white/[0.08] border border-white/18 shadow-[0_8px_22px_rgba(16,18,58,0.34),inset_0_1.5px_2px_rgba(255,255,255,0.18),inset_0_-2px_4px_rgba(16,18,58,0.28)]"
                                : effectiveTrayTheme === "MINT"
                                ? "bg-white/[0.08] border border-white/20 sm:border-white/25 shadow-[0_8px_24px_rgba(0,0,0,0.5),inset_0_1.5px_2px_rgba(255,255,255,0.22),inset_0_-2px_4px_rgba(0,0,0,0.35)]"
                                : effectiveTrayTheme === "SPACE"
                                ? "border border-white/15 sm:border-white/20 shadow-[0_8px_24px_rgba(0,0,0,0.5),inset_0_1.5px_2px_rgba(255,255,255,0.15),inset_0_-2px_4px_rgba(0,0,0,0.35)]"
                                : "bg-white/[0.06] border border-white/15 sm:border-white/20 shadow-[0_8px_24px_rgba(0,0,0,0.5),inset_0_1.5px_2px_rgba(255,255,255,0.15),inset_0_-2px_4px_rgba(0,0,0,0.35)]"
                            } ${isHintSlot ? "border-2" : ""}`}
                            style={{
                              boxShadow: isHintSlot
                                ? `0 0 16px ${hintEffectiveColor}dd, 0 0 32px ${hintEffectiveColor}77`
                                : undefined,
                              borderColor: isHintSlot ? hintEffectiveColor : undefined,
                            }}
                          />
                          {/* Üst Cam Yansıma Çizgisi */}
                          <div
                            aria-hidden="true"
                            className={`absolute top-0 inset-x-3 h-[1px] bg-gradient-to-r from-transparent ${
                              effectiveTrayTheme === "CYAN"
                                ? "via-white/85"
                                : effectiveTrayTheme === "GREEN"
                                ? "via-white/80"
                                : effectiveTrayTheme === "MINT"
                                ? "via-white/30"
                                : "via-white/25"
                            } to-transparent pointer-events-none z-[2]`}
                          />

                          {block ? (
                            <div
                              className={`w-full h-full flex items-center justify-center relative z-10 pointer-events-none transition-all duration-300 ${
                                isTrayBlockDimmed ? "opacity-40 scale-95" : "opacity-100 scale-100"
                              }`}
                            >
                              <div
                                key={`tray-block-spawn-${trayBatchKey}-${block.id}`}
                                className="w-full h-full flex items-center justify-center relative animate-tray-spawn pointer-events-none"
                                style={{
                                  animationDelay: `${idx * 85}ms`,
                                }}
                              >
                              {(() => {
                                const rowsCount = block.matrix.length;
                                const colsCount = block.matrix[0].length;
                                const maxDim = Math.max(rowsCount, colsCount);
                                const minDim = Math.min(rowsCount, colsCount);
                                let customScale = 0.44;
                                if (minDim === 1) {
                                  // Tek satırlı veya tek sütunlu bloklar (1x1, 1x2, 1x3, 1x4, 1x5) preslenmiş/ince görünmesin
                                  if (maxDim === 5) customScale = 0.46;
                                  else if (maxDim === 4) customScale = 0.50;
                                  else if (maxDim === 3) customScale = 0.54;
                                  else if (maxDim === 2) customScale = 0.58;
                                  else customScale = 0.62;
                                } else if (maxDim >= 5) {
                                  customScale = 0.35;
                                } else if (maxDim === 4) {
                                  customScale = 0.40;
                                } else if (maxDim === 3) {
                                  customScale = 0.44;
                                } else if (maxDim === 2) {
                                  customScale = 0.50;
                                } else {
                                  customScale = 0.56;
                                }

                                return (
                                  <div
                                    id={`tray-block-${block.id}`}
                                    className={`touch-none ${
                                      draggingId === block.id ? "opacity-0" : "opacity-100"
                                    }`}
                                    style={{
                                      transform: `scale(${customScale})`,
                                      transformOrigin: "center center",
                                      position: "absolute",
                                      opacity: draggingId === block.id ? 0 : 1,
                                    }}
                                  >
                                    {/* Inner piece matrix layout */}
                                    {(() => {
                                      const trayCellSize = effectiveTrayTheme === "BLUE" ? 44 : 38;
                                      const trayGap = effectiveTrayTheme === "GREEN" || effectiveTrayTheme === "CYAN" ? 0 : 1;
                                      return (
                                        <div
                                          className={`grid ${trayGap === 0 ? "gap-0" : "gap-[1px]"} shrink-0`}
                                          style={{
                                            gridTemplateColumns: `repeat(${block.matrix[0].length}, ${trayCellSize}px)`,
                                            gridTemplateRows: `repeat(${block.matrix.length}, ${trayCellSize}px)`,
                                            width: `${block.matrix[0].length * trayCellSize + (block.matrix[0].length - 1) * trayGap}px`,
                                            height: `${block.matrix.length * trayCellSize + (block.matrix.length - 1) * trayGap}px`,
                                          }}
                                        >
                                          {block.matrix.map((row, rIdx) =>
                                            row.map((cell, cIdx) => (
                                              <div
                                                key={`tray-cell-${rIdx}-${cIdx}`}
                                                style={{ width: `${trayCellSize}px`, height: `${trayCellSize}px`, zIndex: (rIdx + 1 < block.matrix.length && block.matrix[rIdx + 1][cIdx] === 1) ? 5 : 6 }}
                                                className="rounded-none relative flex items-center justify-center aspect-square"
                                              >
                                                {cell === 1 && (
                                                  <div className="w-full h-full aspect-square">
                                                    <BlockTile
                                                      color={block.color}
                                                      glow={false}
                                                      theme={effectiveTrayTheme}
                                                      hasBottomNeighbor={rIdx + 1 < block.matrix.length && block.matrix[rIdx + 1][cIdx] === 1}
                                                    />
                                                  </div>
                                                )}
                                              </div>
                                            ))
                                          )}
                                        </div>
                                      );
                                    })()}
                                  </div>
                                );
                              })()}
                              </div>
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ==================================
            3. DRAGGING FLOAT OVERLAY SCREEN
           ================================== */}
        {draggingId && trayBlocks[draggingIndex] && (
          <div
            id="drag-floating-overlay"
            className="absolute top-0 left-0 pointer-events-none z-50"
            style={{
              transform: isSnappingBackRef.current
                ? undefined
                : `translate3d(${dragPositionRef.current.x - getFrameOffset().x - dragOffsetRef.current.x}px, ${dragPositionRef.current.y - getFrameOffset().y - dragOffsetRef.current.y}px, 0)`,
              transformOrigin: "center center",
              opacity: 1,
              willChange: "transform",
            }}
          >
            {(() => {
              let cellSize = 40;
              let boardRect = boardRectRef.current;
              if (!boardRect) {
                const boardEl = document.getElementById("game-board");
                if (boardEl) {
                  boardRect = boardEl.getBoundingClientRect();
                  boardRectRef.current = boardRect;
                }
              }
              const dragGap = effectiveTileTheme === "GREEN" || effectiveTileTheme === "CYAN" ? 0 : 1;
              if (boardRect) {
                cellSize = (boardRect.width - 7 * dragGap) / 8;
              }
              const cols = trayBlocks[draggingIndex]!.matrix[0].length;
              const rows = trayBlocks[draggingIndex]!.matrix.length;
              return (
                <div
                  className={`grid ${dragGap === 0 ? "gap-0" : "gap-[1px]"} shrink-0`}
                  style={{
                    gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
                    gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
                    width: `${cols * cellSize + (cols - 1) * dragGap}px`,
                    height: `${rows * cellSize + (rows - 1) * dragGap}px`,
                  }}
                >
                  {trayBlocks[draggingIndex]!.matrix.map((row, r) =>
                    row.map((cell, c) => (
                      <div
                        key={`drag-cell-${r}-${c}`}
                        style={{
                          width: cellSize,
                          height: cellSize,
                          zIndex: (r + 1 < trayBlocks[draggingIndex]!.matrix.length && trayBlocks[draggingIndex]!.matrix[r + 1][c] === 1) ? 5 : 6,
                        }}
                        className="relative rounded-none aspect-square"
                      >
                        {cell === 1 && (
                          <div
                            className="w-full h-full aspect-square"
                            style={{
                              boxShadow: (theme === "BLUE" || theme === "ORANGE") ? undefined : "0 8px 16px rgba(0,0,0,0.38)",
                            }}
                          >
                            <BlockTile
                              color={trayBlocks[draggingIndex]!.color}
                              glow={false}
                              theme={effectiveTileTheme}
                              hasBottomNeighbor={r + 1 < trayBlocks[draggingIndex]!.matrix.length && trayBlocks[draggingIndex]!.matrix[r + 1][c] === 1}
                            />
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              );
            })()}
          </div>
        )}

        {/* ==================================
            4. GAME OVER SCREEN (OVERLAY MODAL)
           ================================== */}
        <AnimatePresence>
          {/* ==================================
              4. GAME OVER SCREEN (2 REFERANS GÖRSEL — HER 3 KAYIPTA 1 MOR TAÇ EKRANI)
             ================================== */}
          {gameState === "GAMEOVER" && (
            <motion.div
              id="gameover-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onPointerDown={() => {
                if (showGameOverMenu) setShowGameOverMenu(false);
              }}
              style={{
                background:
                  gameOverVariant === "NEW_RECORD"
                    ? "radial-gradient(ellipse 72% 60% at 50% 45%, #2e73ff 0%, #1d57d8 38%, #133ea8 72%, #0c2a7a 100%)"
                    : gameOverVariant === "PURPLE_CROWN"
                    ? "linear-gradient(180deg, #4916a3 0%, #5e20c4 48%, #732cd8 100%)"
                    : "linear-gradient(180deg, #183cb5 0%, #183cb5 3.4%, #1841b5 3.4%, #1841b5 8.8%, #1845b5 8.8%, #1845b5 11.7%, #1045b5 11.7%, #1045b5 14.5%, #1049bd 14.5%, #1049bd 19.5%, #104dbd 19.5%, #104dbd 25%, #1051bd 25%, #1051bd 30.5%, #1055bd 30.5%, #1055bd 35.8%, #1059c6 35.8%, #1059c6 41.2%, #105dc6 41.2%, #105dc6 46.7%, #1061c6 46.7%, #1061c6 52.2%, #1065c6 52.2%, #1065c6 56.8%, #1065ce 56.8%, #1065ce 57.5%, #1069ce 57.5%, #1069ce 62.9%, #106dce 62.9%, #106dce 68.3%, #1071ce 68.3%, #1071ce 73.8%, #1075ce 73.8%, #1075ce 77.8%, #1075d6 77.8%, #1075d6 79.1%, #1079d6 79.1%, #1079d6 84.5%, #107dd6 84.5%, #107dd6 90%, #1082d6 90%, #1082d6 95.4%, #1086d6 95.4%, #1086d6 98.9%, #1086de 98.9%, #1086de 100%)",
              }}
              className="absolute inset-0 z-40 flex flex-col justify-center items-center p-6 text-center select-none overflow-hidden"
            >
              {/* Yeni Rekor Ekranı Açıldığında Tahta Süpürme Konfetileri */}
              {gameOverVariant === "NEW_RECORD" && (
                <ParticleCanvas
                  onRef={handleNewRecordParticleRef}
                  isLowPerfMode={false}
                  className="absolute inset-0 w-full h-full pointer-events-none z-20"
                />
              )}

              {/* Sağ Üst Köşe: Sadece Hafif Kalın Kalemle Çizilmiş Ana Menü İşareti */}
              <button
                id="main-menu-btn"
                aria-label="Ana Menü"
                title="Ana Menü"
                onPointerDown={handleFastClick(handleGoToMenu)}
                className="absolute top-4 right-4 sm:top-5 sm:right-5 z-30 w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center text-white active:scale-90 hover:opacity-85 transition-all duration-100 cursor-pointer"
              >
                <Home className="w-6 h-6 sm:w-[26px] sm:h-[26px] drop-shadow-[0_1.5px_3px_rgba(0,0,0,0.38)]" strokeWidth={2.5} />
              </button>

              {gameOverVariant === "NEW_RECORD" ? (
                /* 3. GÖRSEL (Yeni Rekor): Canlı Mavi Radyal Arka Plan + Zıplayan Altın Taç + 3D "New High Score!" + Pembe "Score" + Beyaz Puan + Turuncu Oyna Butonu */
                <motion.div
                  initial={{ scale: 0.95, y: 10, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="relative z-10 w-full max-w-[375px] flex flex-col items-center -mt-3"
                >
                  {/* 3D Pürüzsüz Altın Kral Tacı (Yumuşak Tempoda Yukarı Aşağı Zıplayan) */}
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{
                      duration: 0.72,
                      repeat: Infinity,
                      repeatType: "loop",
                      ease: "easeInOut",
                    }}
                    className="w-[70px] h-[58px] sm:w-[76px] sm:h-[63px] mb-1.5"
                  >
                    <svg
                      viewBox="0 0 90 74"
                      className="w-full h-full overflow-visible drop-shadow-[0_6px_10px_rgba(7,15,42,0.55)]"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="newRecordCrownBody" x1="45" y1="14" x2="45" y2="58" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#ffec52" />
                          <stop offset="52%" stopColor="#ffc10e" />
                          <stop offset="100%" stopColor="#eb9000" />
                        </linearGradient>
                        <linearGradient id="newRecordCrownLeft" x1="18" y1="24" x2="45" y2="56" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#fff16e" />
                          <stop offset="100%" stopColor="#ffb708" />
                        </linearGradient>
                        <linearGradient id="newRecordCrownBand" x1="45" y1="54" x2="45" y2="65" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#ffd72e" />
                          <stop offset="60%" stopColor="#ffb608" />
                          <stop offset="100%" stopColor="#e68900" />
                        </linearGradient>
                        <radialGradient id="newRecordCrownOrb" cx="38%" cy="32%" r="65%">
                          <stop offset="0%" stopColor="#fff9b2" />
                          <stop offset="55%" stopColor="#ffd018" />
                          <stop offset="100%" stopColor="#e88a00" />
                        </radialGradient>
                      </defs>

                      <path
                        d="M20 55 L14 27 L31.5 40.5 L45 16.5 L58.5 40.5 L76 27 L70 55 Z"
                        fill="url(#newRecordCrownBody)"
                      />
                      <path
                        d="M20 55 L14 27 L31.5 40.5 L45 16.5 L45 55 Z"
                        fill="url(#newRecordCrownLeft)"
                        opacity="0.55"
                      />
                      <rect
                        x="18.5"
                        y="53.5"
                        width="53"
                        height="10.5"
                        rx="5.2"
                        fill="url(#newRecordCrownBand)"
                      />
                      <rect x="23" y="55.5" width="44" height="2" rx="1" fill="#fff49a" opacity="0.5" />

                      <circle cx="13" cy="24.5" r="5.4" fill="url(#newRecordCrownOrb)" />
                      <circle cx="45" cy="13.5" r="6.8" fill="url(#newRecordCrownOrb)" />
                      <circle cx="77" cy="24.5" r="5.4" fill="url(#newRecordCrownOrb)" />
                    </svg>
                  </motion.div>

                  {/* Başlık: 3D Kabartmalı New High Score! */}
                  <div className="relative inline-block">
                    <span
                      aria-hidden="true"
                      className="block text-[42px] sm:text-[48px] font-black leading-[1.06] tracking-[-0.015em] translate-y-[2.5px]"
                      style={{
                        fontFamily: "'Nunito', 'Inter', sans-serif",
                        color: "#a85110",
                        textShadow: "0 4px 10px rgba(8, 18, 50, 0.58)",
                      }}
                    >
                      New
                      <br />
                      High Score!
                    </span>
                    <h2
                      className="absolute inset-0 flex flex-col items-center text-[42px] sm:text-[48px] font-black leading-[1.06] tracking-[-0.015em]"
                      style={{ fontFamily: "'Nunito', 'Inter', sans-serif" }}
                    >
                      <span
                        className="block"
                        style={{
                          background: "linear-gradient(180deg, #ffcf4d 0%, #fbc349 58%, #e59230 100%)",
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                        }}
                      >
                        New
                      </span>
                      <span
                        className="block"
                        style={{
                          background: "linear-gradient(180deg, #ffcf4d 0%, #fbc349 58%, #e59230 100%)",
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                        }}
                      >
                        High Score!
                      </span>
                    </h2>
                  </div>

                  {/* Score */}
                  <span
                    style={{
                      fontFamily: "'Nunito', 'Inter', sans-serif",
                      textShadow: "0 1.5px 3px rgba(8, 18, 48, 0.50)",
                    }}
                    className="text-[15px] sm:text-[16px] font-extrabold text-[#cd81a4] tracking-[0.015em] mt-1.5"
                  >
                    Score
                  </span>
                  <p
                    style={{
                      fontFamily: "'Nunito', 'Inter', sans-serif",
                      textShadow: "0 2px 0 rgba(16, 36, 88, 0.55), 0 6px 14px rgba(7, 15, 42, 0.52)",
                    }}
                    className="text-[62px] sm:text-[68px] font-black text-white leading-none mt-8 sm:mt-9 mb-9 sm:mb-10 tabular-nums"
                  >
                    {formatGameOverNumber(animatedGameOverScore)}
                  </p>

                  {/* Turuncu Geniş Oyna Butonu */}
                  <button
                    id="restart-game-btn"
                    aria-label="Tekrar Oyna"
                    onPointerDown={handleFastClick(handleStartGame)}
                    style={{
                      background: "linear-gradient(180deg, #fca042 0%, #f98827 55%, #ef7118 100%)",
                      border: "1.5px solid #c44e06",
                      boxShadow:
                        "0 3px 0 #b44604, 0 6px 14px rgba(7, 15, 42, 0.42), inset 0 1.5px 0 rgba(255, 224, 178, 0.65)",
                    }}
                    className="w-[224px] sm:w-[238px] h-[52px] sm:h-[56px] rounded-[9px] flex items-center justify-center relative overflow-hidden active:translate-y-[2px] transition-transform duration-100 cursor-pointer"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-[4px] left-[5px] w-[5px] h-[2.5px] -rotate-12 rounded-full bg-white/80 pointer-events-none"
                    />
                    <svg viewBox="0 0 36 36" className="w-[30px] h-[30px] drop-shadow-[0_1.5px_1.5px_rgba(148,54,0,0.38)]" aria-hidden="true">
                      <path
                        d="M11 7.8C11 6.2 12.7 5.2 14.1 6.1L28.1 15.6C29.3 16.4 29.3 18.2 28.1 19L14.1 28.5C12.7 29.4 11 28.4 11 26.8V7.8Z"
                        fill="#fef3ee"
                      />
                    </svg>
                  </button>
                </motion.div>
              ) : gameOverVariant === "BLUE_LOGO" ? (
                /* 1. GÖRSEL: Mavi Şeritli Arka Plan + Büyük Gerçekçi Yapraklı Key Burst Logo + 3D Score + Best Score + Yeşil Oyna Butonu */
                <motion.div
                  initial={{ scale: 0.95, y: 10, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="relative z-10 w-full max-w-[360px] flex flex-col items-center -mt-3"
                >
                  {/* Büyük Key Burst Gerçekçi Botanik Yapraklı 3D Wordmark */}
                  <div className="w-[304px] sm:w-[340px] mb-8 sm:mb-9">
                    <svg
                      viewBox="0 0 380 112"
                      className="w-full h-auto overflow-visible drop-shadow-[0_7px_12px_rgba(4,20,86,0.52)]"
                      aria-label="Key Burst"
                    >
                      <defs>
                        <linearGradient id="keyBurstFill" x1="0" y1="22" x2="0" y2="80" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#e4ff3c" />
                          <stop offset="42%" stopColor="#b9fb1f" />
                          <stop offset="78%" stopColor="#82e812" />
                          <stop offset="100%" stopColor="#5cc908" />
                        </linearGradient>
                        {/* Botanik 3D Yaprak Gradyanları */}
                        <linearGradient id="leafUpperBlade" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#e8ff66" />
                          <stop offset="45%" stopColor="#8ef019" />
                          <stop offset="100%" stopColor="#42b305" />
                        </linearGradient>
                        <linearGradient id="leafLowerBlade" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#65cf0e" />
                          <stop offset="55%" stopColor="#359904" />
                          <stop offset="100%" stopColor="#1e6a02" />
                        </linearGradient>
                        <linearGradient id="vineCylinder" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#94f522" />
                          <stop offset="55%" stopColor="#46b806" />
                          <stop offset="100%" stopColor="#1e6e02" />
                        </linearGradient>
                        <filter id="leafShadowFilter" x="-25%" y="-25%" width="150%" height="150%">
                          <feDropShadow dx="0" dy="2.5" stdDeviation="1.8" floodColor="#04185a" floodOpacity="0.48" />
                        </filter>
                        {/* 3D İç Kabartma & Üst Işık Yansıması Filtresi */}
                        <filter id="keyBurst3DBevel" x="-10%" y="-15%" width="120%" height="130%">
                          <feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="blur" />
                          <feOffset dx="0" dy="2.2" in="blur" result="topShift" />
                          <feComposite in="SourceAlpha" in2="topShift" operator="out" result="topHighlightMask" />
                          <feFlood floodColor="#f9ffad" floodOpacity="0.85" result="highlightColor" />
                          <feComposite in="highlightColor" in2="topHighlightMask" operator="in" result="topHighlight" />
                          <feOffset dx="0" dy="-2" in="blur" result="botShift" />
                          <feComposite in="SourceAlpha" in2="botShift" operator="out" result="botShadowMask" />
                          <feFlood floodColor="#2c8c02" floodOpacity="0.55" result="shadowColor" />
                          <feComposite in="shadowColor" in2="botShadowMask" operator="in" result="botShadow" />
                          <feMerge>
                            <feMergeNode in="SourceGraphic" />
                            <feMergeNode in="botShadow" />
                            <feMergeNode in="topHighlight" />
                          </feMerge>
                        </filter>
                      </defs>

                      {/* SOL ASMA DALI & GERÇEKÇİ YAPRAKLAR */}
                      <g filter="url(#leafShadowFilter)">
                        {/* Ana silindirik dal gövdesi + üst ışık çizgisi */}
                        <path
                          d="M44 33 C25 36, 21 58, 30 74 C36 84, 51 87, 67 80"
                          fill="none"
                          stroke="#145301"
                          strokeWidth="5.2"
                          strokeLinecap="round"
                        />
                        <path
                          d="M43.5 33 C25 36, 21 58, 30 74 C36 83.5, 50.5 86.5, 66 80"
                          fill="none"
                          stroke="url(#vineCylinder)"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                        />
                        <path
                          d="M42 32.5 C26 35.5, 22 55, 29.5 71"
                          fill="none"
                          stroke="#c8ff66"
                          strokeWidth="1.1"
                          strokeLinecap="round"
                          opacity="0.75"
                        />

                        {/* Yaprak 1 (Sol üst - çift yüzeyli + yan damarlı + parlak çiy ışığı) */}
                        <g>
                          <path
                            d="M27.5 37 C17 25, 8 24, 7 32 C12 35, 20 36, 27.5 37 Z"
                            fill="url(#leafUpperBlade)"
                            stroke="#165701"
                            strokeWidth="1.2"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M27.5 37 C20 36, 12 35, 7 32 C6 39, 15 45, 27.5 37 Z"
                            fill="url(#leafLowerBlade)"
                            stroke="#165701"
                            strokeWidth="1.2"
                            strokeLinejoin="round"
                          />
                          <path d="M26 36.6 C19 35.4, 13 34, 8 32.4" fill="none" stroke="#efff9c" strokeWidth="1.05" strokeLinecap="round" />
                          <path d="M21 35.6 L18 30.2 M16 34.4 L13 30 M20 36.2 L16.5 39.8 M14.5 34.8 L12 38" fill="none" stroke="#b9ff52" strokeWidth="0.7" strokeLinecap="round" opacity="0.65" />
                          <ellipse cx="16.5" cy="30.2" rx="3.4" ry="1.2" transform="rotate(-14 16.5 30.2)" fill="#ffffff" opacity="0.32" />
                        </g>

                        {/* Yaprak 2 (Sol orta - dolgun doğal kıvrımlı yaprak) */}
                        <g>
                          <path
                            d="M23.5 56 C13 54, 6 59, 6 66 C12 63, 18 60, 23.5 56 Z"
                            fill="url(#leafUpperBlade)"
                            stroke="#165701"
                            strokeWidth="1.2"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M23.5 56 C18 60, 12 63, 6 66 C7 73, 19 73, 23.5 56 Z"
                            fill="url(#leafLowerBlade)"
                            stroke="#165701"
                            strokeWidth="1.2"
                            strokeLinejoin="round"
                          />
                          <path d="M22.5 57 C17.5 60.5, 12 63.2, 7 65.8" fill="none" stroke="#efff9c" strokeWidth="1" strokeLinecap="round" />
                          <path d="M18.5 59.5 L15.5 57 M14 62.2 L11 59.8 M17 61 L16 66.8 M12.5 63.8 L12 68.5" fill="none" stroke="#b9ff52" strokeWidth="0.68" strokeLinecap="round" opacity="0.65" />
                          <ellipse cx="14.5" cy="58.8" rx="3" ry="1" transform="rotate(-24 14.5 58.8)" fill="#ffffff" opacity="0.3" />
                        </g>

                        {/* Yaprak 3 (Sol alt - K altında yatan parlak yaprak) */}
                        <g>
                          <path
                            d="M36 81.5 C43 74.5, 56 76, 63 83 C54 82, 44 81.5, 36 81.5 Z"
                            fill="url(#leafUpperBlade)"
                            stroke="#165701"
                            strokeWidth="1.2"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M36 81.5 C44 81.5, 54 82, 63 83 C56 90.5, 41 90, 36 81.5 Z"
                            fill="url(#leafLowerBlade)"
                            stroke="#165701"
                            strokeWidth="1.2"
                            strokeLinejoin="round"
                          />
                          <path d="M38 81.6 C45.5 81.6, 53.5 82, 61.5 82.8" fill="none" stroke="#f2ffaa" strokeWidth="1.05" strokeLinecap="round" />
                          <path d="M44 81.6 L47 78.2 M51 82 L54 78.8 M44.5 82 L47 85.8 M51.5 82.2 L54 85.5" fill="none" stroke="#c3ff5e" strokeWidth="0.68" strokeLinecap="round" opacity="0.68" />
                          <ellipse cx="49.5" cy="79.1" rx="4.2" ry="1.15" transform="rotate(5 49.5 79.1)" fill="#ffffff" opacity="0.32" />
                        </g>
                      </g>

                      {/* SAĞ ASMA DALI & GERÇEKÇİ YAPRAKLAR */}
                      <g filter="url(#leafShadowFilter)">
                        <path
                          d="M342 36 C355 43, 355 64, 344 77 C337 85, 324 88, 315 80"
                          fill="none"
                          stroke="#145301"
                          strokeWidth="5"
                          strokeLinecap="round"
                        />
                        <path
                          d="M342 36 C354 43, 354 64, 343 77 C337 84, 325 87, 317 80"
                          fill="none"
                          stroke="url(#vineCylinder)"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                        <path
                          d="M343 37 C353 44, 353 62, 344 75"
                          fill="none"
                          stroke="#c8ff66"
                          strokeWidth="1"
                          strokeLinecap="round"
                          opacity="0.72"
                        />

                        {/* Sağ yan yaprak (çift yüzeyli + damarlı) */}
                        <g>
                          <path
                            d="M352 46 C360 39, 370 40, 372 47 C365 46.5, 358 46.5, 352 46 Z"
                            fill="url(#leafUpperBlade)"
                            stroke="#165701"
                            strokeWidth="1.2"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M352 46 C358 46.5, 365 46.5, 372 47 C368 56, 356 54, 352 46 Z"
                            fill="url(#leafLowerBlade)"
                            stroke="#165701"
                            strokeWidth="1.2"
                            strokeLinejoin="round"
                          />
                          <path d="M353.5 46.2 C359.5 46.4, 365.5 46.6, 370.5 47" fill="none" stroke="#efff9c" strokeWidth="1" strokeLinecap="round" />
                          <path d="M359 46.4 L362 43 M364 46.6 L367 43.5 M359 46.6 L361.5 50.5 M364 46.8 L366 50" fill="none" stroke="#b9ff52" strokeWidth="0.65" strokeLinecap="round" opacity="0.65" />
                          <ellipse cx="362.5" cy="43.8" rx="3.2" ry="1" fill="#ffffff" opacity="0.3" />
                        </g>

                        {/* Sağ alt sarkan yaprak */}
                        <g>
                          <path
                            d="M341 75 C349 81, 350 93, 340.5 99 C341 91, 341 83, 341 75 Z"
                            fill="url(#leafUpperBlade)"
                            stroke="#165701"
                            strokeWidth="1.2"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M341 75 C341 83, 341 91, 340.5 99 C332.5 94, 334 81, 341 75 Z"
                            fill="url(#leafLowerBlade)"
                            stroke="#165701"
                            strokeWidth="1.2"
                            strokeLinejoin="round"
                          />
                          <path d="M341 76.5 C341 83.5, 341 90.5, 340.5 97.5" fill="none" stroke="#efff9c" strokeWidth="1" strokeLinecap="round" />
                          <path d="M341 82 L344.5 84.5 M341 88 L344.2 90.5 M340.8 82.5 L337.5 85 M340.8 88.5 L337.5 91" fill="none" stroke="#b9ff52" strokeWidth="0.65" strokeLinecap="round" opacity="0.65" />
                          <ellipse cx="343.6" cy="84" rx="1.1" ry="3.2" transform="rotate(-5 343.6 84)" fill="#ffffff" opacity="0.3" />
                        </g>
                      </g>

                      {/* 1. Katman: Koyu Lacivert 3D Alt Derinlik */}
                      <text
                        x="190"
                        y="75"
                        textAnchor="middle"
                        fontFamily="'Nunito', 'Inter', sans-serif"
                        fontWeight="900"
                        fontSize="58"
                        letterSpacing="-1.2"
                        fill="#0b54c9"
                        stroke="#0b54c9"
                        strokeWidth="14.5"
                        strokeLinejoin="round"
                        paintOrder="stroke fill"
                      >
                        Key Burst
                      </text>

                      {/* 2. Katman: Parlak Gök Mavisi Dış Plaka Konturu */}
                      <text
                        x="190"
                        y="70"
                        textAnchor="middle"
                        fontFamily="'Nunito', 'Inter', sans-serif"
                        fontWeight="900"
                        fontSize="58"
                        letterSpacing="-1.2"
                        fill="#1394fc"
                        stroke="#1394fc"
                        strokeWidth="12.5"
                        strokeLinejoin="round"
                        paintOrder="stroke fill"
                      >
                        Key Burst
                      </text>

                      {/* 3. Katman: İnce Koyu Yeşil Çerçeve (Harfleri Mavi Konturdan Keskin Ayırır) */}
                      <text
                        x="190"
                        y="70"
                        textAnchor="middle"
                        fontFamily="'Nunito', 'Inter', sans-serif"
                        fontWeight="900"
                        fontSize="58"
                        letterSpacing="-1.2"
                        fill="#379d04"
                        stroke="#379d04"
                        strokeWidth="2.4"
                        strokeLinejoin="round"
                        paintOrder="stroke fill"
                      >
                        Key Burst
                      </text>

                      {/* 4. Katman: 3D Kabartmalı Limon-Yeşil Dolgu + Üst Işık Yansıması */}
                      <text
                        x="190"
                        y="70"
                        textAnchor="middle"
                        fontFamily="'Nunito', 'Inter', sans-serif"
                        fontWeight="900"
                        fontSize="58"
                        letterSpacing="-1.2"
                        fill="url(#keyBurstFill)"
                        filter="url(#keyBurst3DBevel)"
                      >
                        Key Burst
                      </text>
                    </svg>
                  </div>

                  {/* Score */}
                  <span
                    style={{
                      fontFamily: "'Nunito', 'Inter', sans-serif",
                      textShadow: "0 2px 4px rgba(5, 22, 90, 0.45)",
                    }}
                    className="text-[16px] sm:text-[17px] font-extrabold text-[#38ccff] tracking-[0.015em]"
                  >
                    Score
                  </span>
                  <p
                    style={{
                      fontFamily: "'Nunito', 'Inter', sans-serif",
                      textShadow: "0 2px 0 rgba(16, 68, 175, 0.50), 0 5px 12px rgba(5, 22, 92, 0.48)",
                    }}
                    className="text-[62px] sm:text-[68px] font-black text-white leading-[1.03] mt-0.5 tabular-nums"
                  >
                    {formatGameOverNumber(animatedGameOverScore)}
                  </p>

                  {/* Best Score */}
                  <span
                    style={{
                      fontFamily: "'Nunito', 'Inter', sans-serif",
                      textShadow: "0 2px 4px rgba(5, 22, 90, 0.45)",
                    }}
                    className="text-[16px] sm:text-[17px] font-extrabold text-[#38ccff] tracking-[0.015em] mt-7 sm:mt-8"
                  >
                    Best Score
                  </span>
                  <p
                    className="text-[35px] sm:text-[40px] font-black leading-none mt-1.5 tabular-nums"
                    style={{
                      fontFamily: "'Nunito', 'Inter', sans-serif",
                      color: "#ffae19",
                      textShadow: "0 2px 0 #b55900, 0 5px 11px rgba(5, 24, 96, 0.48)",
                    }}
                  >
                    {formatGameOverNumber(Math.max(highScore, score))}
                  </p>

                  {/* Yeşil Geniş Oyna Butonu */}
                  <button
                    id="restart-game-btn"
                    aria-label="Tekrar Oyna"
                    onPointerDown={handleFastClick(handleStartGame)}
                    style={{
                      background: "linear-gradient(180deg, #4ed012 0%, #3bb808 55%, #2ba003 100%)",
                      border: "1.5px solid #167002",
                      boxShadow:
                        "0 3px 0 #177103, 0 6px 14px rgba(5, 25, 86, 0.34), inset 0 1.5px 0 rgba(205, 255, 145, 0.55)",
                    }}
                    className="mt-7 sm:mt-8 w-[228px] sm:w-[242px] h-[52px] sm:h-[56px] rounded-[9px] flex items-center justify-center relative overflow-hidden active:translate-y-[2px] transition-transform duration-100 cursor-pointer"
                  >
                    {/* Sol üst küçük beyaz parlama */}
                    <span
                      aria-hidden="true"
                      className="absolute top-[4px] left-[5px] w-[5px] h-[2.5px] -rotate-12 rounded-full bg-white/85 pointer-events-none"
                    />
                    <svg viewBox="0 0 36 36" className="w-[30px] h-[30px] drop-shadow-[0_1.5px_1.5px_rgba(12,72,2,0.40)]" aria-hidden="true">
                      <path
                        d="M11 7.8C11 6.2 12.7 5.2 14.1 6.1L28.1 15.6C29.3 16.4 29.3 18.2 28.1 19L14.1 28.5C12.7 29.4 11 28.4 11 26.8V7.8Z"
                        fill="#edf5eb"
                      />
                    </svg>
                  </button>
                </motion.div>
              ) : (
                /* 2. GÖRSEL (Her 3 kayıpta 1): Mor Arka Plan + Altın Taç + 3D "Fun doesn't Stop Here!" + 3D Score + Turuncu Oyna Butonu */
                <motion.div
                  initial={{ scale: 0.95, y: 10, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="relative z-10 w-full max-w-[375px] flex flex-col items-center -mt-3"
                >
                  {/* 3D Pürüzsüz Altın Kral Tacı (kontursuz yumuşak küre uçlu) */}
                  <div className="w-[70px] h-[58px] sm:w-[76px] sm:h-[63px] mb-1.5">
                    <svg
                      viewBox="0 0 90 74"
                      className="w-full h-full overflow-visible drop-shadow-[0_6px_10px_rgba(32,4,84,0.42)]"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="purpleCrownBody" x1="45" y1="14" x2="45" y2="58" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#ffec52" />
                          <stop offset="52%" stopColor="#ffc10e" />
                          <stop offset="100%" stopColor="#eb9000" />
                        </linearGradient>
                        <linearGradient id="purpleCrownLeft" x1="18" y1="24" x2="45" y2="56" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#fff16e" />
                          <stop offset="100%" stopColor="#ffb708" />
                        </linearGradient>
                        <linearGradient id="purpleCrownBand" x1="45" y1="54" x2="45" y2="65" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#ffd72e" />
                          <stop offset="60%" stopColor="#ffb608" />
                          <stop offset="100%" stopColor="#e68900" />
                        </linearGradient>
                        <radialGradient id="crownOrb" cx="38%" cy="32%" r="65%">
                          <stop offset="0%" stopColor="#fff9b2" />
                          <stop offset="55%" stopColor="#ffd018" />
                          <stop offset="100%" stopColor="#e88a00" />
                        </radialGradient>
                      </defs>

                      {/* Taç Ana Gövdesi */}
                      <path
                        d="M20 55 L14 27 L31.5 40.5 L45 16.5 L58.5 40.5 L76 27 L70 55 Z"
                        fill="url(#purpleCrownBody)"
                      />
                      {/* Sol ışık yüzeyi */}
                      <path
                        d="M20 55 L14 27 L31.5 40.5 L45 16.5 L45 55 Z"
                        fill="url(#purpleCrownLeft)"
                        opacity="0.55"
                      />
                      {/* Alt Yuvarlatılmış Taban Şeridi */}
                      <rect
                        x="18.5"
                        y="53.5"
                        width="53"
                        height="10.5"
                        rx="5.2"
                        fill="url(#purpleCrownBand)"
                      />
                      <rect x="23" y="55.5" width="44" height="2" rx="1" fill="#fff49a" opacity="0.5" />

                      {/* 3 Küre Tepe */}
                      <circle cx="13" cy="24.5" r="5.4" fill="url(#crownOrb)" />
                      <circle cx="45" cy="13.5" r="6.8" fill="url(#crownOrb)" />
                      <circle cx="77" cy="24.5" r="5.4" fill="url(#crownOrb)" />
                    </svg>
                  </div>

                  {/* Başlık: Büyütülmüş 3D Kabartmalı Fun doesn't Stop Here! (İki satır aynı parlak sarıda) */}
                  <div className="relative inline-block">
                    <span
                      aria-hidden="true"
                      className="block text-[42px] sm:text-[48px] font-black leading-[1.06] tracking-[-0.015em] translate-y-[2.5px]"
                      style={{
                        fontFamily: "'Nunito', 'Inter', sans-serif",
                        color: "#c75e00",
                        textShadow: "0 4px 10px rgba(26, 3, 72, 0.58)",
                      }}
                    >
                      Fun doesn&apos;t
                      <br />
                      Stop Here!
                    </span>
                    <h2
                      className="absolute inset-0 flex flex-col items-center text-[42px] sm:text-[48px] font-black leading-[1.06] tracking-[-0.015em]"
                      style={{ fontFamily: "'Nunito', 'Inter', sans-serif" }}
                    >
                      <span
                        className="block"
                        style={{
                          background: "linear-gradient(180deg, #ffe54c 0%, #ffc416 62%, #ffa80a 100%)",
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                        }}
                      >
                        Fun doesn&apos;t
                      </span>
                      <span
                        className="block"
                        style={{
                          background: "linear-gradient(180deg, #ffe54c 0%, #ffc416 62%, #ffa80a 100%)",
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                        }}
                      >
                        Stop Here!
                      </span>
                    </h2>
                  </div>

                  {/* Score */}
                  <span
                    style={{
                      fontFamily: "'Nunito', 'Inter', sans-serif",
                      textShadow: "0 1.5px 3px rgba(26, 3, 74, 0.45)",
                    }}
                    className="text-[14.5px] sm:text-[15.5px] font-extrabold text-[#cca0ee] tracking-[0.015em] mt-2.5"
                  >
                    Score
                  </span>
                  <p
                    style={{
                      fontFamily: "'Nunito', 'Inter', sans-serif",
                      textShadow: "0 2px 0 rgba(78, 22, 165, 0.45), 0 6px 14px rgba(24, 3, 70, 0.50)",
                    }}
                    className="text-[62px] sm:text-[68px] font-black text-white leading-none mt-8 sm:mt-9 mb-9 sm:mb-10 tabular-nums"
                  >
                    {formatGameOverNumber(animatedGameOverScore)}
                  </p>

                  {/* Turuncu Geniş Oyna Butonu */}
                  <button
                    id="restart-game-btn"
                    aria-label="Tekrar Oyna"
                    onPointerDown={handleFastClick(handleStartGame)}
                    style={{
                      background: "linear-gradient(180deg, #ff9d3b 0%, #f98622 55%, #eb700f 100%)",
                      border: "1.5px solid #cb5300",
                      boxShadow:
                        "0 3px 0 #b84900, 0 6px 14px rgba(28, 4, 72, 0.36), inset 0 1.5px 0 rgba(255, 224, 178, 0.60)",
                    }}
                    className="w-[224px] sm:w-[238px] h-[52px] sm:h-[56px] rounded-[9px] flex items-center justify-center relative overflow-hidden active:translate-y-[2px] transition-transform duration-100 cursor-pointer"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-[4px] left-[5px] w-[5px] h-[2.5px] -rotate-12 rounded-full bg-white/80 pointer-events-none"
                    />
                    <svg viewBox="0 0 36 36" className="w-[30px] h-[30px] drop-shadow-[0_1.5px_1.5px_rgba(148,54,0,0.38)]" aria-hidden="true">
                      <path
                        d="M11 7.8C11 6.2 12.7 5.2 14.1 6.1L28.1 15.6C29.3 16.4 29.3 18.2 28.1 19L14.1 28.5C12.7 29.4 11 28.4 11 26.8V7.8Z"
                        fill="#faf3eb"
                      />
                    </svg>
                  </button>
                </motion.div>
              )}

              {/* Sağ Alt Köşe: Dikey Beyaz 3 Nokta Menü Butonu (Sadece İpucu) */}
              <div
                className="absolute bottom-4 right-4 sm:bottom-5 sm:right-5 z-30"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <AnimatePresence>
                  {showGameOverMenu && (
                    <motion.div
                      id="gameover-dots-menu"
                      initial={{ opacity: 0, y: 8, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.94 }}
                      transition={{ duration: 0.15 }}
                      className="absolute bottom-13 right-0 w-[138px] rounded-2xl bg-white/95 backdrop-blur-md shadow-[0_14px_34px_rgba(8,14,48,0.38)] border border-white overflow-hidden text-left"
                    >
                      <button
                        id="gameover-hint-option-btn"
                        onPointerDown={handleFastClick(() => {
                          audio.playClick();
                          setShowGameOverMenu(false);
                          setShowGameOverHintModal(true);
                        })}
                        className="w-full px-4 py-3 flex items-center space-x-2.5 text-slate-800 hover:bg-sky-50 active:bg-sky-100 font-bold text-sm transition-colors cursor-pointer"
                      >
                        <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
                        <span>İpucu</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  id="gameover-dots-btn"
                  aria-label="Seçenekler"
                  onPointerDown={handleFastClick(() => {
                    audio.playClick();
                    setShowGameOverMenu((prev) => !prev);
                  })}
                  className="w-11 h-11 rounded-full flex flex-col items-center justify-center gap-[4.5px] hover:bg-white/15 active:bg-white/25 transition-colors cursor-pointer"
                >
                  <span className="w-[5px] h-[5px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.35)]" />
                  <span className="w-[5px] h-[5px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.35)]" />
                  <span className="w-[5px] h-[5px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.35)]" />
                </button>
              </div>

              {/* İpucu Penceresi: Bu oyunda yapılan hatalar için en uygun ipucu */}
              <AnimatePresence>
                {showGameOverHintModal && (
                  <motion.div
                    id="gameover-hint-modal"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onPointerDown={() => setShowGameOverHintModal(false)}
                    className="absolute inset-0 z-40 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-5"
                  >
                    <motion.div
                      initial={{ scale: 0.92, y: 12 }}
                      animate={{ scale: 1, y: 0 }}
                      exit={{ scale: 0.94, y: 8 }}
                      transition={{ duration: 0.18 }}
                      onPointerDown={(e) => e.stopPropagation()}
                      className="w-full max-w-[330px] rounded-3xl bg-white p-5 sm:p-6 shadow-[0_20px_48px_rgba(8,14,48,0.45)] text-left"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                            <Lightbulb className="w-4.5 h-4.5 text-amber-600" />
                          </div>
                          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600">
                            Oyun Analizi &amp; İpucu
                          </span>
                        </div>
                        <button
                          aria-label="Kapat"
                          onPointerDown={handleFastClick(() => setShowGameOverHintModal(false))}
                          className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug mb-2">
                        {gameOverMistakeTip.title}
                      </h3>

                      <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mb-3">
                        {gameOverMistakeTip.mistakeDesc}
                      </p>

                      <div className="rounded-2xl bg-sky-50 border border-sky-200/80 p-3.5 mb-4">
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-sky-700 mb-1">
                          Önerilen Strateji
                        </p>
                        <p className="text-xs sm:text-[13px] text-slate-800 font-medium leading-relaxed">
                          {gameOverMistakeTip.advice}
                        </p>
                      </div>

                      <button
                        onPointerDown={handleFastClick(() => {
                          audio.playClick();
                          setShowGameOverHintModal(false);
                        })}
                        className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm active:scale-[0.98] transition-all cursor-pointer"
                      >
                        Anladım
                      </button>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ==================================
            4.5 VICTORY SCREEN (FROZEN & BOSS CUSTOM OVERLAYS)
           ================================== */}
        <AnimatePresence>
          {gameState === "VICTORY" && (
            <motion.div
              id="victory-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/95 backdrop-blur-md z-40 flex flex-col justify-center items-center p-6 text-center"
            >
              {gameMode === "FROZEN" ? (
                /* ❄️ BUZ MODUNA ÖZEL ZAFER EKRANI */
                <motion.div
                  initial={{ scale: 0.9, y: 15 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ type: "spring", damping: 25 }}
                  className="w-full max-w-sm glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col items-center max-h-[90vh] overflow-y-auto border border-cyan-500/40 bg-gradient-to-b from-cyan-950/80 via-slate-900/90 to-slate-950/98"
                >
                  {/* Glowing Snowflake Icon */}
                  <div className="w-16 h-16 rounded-full bg-cyan-500/15 border border-cyan-400/50 flex items-center justify-center mb-4 relative shadow-[0_0_30px_rgba(6,182,212,0.45)]">
                    <Snowflake className="w-8 h-8 text-cyan-300 animate-pulse drop-shadow-[0_2px_10px_rgba(6,182,212,0.8)]" />
                    <Sparkles className="w-4 h-4 text-cyan-200 absolute -top-1 -right-1 animate-ping" />
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-extrabold font-display bg-gradient-to-b from-white via-cyan-200 to-sky-400 bg-clip-text text-transparent uppercase tracking-wider drop-shadow-[0_2px_12px_rgba(6,182,212,0.5)]">
                    BUZLAR ERİDİ!
                  </h2>
                  <p className="text-xs sm:text-sm text-cyan-100/90 mt-2 px-3 leading-relaxed">
                    Tebrikler! <strong className="text-cyan-300 font-bold">5 dalgadaki</strong> tüm buz bloklarını başarıyla erittin ve tahtayı tamamen kurtardın!
                  </p>

                  {/* Score Stats */}
                  <div className="grid grid-cols-2 gap-3.5 w-full my-5">
                    <div className="bg-slate-900/70 rounded-2xl p-3.5 border border-cyan-500/30 flex flex-col items-center justify-center overflow-hidden">
                      <p className="text-[10px] font-semibold text-cyan-300 uppercase tracking-wider">SKORUN</p>
                      <p className={`text-white mt-1 truncate max-w-full text-center ${getGameOverScoreTextClass(score)}`}>
                        {score.toLocaleString("tr-TR")}
                      </p>
                    </div>
                    <div className="bg-slate-900/70 rounded-2xl p-3.5 border border-amber-500/30 flex flex-col items-center justify-center overflow-hidden">
                      <p className="text-[10px] font-semibold text-amber-400 uppercase tracking-wider flex items-center justify-center space-x-1">
                        <Trophy className="w-3 h-3" />
                        <span>EN YÜKSEK</span>
                      </p>
                      <p className={`text-amber-300 mt-1 truncate max-w-full text-center ${getGameOverScoreTextClass(highScore)}`}>
                        {highScore.toLocaleString("tr-TR")}
                      </p>
                    </div>
                  </div>

                  {/* Ice Master Badge */}
                  <div className="flex flex-col items-center mb-5">
                    <span className="text-[11px] font-mono text-cyan-300 uppercase tracking-widest bg-cyan-500/15 border border-cyan-500/40 px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
                      <Snowflake className="w-3.5 h-3.5 text-cyan-300" />
                      <span>5 DALGA TAMAMLANDI - BUZ USTASI!</span>
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col space-y-2.5 w-full">
                    <button
                      id="frozen-victory-restart-btn"
                      onPointerDown={handleFastClick(handleStartGame)}
                      className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm shadow-lg flex items-center justify-center space-x-2 active:scale-95 transition-all duration-150"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>TEKRAR OYNA</span>
                    </button>

                    <button
                      id="frozen-victory-menu-btn"
                      onPointerDown={handleFastClick(handleGoToMenu)}
                      className="w-full py-3 rounded-2xl glass-button text-slate-300 font-semibold text-xs sm:text-sm flex items-center justify-center space-x-2 hover:text-white"
                    >
                      <Home className="w-4 h-4" />
                      <span>ANA MENÜYE DÖN</span>
                    </button>
                  </div>
                </motion.div>
              ) : (
                /* 👑 BOSS MODUNA ÖZEL ZAFER EKRANI */
                <motion.div
                  initial={{ scale: 0.9, y: 15 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ type: "spring", damping: 25 }}
                  className="w-full max-w-sm glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col items-center max-h-[90vh] overflow-y-auto border border-amber-500/30 bg-gradient-to-b from-amber-950/40 to-slate-950/95"
                >
                  <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-4 relative shadow-[0_0_30px_rgba(245,158,11,0.3)]">
                    <Crown className="w-8 h-8 text-amber-400 fill-amber-400/20 animate-bounce" />
                    <Sparkles className="w-4 h-4 text-yellow-300 absolute -top-1 -right-1 animate-pulse" />
                  </div>

                  <h2 className="text-3xl font-extrabold font-display bg-gradient-to-b from-amber-200 via-yellow-300 to-amber-500 bg-clip-text text-transparent uppercase tracking-wider">
                    ZAFER!
                  </h2>
                  <p className="text-sm text-slate-300 mt-2.5 px-4 leading-relaxed">
                    Küp Kralı'nı <strong className="text-amber-400">15 Muhteşem Patlama</strong> ile dize getirdin! Gerçek bir bulmaca efsanesisin!
                  </p>

                  {/* Score Stats */}
                  <div className="grid grid-cols-2 gap-4 w-full my-6">
                    <div className="bg-slate-900/60 rounded-2xl p-4 border border-slate-800/40 flex flex-col items-center justify-center overflow-hidden">
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">SKORUN</p>
                      <p className={`text-white mt-1 truncate max-w-full text-center ${getGameOverScoreTextClass(score)}`}>
                        {score.toLocaleString("tr-TR")}
                      </p>
                    </div>
                    <div className="bg-slate-900/60 rounded-2xl p-4 border border-slate-800/40 flex flex-col items-center justify-center overflow-hidden">
                      <p className="text-xs font-semibold text-amber-500 uppercase tracking-wider flex items-center justify-center space-x-1">
                        <Trophy className="w-3 h-3" />
                        <span>EN YÜKSEK</span>
                      </p>
                      <p className={`text-amber-300 mt-1 truncate max-w-full text-center ${getGameOverScoreTextClass(highScore)}`}>
                        {highScore.toLocaleString("tr-TR")}
                      </p>
                    </div>
                  </div>

                  {/* Glowing Crown and celebration */}
                  <div className="flex flex-col items-center mb-6">
                    <span className="text-xs font-mono text-amber-400 uppercase tracking-widest bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full">
                      KÜP KRALLIĞI KURTARILDI!
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col space-y-3 w-full">
                    <button
                      id="victory-restart-btn"
                      onPointerDown={handleFastClick(handleStartGame)}
                      className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold text-sm shadow-lg flex items-center justify-center space-x-2 active:scale-95 transition-all duration-150"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>TEKRAR MEYDAN OKU</span>
                    </button>

                    <button
                      id="victory-menu-btn"
                      onPointerDown={handleFastClick(handleGoToMenu)}
                      className="w-full py-3.5 rounded-2xl glass-button text-slate-300 font-semibold text-sm flex items-center justify-center space-x-2 hover:text-white"
                    >
                      <Home className="w-4 h-4" />
                      <span>ANA MENÜYE DÖN</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ==================================
            5. SETTINGS OVERLAY MODAL
           ================================== */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              id="settings-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              style={{
                background:
                  "radial-gradient(ellipse 80% 65% at 50% 45%, rgba(29, 87, 216, 0.76) 0%, rgba(12, 36, 108, 0.88) 70%, rgba(7, 20, 68, 0.94) 100%)",
              }}
              className="absolute inset-0 backdrop-blur-md z-40 flex flex-col justify-center items-center p-4 sm:p-6 text-center select-none"
            >
              <motion.div
                initial={{ scale: 0.92, y: 14, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.94, y: 10, opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  background: "linear-gradient(180deg, #1b54dc 0%, #143fb4 56%, #0e2d88 100%)",
                  border: "2px solid rgba(125, 196, 255, 0.55)",
                  boxShadow:
                    "0 8px 0 #091d5e, 0 22px 46px rgba(4, 12, 42, 0.68), inset 0 2px 0 rgba(255, 255, 255, 0.42)",
                }}
                className="w-full max-w-[356px] rounded-[24px] p-5 sm:p-6 flex flex-col items-center relative max-h-[92vh] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              >
                {/* Close Button */}
                <button
                  id="close-settings-btn"
                  aria-label="Ayarları Kapat"
                  onPointerDown={handleFastClick(() => {
                    audio.playClick();
                    setShowSettings(false);
                  })}
                  style={{
                    background: "linear-gradient(180deg, #38bdf8 0%, #2563eb 60%, #1d4ed8 100%)",
                    border: "1.5px solid #1e40af",
                    boxShadow: "0 2.5px 0 #0c2675, inset 0 1px 0 rgba(186, 230, 253, 0.65)",
                  }}
                  className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-white active:translate-y-[1px] transition-transform cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[3]" />
                </button>

                {/* Üst 3D Kabartmalı Altın Ayarlar Küpü (Oyun Duraklatıldı ile Birebir Aynı Stil) */}
                <div
                  className="w-13 h-13 sm:w-14 sm:h-14 rounded-[14px] flex items-center justify-center mb-3 relative overflow-hidden shrink-0 shadow-[0_6px_16px_rgba(8,18,58,0.45)]"
                  style={{
                    backgroundColor: "#f59e0b",
                    borderTop: "3px solid #fef08a",
                    borderLeft: "2.5px solid #fcd34d",
                    borderRight: "2.5px solid #d97706",
                    borderBottom: "3.5px solid #92400e",
                  }}
                >
                  <div
                    className="absolute inset-x-1 top-0.5 h-[24%] pointer-events-none opacity-45 rounded-t-sm"
                    style={{
                      background: "linear-gradient(180deg, rgba(255,255,255,0.7) 0%, transparent 100%)",
                    }}
                  />
                  <Settings className="relative z-10 w-6 h-6 sm:w-7 sm:h-7 text-white drop-shadow-[0_1.5px_2px_rgba(120,53,15,0.8)]" strokeWidth={2.5} />
                </div>

                {/* 3D Başlık */}
                <div className="relative inline-block">
                  <span
                    aria-hidden="true"
                    className="block text-[25px] sm:text-[28px] font-black leading-tight tracking-tight translate-y-[2px] uppercase"
                    style={{
                      fontFamily: "'Nunito', 'Inter', sans-serif",
                      color: "#092169",
                      textShadow: "0 3px 8px rgba(4, 12, 46, 0.55)",
                    }}
                  >
                    AYARLAR
                  </span>
                  <h3
                    className="absolute inset-0 text-[25px] sm:text-[28px] font-black leading-tight tracking-tight uppercase"
                    style={{
                      fontFamily: "'Nunito', 'Inter', sans-serif",
                      background: "linear-gradient(180deg, #ffffff 0%, #e0f2fe 65%, #bae6fd 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    AYARLAR
                  </h3>
                </div>

                {/* Temiz Özet Satırı (Duraklat ekranındaki Skor · Rekor satırı gibi) */}
                <div
                  className="flex items-center justify-center gap-2 text-xs sm:text-[13px] font-extrabold text-sky-100/95 mt-1 tabular-nums"
                  style={{ fontFamily: "'Nunito', 'Inter', sans-serif" }}
                >
                  <span>Ses: {isMuted || sfxVolume === 0 ? "Kapalı" : `%${Math.round(sfxVolume * 100)}`}</span>
                  <span aria-hidden="true" className="text-sky-300/70">·</span>
                  <span className="text-amber-300">Titreşim: {isVibrationEnabled ? "Açık" : "Kapalı"}</span>
                </div>

                <div className="flex flex-col w-full mt-4 space-y-2.5">
                  {/* Ses Efektleri & Birleşik Artı-Eksi Düzey Kontrolü */}
                  <div
                    style={{
                      background: "linear-gradient(180deg, rgba(14, 42, 132, 0.62) 0%, rgba(9, 28, 92, 0.72) 100%)",
                      border: "1.5px solid rgba(125, 196, 255, 0.34)",
                      boxShadow: "0 3px 0 rgba(7, 20, 68, 0.6), inset 0 1.5px 0 rgba(255, 255, 255, 0.16)",
                    }}
                    className="flex flex-col p-3 rounded-[14px]"
                  >
                    <div className="flex items-center justify-between gap-2.5 mb-2.5">
                      <div className="text-left flex items-center gap-2.5 min-w-0">
                        <div
                          className="w-9 h-9 rounded-[10px] flex items-center justify-center relative overflow-hidden shrink-0 shadow-[0_3px_8px_rgba(4,12,42,0.45)]"
                          style={
                            isMuted || sfxVolume === 0
                              ? {
                                  backgroundColor: "#e11d48",
                                  borderTop: "2.5px solid #fda4af",
                                  borderLeft: "2px solid #fb7185",
                                  borderRight: "2px solid #be123c",
                                  borderBottom: "3px solid #881337",
                                }
                              : {
                                  backgroundColor: "#0ea5e9",
                                  borderTop: "2.5px solid #bae6fd",
                                  borderLeft: "2px solid #7dd3fc",
                                  borderRight: "2px solid #0284c7",
                                  borderBottom: "3px solid #075985",
                                }
                          }
                        >
                          {isMuted || sfxVolume === 0 ? (
                            <VolumeX className="w-4 h-4 text-white drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.45)]" />
                          ) : sfxVolume < 0.5 ? (
                            <Volume1 className="w-4 h-4 text-white drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.45)]" />
                          ) : (
                            <Volume2 className="w-4 h-4 text-white drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.45)]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h4
                            className="text-[13.5px] font-black text-white leading-tight truncate"
                            style={{ fontFamily: "'Nunito', 'Inter', sans-serif" }}
                          >
                            Ses Efektleri
                          </h4>
                          <p className="text-[11px] text-sky-100/80 mt-0.5 truncate">Blok ve patlama sesleri.</p>
                        </div>
                      </div>

                      <button
                        id="settings-mute-toggle"
                        onPointerDown={handleFastClick(toggleMute)}
                        style={
                          isMuted || sfxVolume === 0
                            ? {
                                fontFamily: "'Nunito', 'Inter', sans-serif",
                                background: "linear-gradient(180deg, #fb7185 0%, #f43f5e 55%, #e11d48 100%)",
                                border: "1.5px solid #9f1239",
                                boxShadow: "0 3px 0 #881337, inset 0 1.5px 0 rgba(255, 228, 230, 0.6)",
                              }
                            : {
                                fontFamily: "'Nunito', 'Inter', sans-serif",
                                background: "linear-gradient(180deg, #4ed012 0%, #3bb808 55%, #2ba003 100%)",
                                border: "1.5px solid #167002",
                                boxShadow: "0 3px 0 #177103, inset 0 1.5px 0 rgba(205, 255, 145, 0.65)",
                              }
                        }
                        className="min-w-[68px] h-[34px] px-3 rounded-[10px] font-black text-[12px] tracking-wide text-white shrink-0 cursor-pointer relative overflow-hidden active:translate-y-[1.5px] transition-transform duration-100"
                      >
                        <span aria-hidden="true" className="absolute top-[3px] left-[5px] w-[5px] h-[2px] -rotate-12 rounded-full bg-white/75 pointer-events-none" />
                        <span className="drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.4)]">
                          {isMuted || sfxVolume === 0 ? "KAPALI" : "AÇIK"}
                        </span>
                      </button>
                    </div>

                    {/* Birleşik Artı - Eksi Düzey Butonları ve Göstergesi */}
                    <div
                      style={{
                        background: "rgba(6, 18, 62, 0.62)",
                        border: "1px solid rgba(125, 196, 255, 0.25)",
                      }}
                      className="flex items-center justify-between gap-2 p-1.5 rounded-[11px]"
                    >
                      <button
                        id="settings-volume-minus-btn"
                        onPointerDown={handleFastClick(handleDecreaseVolume)}
                        disabled={isMuted || sfxVolume === 0}
                        aria-label="Sesi Azalt (-)"
                        style={{
                          background: "linear-gradient(180deg, #38bdf8 0%, #2563eb 60%, #1d4ed8 100%)",
                          border: "1.5px solid #1e40af",
                          boxShadow: "0 2.5px 0 #0c2675, inset 0 1px 0 rgba(186, 230, 253, 0.6)",
                        }}
                        className="w-8 h-8 rounded-[9px] flex items-center justify-center text-white active:translate-y-[1.5px] disabled:opacity-35 disabled:pointer-events-none transition-transform cursor-pointer shrink-0"
                      >
                        <Minus className="w-4 h-4 stroke-[3]" />
                      </button>

                      <div className="flex-1 flex flex-col items-center justify-center px-1.5">
                        <div className="flex items-center justify-between w-full mb-1">
                          <span className="text-[10px] font-extrabold text-sky-200/90 uppercase tracking-wider">Ses Düzeyi</span>
                          <span className="text-[11px] font-black text-amber-300 tabular-nums">
                            {isMuted || sfxVolume === 0 ? "%0" : `%${Math.round(sfxVolume * 100)}`}
                          </span>
                        </div>

                        <div className="w-full flex items-center gap-1 py-0.5">
                          {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((step) => {
                            const active = !isMuted && Math.round(sfxVolume * 100) >= step;
                            return (
                              <button
                                key={step}
                                type="button"
                                onClick={() => handleSetVolume(step / 100)}
                                className={`h-2.5 flex-1 rounded-full transition-all duration-150 cursor-pointer ${
                                  active
                                    ? step > 70
                                      ? "bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.75)]"
                                      : "bg-sky-300 shadow-[0_0_6px_rgba(125,211,252,0.75)]"
                                    : "bg-blue-950/85 hover:bg-blue-800/85"
                                }`}
                                title={`%${step}`}
                              />
                            );
                          })}
                        </div>
                      </div>

                      <button
                        id="settings-volume-plus-btn"
                        onPointerDown={handleFastClick(handleIncreaseVolume)}
                        disabled={!isMuted && sfxVolume >= 1}
                        aria-label="Sesi Artır (+)"
                        style={{
                          background: "linear-gradient(180deg, #38bdf8 0%, #2563eb 60%, #1d4ed8 100%)",
                          border: "1.5px solid #1e40af",
                          boxShadow: "0 2.5px 0 #0c2675, inset 0 1px 0 rgba(186, 230, 253, 0.6)",
                        }}
                        className="w-8 h-8 rounded-[9px] flex items-center justify-center text-white active:translate-y-[1.5px] disabled:opacity-35 disabled:pointer-events-none transition-transform cursor-pointer shrink-0"
                      >
                        <Plus className="w-4 h-4 stroke-[3]" />
                      </button>
                    </div>
                  </div>

                  {/* Titreşim Kontrolü (Büyük Patlamada Titreşim) */}
                  <div
                    style={{
                      background: "linear-gradient(180deg, rgba(14, 42, 132, 0.62) 0%, rgba(9, 28, 92, 0.72) 100%)",
                      border: "1.5px solid rgba(125, 196, 255, 0.34)",
                      boxShadow: "0 3px 0 rgba(7, 20, 68, 0.6), inset 0 1.5px 0 rgba(255, 255, 255, 0.16)",
                    }}
                    className="flex items-center justify-between gap-2.5 p-3 rounded-[14px]"
                  >
                    <div className="text-left flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-9 h-9 rounded-[10px] flex items-center justify-center relative overflow-hidden shrink-0 shadow-[0_3px_8px_rgba(4,12,42,0.45)]"
                        style={
                          isVibrationEnabled
                            ? {
                                backgroundColor: "#f59e0b",
                                borderTop: "2.5px solid #fef08a",
                                borderLeft: "2px solid #fcd34d",
                                borderRight: "2px solid #d97706",
                                borderBottom: "3px solid #92400e",
                              }
                            : {
                                backgroundColor: "#334155",
                                borderTop: "2.5px solid #64748b",
                                borderLeft: "2px solid #475569",
                                borderRight: "2px solid #1e293b",
                                borderBottom: "3px solid #0f172a",
                              }
                        }
                      >
                        <Vibrate className="w-4 h-4 text-white drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.45)]" />
                      </div>
                      <div className="min-w-0">
                        <h4
                          className="text-[13.5px] font-black text-white leading-tight truncate"
                          style={{ fontFamily: "'Nunito', 'Inter', sans-serif" }}
                        >
                          Titreşim Geri Bildirimi
                        </h4>
                        <p className="text-[11px] text-sky-100/80 mt-0.5 truncate">Büyük patlamada titreşim.</p>
                      </div>
                    </div>

                    <button
                      id="settings-vibration-toggle"
                      onPointerDown={handleFastClick(toggleVibration)}
                      style={
                        isVibrationEnabled
                          ? {
                              fontFamily: "'Nunito', 'Inter', sans-serif",
                              background: "linear-gradient(180deg, #4ed012 0%, #3bb808 55%, #2ba003 100%)",
                              border: "1.5px solid #167002",
                              boxShadow: "0 3px 0 #177103, inset 0 1.5px 0 rgba(205, 255, 145, 0.65)",
                            }
                          : {
                              fontFamily: "'Nunito', 'Inter', sans-serif",
                              background: "linear-gradient(180deg, #fb7185 0%, #f43f5e 55%, #e11d48 100%)",
                              border: "1.5px solid #9f1239",
                              boxShadow: "0 3px 0 #881337, inset 0 1.5px 0 rgba(255, 228, 230, 0.6)",
                            }
                      }
                      className="min-w-[68px] h-[34px] px-3 rounded-[10px] font-black text-[12px] tracking-wide text-white shrink-0 cursor-pointer relative overflow-hidden active:translate-y-[1.5px] transition-transform duration-100"
                    >
                      <span aria-hidden="true" className="absolute top-[3px] left-[5px] w-[5px] h-[2px] -rotate-12 rounded-full bg-white/75 pointer-events-none" />
                      <span className="drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.4)]">
                        {isVibrationEnabled ? "AÇIK" : "KAPALI"}
                      </span>
                    </button>
                  </div>

                  {/* Oyun Kontrolleri Kartı */}
                  <div
                    style={{
                      background: "linear-gradient(180deg, rgba(14, 42, 132, 0.62) 0%, rgba(9, 28, 92, 0.72) 100%)",
                      border: "1.5px solid rgba(125, 196, 255, 0.34)",
                      boxShadow: "0 3px 0 rgba(7, 20, 68, 0.6), inset 0 1.5px 0 rgba(255, 255, 255, 0.16)",
                    }}
                    className="flex items-center justify-between gap-2.5 p-3 rounded-[14px]"
                  >
                    <div className="text-left flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-9 h-9 rounded-[10px] flex items-center justify-center relative overflow-hidden shrink-0 shadow-[0_3px_8px_rgba(4,12,42,0.45)]"
                        style={{
                          backgroundColor: "#2563eb",
                          borderTop: "2.5px solid #93c5fd",
                          borderLeft: "2px solid #60a5fa",
                          borderRight: "2px solid #1d4ed8",
                          borderBottom: "3px solid #1e3a8a",
                        }}
                      >
                        <Hand className="w-4 h-4 text-white drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.45)]" />
                      </div>
                      <div className="min-w-0">
                        <h4
                          className="text-[13.5px] font-black text-white leading-tight truncate"
                          style={{ fontFamily: "'Nunito', 'Inter', sans-serif" }}
                        >
                          Oyun Kontrolleri
                        </h4>
                        <p className="text-[11px] text-sky-100/80 mt-0.5 truncate">Sürükleme ve kontrol rehberi.</p>
                      </div>
                    </div>
                    <button
                      id="view-controls-btn"
                      onPointerDown={handleFastClick(() => {
                        audio.playClick();
                        setShowControlsGuide(true);
                      })}
                      style={{
                        fontFamily: "'Nunito', 'Inter', sans-serif",
                        background: "linear-gradient(180deg, #fca042 0%, #f98827 55%, #ef7118 100%)",
                        border: "1.5px solid #c44e06",
                        boxShadow: "0 3px 0 #b44604, inset 0 1.5px 0 rgba(255, 224, 178, 0.65)",
                      }}
                      className="min-w-[74px] h-[34px] px-3 rounded-[10px] font-black text-[12px] tracking-wide text-white shrink-0 cursor-pointer uppercase relative overflow-hidden active:translate-y-[1.5px] transition-transform duration-100"
                    >
                      <span aria-hidden="true" className="absolute top-[3px] left-[5px] w-[5px] h-[2px] -rotate-12 rounded-full bg-white/75 pointer-events-none" />
                      <span className="drop-shadow-[0_1px_1.5px_rgba(148,54,0,0.45)]">İNCELE</span>
                    </button>
                  </div>

                  {/* Yan Yana 3D Turuncu Butonlar: ROZET GÖREVLERİM & ROZETLERİM (Duraklat ekranındaki YENİDEN & ANA MENÜ düzeni) */}
                  <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                    <button
                      id="settings-view-achievements-btn"
                      onPointerDown={handleFastClick(() => {
                        audio.playClick();
                        setShowSettings(false);
                        setShowAchievements(true);
                      })}
                      style={{
                        fontFamily: "'Nunito', 'Inter', sans-serif",
                        background: "linear-gradient(180deg, #fca042 0%, #f98827 55%, #ef7118 100%)",
                        border: "1.5px solid #c44e06",
                        boxShadow:
                          "0 3.5px 0 #b44604, 0 6px 14px rgba(5, 22, 76, 0.36), inset 0 1.5px 0 rgba(255, 224, 178, 0.65)",
                      }}
                      className="h-[72px] px-2 rounded-[12px] text-white flex flex-col items-center justify-center relative overflow-hidden active:translate-y-[1.5px] transition-transform duration-100 cursor-pointer"
                    >
                      <span aria-hidden="true" className="absolute top-[4px] left-[7px] w-[6px] h-[2.5px] -rotate-12 rounded-full bg-white/80 pointer-events-none" />
                      <Trophy className="w-4 h-4 mb-1 shrink-0 drop-shadow-[0_1px_1.5px_rgba(148,54,0,0.45)]" strokeWidth={2.6} />
                      <span className="font-black text-[11px] leading-tight tracking-wide uppercase drop-shadow-[0_1px_1.5px_rgba(148,54,0,0.45)] whitespace-nowrap">
                        ROZET GÖREVLERİM
                      </span>
                      <span className="text-[10px] font-extrabold text-amber-50/90 mt-0.5 tabular-nums drop-shadow-[0_1px_1px_rgba(148,54,0,0.45)] whitespace-nowrap">
                        {Object.keys(unlockedAchievementsMap).length}/26 · {playerStats.currentStreak} Gün
                      </span>
                    </button>

                    <button
                      id="settings-view-my-badges-btn"
                      onPointerDown={handleFastClick(() => {
                        audio.playClick();
                        setShowSettings(false);
                        setShowMyBadges(true);
                      })}
                      style={{
                        fontFamily: "'Nunito', 'Inter', sans-serif",
                        background: "linear-gradient(180deg, #fca042 0%, #f98827 55%, #ef7118 100%)",
                        border: "1.5px solid #c44e06",
                        boxShadow:
                          "0 3.5px 0 #b44604, 0 6px 14px rgba(5, 22, 76, 0.36), inset 0 1.5px 0 rgba(255, 224, 178, 0.65)",
                      }}
                      className="h-[72px] px-2 rounded-[12px] text-white flex flex-col items-center justify-center relative overflow-hidden active:translate-y-[1.5px] transition-transform duration-100 cursor-pointer"
                    >
                      <span aria-hidden="true" className="absolute top-[4px] left-[7px] w-[6px] h-[2.5px] -rotate-12 rounded-full bg-white/80 pointer-events-none" />
                      <Award className="w-4 h-4 mb-1 shrink-0 drop-shadow-[0_1px_1.5px_rgba(148,54,0,0.45)]" strokeWidth={2.6} />
                      <span className="font-black text-[11.5px] leading-tight tracking-wide uppercase drop-shadow-[0_1px_1.5px_rgba(148,54,0,0.45)] whitespace-nowrap">
                        ROZETLERİM
                      </span>
                      <span className="text-[10px] font-extrabold text-amber-50/90 mt-0.5 tabular-nums drop-shadow-[0_1px_1px_rgba(148,54,0,0.45)] whitespace-nowrap">
                        {Object.keys(unlockedAchievementsMap).length}/26 Açıldı
                      </span>
                    </button>
                  </div>

                  {/* Ana CTA: 3D Parlak Yeşil KAYDET VE KAPAT (Duraklat ekranındaki DEVAM ET ile Birebir Aynı Stil) */}
                  <button
                    id="settings-confirm-btn"
                    aria-label="Ayarları Kaydet ve Kapat"
                    onPointerDown={handleFastClick(() => {
                      audio.playClick();
                      setShowSettings(false);
                    })}
                    style={{
                      fontFamily: "'Nunito', 'Inter', sans-serif",
                      background: "linear-gradient(180deg, #4ed012 0%, #3bb808 55%, #2ba003 100%)",
                      border: "1.5px solid #167002",
                      boxShadow:
                        "0 4px 0 #177103, 0 8px 18px rgba(5, 22, 76, 0.42), inset 0 1.5px 0 rgba(205, 255, 145, 0.65)",
                    }}
                    className="w-full h-[50px] sm:h-[52px] rounded-[12px] text-white font-black text-[15px] sm:text-base tracking-wide flex items-center justify-center gap-2 relative overflow-hidden active:translate-y-[2px] transition-transform duration-100 cursor-pointer mt-1"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-[4px] left-[7px] w-[6px] h-[2.5px] -rotate-12 rounded-full bg-white/80 pointer-events-none"
                    />
                    <Check className="w-4.5 h-4.5 text-white drop-shadow-[0_1.5px_1.5px_rgba(12,72,2,0.45)]" strokeWidth={3.2} />
                    <span className="drop-shadow-[0_1.5px_1.5px_rgba(12,72,2,0.45)]">KAYDET VE KAPAT</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ==================================
            5.1 DİKEYLEMESİNE 100 GÖREV MODALI
           ================================== */}
        <MissionsModal
          isOpen={showMissions}
          onClose={() => setShowMissions(false)}
          onSelectMission={handleSelectMission}
          currentActiveMissionId={activeMission?.id}
        />

        {/* ==================================
            5.15 ROZET GÖREVLERİ VE BAŞARILAR KOLEKSİYON MODALI
           ================================== */}
        <AchievementsModal
          isOpen={showAchievements}
          onClose={() => setShowAchievements(false)}
          stats={playerStats}
          unlockedMap={unlockedAchievementsMap}
          onOpenMyBadges={() => setShowMyBadges(true)}
        />

        {/* ==================================
            5.16 ROZETLERİM ÖZEL SAYFASI (Görsel 2 Kurdeleli Madalyon Koleksiyonu)
           ================================== */}
        <MyBadgesModal
          isOpen={showMyBadges}
          onClose={() => setShowMyBadges(false)}
          stats={playerStats}
          unlockedMap={unlockedAchievementsMap}
        />

        {/* ==================================
            5.17 TÜM 100 GÖREV TAMAMLANDI MODALI
           ================================== */}
        <AllMissionsCompletedModal
          isOpen={showAllMissionsCompleted}
          onClose={() => setShowAllMissionsCompleted(false)}
          onSpawnConfetti={() => {
            particleRef.current?.spawnConfetti("#fbbf24");
            particleRef.current?.spawnConfetti("#f43f5e");
            particleRef.current?.spawnConfetti("#10b981");
            particleRef.current?.spawnConfetti("#38bdf8");
          }}
        />

        {/* Canlı Rozet Kazanma Bildirim Toast'u */}
        <AchievementUnlockToast
          achievement={currentUnlockedToast}
          onDismiss={handleDismissUnlockToast}
          onViewAchievements={() => {
            handleDismissUnlockToast();
            setShowAchievements(true);
          }}
        />

        {/* ==================================
            5.2 GÖREV TAMAMLANDI POPUP MODALI
           ================================== */}
        <AnimatePresence>
          {missionCompletedModal && (
            <motion.div
              id="mission-success-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="absolute inset-0 bg-slate-950/95 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none"
            >
              <motion.div
                initial={{ scale: 0.88, y: 25, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.88, y: 25, opacity: 0 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#18133b] via-[#10112c] to-[#0a0b1d] border-2 border-emerald-500/60 p-6 text-center shadow-[0_0_50px_rgba(16,185,129,0.4)] flex flex-col items-center relative overflow-hidden"
              >
                {/* Rozet Parıltısı */}
                <div
                  className={`w-20 h-20 rounded-3xl p-0.5 mb-3 flex items-center justify-center animate-bounce ${
                    missionCompletedModal.id === 25
                      ? "bg-gradient-to-tr from-emerald-400 via-teal-300 to-amber-300 shadow-[0_0_40px_rgba(16,185,129,0.8)]"
                      : missionCompletedModal.id === 75
                      ? "bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600 shadow-[0_0_40px_rgba(245,158,11,0.8)]"
                      : "bg-gradient-to-tr from-emerald-600 via-teal-500 to-amber-400 shadow-[0_0_30px_rgba(16,185,129,0.6)]"
                  }`}
                >
                  <div className="w-full h-full rounded-[22px] bg-slate-950/80 flex items-center justify-center text-4xl">
                    {missionCompletedModal.id === 25 ? "🌱⚡" : missionCompletedModal.id === 75 ? "👑🔥" : (missionCompletedModal.badge || "🏆")}
                  </div>
                </div>

                {missionCompletedModal.id === 25 ? (
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-950/90 border border-emerald-400/70 text-emerald-300 text-xs font-black uppercase tracking-wider mb-2 shadow-[0_0_20px_rgba(16,185,129,0.4)]">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>KOLAY MOD TAMAMLANDI! 🎉</span>
                  </div>
                ) : missionCompletedModal.id === 75 ? (
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-950/90 border border-amber-400/70 text-amber-300 text-xs font-black uppercase tracking-wider mb-2 shadow-[0_0_20px_rgba(245,158,11,0.4)]">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>ORTA SEVİYE FETHEDİLDİ! 👑</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-2">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>GÖREV #{missionCompletedModal.id} BAŞARILDI</span>
                  </div>
                )}

                {missionCompletedModal.id === 25 ? (
                  <>
                    <h3 className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300 tracking-wide font-display mb-1.5">
                      Tebrikler Şampiyon!
                    </h3>
                    <div className="w-full p-3.5 rounded-2xl bg-gradient-to-b from-emerald-950/80 via-teal-950/60 to-slate-950/90 border border-emerald-500/50 text-center mb-4 shadow-[0_0_25px_rgba(16,185,129,0.25)]">
                      <p className="text-xs text-emerald-200/90 mb-1.5 leading-relaxed font-medium">
                        Kolay seviyedeki 25 görevin hepsini başarıyla bitirdin!
                      </p>
                      <p className="text-sm font-black text-amber-300 tracking-wide drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
                        "Hadi sınırları zorlayıp orta seviyeye geçelim!"
                      </p>
                    </div>
                  </>
                ) : missionCompletedModal.id === 75 ? (
                  <>
                    <h3 className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-rose-300 to-purple-300 tracking-wide font-display mb-1.5">
                      Muazzam Bir Zafer!
                    </h3>
                    <div className="w-full p-3.5 rounded-2xl bg-gradient-to-b from-purple-950/80 via-rose-950/60 to-slate-950/90 border border-amber-500/50 text-center mb-4 shadow-[0_0_25px_rgba(245,158,11,0.25)]">
                      <p className="text-xs text-rose-200/90 mb-1.5 leading-relaxed font-medium">
                        75 zorlu görevi arkanda bırakıp gerçek bir blok ustası olduğunu kanıtladın!
                      </p>
                      <p className="text-sm font-black text-amber-300 tracking-wide drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
                        "Şimdi ustaların arenası başlıyor! Hadi tüm gücünle Zor Seviyeye geçelim!"
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <h3 className="text-xl sm:text-2xl font-black text-white tracking-wide font-display mb-1">
                      {missionCompletedModal.title}
                    </h3>
                    <p className="text-xs text-slate-300 mb-4 px-2">
                      {missionCompletedModal.description}
                    </p>
                  </>
                )}

                {/* Sıradaki Görev Açıldı Bildirimi */}
                {missionCompletedModal.id < 100 ? (
                  <div className="w-full p-2.5 rounded-2xl bg-indigo-950/60 border border-indigo-500/40 text-xs text-indigo-200 mb-5 flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>
                      {missionCompletedModal.id === 25
                        ? "Orta Seviye (Görev #26) kilidi açıldı!"
                        : missionCompletedModal.id === 75
                        ? "Zor Seviye (Görev #76) kilidi açıldı!"
                        : `Görev #${missionCompletedModal.id + 1} kilidi açıldı!`}
                    </span>
                  </div>
                ) : (
                  <div className="w-full p-2.5 rounded-2xl bg-amber-950/60 border border-amber-500/40 text-xs text-amber-200 mb-5 flex items-center justify-center gap-2 font-bold">
                    <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>TÜM 100 GÖREV TAMAMLANDI! EFSANESİN!</span>
                  </div>
                )}

                {/* Butonlar */}
                <div className="flex flex-col gap-2.5 w-full">
                  {missionCompletedModal.id < 100 ? (
                    <button
                      id="next-mission-btn"
                      onClick={() => {
                        audio.playClick();
                        handleStartNextMission();
                      }}
                      className={`w-full py-3 rounded-2xl text-white font-black text-sm active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                        missionCompletedModal.id === 25
                          ? "bg-gradient-to-r from-emerald-500 via-teal-400 to-indigo-600 hover:from-emerald-400 hover:to-indigo-500 shadow-[0_0_25px_rgba(16,185,129,0.5)]"
                          : missionCompletedModal.id === 75
                          ? "bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 shadow-[0_0_25px_rgba(245,158,11,0.5)]"
                          : "bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-600 hover:from-emerald-400 hover:to-indigo-500 shadow-[0_0_20px_rgba(16,185,129,0.4)]"
                      }`}
                    >
                      <Play className="w-4 h-4 fill-white" />
                      <span>
                        {missionCompletedModal.id === 25
                          ? "ORTA SEVİYEYE GEÇ (GÖREV #26) 🚀"
                          : missionCompletedModal.id === 75
                          ? "ZOR SEVİYEYE GEÇ (GÖREV #76) 🔥"
                          : `SONRAKİ GÖREV #${missionCompletedModal.id + 1}`}
                      </span>
                    </button>
                  ) : (
                    <button
                      id="open-all-missions-trophy-btn"
                      onClick={() => {
                        audio.playClick();
                        handleStartNextMission();
                      }}
                      className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm shadow-[0_0_25px_rgba(251,191,36,0.6)] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Trophy className="w-4 h-4" />
                      <span>100/100 KUPASINI GÖR</span>
                    </button>
                  )}

                  <button
                    id="open-missions-map-btn"
                    onClick={() => {
                      audio.playClick();
                      setMissionCompletedModal(null);
                      setShowMissions(true);
                    }}
                    className="w-full py-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold text-xs active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 text-indigo-400" />
                    <span>GÖREVLER YOLUNU GÖR</span>
                  </button>

                  <button
                    id="return-menu-from-mission-btn"
                    onClick={() => {
                      audio.playClick();
                      setMissionCompletedModal(null);
                      setActiveMission(null);
                      setGameState("MENU");
                    }}
                    className="w-full py-2 rounded-xl text-slate-400 hover:text-white font-semibold text-xs active:scale-95 transition-all cursor-pointer"
                  >
                    Ana Menüye Dön
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ==================================
            5.3 GÖREV BAŞARISIZ OLDU POPUP MODALI
           ================================== */}
        <AnimatePresence>
          {missionFailedModal && (
            <motion.div
              id="mission-failed-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="absolute inset-0 bg-slate-950/95 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none"
            >
              <motion.div
                initial={{ scale: 0.88, y: 25, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.88, y: 25, opacity: 0 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#2b101d] via-[#160c1c] to-[#0a0b1d] border-2 border-rose-500/50 p-6 text-center shadow-[0_0_50px_rgba(244,63,94,0.3)] flex flex-col items-center relative overflow-hidden"
              >
                <div className="w-16 h-16 rounded-3xl bg-rose-950/80 border border-rose-500/50 flex items-center justify-center text-3xl mb-3 shadow-[0_0_20px_rgba(244,63,94,0.4)]">
                  ❌
                </div>

                <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-950/80 border border-rose-500/40 text-rose-300 text-xs font-bold uppercase tracking-wider mb-2">
                  <span>GÖREV BAŞARISIZ OLDU</span>
                </div>

                <h3 className="text-xl font-black text-white tracking-wide font-display mb-1">
                  Görev #{missionFailedModal.id}: {missionFailedModal.title}
                </h3>
                <p className="text-xs text-slate-300 mb-5 px-2">
                  {missionFailedModal.description}
                </p>

                <div className="flex flex-col gap-2.5 w-full">
                  <button
                    id="retry-mission-btn"
                    onClick={() => {
                      audio.playClick();
                      handleRetryCurrentMission();
                    }}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-sky-500 hover:from-purple-500 hover:to-sky-400 text-white font-black text-sm shadow-[0_0_20px_rgba(99,102,241,0.4)] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>TEKRAR DENE</span>
                  </button>

                  <button
                    id="back-to-missions-btn"
                    onClick={() => {
                      audio.playClick();
                      setMissionFailedModal(null);
                      setShowMissions(true);
                    }}
                    className="w-full py-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold text-xs active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 text-indigo-400" />
                    <span>GÖREVLER YOLUNU GÖR</span>
                  </button>

                  <button
                    id="return-menu-from-fail-btn"
                    onClick={() => {
                      audio.playClick();
                      setMissionFailedModal(null);
                      setActiveMission(null);
                      setGameState("MENU");
                    }}
                    className="w-full py-2 rounded-xl text-slate-400 hover:text-white font-semibold text-xs active:scale-95 transition-all cursor-pointer"
                  >
                    Ana Menüye Dön
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ==================================
            6. CONTROLS GUIDE OVERLAY MODAL
           ================================== */}
        <AnimatePresence>
          {showControlsGuide && (
            <motion.div
              id="controls-guide-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/98 backdrop-blur-lg z-50 flex flex-col justify-between p-5 sm:p-6 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
                <div className="flex items-center space-x-2.5">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-base sm:text-lg font-bold text-white tracking-wide">OYUN KONTROLLERİ</h3>
                </div>
                {!isFirstVisit && (
                  <button
                    id="close-controls-guide-btn"
                    onPointerDown={handleFastClick(() => {
                      audio.playClick();
                      setShowControlsGuide(false);
                    })}
                    className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Visual diagrams & instructions */}
              <div className="flex-1 my-4 space-y-4">
                {/* Visual Representation Graphic */}
                <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-4 flex flex-col items-center">
                  <p className="text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-3">MOUSE VE TOUCH GÖRSEL REHBERİ</p>
                  
                  {/* Custom SVG diagram of mouse (Left Click) and touch gestures */}
                  <svg viewBox="0 0 400 180" className="w-full max-w-[280px] h-auto drop-shadow-xl select-none" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Background Grid */}
                    <rect width="400" height="180" rx="16" fill="#0b1329" />
                    <path d="M20 20 H380 V160 H20 Z" fill="#020617" opacity="0.4" />
                    
                    {/* Mouse Icon Graphic */}
                    <g transform="translate(60, 20)">
                      {/* Body */}
                      <rect x="15" y="10" width="50" height="90" rx="25" stroke="#4f46e5" strokeWidth="3" fill="#1e1b4b" />
                      {/* Middle Line */}
                      <line x1="40" y1="10" x2="40" y2="55" stroke="#4f46e5" strokeWidth="2" />
                      {/* Left Button highlighting (Active Left Click) */}
                      <path d="M40 10 V55 H15.5 C15.5 35, 25 15, 40 10 Z" fill="#10b981" fillOpacity="0.4" stroke="#10b981" strokeWidth="2" />
                      {/* Wheel Icon */}
                      <rect x="37" y="25" width="6" height="18" rx="3" fill="#64748b" />
                      {/* Pointer Hand Finger clicking Left Click */}
                      <circle cx="28" cy="30" r="8" fill="#10b981" fillOpacity="0.5" />
                      <circle cx="28" cy="30" r="4" fill="#34d399" />
                      <path d="M28 30 L20 50 L30 55 Z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
                      
                      <text x="-30" y="125" fill="#34d399" fontSize="11" fontWeight="bold" fontFamily="sans-serif">Sol Tık ile Sürükleme</text>
                    </g>

                    {/* Drag Line Indicator with Glow */}
                    <path d="M160 80 Q200 60 240 80" stroke="#10b981" strokeWidth="3" strokeDasharray="6 4" />
                    <polygon points="243,80 234,74 236,84" fill="#10b981" />

                    {/* Touch / Hand Finger Icon Graphic */}
                    <g transform="translate(260, 20)">
                      {/* Mobile Screen Mock */}
                      <rect x="15" y="10" width="55" height="90" rx="8" stroke="#4f46e5" strokeWidth="2.5" fill="#1e1b4b" />
                      {/* Inner target dot */}
                      <circle cx="42.5" cy="55" r="10" fill="#10b981" fillOpacity="0.2" />
                      <circle cx="42.5" cy="55" r="4" fill="#10b981" />
                      {/* Hand Finger pointer */}
                      <path d="M42.5 55 L35 75 L45 80 Z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.5" />
                      <text x="-15" y="125" fill="#94a3b8" fontSize="11" fontWeight="bold" fontFamily="sans-serif">Dokunmatik Sürükleme</text>
                    </g>
                  </svg>
                </div>

                {/* Bullet details */}
                <div className="space-y-2.5 text-left">
                  <div className="flex items-start space-x-3 bg-slate-900/40 p-3 rounded-xl border border-slate-800/40">
                    <div className="w-6 h-6 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 font-mono text-xs font-bold">1</div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      <strong className="text-white">Sol Tık ile Sürükleme:</strong> Bilgisayarda blokları farenizin <strong className="text-emerald-400">Sol Tuşuna (Sol Tık)</strong> basılı tutarak sürükleyip tahtaya bırakabilirsiniz. Mobil ve tablette standart dokunmatik sürükleme geçerlidir.
                    </p>
                  </div>

                  <div className="flex items-start space-x-3 bg-slate-900/40 p-3 rounded-xl border border-slate-800/40">
                    <div className="w-6 h-6 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0 font-mono text-xs font-bold">2</div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      <strong className="text-white">Güvenli Sınır Koruması:</strong> Bloklar hareket ettirilirken oyun çerçevesinin dışına kaçmaz. Blokları rahatça kontrol edebilirsiniz.
                    </p>
                  </div>

                  <div className="flex items-start space-x-3 bg-slate-900/40 p-3 rounded-xl border border-slate-800/40">
                    <div className="w-6 h-6 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0 font-mono text-xs font-bold">3</div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      <strong className="text-white">Önizleme ve Gizlenme:</strong> Blok sürüklenirken alt paneldeki yuvasında gizlenir. Tahta üzerinde geçerli bir konuma geldiğinde hedef hücrelerde bloğun 3D yerleşim önizlemesi ve tamamlanacak satır/sütunların parlaması belirir.
                    </p>
                  </div>

                  <div className="flex items-start space-x-3 bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20">
                    <div className="w-6 h-6 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 font-mono text-xs font-bold">4</div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      <strong className="text-emerald-400">Patlama Kuralları:</strong> Bir <strong className="text-emerald-400">satır</strong> veya <strong className="text-emerald-400">sütun</strong> tamamen dolduğunda patlama gerçekleşir ve puan kazanırsınız.
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <button
                id="close-controls-guide-confirm"
                onPointerDown={handleFastClick(() => {
                  audio.playClick();
                  setShowControlsGuide(false);
                  if (isFirstVisit) {
                    localStorage.setItem("cube_puzzle_first_time", "done");
                    setIsFirstVisit(false);
                    handleStartGame();
                  }
                })}
                className="w-full py-3.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 rounded-2xl text-white text-sm font-bold shadow-md active:scale-95 transition-all"
              >
                DEVAM / ANLADIM
              </button>
            </motion.div>
          )}
        </AnimatePresence>


        {/* ==================================
            7. DEVICE SELECTION MODAL
           ================================== */}
        <AnimatePresence>
          {showDeviceSelection && (
            <motion.div
              id="device-selection-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/95 backdrop-blur-md z-50 flex flex-col justify-center items-center p-6 text-center"
            >
              <motion.div
                initial={{ scale: 0.9, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                className="w-full max-w-sm glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col items-center max-h-[90vh] overflow-y-auto"
              >
                <div className="w-14 h-14 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center mb-4 animate-bounce">
                  <Smartphone className="w-7 h-7 text-indigo-400" />
                </div>

                <h2 className="text-2xl font-extrabold font-display bg-gradient-to-b from-white to-slate-300 bg-clip-text text-transparent uppercase tracking-wide">
                  Cihazınızı Seçin
                </h2>
                <p className="text-xs text-slate-400 mt-2 px-2 leading-relaxed">
                  Cihaz seçiminize göre oyunun dokunmatik sürükleme hassasiyeti ve kontrolleri otomatik olarak ayarlanacaktır.
                </p>

                <div className="flex flex-col space-y-3 w-full my-6">
                  {[
                    { id: "PHONE", label: "Telefon", desc: "Dokunmatik ekran için optimize edilmiş sürükleme.", icon: Smartphone },
                    { id: "TABLET", label: "Tablet", desc: "Dokunmatik hassasiyet & parmak rehberi.", icon: Tablet },
                    { id: "PC", label: "Bilgisayar (PC)", desc: "Sol Tık veya Orta Tekerlek sürükleme seçeneği.", icon: Monitor },
                  ].map(device => {
                    const IconComp = device.icon;
                    return (
                      <button
                        key={device.id}
                        onPointerDown={handleFastClick(() => {
                          audio.playClick();
                          setDeviceType(device.id as any);
                          localStorage.setItem("cube_puzzle_device_type", device.id);
                          setShowDeviceSelection(false);
                        })}
                        className="w-full p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-indigo-500/60 hover:bg-slate-900 flex items-center space-x-3 text-left transition-all active:scale-[0.98] group"
                      >
                        <div className="w-10 h-10 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-center text-slate-400 group-hover:text-indigo-400 transition-colors">
                          <IconComp className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <h4 className="text-sm font-bold text-white leading-snug">{device.label}</h4>
                          <p className="text-[10px] text-slate-500 leading-tight group-hover:text-slate-400 mt-0.5">{device.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ==================================
            8. GAME PAUSE OVERLAY MODAL
           ================================== */}
        <AnimatePresence>
          {isPaused && (
            <motion.div
              id="pause-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              style={{
                background:
                  "radial-gradient(ellipse 80% 65% at 50% 45%, rgba(29, 87, 216, 0.76) 0%, rgba(12, 36, 108, 0.88) 70%, rgba(7, 20, 68, 0.94) 100%)",
              }}
              className="absolute inset-0 backdrop-blur-md z-30 flex flex-col justify-center items-center p-4 sm:p-6 text-center select-none"
            >
              <motion.div
                initial={{ scale: 0.92, y: 14, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.94, y: 10, opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  background: "linear-gradient(180deg, #1b54dc 0%, #143fb4 56%, #0e2d88 100%)",
                  border: "2px solid rgba(125, 196, 255, 0.55)",
                  boxShadow:
                    "0 8px 0 #091d5e, 0 22px 46px rgba(4, 12, 42, 0.68), inset 0 2px 0 rgba(255, 255, 255, 0.42)",
                }}
                className="w-full max-w-[356px] rounded-[24px] p-5 sm:p-6 flex flex-col items-center max-h-[92vh] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden relative"
              >
                {/* Üst 3D Kabartmalı Altın Duraklat Küpü */}
                <div
                  className="w-13 h-13 sm:w-14 sm:h-14 rounded-[14px] flex items-center justify-center mb-3 relative overflow-hidden shrink-0 shadow-[0_6px_16px_rgba(8,18,58,0.45)]"
                  style={{
                    backgroundColor: "#f59e0b",
                    borderTop: "3px solid #fef08a",
                    borderLeft: "2.5px solid #fcd34d",
                    borderRight: "2.5px solid #d97706",
                    borderBottom: "3.5px solid #92400e",
                  }}
                >
                  <div
                    className="absolute inset-x-1 top-0.5 h-[24%] pointer-events-none opacity-45 rounded-t-sm"
                    style={{
                      background: "linear-gradient(180deg, rgba(255,255,255,0.7) 0%, transparent 100%)",
                    }}
                  />
                  <Pause className="relative z-10 w-6 h-6 sm:w-7 sm:h-7 text-white fill-white drop-shadow-[0_1.5px_2px_rgba(120,53,15,0.8)]" />
                </div>

                {/* 3D Başlık */}
                <div className="relative inline-block">
                  <span
                    aria-hidden="true"
                    className="block text-[25px] sm:text-[28px] font-black leading-tight tracking-tight translate-y-[2px]"
                    style={{
                      fontFamily: "'Nunito', 'Inter', sans-serif",
                      color: "#092169",
                      textShadow: "0 3px 8px rgba(4, 12, 46, 0.55)",
                    }}
                  >
                    OYUN DURAKLATILDI
                  </span>
                  <h2
                    className="absolute inset-0 text-[25px] sm:text-[28px] font-black leading-tight tracking-tight"
                    style={{
                      fontFamily: "'Nunito', 'Inter', sans-serif",
                      background: "linear-gradient(180deg, #ffffff 0%, #e0f2fe 65%, #bae6fd 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    OYUN DURAKLATILDI
                  </h2>
                </div>

                {/* Temiz Skor & Rekor Özeti */}
                <div
                  className="flex items-center justify-center gap-2 text-xs sm:text-[13px] font-extrabold text-sky-100/95 mt-1.5 tabular-nums"
                  style={{ fontFamily: "'Nunito', 'Inter', sans-serif" }}
                >
                  <span>Skor: {displayScore.toLocaleString("tr-TR")}</span>
                  <span aria-hidden="true" className="text-sky-300/70">·</span>
                  <span className="text-amber-300">Rekor: {effectiveDisplayHighScore.toLocaleString("tr-TR")}</span>
                </div>

                <div className="flex flex-col w-full mt-5 space-y-3.5">
                  {/* Ana CTA: 3D Parlak Yeşil DEVAM ET Butonu */}
                  <button
                    id="pause-resume-btn"
                    onPointerDown={handleFastClick(togglePause)}
                    style={{
                      fontFamily: "'Nunito', 'Inter', sans-serif",
                      background: "linear-gradient(180deg, #4ed012 0%, #3bb808 55%, #2ba003 100%)",
                      border: "1.5px solid #167002",
                      boxShadow:
                        "0 4px 0 #177103, 0 8px 18px rgba(5, 22, 76, 0.42), inset 0 1.5px 0 rgba(205, 255, 145, 0.65)",
                    }}
                    className="w-full h-[50px] sm:h-[52px] rounded-[12px] text-white font-black text-[15px] sm:text-base tracking-wide flex items-center justify-center gap-2.5 relative overflow-hidden active:translate-y-[2px] transition-transform duration-100 cursor-pointer"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-[4px] left-[7px] w-[6px] h-[2.5px] -rotate-12 rounded-full bg-white/80 pointer-events-none"
                    />
                    <Play className="w-4.5 h-4.5 fill-white text-white drop-shadow-[0_1.5px_1.5px_rgba(12,72,2,0.45)]" />
                    <span className="drop-shadow-[0_1.5px_1.5px_rgba(12,72,2,0.45)]">DEVAM ET</span>
                  </button>

                  {/* Alt İkincil Aksiyonlar: 3D Turuncu YENİDEN & 3D Mavi ANA MENÜ */}
                  <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                    <button
                      id="pause-restart-btn"
                      onPointerDown={handleFastClick(() => {
                        setIsPaused(false);
                        handleStartGame(activeMission);
                      })}
                      style={{
                        fontFamily: "'Nunito', 'Inter', sans-serif",
                        background: "linear-gradient(180deg, #fca042 0%, #f98827 55%, #ef7118 100%)",
                        border: "1.5px solid #c44e06",
                        boxShadow:
                          "0 3.5px 0 #b44604, 0 6px 14px rgba(5, 22, 76, 0.36), inset 0 1.5px 0 rgba(255, 224, 178, 0.65)",
                      }}
                      className="h-[44px] rounded-[11px] text-white font-black text-[13px] tracking-wide flex items-center justify-center gap-1.5 relative overflow-hidden active:translate-y-[1.5px] transition-transform duration-100 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4 shrink-0 drop-shadow-[0_1px_1.5px_rgba(148,54,0,0.45)]" strokeWidth={2.5} />
                      <span className="drop-shadow-[0_1px_1.5px_rgba(148,54,0,0.45)] whitespace-nowrap">YENİDEN</span>
                    </button>

                    <button
                      id="pause-home-btn"
                      onPointerDown={handleFastClick(handleGoToMenu)}
                      style={{
                        fontFamily: "'Nunito', 'Inter', sans-serif",
                        background: "linear-gradient(180deg, #38bdf8 0%, #2563eb 55%, #1d4ed8 100%)",
                        border: "1.5px solid #1e40af",
                        boxShadow:
                          "0 3.5px 0 #172554, 0 6px 14px rgba(5, 22, 76, 0.36), inset 0 1.5px 0 rgba(186, 230, 253, 0.6)",
                      }}
                      className="h-[44px] rounded-[11px] text-white font-black text-[13px] tracking-wide flex items-center justify-center gap-1.5 relative overflow-hidden active:translate-y-[1.5px] transition-transform duration-100 cursor-pointer"
                    >
                      <Home className="w-4 h-4 shrink-0 drop-shadow-[0_1px_1.5px_rgba(15,23,42,0.45)]" strokeWidth={2.5} />
                      <span className="drop-shadow-[0_1px_1.5px_rgba(15,23,42,0.45)] whitespace-nowrap">ANA MENÜ</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* Telefon ve tablette yatay tutulduğunda gösterilen dikey mod zorunluluğu ekranı (bilgisayarda asla görünmez) */}
      {isTouchLandscapeBlocked && (
        <div
          id="portrait-lock-overlay"
          className="fixed inset-0 z-[99999] bg-[#06112b] flex flex-col items-center justify-center p-6 text-center select-none"
        >
          <div className="w-20 h-20 mb-5 rounded-3xl bg-sky-500/20 border-2 border-sky-400/70 flex items-center justify-center shadow-[0_0_32px_rgba(56,189,248,0.45)] animate-pulse">
            <svg viewBox="0 0 64 64" className="w-11 h-11 text-sky-300" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="20" y="10" width="24" height="44" rx="5" />
              <line x1="29" y1="47" x2="35" y2="47" />
              <path d="M10 26 C10 18 14 12 18 10" stroke="#fbbf24" />
              <polyline points="8,22 10,27 15,25" stroke="#fbbf24" />
            </svg>
          </div>
          <h2 className="text-xl font-black text-white tracking-wide mb-2">
            Cihazınızı Dikey Çevirin
          </h2>
          <p className="text-sm font-medium text-sky-100/80 max-w-[290px] leading-relaxed mb-5">
            Oyun telefon ve tabletlerde her zaman dikey ve tam ekran olarak oynanır.
          </p>
          <button
            type="button"
            onClick={enterFullscreenAndLockPortrait}
            className="px-6 py-3 rounded-2xl font-black text-sm text-white tracking-wide bg-gradient-to-b from-sky-400 to-blue-600 border-2 border-sky-200/80 shadow-[0_6px_20px_rgba(37,99,235,0.55)] active:translate-y-[1px] cursor-pointer"
          >
            Dikey ve Tam Ekran Aç
          </button>
        </div>
      )}
    </div>
  );
}
