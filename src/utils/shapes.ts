import { BlockShape } from "../types";

// Helper to generate a random ID
const generateId = () => Math.random().toString(36).substring(2, 9);

export const SHAPE_FAMILIES = [
  {
    name: "Dot",
    variants: [
      {
        matrix: [[1]],
        color: "#46d97a", // Açık Yeşil
      }
    ]
  },
  {
    name: "Domino",
    variants: [
      {
        matrix: [[1, 1]],
        color: "#ffd747", // Açık Sarı
      },
      {
        matrix: [
          [1],
          [1]
        ],
        color: "#ffd747", // Açık Sarı
      }
    ]
  },
  {
    name: "Line3",
    variants: [
      {
        matrix: [[1, 1, 1]],
        color: "#4f78d8", // Açık Lacivert
      },
      {
        matrix: [
          [1],
          [1],
          [1]
        ],
        color: "#4f78d8", // Açık Lacivert
      }
    ]
  },
  {
    name: "Bar4",
    variants: [
      {
        matrix: [[1, 1, 1, 1]],
        color: "#ff8500", // Canlı Turuncu
      },
      {
        matrix: [
          [1],
          [1],
          [1],
          [1]
        ],
        color: "#ff8500", // Canlı Turuncu
      },
      {
        matrix: [[1, 1, 1, 1]],
        color: "#2f7eff", // Canlı Mavi
      },
      {
        matrix: [
          [1],
          [1],
          [1],
          [1]
        ],
        color: "#2f7eff", // Canlı Mavi
      },
      {
        matrix: [[1, 1, 1, 1]],
        color: "#d81e28", // Canlı Kırmızı
      },
      {
        matrix: [
          [1],
          [1],
          [1],
          [1]
        ],
        color: "#d81e28", // Canlı Kırmızı
      },
      {
        matrix: [[1, 1, 1, 1]],
        color: "#22c55e", // Canlı Yeşil
      },
      {
        matrix: [
          [1],
          [1],
          [1],
          [1]
        ],
        color: "#22c55e", // Canlı Yeşil
      },
      {
        matrix: [[1, 1, 1, 1]],
        color: "#ffc700", // Canlı Sarı
      },
      {
        matrix: [
          [1],
          [1],
          [1],
          [1]
        ],
        color: "#ffc700", // Canlı Sarı
      },
      {
        matrix: [[1, 1, 1, 1]],
        color: "#00c5d6", // Turkuaz
      },
      {
        matrix: [
          [1],
          [1],
          [1],
          [1]
        ],
        color: "#00c5d6", // Turkuaz
      }
    ]
  },
  {
    name: "Bar5",
    variants: [
      {
        matrix: [[1, 1, 1, 1, 1]],
        color: "#ff8500", // Canlı Turuncu
      },
      {
        matrix: [
          [1],
          [1],
          [1],
          [1],
          [1]
        ],
        color: "#ff8500", // Canlı Turuncu
      },
      {
        matrix: [[1, 1, 1, 1, 1]],
        color: "#2f7eff", // Canlı Mavi
      },
      {
        matrix: [
          [1],
          [1],
          [1],
          [1],
          [1]
        ],
        color: "#2f7eff", // Canlı Mavi
      },
      {
        matrix: [[1, 1, 1, 1, 1]],
        color: "#d81e28", // Canlı Kırmızı
      },
      {
        matrix: [
          [1],
          [1],
          [1],
          [1],
          [1]
        ],
        color: "#d81e28", // Canlı Kırmızı
      },
      {
        matrix: [[1, 1, 1, 1, 1]],
        color: "#22c55e", // Canlı Yeşil
      },
      {
        matrix: [
          [1],
          [1],
          [1],
          [1],
          [1]
        ],
        color: "#22c55e", // Canlı Yeşil
      },
      {
        matrix: [[1, 1, 1, 1, 1]],
        color: "#ffc700", // Canlı Sarı
      },
      {
        matrix: [
          [1],
          [1],
          [1],
          [1],
          [1]
        ],
        color: "#ffc700", // Canlı Sarı
      },
      {
        matrix: [[1, 1, 1, 1, 1]],
        color: "#00c5d6", // Turkuaz
      },
      {
        matrix: [
          [1],
          [1],
          [1],
          [1],
          [1]
        ],
        color: "#00c5d6", // Turkuaz
      },
      {
        matrix: [[1, 1, 1, 1, 1]],
        color: "#a855f7", // Canlı Mor
      },
      {
        matrix: [
          [1],
          [1],
          [1],
          [1],
          [1]
        ],
        color: "#a855f7", // Canlı Mor
      }
    ]
  },
  {
    name: "Square",
    variants: [
      {
        matrix: [
          [1, 1],
          [1, 1]
        ],
        color: "#ffa24c", // Açık Turuncu
      },
      {
        matrix: [
          [1, 1],
          [1, 1]
        ],
        color: "#ffd747", // Canlı Sarı
      },
      {
        matrix: [
          [1, 1],
          [1, 1]
        ],
        color: "#00c5d6", // Turkuaz
      },
      {
        matrix: [
          [1, 1],
          [1, 1]
        ],
        color: "#46d97a", // Canlı Yeşil
      },
      {
        matrix: [
          [1, 1],
          [1, 1]
        ],
        color: "#2f7eff", // Canlı Mavi
      },
      {
        matrix: [
          [1, 1],
          [1, 1]
        ],
        color: "#d81e28", // Canlı Kırmızı
      }
    ]
  },
  {
    name: "SmallL",
    variants: [
      {
        matrix: [
          [1, 0],
          [1, 1]
        ],
        color: "#ff8500", // Canlı Turuncu
      },
      {
        matrix: [
          [0, 1],
          [1, 1]
        ],
        color: "#ff8500", // Canlı Turuncu
      },
      {
        matrix: [
          [1, 1],
          [1, 0]
        ],
        color: "#ff8500", // Canlı Turuncu
      },
      {
        matrix: [
          [1, 1],
          [0, 1]
        ],
        color: "#ff8500", // Canlı Turuncu
      }
    ]
  },
  {
    name: "MediumL",
    variants: [
      // Standard L-shape 4 cells
      {
        matrix: [
          [1, 0],
          [1, 0],
          [1, 1]
        ],
        color: "#d81e28", // Canlı Kırmızı
      },
      {
        matrix: [
          [1, 1, 1],
          [1, 0, 0]
        ],
        color: "#d81e28", // Canlı Kırmızı
      },
      {
        matrix: [
          [1, 1],
          [0, 1],
          [0, 1]
        ],
        color: "#d81e28", // Canlı Kırmızı
      },
      {
        matrix: [
          [0, 0, 1],
          [1, 1, 1]
        ],
        color: "#d81e28", // Canlı Kırmızı
      },
      // Standard J-shape (Mirror L) 4 cells
      {
        matrix: [
          [0, 1],
          [0, 1],
          [1, 1]
        ],
        color: "#d81e28", // Canlı Kırmızı
      },
      {
        matrix: [
          [1, 0, 0],
          [1, 1, 1]
        ],
        color: "#d81e28", // Canlı Kırmızı
      },
      {
        matrix: [
          [1, 1],
          [1, 0],
          [1, 0]
        ],
        color: "#d81e28", // Canlı Kırmızı
      },
      {
        matrix: [
          [1, 1, 1],
          [0, 0, 1]
        ],
        color: "#d81e28", // Canlı Kırmızı
      }
    ]
  },
  {
    name: "T_Shape",
    variants: [
      {
        matrix: [
          [1, 1, 1],
          [0, 1, 0]
        ],
        color: "#b574ff", // Açık Mor
      },
      {
        matrix: [
          [0, 1, 0],
          [1, 1, 1]
        ],
        color: "#b574ff", // Açık Mor
      },
      {
        matrix: [
          [1, 0],
          [1, 1],
          [1, 0]
        ],
        color: "#b574ff", // Açık Mor
      },
      {
        matrix: [
          [0, 1],
          [1, 1],
          [0, 1]
        ],
        color: "#b574ff", // Açık Mor
      }
    ]
  },
  {
    name: "Z_Shape",
    variants: [
      {
        matrix: [
          [1, 1, 0],
          [0, 1, 1]
        ],
        color: "#4f78d8", // Açık Lacivert
      },
      {
        matrix: [
          [0, 1],
          [1, 1],
          [1, 0]
        ],
        color: "#4f78d8", // Açık Lacivert
      }
    ]
  },
  {
    name: "S_Shape",
    variants: [
      {
        matrix: [
          [0, 1, 1],
          [1, 1, 0]
        ],
        color: "#46d97a", // Açık Yeşil
      },
      {
        matrix: [
          [1, 0],
          [1, 1],
          [0, 1]
        ],
        color: "#46d97a", // Açık Yeşil
      }
    ]
  },
  {
    name: "Rect3x2",
    variants: [
      {
        matrix: [
          [1, 1, 1],
          [1, 1, 1]
        ],
        color: "#ffd747", // Canlı Sarı
      },
      {
        matrix: [
          [1, 1],
          [1, 1],
          [1, 1]
        ],
        color: "#ffd747", // Canlı Sarı
      },
      {
        matrix: [
          [1, 1, 1],
          [1, 1, 1]
        ],
        color: "#ff8500", // Canlı Turuncu
      },
      {
        matrix: [
          [1, 1],
          [1, 1],
          [1, 1]
        ],
        color: "#ff8500", // Canlı Turuncu
      },
      {
        matrix: [
          [1, 1, 1],
          [1, 1, 1]
        ],
        color: "#2f7eff", // Canlı Mavi
      },
      {
        matrix: [
          [1, 1],
          [1, 1],
          [1, 1]
        ],
        color: "#2f7eff", // Canlı Mavi
      },
      {
        matrix: [
          [1, 1, 1],
          [1, 1, 1]
        ],
        color: "#d81e28", // Canlı Kırmızı
      },
      {
        matrix: [
          [1, 1],
          [1, 1],
          [1, 1]
        ],
        color: "#d81e28", // Canlı Kırmızı
      },
      {
        matrix: [
          [1, 1, 1],
          [1, 1, 1]
        ],
        color: "#22c55e", // Canlı Yeşil
      },
      {
        matrix: [
          [1, 1],
          [1, 1],
          [1, 1]
        ],
        color: "#22c55e", // Canlı Yeşil
      },
      {
        matrix: [
          [1, 1, 1],
          [1, 1, 1]
        ],
        color: "#00c5d6", // Turkuaz
      },
      {
        matrix: [
          [1, 1],
          [1, 1],
          [1, 1]
        ],
        color: "#00c5d6", // Turkuaz
      },
      {
        matrix: [
          [1, 1, 1],
          [1, 1, 1]
        ],
        color: "#a855f7", // Canlı Mor
      },
      {
        matrix: [
          [1, 1],
          [1, 1],
          [1, 1]
        ],
        color: "#a855f7", // Canlı Mor
      }
    ]
  },
  {
    name: "BigSquare",
    variants: [
      {
        matrix: [
          [1, 1, 1],
          [1, 1, 1],
          [1, 1, 1]
        ],
        color: "#d81e28", // Canlı Kırmızı
      },
      {
        matrix: [
          [1, 1, 1],
          [1, 1, 1],
          [1, 1, 1]
        ],
        color: "#ffc700", // Canlı Sarı
      },
      {
        matrix: [
          [1, 1, 1],
          [1, 1, 1],
          [1, 1, 1]
        ],
        color: "#2f7eff", // Canlı Mavi
      },
      {
        matrix: [
          [1, 1, 1],
          [1, 1, 1],
          [1, 1, 1]
        ],
        color: "#ff8500", // Canlı Turuncu
      },
      {
        matrix: [
          [1, 1, 1],
          [1, 1, 1],
          [1, 1, 1]
        ],
        color: "#22c55e", // Canlı Yeşil
      },
      {
        matrix: [
          [1, 1, 1],
          [1, 1, 1],
          [1, 1, 1]
        ],
        color: "#00c5d6", // Turkuaz
      }
    ]
  }
];

