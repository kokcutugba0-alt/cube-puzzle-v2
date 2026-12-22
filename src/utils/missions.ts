export type MissionType =
  | "SCORE"          // Belirli puana ulaş
  | "LINES"          // Belirli sayıda satır/sütun temizle
  | "COMBO"          // Belirli seviyede kombo zinciri yakala
  | "MULTI_CLEAR"    // Tek hamlede en az X satır/sütun temizle
  | "FROZEN_CLEAR"   // Belirli sayıda buz bloğu erit
  | "ALL_CLEAR"      // Tahtayı tamamen temizle (Mükemmel Temizlik)
  | "MOVES_SCORE"    // Belirli hamlede belirli skora ulaş
  | "MOVES_LINES"    // Belirli hamlede belirli satır temizle
  | "BLOCKS_PLACED"; // Belirli sayıda blok yerleştir

export type MissionTier = "EASY" | "MEDIUM" | "HARD";

export interface GameMission {
  id: number;
  title: string;
  description: string;
  type: MissionType;
  target: number;
  maxMoves?: number;
  tier: MissionTier;
  gameMode?: "CLASSIC" | "FROZEN";
  badge: string;
  xpReward: number;
}

export const GAME_MISSIONS: GameMission[] = [
  // =========================================================================
  // BÖLÜM 1: KOLAY SEVİYE (GÖREV 1 - 25)
  // Rahat, temel mekanikleri öğreten ve hızlı tamamlanan ısınma görevleri
  // =========================================================================
  { id: 1, title: "İlk Adım", description: "Tahtaya blok yerleştirerek 300 puana ulaş.", type: "SCORE", target: 300, tier: "EASY", badge: "🌱", xpReward: 100 },
  { id: 2, title: "Çizgi Ustası", description: "Toplam 2 satır veya sütun patlat.", type: "LINES", target: 2, tier: "EASY", badge: "📏", xpReward: 110 },
  { id: 3, title: "Kombo Ruhu", description: "Arka arkaya patlatma yaparak 2x kombo yap.", type: "COMBO", target: 2, tier: "EASY", badge: "⚡", xpReward: 120 },
  { id: 4, title: "İnşaatçı", description: "Tahtaya toplam 6 blok parçası yerleştir.", type: "BLOCKS_PLACED", target: 6, tier: "EASY", badge: "🧱", xpReward: 130 },
  { id: 5, title: "Çift Vuruş", description: "Tek hamlede aynı anda en az 2 satır/sütun patlat.", type: "MULTI_CLEAR", target: 2, tier: "EASY", badge: "💥", xpReward: 140 },
  { id: 6, title: "Hızlı Puan", description: "Tahtada 600 puan barajını aş.", type: "SCORE", target: 600, tier: "EASY", badge: "🎯", xpReward: 150 },
  { id: 7, title: "Dörtlü Hat", description: "Toplam 4 satır veya sütun temizle.", type: "LINES", target: 4, tier: "EASY", badge: "📐", xpReward: 160 },
  { id: 8, title: "Buz Kırıcı", description: "Buz Dünyasında toplam 2 buz bloğunu erit.", type: "FROZEN_CLEAR", target: 2, tier: "EASY", gameMode: "FROZEN", badge: "🧊", xpReward: 170 },
  { id: 9, title: "Sabırlı Hamle", description: "15 hamle dolmadan önce 500 puana ulaş.", type: "MOVES_SCORE", target: 500, maxMoves: 15, tier: "EASY", badge: "⏳", xpReward: 180 },
  { id: 10, title: "Temiz Zemin", description: "Toplam 5 satır veya sütun temizle.", type: "LINES", target: 5, tier: "EASY", badge: "✨", xpReward: 190 },
  { id: 11, title: "Üçlü Zincir", description: "Kesintisiz 3x kombo zinciri yakala.", type: "COMBO", target: 3, tier: "EASY", badge: "🔥", xpReward: 200 },
  { id: 12, title: "Blok Yığını", description: "Tahtaya toplam 10 blok yerleştir.", type: "BLOCKS_PLACED", target: 10, tier: "EASY", badge: "📦", xpReward: 210 },
  { id: 13, title: "Buz Çözücü", description: "Buz Dünyasında 3 buz hücresi temizle.", type: "FROZEN_CLEAR", target: 3, tier: "EASY", gameMode: "FROZEN", badge: "❄️", xpReward: 220 },
  { id: 14, title: "Hassas Hat", description: "12 hamle dolmadan önce 3 satır temizle.", type: "MOVES_LINES", target: 3, maxMoves: 12, tier: "EASY", badge: "🎯", xpReward: 230 },
  { id: 15, title: "Binlik Kulüp", description: "Toplam 1.000 puana ulaş.", type: "SCORE", target: 1000, tier: "EASY", badge: "⭐", xpReward: 240 },
  { id: 16, title: "İkili Patlama", description: "Tek hamlede en az 2 hat temizle.", type: "MULTI_CLEAR", target: 2, tier: "EASY", badge: "💫", xpReward: 250 },
  { id: 17, title: "Düzenli Tahta", description: "Toplam 6 hat temizle.", type: "LINES", target: 6, tier: "EASY", badge: "🧹", xpReward: 260 },
  { id: 18, title: "Buz Avcısı", description: "Buz Dünyasında 4 buz bloğunu erit.", type: "FROZEN_CLEAR", target: 4, tier: "EASY", gameMode: "FROZEN", badge: "🧊", xpReward: 270 },
  { id: 19, title: "Hamle Yönetimi", description: "14 hamle dolmadan önce 800 puan topla.", type: "MOVES_SCORE", target: 800, maxMoves: 14, tier: "EASY", badge: "⏱️", xpReward: 280 },
  { id: 20, title: "Yıldız Patlaması", description: "Toplam 1.200 puana ulaş.", type: "SCORE", target: 1200, tier: "EASY", badge: "🌟", xpReward: 290 },
  { id: 21, title: "Kusursuz Akış", description: "Kesintisiz 3x kombo gerçekleştir.", type: "COMBO", target: 3, tier: "EASY", badge: "⚡", xpReward: 300 },
  { id: 22, title: "Mimar", description: "Tahtaya toplam 14 blok yerleştir.", type: "BLOCKS_PLACED", target: 14, tier: "EASY", badge: "🏰", xpReward: 310 },
  { id: 23, title: "Sıcak Dokunuş", description: "Buz Dünyasında 5 buz hücresi temizle.", type: "FROZEN_CLEAR", target: 5, tier: "EASY", gameMode: "FROZEN", badge: "💧", xpReward: 320 },
  { id: 24, title: "Sekizli Temizlik", description: "Toplam 8 satır veya sütun temizle.", type: "LINES", target: 8, tier: "EASY", badge: "🚀", xpReward: 330 },
  { id: 25, title: "Acemilik Zirvesi", description: "1.500 puana ulaşarak kolay aşamayı tamamla!", type: "SCORE", target: 1500, tier: "EASY", badge: "🎖️", xpReward: 350 },

  // =========================================================================
  // BÖLÜM 2: ORTA SEVİYE (GÖREV 26 - 75)
  // Taktik, çoklu patlama, stratejik hamle yönetimi ve kombo serileri
  // =========================================================================
  { id: 26, title: "Orta Seviyeye Giriş", description: "Toplam 1.800 puana ulaş.", type: "SCORE", target: 1800, tier: "MEDIUM", badge: "🥈", xpReward: 400 },
  { id: 27, title: "Üçlü Darbe", description: "Tek hamlede aynı anda 3 satır/sütun temizle.", type: "MULTI_CLEAR", target: 3, tier: "MEDIUM", badge: "💣", xpReward: 420 },
  { id: 28, title: "Dörtlü Kombo", description: "Arka arkaya patlatmalarla 4x kombo zinciri yap.", type: "COMBO", target: 4, tier: "MEDIUM", badge: "🔥", xpReward: 440 },
  { id: 29, title: "Buz Fırtınası", description: "Buz Dünyasında 6 buz hücresi erit.", type: "FROZEN_CLEAR", target: 6, tier: "MEDIUM", gameMode: "FROZEN", badge: "❄️", xpReward: 460 },
  { id: 30, title: "Hızlı Bitirici", description: "12 hamle dolmadan önce 1.200 puana ulaş.", type: "MOVES_SCORE", target: 1200, maxMoves: 12, tier: "MEDIUM", badge: "⚡", xpReward: 480 },
  { id: 31, title: "On Hat Temizliği", description: "Toplam 10 satır veya sütun temizle.", type: "LINES", target: 10, tier: "MEDIUM", badge: "🧹", xpReward: 500 },
  { id: 32, title: "Blok Ustası", description: "Tahtaya toplam 20 blok yerleştir.", type: "BLOCKS_PLACED", target: 20, tier: "MEDIUM", badge: "🧱", xpReward: 520 },
  { id: 33, title: "İki Bin Puan", description: "Toplam 2.000 puana ulaş.", type: "SCORE", target: 2000, tier: "MEDIUM", badge: "🎯", xpReward: 540 },
  { id: 34, title: "Buz Parçalayıcı", description: "Buz Dünyasında 7 buz hücresi erit.", type: "FROZEN_CLEAR", target: 7, tier: "MEDIUM", gameMode: "FROZEN", badge: "🧊", xpReward: 560 },
  { id: 35, title: "Dar Alan", description: "14 hamlede en az 5 satır/sütun temizle.", type: "MOVES_LINES", target: 5, maxMoves: 14, tier: "MEDIUM", badge: "📐", xpReward: 580 },
  { id: 36, title: "Mükemmel Süpürme", description: "Tahtadaki tüm blokları patlatıp tamamen boşalt!", type: "ALL_CLEAR", target: 1, tier: "MEDIUM", badge: "✨", xpReward: 650 },
  { id: 37, title: "Güçlü Seri", description: "Kesintisiz 4x kombo zinciri kur.", type: "COMBO", target: 4, tier: "MEDIUM", badge: "⚡", xpReward: 600 },
  { id: 38, title: "Üçlü Güç", description: "Tek hamlede 3 satır/sütun birden patlat.", type: "MULTI_CLEAR", target: 3, tier: "MEDIUM", badge: "💥", xpReward: 620 },
  { id: 39, title: "Buz Kalesi", description: "Buz Dünyasında 8 buz hücresi temizle.", type: "FROZEN_CLEAR", target: 8, tier: "MEDIUM", gameMode: "FROZEN", badge: "🏰", xpReward: 640 },
  { id: 40, title: "İki Bin Beş Yüz", description: "Toplam 2.500 puana ulaş.", type: "SCORE", target: 2500, tier: "MEDIUM", badge: "🌟", xpReward: 660 },
  { id: 41, title: "On İki Hat", description: "Toplam 12 satır veya sütun patlat.", type: "LINES", target: 12, tier: "MEDIUM", badge: "📏", xpReward: 680 },
  { id: 42, title: "Zamanla Yarış", description: "15 hamle dolmadan önce 1.800 puana ulaş.", type: "MOVES_SCORE", target: 1800, maxMoves: 15, tier: "MEDIUM", badge: "⏳", xpReward: 700 },
  { id: 43, title: "Beşli Kombo", description: "Arka arkaya patlatmalarla 5x kombo zincirine ulaş.", type: "COMBO", target: 5, tier: "MEDIUM", badge: "🔥", xpReward: 750 },
  { id: 44, title: "Kutup Seferi", description: "Buz Dünyasında 9 buz hücresi erit.", type: "FROZEN_CLEAR", target: 9, tier: "MEDIUM", gameMode: "FROZEN", badge: "❄️", xpReward: 720 },
  { id: 45, title: "Blok Yağmuru", description: "Tahtaya toplam 25 blok yerleştir.", type: "BLOCKS_PLACED", target: 25, tier: "MEDIUM", badge: "📦", xpReward: 740 },
  { id: 46, title: "Üç Bin Puan", description: "Toplam 3.000 puana ulaş.", type: "SCORE", target: 3000, tier: "MEDIUM", badge: "🚀", xpReward: 760 },
  { id: 47, title: "Hedefli Temizlik", description: "16 hamlede 7 hat temizle.", type: "MOVES_LINES", target: 7, maxMoves: 16, tier: "MEDIUM", badge: "🎯", xpReward: 780 },
  { id: 48, title: "Dev Patlama", description: "Tek hamlede en az 3 satır/sütun temizle.", type: "MULTI_CLEAR", target: 3, tier: "MEDIUM", badge: "💣", xpReward: 800 },
  { id: 49, title: "Buz Muhafızı", description: "Buz Dünyasında 10 buz hücresi temizle.", type: "FROZEN_CLEAR", target: 10, tier: "MEDIUM", gameMode: "FROZEN", badge: "🛡️", xpReward: 820 },
  { id: 50, title: "Yarı Yol Zirvesi", description: "3.500 puana ulaşarak orta seviyenin ortasını geç!", type: "SCORE", target: 3500, tier: "MEDIUM", badge: "🏆", xpReward: 900 },
  { id: 51, title: "On Dört Hat", description: "Toplam 14 satır veya sütun temizle.", type: "LINES", target: 14, tier: "MEDIUM", badge: "🧹", xpReward: 840 },
  { id: 52, title: "Ritim Ustası", description: "Kesintisiz 5x kombo zincirini koru.", type: "COMBO", target: 5, tier: "MEDIUM", badge: "🎵", xpReward: 850 },
  { id: 53, title: "Ekonomik Hamle", description: "14 hamle dolmadan önce 2.000 puan topla.", type: "MOVES_SCORE", target: 2000, maxMoves: 14, tier: "MEDIUM", badge: "⏱️", xpReward: 860 },
  { id: 54, title: "Buz Kıran", description: "Buz Dünyasında 11 buz hücresi erit.", type: "FROZEN_CLEAR", target: 11, tier: "MEDIUM", gameMode: "FROZEN", badge: "🧊", xpReward: 870 },
  { id: 55, title: "Otuz Blok", description: "Tahtaya toplam 30 blok parçası yerleştir.", type: "BLOCKS_PLACED", target: 30, tier: "MEDIUM", badge: "🧱", xpReward: 880 },
  { id: 56, title: "Dört Bin Puan", description: "Toplam 4.000 puana ulaş.", type: "SCORE", target: 4000, tier: "MEDIUM", badge: "🌟", xpReward: 900 },
  { id: 57, title: "Üçlü Sürpriz", description: "Tek hamlede aynı anda 3 hat patlat.", type: "MULTI_CLEAR", target: 3, tier: "MEDIUM", badge: "💥", xpReward: 910 },
  { id: 58, title: "On Altı Hat", description: "Toplam 16 satır veya sütun temizle.", type: "LINES", target: 16, tier: "MEDIUM", badge: "📐", xpReward: 920 },
  { id: 59, title: "Buz Cehennemi", description: "Buz Dünyasında 12 buz hücresi temizle.", type: "FROZEN_CLEAR", target: 12, tier: "MEDIUM", gameMode: "FROZEN", badge: "🔥", xpReward: 930 },
  { id: 60, title: "Beşli Seri", description: "Kesintisiz 5x kombo zinciri oluştur.", type: "COMBO", target: 5, tier: "MEDIUM", badge: "⚡", xpReward: 950 },
  { id: 61, title: "Keskin Nişancı", description: "18 hamlede en az 8 hat temizle.", type: "MOVES_LINES", target: 8, maxMoves: 18, tier: "MEDIUM", badge: "🎯", xpReward: 960 },
  { id: 62, title: "Dört Bin Beş Yüz", description: "Toplam 4.500 puana ulaş.", type: "SCORE", target: 4500, tier: "MEDIUM", badge: "⭐", xpReward: 980 },
  { id: 63, title: "Buz Heykeltıraşı", description: "Buz Dünyasında 13 buz hücresi erit.", type: "FROZEN_CLEAR", target: 13, tier: "MEDIUM", gameMode: "FROZEN", badge: "❄️", xpReward: 1000 },
  { id: 64, title: "Tahta Temizliği", description: "Tahtadaki tüm blokları temizle (All Clear).", type: "ALL_CLEAR", target: 1, tier: "MEDIUM", badge: "✨", xpReward: 1100 },
  { id: 65, title: "Otuz Beş Blok", description: "Tahtaya toplam 35 blok yerleştir.", type: "BLOCKS_PLACED", target: 35, tier: "MEDIUM", badge: "📦", xpReward: 1020 },
  { id: 66, title: "On Sekiz Hat", description: "Toplam 18 satır veya sütun temizle.", type: "LINES", target: 18, tier: "MEDIUM", badge: "🚀", xpReward: 1040 },
  { id: 67, title: "Hızlı Akın", description: "15 hamle dolmadan önce 2.400 puana ulaş.", type: "MOVES_SCORE", target: 2400, maxMoves: 15, tier: "MEDIUM", badge: "⏳", xpReward: 1060 },
  { id: 68, title: "Buz Krallığı", description: "Buz Dünyasında 14 buz hücresi temizle.", type: "FROZEN_CLEAR", target: 14, tier: "MEDIUM", gameMode: "FROZEN", badge: "👑", xpReward: 1080 },
  { id: 69, title: "Beşli Kombo Eşiği", description: "Muhteşem bir 5x kombo zinciri kur.", type: "COMBO", target: 5, tier: "MEDIUM", badge: "🔥", xpReward: 1100 },
  { id: 70, title: "Beş Bin Puan", description: "Toplam 5.000 puan eşiğini geç.", type: "SCORE", target: 5000, tier: "MEDIUM", badge: "🎖️", xpReward: 1150 },
  { id: 71, title: "Yirmi Hat Temizliği", description: "Toplam 20 satır veya sütun patlat.", type: "LINES", target: 20, tier: "MEDIUM", badge: "🧹", xpReward: 1160 },
  { id: 72, title: "Buz Fatihi", description: "Buz Dünyasında 15 buz hücresi erit.", type: "FROZEN_CLEAR", target: 15, tier: "MEDIUM", gameMode: "FROZEN", badge: "🧊", xpReward: 1180 },
  { id: 73, title: "Kırk Blok", description: "Tahtaya toplam 40 blok parçası yerleştir.", type: "BLOCKS_PLACED", target: 40, tier: "MEDIUM", badge: "🏰", xpReward: 1200 },
  { id: 74, title: "Taktik Ustası", description: "18 hamle içinde 9 hat temizle.", type: "MOVES_LINES", target: 9, maxMoves: 18, tier: "MEDIUM", badge: "🎯", xpReward: 1220 },
  { id: 75, title: "Orta Aşama Finali", description: "5.500 puana ulaşarak Zor Seviye kapılarını aç!", type: "SCORE", target: 5500, tier: "MEDIUM", badge: "🏆", xpReward: 1300 },

  // =========================================================================
  // BÖLÜM 3: ZOR SEVİYE (GÖREV 76 - 100)
  // Usta oyuncular için yüksek kombo, dar hamle, derin tahta kontrolü
  // =========================================================================
  { id: 76, title: "Zorlu Başlangıç", description: "Toplam 6.000 puana ulaş.", type: "SCORE", target: 6000, tier: "HARD", badge: "⚔️", xpReward: 1400 },
  { id: 77, title: "Beşli Usta Zincir", description: "Kesintisiz 5x kombo zinciri gerçekleştir!", type: "COMBO", target: 5, tier: "HARD", badge: "⚡", xpReward: 1500 },
  { id: 78, title: "Üçlü Dev Darbe", description: "Tek hamlede aynı anda en az 3 hat temizle.", type: "MULTI_CLEAR", target: 3, tier: "HARD", badge: "💥", xpReward: 1450 },
  { id: 79, title: "Buz Gladyatörü", description: "Buz Dünyasında 16 buz bloğunu erit.", type: "FROZEN_CLEAR", target: 16, tier: "HARD", gameMode: "FROZEN", badge: "❄️", xpReward: 1500 },
  { id: 80, title: "Çelik İrade", description: "15 hamle dolmadan önce 2.500 puana ulaş!", type: "MOVES_SCORE", target: 2500, maxMoves: 15, tier: "HARD", badge: "⏱️", xpReward: 1550 },
  { id: 81, title: "Yirmi Hat", description: "Toplam 20 satır veya sütun temizle.", type: "LINES", target: 20, tier: "HARD", badge: "📐", xpReward: 1600 },
  { id: 82, title: "Kırk Beş Blok", description: "Tahtaya toplam 45 blok parçası yerleştir.", type: "BLOCKS_PLACED", target: 45, tier: "HARD", badge: "🧱", xpReward: 1650 },
  { id: 83, title: "Altı Bin Beş Yüz", description: "Toplam 6.500 puan sınırını aş.", type: "SCORE", target: 6500, tier: "HARD", badge: "🌟", xpReward: 1700 },
  { id: 84, title: "Buz Kıyameti", description: "Buz Dünyasında 17 buz hücresi temizle.", type: "FROZEN_CLEAR", target: 17, tier: "HARD", gameMode: "FROZEN", badge: "🧊", xpReward: 1750 },
  { id: 85, title: "Dar Boğaz", description: "18 hamlede en az 10 satır/sütun temizle.", type: "MOVES_LINES", target: 10, maxMoves: 18, tier: "HARD", badge: "🎯", xpReward: 1800 },
  { id: 86, title: "Kesintisiz Seri", description: "Güzel bir 5x kombo zinciri oluştur!", type: "COMBO", target: 5, tier: "HARD", badge: "🔥", xpReward: 2000 },
  { id: 87, title: "Üçlü Büyük Patlama", description: "Tek bir hamlede 3 veya daha fazla hat patlat.", type: "MULTI_CLEAR", target: 3, tier: "HARD", badge: "💣", xpReward: 1900 },
  { id: 88, title: "Yedi Bin Puan", description: "Toplam 7.000 puana ulaş.", type: "SCORE", target: 7000, tier: "HARD", badge: "🚀", xpReward: 1950 },
  { id: 89, title: "Kutup Hükümdarı", description: "Buz Dünyasında 18 buz bloğunu yok et.", type: "FROZEN_CLEAR", target: 18, tier: "HARD", gameMode: "FROZEN", badge: "👑", xpReward: 2100 },
  { id: 90, title: "Usta Süpürme", description: "Tahtadaki tüm blokları tamamen sıfırla (All Clear)!", type: "ALL_CLEAR", target: 1, tier: "HARD", badge: "✨", xpReward: 2500 },
  { id: 91, title: "Yirmi Beş Hat", description: "Toplam 25 satır veya sütun temizle.", type: "LINES", target: 25, tier: "HARD", badge: "🧹", xpReward: 2200 },
  { id: 92, title: "Elli Blok", description: "Tahtaya toplam 50 blok yerleştir.", type: "BLOCKS_PLACED", target: 50, tier: "HARD", badge: "🏰", xpReward: 2250 },
  { id: 93, title: "Sekiz Bin Puan", description: "Toplam 8.000 puana ulaş.", type: "SCORE", target: 8000, tier: "HARD", badge: "⭐", xpReward: 2300 },
  { id: 94, title: "Kritik Sınır", description: "16 hamle dolmadan önce 2.800 puana ulaş!", type: "MOVES_SCORE", target: 2800, maxMoves: 16, tier: "HARD", badge: "⏳", xpReward: 2400 },
  { id: 95, title: "Buz İmparatorluğu", description: "Buz Dünyasında 19 buz hücresi erit.", type: "FROZEN_CLEAR", target: 19, tier: "HARD", gameMode: "FROZEN", badge: "❄️", xpReward: 2600 },
  { id: 96, title: "Dokuz Bin Puan Kulübü", description: "Toplam 9.000 puana ulaşarak ligi tamamla!", type: "SCORE", target: 9000, tier: "HARD", badge: "🎖️", xpReward: 2800 },
  { id: 97, title: "Beşli Kombo Zirvesi", description: "Efsanelere layık kesintisiz 5x kombo zinciri yap!", type: "COMBO", target: 5, tier: "HARD", badge: "⚡", xpReward: 3200 },
  { id: 98, title: "Yirmi Sekiz Hat", description: "Toplam 28 satır veya sütun patlat.", type: "LINES", target: 28, tier: "HARD", badge: "📏", xpReward: 3000 },
  { id: 99, title: "Buzun Efendisi", description: "Buz Dünyasında 20 buz hücresi temizle.", type: "FROZEN_CLEAR", target: 20, tier: "HARD", gameMode: "FROZEN", badge: "🧊", xpReward: 3500 },
  { id: 100, title: "KOZMİK EFSANE", description: "Nihai Meydan Okuma: 10.000 puan kazan ve oyunun zirvesine taht kur!", type: "SCORE", target: 10000, tier: "HARD", badge: "👑", xpReward: 5000 },
];

