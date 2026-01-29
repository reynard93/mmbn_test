/**
 * MMBN Battle System Type Definitions
 * Based on docs/MECHANICS.md Sections 1, 8.2, 8.3, 9
 */

import type { Chip, ChipInstance, Element, PanelType } from "./chip";

// ============================================================================
// Grid & Panel Types
// ============================================================================

/**
 * Panel ownership determines which side can occupy it
 */
export type PanelOwner = "player" | "enemy";

/**
 * Re-export PanelType from chip.ts for convenience
 */
export type { PanelType } from "./chip";

/**
 * Panel crack level
 * 0 = normal, 1 = cracked (breaks on step-off), 2 = hole (impassable)
 */
export type CrackLevel = 0 | 1 | 2;

/**
 * Grid position (0-indexed)
 * x: 0-5 (columns), y: 0-2 (rows)
 */
export interface GridPosition {
  /** Column (0-5, left to right) */
  x: number;
  /** Row (0-2, top to bottom) */
  y: number;
}

/**
 * A single panel on the 6x3 battle grid
 * Based on MECHANICS.md Section 8.3
 */
export interface Panel {
  /** Column position (0-5) */
  x: number;
  /** Row position (0-2) */
  y: number;
  /** Current panel type */
  type: PanelType;
  /** Which side owns this panel (red=player, blue=enemy) */
  owner: PanelOwner;
  /** Crack state: 0=normal, 1=cracked, 2=hole */
  crackLevel: CrackLevel;
  /** Turns until panel regenerates (for holes) */
  regenerationTimer: number;
  /** Entity ID currently occupying this panel */
  occupantId?: string;
  /** For Arrow panels: direction of forced movement */
  arrowDirection?: "up" | "down" | "left" | "right";
  /** For Magnet panels: pull/push direction */
  magnetDirection?: "pull" | "push";
}

/**
 * The complete 6x3 battle grid
 * Indexed as grid[y][x] for row-major access
 */
export type BattleGrid = Panel[][];

/**
 * Grid constants
 */
export const GRID_WIDTH = 6;
export const GRID_HEIGHT = 3;
export const PLAYER_COLUMNS = [0, 1, 2] as const;
export const ENEMY_COLUMNS = [3, 4, 5] as const;

// ============================================================================
// Battle State Machine
// ============================================================================

/**
 * Battle state phases
 * Based on MECHANICS.md Section 8.2 & 9.2
 */
export type BattlePhase =
  | "chip_selection"  // Player selecting chips from pool
  | "execution"       // Real-time combat phase
  | "enemy_turn"      // Enemy AI processing
  | "resolution"      // Damage/effects resolution
  | "victory"         // Battle won
  | "defeat";         // Battle lost

/**
 * Busting level determines rewards
 * Based on MECHANICS.md Section 5.3
 */
export type BustingLevel = "S" | "A" | "B" | "C" | "D";

/**
 * Busting level score thresholds
 */
export interface BustingScore {
  /** Current score (0-10+) */
  score: number;
  /** Time taken in frames */
  timeFrames: number;
  /** Damage taken */
  damageTaken: number;
  /** Chips used count */
  chipsUsed: number;
  /** Whether buster-only was achieved */
  busterOnly: boolean;
  /** Calculated busting level */
  level: BustingLevel;
}

// ============================================================================
// Chip Selection Types
// ============================================================================

/**
 * Chip pool shown during selection phase
 */
export interface ChipPool {
  /** Available chips to select (5 random from folder) */
  available: ChipInstance[];
  /** Currently selected chips (in order) */
  selected: ChipInstance[];
  /** Maximum chips that can be selected this turn */
  maxSelectable: number;
}

/**
 * Rules for chip selection
 * - Same name chips can be selected together
 * - Same code chips can be selected together
 * - Cannot mix different names with different codes
 */
export interface ChipSelectionRules {
  /** Check if chip can be added to current selection */
  canSelect: (chip: ChipInstance, currentSelection: ChipInstance[]) => boolean;
}

// ============================================================================
// Battle Context
// ============================================================================

/**
 * Complete battle state context
 * Based on MECHANICS.md Section 8.2
 */