export const ALL_SHAPES: Omit<BlockShape, "id">[] = SHAPE_FAMILIES.flatMap(family => family.variants);

// Track color usage history so all specified colors appear with strictly equal probability:
// Canlı Turuncu, Ten Rengi Açık Pembe, Kırmızı (#D13A40), Canlı Mavi, Canlı Turkuaz (#00c5d6), Canlı Mor, Canlı Yeşil, Canlı Sarı
export const COLOR_POOL = [
  "#ff8500", // Canlı Aydınlık Turuncu
  "#d81e28", // Canlı Kırmızı
  "#2f7eff", // Canlı Aydınlık Mavi
  "#00c5d6", // Canlı Aydınlık Turkuaz (Turquoise)
  "#a855f7", // Canlı Aydınlık Mor
  "#22c55e", // Canlı Aydınlık Yeşil
  "#ffc700", // Canlı Aydınlık Güneş Sarısı
];

let colorBag: string[] = [];

function getNextBalancedColor(): string {
  if (colorBag.length === 0) {
    // Refill the bag with every color exactly once and shuffle (Fair Bag Distribution / Tetris 7-bag equivalent for 12 colors)
    colorBag = [...COLOR_POOL].sort(() => Math.random() - 0.5);
  }
  return colorBag.pop()!;
}

