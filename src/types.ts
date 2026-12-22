export interface Position {
  x: number;
  y: number;
}

export interface BlockShape {
  id: string;
  matrix: number[][]; // 2D array, 1 represents a filled cell, 0 is empty
  color: string;      // Tailwind color class or hex string
}

export interface ActiveBlock {
  id: string;
  shape: BlockShape;
  originalIndex: number; // Index in the tray (0, 1, or 2)
  position: Position;    // Drag position relative to initial touch/drag offset
  isDragging: boolean;
}

export interface BoardCell {
  row: number;
  col: number;
  color: string | null;
  isClearing: boolean;  // Trigger clearing animation
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  rotation?: number;
  rotationSpeed?: number;
  isSquare?: boolean;
}

export interface FloatingText {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  scale: number;
}

export interface ScorePopup {
  id: string;
  score: number;
  text?: string;
  x: number; // percentage (0-100) or px
  y: number; // percentage (0-100) or px
  color: string;
  isCombo?: boolean;
}

export type GameState = "MENU" | "PLAYING" | "SETTINGS" | "GAMEOVER" | "VICTORY";

export type GameTheme = "SPACE" | "BLUE" | "GREEN" | "ORANGE" | "PURPLE" | "CYAN" | "MINT";