export interface BattleContext {
  /** Current battle phase */
  phase: BattlePhase;
  /** Current turn number (starts at 1) */
  turn: number;
  /** Player's current HP */
  playerHP: number;
  /** Player's maximum HP */
  playerMaxHP: number;
  /** Active enemies in battle */
  enemyIds: string[];
  /** The 6x3 battle grid */
  grid: BattleGrid;
  /** Current chip selection state */
  chipPool: ChipPool;
  /** Chips queued for execution this turn */
  queuedChips: ChipInstance[];
  /** Current busting score tracking */
  bustingScore: BustingScore;
  /** Active elemental bonus (from Style Change, etc.) */
  elementalBonus: Element | null;
  /** Battle start timestamp (for time tracking) */
  startTime: number;
  /** Frames elapsed in current execution phase */
  executionFrames: number;
  /** Whether custom gauge is full (allows chip selection) */
  customGaugeFull: boolean;
  /** Custom gauge fill percentage (0-100) */
  customGauge: number;
}

// ============================================================================
// Battle Events
// ============================================================================

/**
 * Types of events that can occur during battle
 */
export type BattleEventType =
  | "damage_dealt"
  | "damage_taken"
  | "chip_used"
  | "panel_changed"
  | "status_applied"
  | "status_removed"
  | "entity_moved"
  | "entity_spawned"
  | "entity_destroyed"
  | "program_advance"
  | "phase_changed"
  | "turn_started"
  | "turn_ended";

/**
 * Base battle event
 */
export interface BattleEvent {
  /** Event type */
  type: BattleEventType;
  /** Frame when event occurred */
  frame: number;
  /** Source entity ID (if applicable) */
  sourceId?: string;
  /** Target entity ID (if applicable) */
  targetId?: string;
  /** Additional event data */
  data?: Record<string, unknown>;
}

/**
 * Damage event data
 */
export interface DamageEvent extends BattleEvent {
  type: "damage_dealt" | "damage_taken";
  data: {
    amount: number;
    element: Element;
    chip?: Chip;
    isCritical?: boolean;
    isWeakness?: boolean;
  };
}

/**
 * Panel change event data
 */
export interface PanelChangeEvent extends BattleEvent {
  type: "panel_changed";
  data: {
    position: GridPosition;
    fromType: PanelType;
    toType: PanelType;
  };
}

// ============================================================================
// Battle Configuration
// ============================================================================

/**
 * Battle initialization parameters
 */
export interface BattleConfig {
  /** Player's starting HP */
  playerHP: number;
  /** Player's max HP */
  playerMaxHP: number;
  /** Player's chip folder */
  folder: ChipInstance[];
  /** Enemy IDs to spawn */
  enemies: string[];
  /** Initial grid state (optional, defaults to standard) */
  initialGrid?: BattleGrid;
  /** Background/arena identifier */
  arenaId?: string;
  /** Whether this is a boss battle */
  isBossBattle?: boolean;
  /** Time limit in frames (0 = no limit) */
  timeLimit?: number;
}

/**
 * Battle result after completion
 */
export interface BattleResult {
  /** Whether player won */
  victory: boolean;
  /** Final busting score */
  bustingScore: BustingScore;
  /** Zenny earned */
  zennyEarned: number;
  /** Chips dropped (if any) */
  chipsDropped: Chip[];
  /** Total damage dealt */
  totalDamageDealt: number;
  /** Total damage taken */
  totalDamageTaken: number;
  /** Turns taken */
  turnsTaken: number;
  /** Time in frames */
  timeFrames: number;
}

// ============================================================================
// Custom Gauge
// ============================================================================

/**
 * Custom gauge configuration
 * Determines how fast the gauge fills for chip selection
 */
export interface CustomGaugeConfig {
  /** Base fill rate per frame */
  baseFillRate: number;
  /** Fill rate multiplier (from upgrades) */
  fillMultiplier: number;
  /** Threshold to trigger chip selection (100 = full) */
  threshold: number;
}

/**
 * Default custom gauge settings
 */
export const DEFAULT_CUSTOM_GAUGE: CustomGaugeConfig = {
  baseFillRate: 0.5, // ~3.3 seconds to fill at 60fps
  fillMultiplier: 1.0,
  threshold: 100,
};