// Returns 3 random shapes where all 3 blocks in the tray are guaranteed to have unique, distinct colors from each other
export function getThreeRandomShapes(): BlockShape[] {
  const shapes: BlockShape[] = [];
  const availableFamilies = [...SHAPE_FAMILIES];
  const chosenColors: string[] = [];

  for (let i = 0; i < 3; i++) {
    if (availableFamilies.length === 0) break;
    const randFamilyIdx = Math.floor(Math.random() * availableFamilies.length);
    const selectedFamily = availableFamilies.splice(randFamilyIdx, 1)[0];
    
    // Choose a random variant within the family
    const randVariantIdx = Math.floor(Math.random() * selectedFamily.variants.length);
    const selected = selectedFamily.variants[randVariantIdx];
    
    // Assign a guaranteed distinct color from the 12-color balanced palette so all 3 blocks have different colors
    // Get colors that are not yet in chosenColors
    const availableColors = COLOR_POOL.filter(c => !chosenColors.includes(c));
    let balancedColor = getNextBalancedColor();
    let attempts = 0;
    while (chosenColors.includes(balancedColor) && attempts < 30) {
      balancedColor = getNextBalancedColor();
      attempts++;
    }
    if (chosenColors.includes(balancedColor)) {
      if (availableColors.length > 0) {
        balancedColor = availableColors[Math.floor(Math.random() * availableColors.length)];
      }
    }
    chosenColors.push(balancedColor);
    
    shapes.push({
      id: generateId(),
      matrix: JSON.parse(JSON.stringify(selected.matrix)),
      color: balancedColor,
    });
  }
  
  return shapes;
}

// Check if a block can fit at position (startRow, startCol) on the board
export function canFitAt(
  shapeMatrix: number[][],
  board: (string | null)[][], // 8x8 matrix representation
  startRow: number,
  startCol: number,
  blockedCells?: Set<string>
): boolean {
  const shapeRows = shapeMatrix.length;
  const shapeCols = shapeMatrix[0].length;
  
  for (let r = 0; r < shapeRows; r++) {
    for (let c = 0; c < shapeCols; c++) {
      if (shapeMatrix[r][c] === 1) {
        const targetRow = startRow + r;
        const targetCol = startCol + c;
        
        // Check board bounds
        if (targetRow < 0 || targetRow >= 8 || targetCol < 0 || targetCol >= 8) {
          return false;
        }
        
        // Check if destination is already occupied
        if (board[targetRow][targetCol] !== null) {
          return false;
        }

        // Check if destination cell is currently blocked by active 3x8+ explosion animation
        if (blockedCells && blockedCells.has(`${targetRow},${targetCol}`)) {
          return false;
        }
      }
    }
  }
  
  return true;
}

// Checks if any of the given shapes can fit ANYWHERE on the board
export function anyShapeCanFit(
  shapes: BlockShape[],
  board: (string | null)[][]
): boolean {
  for (const shape of shapes) {
    const matrix = shape.matrix;
    const shapeRows = matrix.length;
    const shapeCols = matrix[0].length;
    
    let canFitAnywhere = false;
    
    // Iterate through all possible placement cells (8x8 board)
    for (let r = 0; r <= 8 - shapeRows; r++) {
      for (let c = 0; c <= 8 - shapeCols; c++) {
        if (canFitAt(matrix, board, r, c)) {
          canFitAnywhere = true;
          break;
        }
      }
      if (canFitAnywhere) break;
    }
    
    if (canFitAnywhere) {
      return true; // At least one shape can fit
    }
  }
  return false; // None of the shapes can fit anywhere
}

// Helper to simulate placement of a shape on a board and return the resulting board with lines cleared
function simulatePlacement(
  board: (string | null)[][],
  matrix: number[][],
  recentPlacements: { r: number; c: number }[] = []
): (string | null)[][] | null {
  const shapeRows = matrix.length;
  const shapeCols = matrix[0].length;
  let bestSimBoard: (string | null)[][] | null = null;
  let bestScore = -Infinity;

  let avgRecentR = 3.5;
  let avgRecentC = 3.5;
  const hasRecent = recentPlacements.length > 0;
  if (hasRecent) {
    avgRecentR = recentPlacements.reduce((a, b) => a + b.r, 0) / recentPlacements.length;
    avgRecentC = recentPlacements.reduce((a, b) => a + b.c, 0) / recentPlacements.length;
  }

  for (let r = 0; r <= 8 - shapeRows; r++) {
    for (let c = 0; c <= 8 - shapeCols; c++) {
      if (canFitAt(matrix, board, r, c)) {
        const simBoard: (string | null)[][] = board.map(row => [...row]);
        for (let sr = 0; sr < shapeRows; sr++) {
          for (let sc = 0; sc < shapeCols; sc++) {
            if (matrix[sr][sc] === 1) {
              simBoard[r + sr][c + sc] = "#sim";
            }
          }
        }

        // Count full rows
        let cleared = 0;
        const fullRows: number[] = [];
        for (let row = 0; row < 8; row++) {
          if (simBoard[row].every(cell => cell !== null)) {
            fullRows.push(row);
            cleared++;
          }
        }
        // Count full cols
        const fullCols: number[] = [];
        for (let col = 0; col < 8; col++) {
          let isColFull = true;
          for (let row = 0; row < 8; row++) {
            if (simBoard[row][col] === null) {
              isColFull = false;
              break;
            }
          }
          if (isColFull) {
            fullCols.push(col);
            cleared++;
          }
        }
        // Apply clear
        fullRows.forEach(row => {
          for (let col = 0; col < 8; col++) simBoard[row][col] = null;
        });
        fullCols.forEach(col => {
          for (let row = 0; row < 8; row++) simBoard[row][col] = null;
        });

        // Adjacency / Snug contacts with existing blocks
        let contacts = 0;
        for (let sr = 0; sr < shapeRows; sr++) {
          for (let sc = 0; sc < shapeCols; sc++) {
            if (matrix[sr][sc] === 1) {
              const br = r + sr;
              const bc = c + sc;
              if (br > 0 && board[br - 1][bc] !== null) contacts++;
              if (br < 7 && board[br + 1][bc] !== null) contacts++;
              if (bc > 0 && board[br][bc - 1] !== null) contacts++;
              if (bc < 7 && board[br][bc + 1] !== null) contacts++;
            }
          }
        }

        let score = cleared * 1000 + contacts * 50;
        if (hasRecent) {
          const dist = Math.abs(r + shapeRows / 2 - avgRecentR) + Math.abs(c + shapeCols / 2 - avgRecentC);
          score += Math.max(0, 300 - dist * 35);
        }

        if (score > bestScore) {
          bestScore = score;
          bestSimBoard = simBoard;
        }
      }
    }
  }

  return bestSimBoard;
}

