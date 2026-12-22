import { BlockShape } from "../types";

export interface PuzzleLevel {
  id: number;
  title: string;
  description: string;
  targetScore?: number;
  clearBoard?: boolean;
  linesToClear?: number;
  movesLimit: number;
  initialBoard: (string | null)[][];
}

// Beautiful initial boards for puzzle levels
const createEmptyBoard = () => Array(8).fill(null).map(() => Array(8).fill(null));

const createLevel2Board = () => {
  const board = createEmptyBoard();
  // Scatter a few single blocks to be cleared
  board[2][2] = "#3b66cf"; // Zengin Lacivert
  board[2][5] = "#26c25e"; // Zengin Yeşil
  board[5][2] = "#ffc719"; // Parlak Sarı
  board[5][5] = "#ff8eaf"; // Açık Pembe
  return board;
};

const createLevel3Board = () => {
  const board = createEmptyBoard();
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      board[r][c] = "#3b66cf";
      board[r][c + 6] = "#3b66cf";
      board[r + 6][c] = "#3b66cf";
      board[r + 6][c + 6] = "#3b66cf";
    }
  }
  return board;
};

const createLevel3BoardFixed = () => {
  const board = createEmptyBoard();
  // Corner structures to encourage corners 4x4 matches
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      board[r][c] = "#3b66cf";
      board[r][c + 6] = "#3b66cf";
      board[r + 6][c] = "#3b66cf";
      board[r + 6][c + 6] = "#3b66cf";
    }
  }
  return board;
};

const createLevel4Board = () => {
  const board = createEmptyBoard();
  // Three rows with 7 out of 8 blocks filled, so the player can clear them easily in 1-2 moves
  for (let c = 0; c < 7; c++) {
    board[1][c] = "#26c25e"; // Zengin Yeşil
    board[3][c + 1] = "#ff8eaf"; // Açık Pembe
    board[5][c] = "#ff841f"; // Canlı Turuncu
  }
  return board;
};

const createLevel5Board = () => {
  const board = createEmptyBoard();
  // Cross pattern in the center
  for (let i = 1; i < 7; i++) {
    board[3][i] = "#9c4eed"; // Zengin Mor
    board[i][3] = "#9c4eed";
  }
  return board;
};

const createLevel6Board = () => {
  const board = createEmptyBoard();
  // Smiley face pattern!
  board[2][2] = "#ff8eaf";
  board[2][5] = "#ff8eaf";
  board[4][1] = "#ff8eaf";
  board[5][2] = "#ff8eaf";
  board[5][3] = "#ff8eaf";
  board[5][4] = "#ff8eaf";
  board[5][5] = "#ff8eaf";
  board[4][6] = "#ff8eaf";
  return board;
};

const createLevel7Board = () => {
  const board = createEmptyBoard();
  // Concentric partial square
  for (let i = 2; i < 6; i++) {
    board[2][i] = "#3b66cf";
    board[5][i] = "#3b66cf";
    board[i][2] = "#3b66cf";
    board[i][5] = "#3b66cf";
  }
  return board;
};

const createLevel8Board = () => {
  const board = createEmptyBoard();
  // Checkerboard pattern in the center
  for (let r = 2; r < 6; r++) {
    for (let c = 2; c < 6; c++) {
      if ((r + c) % 2 === 0) {
        board[r][c] = "#ff841f"; // Canlı Turuncu
      }
    }
  }
  return board;
};

const createLevel9Board = () => {
  const board = createEmptyBoard();
  // Diagonal lines
  for (let i = 0; i < 8; i++) {
    board[i][i] = "#26c25e";
    board[i][7 - i] = "#26c25e";
  }
  return board;
};

const createLevel10Board = () => {
  const board = createEmptyBoard();
  // Dense spiral structure
  for (let c = 0; c < 8; c++) board[0][c] = "#9c4eed";
  for (let r = 1; r < 8; r++) board[r][7] = "#9c4eed";
  for (let c = 0; c < 7; c++) board[7][c] = "#9c4eed";
  for (let r = 2; r < 7; r++) board[r][0] = "#9c4eed";
  return board;
};

export const PUZZLE_LEVELS: PuzzleLevel[] = [
  {
    id: 1,
    title: "Seviye 1: Isınma",
    description: "Boş bir tahtada başlayarak 25 hamle içinde 100 puan kazan.",
    targetScore: 100,
    movesLimit: 25,
    initialBoard: createEmptyBoard(),
  },
  {
    id: 2,
    title: "Seviye 2: İlk Temizlik",
    description: "Yerleşik blokları kullanarak 20 hamle içinde en az 1 satır veya sütun temizle.",
    linesToClear: 1,
    movesLimit: 20,
    initialBoard: createLevel2Board(),
  },
  {
    id: 3,
    title: "Seviye 3: Köşe Kapmaca",
    description: "Zorlu köşeleri aşarak 20 hamle içinde 180 puan kazan.",
    targetScore: 180,
    movesLimit: 20,
    initialBoard: createLevel3BoardFixed(),
  },
  {
    id: 4,
    title: "Seviye 4: Seri Temizlik",
    description: "25 hamle içinde en az 2 satır veya sütun temizle.",
    linesToClear: 2,
    movesLimit: 25,
    initialBoard: createLevel4Board(),
  },
  {
    id: 5,
    title: "Seviye 5: Merkez Artı",
    description: "Merkez engeli aşarak 25 hamle içinde 250 puan kazan.",
    targetScore: 250,
    movesLimit: 25,
    initialBoard: createLevel5Board(),
  },
  {
    id: 6,
    title: "Seviye 6: Gülen Yüz",
    description: "Gülen yüz desenini bozarak 25 hamle içinde en az 3 satır veya sütun temizle.",
    linesToClear: 3,
    movesLimit: 25,
    initialBoard: createLevel6Board(),
  },
  {
    id: 7,
    title: "Seviye 7: Çerçeve Temizliği",
    description: "Çerçeveleri temizleyerek 25 hamle içinde 350 puan kazan.",
    targetScore: 350,
    movesLimit: 25,
    initialBoard: createLevel7Board(),
  },
  {
    id: 8,
    title: "Seviye 8: Satır Ustalığı",
    description: "Desenleri çözüp 25 hamle içinde en az 3 satır veya sütun temizle.",
    linesToClear: 3,
    movesLimit: 25,
    initialBoard: createLevel8Board(),
  },
  {
    id: 9,
    title: "Seviye 9: Çapraz Savaşlar",
    description: "Çaprazları temizleyerek 25 hamle içinde 400 puan kazan.",
    targetScore: 400,
    movesLimit: 25,
    initialBoard: createLevel9Board(),
  },
  {
    id: 10,
    title: "Seviye 10: Büyük Final",
    description: "Sarmal engeli aşarak 30 hamle içinde 500 puan kazan.",
    targetScore: 500,
    movesLimit: 30,
    initialBoard: createLevel10Board(),
  },
];