const STORAGE_KEY_UNLOCKED = "cube_puzzle_mission_unlocked_id";
const STORAGE_KEY_COMPLETED = "cube_puzzle_mission_completed_ids";

export function getUnlockedMissionId(): number {
  try {
    const val = localStorage.getItem(STORAGE_KEY_UNLOCKED);
    if (!val) return 1;
    const num = parseInt(val, 10);
    return isNaN(num) || num < 1 ? 1 : Math.min(num, 100);
  } catch {
    return 1;
  }
}

export function setUnlockedMissionId(id: number): void {
  try {
    localStorage.setItem(STORAGE_KEY_UNLOCKED, Math.min(id, 100).toString());
  } catch {}
}

export function getCompletedMissionIds(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_COMPLETED);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function markMissionCompleted(id: number): { nextUnlocked: number; completedCount: number } {
  try {
    const completed = new Set(getCompletedMissionIds());
    completed.add(id);
    localStorage.setItem(STORAGE_KEY_COMPLETED, JSON.stringify(Array.from(completed)));

    const currentUnlocked = getUnlockedMissionId();
    let nextUnlocked = currentUnlocked;
    if (id >= currentUnlocked && id < 100) {
      nextUnlocked = id + 1;
      setUnlockedMissionId(nextUnlocked);
    }
    return { nextUnlocked, completedCount: completed.size };
  } catch {
    return { nextUnlocked: Math.min(id + 1, 100), completedCount: 1 };
  }
}