const CHUNKY_FAMILIES = new Set(["BigSquare", "Rect3x2", "Bar5"]);
const QUIRKY_FAMILIES = new Set(["Z_Shape", "S_Shape", "T_Shape", "SmallL", "MediumL"]);

interface BoardMetrics {
  filledCount: number;
  strictHoles: number;
  trappedHoles: number;
  transitions: number;
  rowCounts: number[];
  colCounts: number[];
  isComplex: boolean;
}

function measureBoardMetrics(targetBoard: (string | null)[][]): BoardMetrics {
  const rowCounts = Array(8).fill(0);
  const colCounts = Array(8).fill(0);
  let filledCount = 0;
  let strictHoles = 0;
  let trappedHoles = 0;
  let transitions = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const filled = targetBoard[r][c] !== null;
      if (filled) {
        filledCount++;
        rowCounts[r]++;
        colCounts[c]++;
      }

      if (c < 7 && (targetBoard[r][c] !== null) !== (targetBoard[r][c + 1] !== null)) {
        transitions++;
      }
      if (r < 7 && (targetBoard[r][c] !== null) !== (targetBoard[r + 1][c] !== null)) {
        transitions++;
      }

      if (!filled) {
        let wallsOrBlocks = 0;
        if (r === 0 || targetBoard[r - 1][c] !== null) wallsOrBlocks++;
        if (r === 7 || targetBoard[r + 1][c] !== null) wallsOrBlocks++;
        if (c === 0 || targetBoard[r][c - 1] !== null) wallsOrBlocks++;
        if (c === 7 || targetBoard[r][c + 1] !== null) wallsOrBlocks++;
        if (wallsOrBlocks === 4) {
          strictHoles++;
          trappedHoles++;
        } else if (wallsOrBlocks === 3) {
          trappedHoles++;
        }
      }
    }
  }

  const isComplex =
    filledCount > 0 &&
    (strictHoles >= 1 ||
      trappedHoles >= 4 ||
      transitions >= 40 ||
      (filledCount >= 18 && transitions >= 32) ||
      filledCount >= 26);

  return { filledCount, strictHoles, trappedHoles, transitions, rowCounts, colCounts, isComplex };
}

function applyPlacementWithClear(
  targetBoard: (string | null)[][],
  matrix: number[][],
  startRow: number,
  startCol: number
): { nextBoard: (string | null)[][]; linesCleared: number; isEmpty: boolean; filledRemaining: number } {
  const sRows = matrix.length;
  const sCols = matrix[0].length;
  const nextBoard: (string | null)[][] = targetBoard.map(row => [...row]);

  for (let sr = 0; sr < sRows; sr++) {
    for (let sc = 0; sc < sCols; sc++) {
      if (matrix[sr][sc] === 1) {
        nextBoard[startRow + sr][startCol + sc] = "#sim";
      }
    }
  }

  const fullRows: number[] = [];
  for (let r = 0; r < 8; r++) {
    if (nextBoard[r].every(cell => cell !== null)) fullRows.push(r);
  }
  const fullCols: number[] = [];
  for (let c = 0; c < 8; c++) {
    let full = true;
    for (let r = 0; r < 8; r++) {
      if (nextBoard[r][c] === null) {
        full = false;
        break;
      }
    }
    if (full) fullCols.push(c);
  }
  for (const r of fullRows) {
    for (let c = 0; c < 8; c++) nextBoard[r][c] = null;
  }
  for (const c of fullCols) {
    for (let r = 0; r < 8; r++) nextBoard[r][c] = null;
  }

  let filledRemaining = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (nextBoard[r][c] !== null) filledRemaining++;
    }
  }

  return {
    nextBoard,
    linesCleared: fullRows.length + fullCols.length,
    isEmpty: filledRemaining === 0,
    filledRemaining,
  };
}

interface UniqueShapeEntry {
  familyIndex: number;
  familyName: string;
  matrix: number[][];
  matrixKey: string;
  cellSize: number;
}

const UNIQUE_SHAPE_ENTRIES: UniqueShapeEntry[] = (() => {
  const seen = new Set<string>();
  const list: UniqueShapeEntry[] = [];
  SHAPE_FAMILIES.forEach((fam, famIdx) => {
    fam.variants.forEach(variant => {
      const key = `${fam.name}:${variant.matrix.map(r => r.join("")).join("/")}`;
      if (!seen.has(key)) {
        seen.add(key);
        const cellSize = variant.matrix.reduce((sum, row) => sum + row.filter(v => v === 1).length, 0);
        list.push({
          familyIndex: famIdx,
          familyName: fam.name,
          matrix: variant.matrix,
          matrixKey: key,
          cellSize,
        });
      }
    });
  });
  return list;
})();

function buildDistinctColoredTray(variants: { matrix: number[][] }[]): BlockShape[] {
  const chosenColors: string[] = [];
  const resultShapes: BlockShape[] = [];

  for (let i = 0; i < 3; i++) {
    const variant = variants[i] || { matrix: [[1]] };
    const availableColors = COLOR_POOL.filter(c => !chosenColors.includes(c));
    let color = getNextBalancedColor();
    let attempts = 0;
    while (chosenColors.includes(color) && attempts < 30) {
      color = getNextBalancedColor();
      attempts++;
    }
    if (chosenColors.includes(color) && availableColors.length > 0) {
      color = availableColors[Math.floor(Math.random() * availableColors.length)];
    }
    chosenColors.push(color);

    resultShapes.push({
      id: generateId(),
      matrix: JSON.parse(JSON.stringify(variant.matrix)),
      color,
    });
  }

  return resultShapes;
}

// Track recently dealt starter & full tray combinations so blocks always feel fresh
let lastEmptyStarterKeys: string[] = [];
let recentTraySignatures: string[] = [];

function getTrayFamilySignature(entries: UniqueShapeEntry[]): string {
  return entries.map(e => e.familyName).sort().join("+");
}

function isDotBar4Line3Combo(entries: UniqueShapeEntry[]): boolean {
  return getTrayFamilySignature(entries) === "Bar4+Dot+Line3";
}

function recordTraySignature(entries: UniqueShapeEntry[]): void {
  const sig = getTrayFamilySignature(entries);
  recentTraySignatures = [sig, ...recentTraySignatures.filter(s => s !== sig)].slice(0, 4);
}

// Videodaki Blok Verme Mantığı:
// 1) Her 3'lü set gerçek bir sıralı patlama zinciri (slot1 -> patlat -> slot2 -> patlat -> slot3 -> patlat) olarak planlanır.
// 2) Değişik/girintili bloklar (Z, S, T, SmallL, MediumL) SADECE gerçekten bir satır/sütun patlatıyorsa
//    veya videodaki ilk mor blok gibi tahtadaki gerçek girintiye kusursuz oturuyorsa (sıfır yeni delik + yüksek temas) verilir!
// 3) Patlama zinciri kurmak için gerektiğinde aynı aileden 2 parça (örn. 3x2 + 3x2 + 3x3, 1x4 + 4x1 + 3x3, L + J + 1x5) verilebilir.
// 4) Tahta tamamen boşken (filledCount === 0) 3x3 + 3x3 + 2x3/3x2 ASLA verilmez.
// 5) Tahta karmaşıklaştığında karmaşıklık bitene kadar gereksiz büyük bloklar durdurulur; sadece boşluğa tam uyan veya patlatan parçalar verilir.
export function getSmartThreeShapes(
  board: (string | null)[][],
  comboStreak: number = 0,
  recentPlacements: { r: number; c: number }[] = []
): BlockShape[] {
  const initialMetrics = measureBoardMetrics(board);
  const { filledCount } = initialMetrics;

  // =========================================================================
  // 1) TAHTA TAMAMEN BOŞSA (filledCount === 0):
  //    3x3 + 3x3 + 2x3/3x2 ASLA verilmez; en fazla 1 büyük bloklu, temiz başlangıç üçlüsü verilir.
  // =========================================================================
  if (filledCount === 0) {
    const pick = (names: string[], used: Set<number>): UniqueShapeEntry => {
      const pool = UNIQUE_SHAPE_ENTRIES.filter(
        e => names.includes(e.familyName) && !used.has(e.familyIndex) && !lastEmptyStarterKeys.includes(e.matrixKey)
      );
      const fallback = UNIQUE_SHAPE_ENTRIES.filter(e => names.includes(e.familyName) && !used.has(e.familyIndex));
      const finalPool = pool.length > 0 ? pool : fallback.length > 0 ? fallback : UNIQUE_SHAPE_ENTRIES;
      return finalPool[Math.floor(Math.random() * finalPool.length)];
    };

    const usedFams = new Set<number>();
    const s1 = pick(["Line3", "Square", "Bar4", "Bar5", "Rect3x2", "BigSquare"], usedFams);
    usedFams.add(s1.familyIndex);
    // Empty board has no notch/gap contour, so keep starter pieces strictly clean & rectangular
    const s2 = pick(["Domino", "Line3", "Square", "Bar4", "Bar5"], usedFams);
    usedFams.add(s2.familyIndex);
    // 3. parça kesinlikle BigSquare, Rect3x2 veya girintili/değişik blok olmasın
    const s3 = pick(["Dot", "Domino", "Line3", "Square", "Bar4"], usedFams);
    usedFams.add(s3.familyIndex);

    const starter = [s1, s2, s3].sort(() => Math.random() - 0.5);
    lastEmptyStarterKeys = starter.map(x => x.matrixKey);
    recordTraySignature(starter);
    return buildDistinctColoredTray(starter);
  }

  // =========================================================================
  // 1b) TAHTA NEREDEYSE BOŞSA (1-4 dolu hücre, örn. süpürme sonrası tek blok konduğunda):
  //     Videodaki gibi 1x1 + 4x1 + 3x1 (Bar4 + Dot + Line3) döngüsünü ASLA verme!
  //     Bunun yerine her seferinde farklı, temiz ve çeşitli kombinasyonlar sun.
  // =========================================================================
  if (filledCount <= 4) {
    const cleanPools: string[][] = [
      ["Square", "Line3", "Bar4"],
      ["Rect3x2", "Domino", "Line3"],
      ["Bar5", "Square", "Domino"],
      ["BigSquare", "Line3", "Domino"],
      ["Square", "Bar5", "Line3"],
      ["Rect3x2", "Square", "Domino"],
      ["Bar4", "Square", "Bar5"],
      ["BigSquare", "Domino", "Bar4"],
      ["Square", "Line3", "Line3"],
      ["Rect3x2", "Bar4", "Dot"],
      ["Bar5", "Bar4", "Square"],
      ["Square", "Domino", "Bar5"],
      ["Rect3x2", "Line3", "Dot"],
      ["Bar4", "Bar4", "Square"],
      ["Bar5", "Domino", "Line3"],
    ];

    const pickEntryByFamily = (famName: string, usedKeys: Set<string>): UniqueShapeEntry => {
      const candidates = UNIQUE_SHAPE_ENTRIES.filter(
        e => e.familyName === famName && !usedKeys.has(e.matrixKey)
      );
      const fallback = UNIQUE_SHAPE_ENTRIES.filter(e => e.familyName === famName);
      const pool = candidates.length > 0 ? candidates : fallback.length > 0 ? fallback : UNIQUE_SHAPE_ENTRIES;
      return pool[Math.floor(Math.random() * pool.length)];
    };

    const availableTemplates = cleanPools.filter(
      tpl => !recentTraySignatures.includes([...tpl].sort().join("+"))
    );
    const poolTemplates = availableTemplates.length > 0 ? availableTemplates : cleanPools;
    const chosenTemplate = poolTemplates[Math.floor(Math.random() * poolTemplates.length)];

    const usedKeys = new Set<string>();
    const variedTray: UniqueShapeEntry[] = chosenTemplate.map(famName => {
      const entry = pickEntryByFamily(famName, usedKeys);
      usedKeys.add(entry.matrixKey);
      return entry;
    });

    // Shuffle slot order and ensure at least one piece definitely fits
    variedTray.sort(() => Math.random() - 0.5);
    const anyFits = variedTray.some(e => {
      for (let r = 0; r <= 8 - e.matrix.length; r++) {
        for (let c = 0; c <= 8 - e.matrix[0].length; c++) {
          if (canFitAt(e.matrix, board, r, c)) return true;
        }
      }
      return false;
    });
    if (!anyFits) {
      variedTray[0] = pickEntryByFamily("Domino", new Set());
    }

    recordTraySignature(variedTray);
    return buildDistinctColoredTray(variedTray);
  }

  let avgRecentR = 3.5;
  let avgRecentC = 3.5;
  const hasRecent = recentPlacements && recentPlacements.length > 0;
  const recentKeys = new Set<string>();
  if (hasRecent) {
    avgRecentR = recentPlacements.reduce((a, p) => a + p.r, 0) / recentPlacements.length;
    avgRecentC = recentPlacements.reduce((a, p) => a + p.c, 0) / recentPlacements.length;
    recentPlacements.forEach(p => recentKeys.add(`${p.r},${p.c}`));
  }

  interface EvaluatedShape {
    entry: UniqueShapeEntry;
    canFit: boolean;
    bestRow: number;
    bestCol: number;
    linesCleared: number;
    canSweepBoard: boolean;
    bestNextBoard: (string | null)[][] | null;
    snugRatio: number;
    exactHoleFill: number;
    newStrictHoles: number;
    isQuirkyExactFit: boolean; // Z/S/T/L gerçekten videodaki ilk blok gibi tam oturuyor mu?
    score: number;
    rawClearScore: number;
  }

  const evaluateOnBoard = (targetBoard: (string | null)[][], metrics: BoardMetrics): EvaluatedShape[] => {
    const out: EvaluatedShape[] = [];

    for (const entry of UNIQUE_SHAPE_ENTRIES) {
      const { matrix, familyName, cellSize } = entry;
      const sRows = matrix.length;
      const sCols = matrix[0].length;
      const isQuirky = QUIRKY_FAMILIES.has(familyName);
      const isChunky = CHUNKY_FAMILIES.has(familyName);

      let canFit = false;
      let bestRow = 0;
      let bestCol = 0;
      let bestLines = 0;
      let bestSweep = false;
      let bestNextBoard: (string | null)[][] | null = null;
      let bestSnug = 0;
      let bestHoleFill = 0;
      let bestNewStrict = 99;
      let bestIsQuirkyExactFit = false;
      let bestScore = -Infinity;
      let bestRawClearScore = -Infinity;

      for (let r = 0; r <= 8 - sRows; r++) {
        for (let c = 0; c <= 8 - sCols; c++) {
          if (!canFitAt(matrix, targetBoard, r, c)) continue;
          canFit = true;

          const res = applyPlacementWithClear(targetBoard, matrix, r, c);
          const afterM = measureBoardMetrics(res.nextBoard);

          // Komşu blok + duvar temasını ve yakın satır doldurmayı hesapla
          let blockContacts = 0;
          let totalWallsAndBlocks = 0;
          let touchesRecent = false;
          let primedLineTouch = 0;

          for (let sr = 0; sr < sRows; sr++) {
            for (let sc = 0; sc < sCols; sc++) {
              if (matrix[sr][sc] !== 1) continue;
              const br = r + sr;
              const bc = c + sc;

              if (br === 0) totalWallsAndBlocks++;
              else if (targetBoard[br - 1][bc] !== null) {
                blockContacts++;
                totalWallsAndBlocks++;
                if (recentKeys.has(`${br - 1},${bc}`)) touchesRecent = true;
              }

              if (br === 7) totalWallsAndBlocks++;
              else if (targetBoard[br + 1][bc] !== null) {
                blockContacts++;
                totalWallsAndBlocks++;
                if (recentKeys.has(`${br + 1},${bc}`)) touchesRecent = true;
              }

              if (bc === 0) totalWallsAndBlocks++;
              else if (targetBoard[br][bc - 1] !== null) {
                blockContacts++;
                totalWallsAndBlocks++;
                if (recentKeys.has(`${br},${bc - 1}`)) touchesRecent = true;
              }

              if (bc === 7) totalWallsAndBlocks++;
              else if (targetBoard[br][bc + 1] !== null) {
                blockContacts++;
                totalWallsAndBlocks++;
                if (recentKeys.has(`${br},${bc + 1}`)) touchesRecent = true;
              }

              if (metrics.rowCounts[br] >= 6) primedLineTouch += 120;
              else if (metrics.rowCounts[br] >= 4) primedLineTouch += 45;
              if (metrics.colCounts[bc] >= 6) primedLineTouch += 120;
              else if (metrics.colCounts[bc] >= 4) primedLineTouch += 45;
            }
          }

          const snugRatio = totalWallsAndBlocks / Math.max(1, cellSize);
          const strictFilled = Math.max(0, metrics.strictHoles - afterM.strictHoles);
          const trappedFilled = Math.max(0, metrics.trappedHoles - afterM.trappedHoles);
          const newStrictHoles = Math.max(0, afterM.strictHoles - metrics.strictHoles);
          const transDelta = metrics.transitions - afterM.transitions;

          // Puan: Öncelik daima TAM TAHTA SÜPÜRME > 3x8+ > 2x8 > 1x8 PATLAMA + KUSURSUZ OTURMA
          let posScore = 0;
          if (res.isEmpty && metrics.filledCount > 0) posScore += 25000;
          if (res.linesCleared >= 3) posScore += 9000 + (res.linesCleared - 3) * 2500;
          else if (res.linesCleared === 2) posScore += 5400;
          else if (res.linesCleared === 1) posScore += 3200;

          if (res.linesCleared > 0) {
            if (comboStreak > 0) posScore += 600;
            posScore += Math.max(0, 500 - res.filledRemaining * 12);
          }

          // Tam oturma / delik kapatma / düzgün kenar bonusu
          posScore += strictFilled * 750;
          posScore += trappedFilled * 320;
          posScore += blockContacts * 95;
          posScore += Math.round(snugRatio * 240);
          posScore += transDelta * 55;
          posScore += primedLineTouch;
          posScore -= newStrictHoles * 1100;

          // Son hamleye yakınlık (oyuncunun çalıştığı bölgede patlama devam etsin)
          if (hasRecent) {
            const dist = Math.abs(r + sRows / 2 - avgRecentR) + Math.abs(c + sCols / 2 - avgRecentC);
            posScore += Math.max(0, 260 - Math.round(dist * 32));
            if (touchesRecent) posScore += 220;
          }

          // Karmaşık tahtada hantal büyük blokları engelle (sadece patlatıyor/süpürüyorsa yüksek puan kalır)
          if (metrics.isComplex && isChunky && res.linesCleared === 0 && !res.isEmpty) {
            posScore -= 2800;
          }

          // Videodaki gibi kusursuz oturan Z/S/T/L bloğuna özel ödül
          const thisIsQuirkyExactFit =
            isQuirky &&
            (res.linesCleared >= 1 || res.isEmpty || (snugRatio >= 2.15 && blockContacts >= cellSize && newStrictHoles === 0));
          if (thisIsQuirkyExactFit && (res.linesCleared >= 1 || strictFilled > 0 || trappedFilled >= 1)) {
            posScore += 550;
          }

          // Tahtayı bozan gereksiz garip blokları cezalandır
          if (isQuirky && !thisIsQuirkyExactFit) {
            posScore -= 2200;
          }

          const rawClearScore = res.linesCleared * 1000 + (res.isEmpty ? 10000 : 0) + posScore;

          if (posScore > bestScore) {
            bestScore = posScore;
            bestRawClearScore = rawClearScore;
            bestRow = r;
            bestCol = c;
            bestLines = res.linesCleared;
            bestSweep = res.isEmpty && metrics.filledCount > 0;
            bestNextBoard = res.nextBoard;
            bestSnug = snugRatio;
            bestHoleFill = strictFilled + trappedFilled;
            bestNewStrict = newStrictHoles;
            bestIsQuirkyExactFit = thisIsQuirkyExactFit;
          }
        }
      }

      const isQuirkyExactFit = canFit && bestIsQuirkyExactFit;

      out.push({
        entry,
        canFit,
        bestRow,
        bestCol,
        linesCleared: bestLines,
        canSweepBoard: bestSweep,
        bestNextBoard,
        snugRatio: bestSnug,
        exactHoleFill: bestHoleFill,
        newStrictHoles: bestNewStrict,
        isQuirkyExactFit,
        score: bestScore,
        rawClearScore: bestRawClearScore,
      });
    }

    return out;
  };

  // Bir yuva için videodaki kurallara göre en doğru parçayı seç:
  // - Değişik bloklar (Z, S, T, L) SADECE patlatıyorsa veya girintiye kusursuz oturuyorsa verilir.
  // - Karmaşık tahtada patlatmayan/süpürmeyen büyük bloklar verilmez.
  // - Patlama zinciri sürüyorsa (linesCleared >= 1) aynı aileden ikinci parça da verilebilir (videodaki 3x2 + 3x2 + 3x3 veya L + J + 1x5 gibi!).
  const chooseStepPiece = (
    evaluated: EvaluatedShape[],
    metrics: BoardMetrics,
    usedMatrixKeys: Set<string>,
    usedFamilyIndices: Set<number>,
    allowSameFamilyOnClear: boolean = true
  ): EvaluatedShape => {
    const fitting = evaluated.filter(e => e.canFit);
    if (fitting.length === 0) return evaluated[0];

    // 1) Kural filtresi: Değişik bloklar sadece tam oturuyor veya patlatıyorsa kabul edilir
    const filterByRules = (pool: EvaluatedShape[]): EvaluatedShape[] => {
      return pool.filter(e => {
        if (QUIRKY_FAMILIES.has(e.entry.familyName) && !e.isQuirkyExactFit) return false;
        if (metrics.isComplex && CHUNKY_FAMILIES.has(e.entry.familyName) && e.linesCleared === 0 && !e.canSweepBoard) {
          return false;
        }
        return true;
      });
    };

    let candidates = filterByRules(fitting);
    if (candidates.length === 0) {
      // Güvenli fallback: sadece büyük ve değişik olmayan sığan bloklar
      const simple = fitting.filter(e => !QUIRKY_FAMILIES.has(e.entry.familyName));
      candidates = simple.length > 0 ? simple : fitting;
    }

    // 2) Eğer bu parça anında tahta süpürüyorsa hemen seç!
    const sweepers = candidates.filter(e => e.canSweepBoard);
    if (sweepers.length > 0) {
      const sorted = [...sweepers].sort((a, b) => b.score - a.score);
      return sorted[0];
    }

    // 3) Patlatan parçalar: aynı aileden tekrar gerekirse (videodaki 3x2+3x2 veya L+J gibi) patlatıyorsa serbest!
    const clearers = candidates.filter(e => e.linesCleared > 0);
    if (clearers.length > 0) {
      const preferredClearers = clearers.filter(e =>
        allowSameFamilyOnClear
          ? !usedMatrixKeys.has(e.entry.matrixKey) || clearers.every(c => usedMatrixKeys.has(c.entry.matrixKey))
          : !usedFamilyIndices.has(e.entry.familyIndex)
      );
      const clearPool = preferredClearers.length > 0 ? preferredClearers : clearers;
      clearPool.sort((a, b) => b.linesCleared - a.linesCleared || b.score - a.score);
      // Çoklu patlama veya tam oturan Z/S/T/L varsa doğrudan en iyisini seç; tekli patlamada ilk 2 arasında hafif çeşitlilik
      const best = clearPool[0];
      if (best.linesCleared >= 2 || best.isQuirkyExactFit || clearPool.length === 1) {
        return best;
      }
      const close = clearPool.filter(c => c.linesCleared === best.linesCleared && c.score >= best.score - 350);
      return close[Math.floor(Math.random() * Math.min(2, close.length))];
    }

    // 4) Patlama yoksa: farklı aileden, delik açmayan ve sıradaki hamlede patlamaya hazırlayan en temiz parçayı seç
    const freshFamily = candidates.filter(e => !usedFamilyIndices.has(e.entry.familyIndex));
    const nonClearPool = freshFamily.length > 0 ? freshFamily : candidates;
    nonClearPool.sort((a, b) => b.score - a.score);
    const best = nonClearPool[0];
    const topNear = nonClearPool.slice(0, Math.min(3, nonClearPool.length)).filter(c => c.score >= best.score - 280);
    return topNear[Math.floor(Math.random() * topNear.length)] || best;
  };

  // =========================================================================
  // 2) VİDEODAKİ GİBİ 3 ADIMLI ARDIŞIK PATLAMA ZİNCİRİ (3-STEP LOOKAHEAD)
  //    En iyi başlangıç parçasını (slot1) seçerken onun ardından slot2 ve slot3'ün de
  //    hat patlatıp patlatmadığına bakarak en güçlü 3'lü zinciri seçer!
  // =========================================================================
  const eval1 = evaluateOnBoard(board, initialMetrics);
  const validStarts = eval1
    .filter(e => {
      if (!e.canFit) return false;
      if (QUIRKY_FAMILIES.has(e.entry.familyName) && !e.isQuirkyExactFit) return false;
      if (initialMetrics.isComplex && CHUNKY_FAMILIES.has(e.entry.familyName) && e.linesCleared === 0 && !e.canSweepBoard) {
        return false;
      }
      return true;
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  let bestChain: [EvaluatedShape, EvaluatedShape, EvaluatedShape] | null = null;
  let bestChainValue = -Infinity;

  if (validStarts.length > 0) {
    for (const s1 of validStarts) {
      const b1 = s1.bestNextBoard || board;
      const m1 = measureBoardMetrics(b1);
      const eval2 = evaluateOnBoard(b1, m1);

      const usedKeys1 = new Set<string>([s1.entry.matrixKey]);
      const usedFams1 = new Set<number>([s1.entry.familyIndex]);
      const s2 = chooseStepPiece(eval2, m1, usedKeys1, usedFams1, true);

      const b2 = s2.bestNextBoard || b1;
      const m2 = measureBoardMetrics(b2);
      const eval3 = evaluateOnBoard(b2, m2);

      const usedKeys2 = new Set<string>([s1.entry.matrixKey, s2.entry.matrixKey]);
      const usedFams2 = new Set<number>([s1.entry.familyIndex, s2.entry.familyIndex]);
      const s3 = chooseStepPiece(eval3, m2, usedKeys2, usedFams2, true);

      const totalClears = s1.linesCleared + s2.linesCleared + s3.linesCleared;
      const anySweep = s1.canSweepBoard || s2.canSweepBoard || s3.canSweepBoard;
      const endMetrics = measureBoardMetrics(s3.bestNextBoard || b2);

      // Aynı kombinasyonun (özellikle 1x1 + 4x1 + 3x1) art arda verilmesini önle
      const chainEntries = [s1.entry, s2.entry, s3.entry];
      const chainSig = getTrayFamilySignature(chainEntries);
      const isBoring143 = isDotBar4Line3Combo(chainEntries);
      const recentIdx = recentTraySignatures.indexOf(chainSig);
      const repeatPenalty =
        recentIdx === 0 ? 45000 : recentIdx === 1 ? 26000 : recentIdx >= 2 ? 12000 : 0;
      const combo143Penalty =
        isBoring143 ? (recentTraySignatures.includes("Bar4+Dot+Line3") || filledCount <= 10 ? 50000 : 12000) : 0;

      // Videodaki gibi 3 hamlede birden fazla patlama + tertemiz son tahta + yüksek çeşitlilik!
      const chainVal =
        (anySweep ? 30000 : 0) +
        totalClears * 2600 +
        (s1.linesCleared > 0 ? 1200 : 0) +
        (s2.linesCleared > 0 ? 1200 : 0) +
        (s3.linesCleared > 0 ? 1200 : 0) +
        (s1.isQuirkyExactFit && s1.linesCleared > 0 ? 500 : 0) +
        (s1.isQuirkyExactFit && s1.exactHoleFill > 0 && s2.linesCleared > 0 ? 350 : 0) +
        s1.score * 0.25 +
        s2.score * 0.15 +
        s3.score * 0.10 -
        endMetrics.strictHoles * 900 -
        endMetrics.trappedHoles * 160 -
        repeatPenalty -
        combo143Penalty +
        Math.random() * 140;

      if (chainVal > bestChainValue) {
        bestChainValue = chainVal;
        bestChain = [s1, s2, s3];
      }
    }
  }

  let chosen: EvaluatedShape[];
  if (bestChain) {
    chosen = [...bestChain];
  } else {
    const usedK = new Set<string>();
    const usedF = new Set<number>();
    const s1 = chooseStepPiece(eval1, initialMetrics, usedK, usedF, true);
    usedK.add(s1.entry.matrixKey);
    usedF.add(s1.entry.familyIndex);
    const b1 = s1.bestNextBoard || board;
    const m1 = measureBoardMetrics(b1);
    const s2 = chooseStepPiece(evaluateOnBoard(b1, m1), m1, usedK, usedF, true);
    usedK.add(s2.entry.matrixKey);
    usedF.add(s2.entry.familyIndex);
    const b2 = s2.bestNextBoard || b1;
    const m2 = measureBoardMetrics(b2);
    const s3 = chooseStepPiece(evaluateOnBoard(b2, m2), m2, usedK, usedF, true);
    chosen = [s1, s2, s3];
  }

  // =========================================================================
  // 3) HAYAT KURTARICI GÜVENCESİ (26+ dolu hücrede kesin sığan küçük parça)
  // =========================================================================
  const hasSmallPiece = chosen.some(c => c.entry.cellSize <= 3);
  if (filledCount >= 26 && !hasSmallPiece) {
    const cleanSmall = eval1.filter(
      e => e.canFit && e.entry.cellSize <= 3 && (!QUIRKY_FAMILIES.has(e.entry.familyName) || e.isQuirkyExactFit)
    );
    const smallPool = cleanSmall.length > 0 ? cleanSmall : eval1.filter(e => e.canFit && e.entry.cellSize <= 3);
    const smallFitting = smallPool.sort(
      (a, b) => (b.canSweepBoard ? 1 : 0) - (a.canSweepBoard ? 1 : 0) || b.linesCleared - a.linesCleared || b.score - a.score
    );
    if (smallFitting.length > 0) {
      chosen[2] = smallFitting[0];
    }
  }

  // Final safety guard: never return 1x1 + 4x1 + 3x1 back-to-back even after lifeline swap
  const finalEntries = chosen.map(c => c.entry);
  if (isDotBar4Line3Combo(finalEntries) && recentTraySignatures.includes("Bar4+Dot+Line3")) {
    const alt = eval1.find(
      e =>
        e.canFit &&
        !["Dot", "Bar4", "Line3"].includes(e.entry.familyName) &&
        (!QUIRKY_FAMILIES.has(e.entry.familyName) || e.isQuirkyExactFit)
    );
    if (alt) {
      finalEntries[2] = alt.entry;
    }
  }

  recordTraySignature(finalEntries);
  return buildDistinctColoredTray(finalEntries);
}

