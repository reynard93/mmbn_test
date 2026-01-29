/**
 * MMBN Game State Type Definitions
 * Based on docs/MECHANICS.md Sections 6, 7, 9
 */

import type { Chip, ChipFolderCollection, Folder } from "./chip";
import type { BattleContext, BattleResult } from "./battle";
import type { Player, Enemy } from "./entity";

// ============================================================================
// Game State Machine
// ============================================================================

/**
 * Top-level game states
 * Based on MECHANICS.md Section 9.1
 */
export type GameState =
  | "title"        // Title screen
  | "overworld"    // Exploration mode
  | "menu"         // Pause/folder menu
  | "dialogue"     // NPC conversation
  | "jack_in"      // Transition to cyberworld
  | "jack_out"     // Transition from cyberworld
  | "battle"       // Combat
  | "battle_result"// Post-battle rewards
  | "cutscene"     // Story sequence
  | "game_over"    // Defeat screen
  | "loading";     // Loading screen

/**
 * Overworld sub-states
 */
export type OverworldState =
  | "exploration"  // Free movement
  | "interaction"  // Interacting with object/NPC
  | "transition"   // Moving between areas
  | "encounter";   // Random encounter triggered

/**
 * Menu sub-states
 */
export type MenuState =
  | "main"         // Main pause menu
  | "folder"       // Chip folder editing
  | "library"      // Chip library view
  | "status"       // Player stats
  | "email"        // In-game email
  | "key_items"    // Key items list
  | "save"         // Save game
  | "options";     // Settings

// ============================================================================
// Overworld Types
// ============================================================================

/**
 * World type (Real World vs Cyberworld)
 */
export type WorldType = "real" | "cyber";

/**
 * Area/location identifier
 */
export interface AreaId {
  /** World type */
  world: WorldType;
  /** Area name (e.g., "ACDC_Town", "Internet_Area_1") */
  area: string;
  /** Sub-area/room (optional) */
  room?: string;
}

/**
 * Overworld position
 */
export interface OverworldPosition {
  /** Current area */
  area: AreaId;
  /** X coordinate in area */
  x: number;
  /** Y coordinate in area */
  y: number;
  /** Facing direction */
  facing: "up" | "down" | "left" | "right";
}

/**
 * Jack-in point definition
 */
export interface JackInPoint {
  /** Unique identifier */
  id: string;
  /** Location in real world */
  realWorldPosition: OverworldPosition;
  /** Destination in cyberworld */
  cyberDestination: AreaId;
  /** Whether point is unlocked */
  unlocked: boolean;
  /** Required story flag to unlock */
  requiredFlag?: string;
}

/**
 * NPC definition
 */
export interface NPC {
  /** Unique identifier */
  id: string;
  /** Display name */
  name: string;
  /** Current position */
  position: OverworldPosition;
  /** Dialogue tree ID */
  dialogueId: string;
  /** Whether NPC is a chip trader */
  isTrader: boolean;
  /** Whether NPC is a chip dealer */
  isDealer: boolean;
  /** Shop inventory (if dealer) */
  shopInventory?: ShopItem[];
}

/**
 * Shop item for dealers
 */
export interface ShopItem {
  /** Chip being sold */
  chip: Chip;
  /** Price in Zenny */
  price: number;
  /** Stock remaining (-1 = unlimited) */
  stock: number;
}

// ============================================================================
// Progression Types
// ============================================================================

/**
 * Player progression stats
 * Based on MECHANICS.md Section 6
 */
export interface PlayerProgression {
  /** Current HP */
  currentHp: number;
  /** Maximum HP (100 base + HP Memory) */
  maxHp: number;
  /** HP Memory collected count */
  hpMemoryCount: number;
  /** Power UP collected count */
  powerUpCount: number;
  /** Armor collected count */
  armorCount: number;
  /** Current Zenny */
  zenny: number;
  /** Total Zenny earned (lifetime) */
  totalZennyEarned: number;
  /** Battles won */
  battlesWon: number;
  /** Battles lost */
  battlesLost: number;
  /** S-rank battles */
  sRankBattles: number;
}

/**
 * Chip library tracking
 */
export interface ChipLibrary {
  /** All chips discovered (by ID) */
  discoveredChips: Set<number>;
  /** Chips currently owned (ID -> count) */
  ownedChips: Map<number, number>;
  /** Total unique chips discovered */
  uniqueCount: number;
  /** Total chips in game */
  totalChips: number;
  /** Library completion percentage */
  completionPercent: number;
}

/**
 * Story progress flags
 */
export interface StoryProgress {
  /** Current chapter (1-9+) */
  chapter: number;
  /** Completed story flags */
  flags: Set<string>;
  /** Defeated bosses */
  defeatedBosses: Set<string>;
  /** Unlocked areas */
  unlockedAreas: Set<string>;
  /** Collected key items */
  keyItems: Set<string>;
}

// ============================================================================
// Save Data
// ============================================================================

/**
 * Complete save data structure
 */
export interface SaveData {
  /** Save slot identifier */
  slot: number;
  /** Save timestamp */
  timestamp: number;
  /** Play time in seconds */
  playTime: number;
  /** Player name */
  playerName: string;
  /** Navi name (usually "MegaMan") */
  naviName: string;
  /** Current game state */
  gameState: GameState;
  /** Current position */
  position: OverworldPosition;
  /** Player progression */
  progression: PlayerProgression;
  /** Chip folders */
  folders: ChipFolderCollection;
  /** Chip library */
  library: ChipLibrary;
  /** Story progress */
  story: StoryProgress;
  /** Game settings */
  settings: GameSettings;
}

/**
 * Game settings
 */
export interface GameSettings {
  /** Text speed (1-3) */
  textSpeed: 1 | 2 | 3;
  /** Music volume (0-100) */
  musicVolume: number;
  /** SFX volume (0-100) */
  sfxVolume: number;
  /** Button configuration */
  controls: ControlConfig;
  /** Vibration enabled */
  vibration: boolean;
}

/**
 * Control configuration
 */
export interface ControlConfig {
  /** Confirm button */
  confirm: string;
  /** Cancel button */
  cancel: string;
  /** Menu button */
  menu: string;
  /** L button action */
  lButton: string;
  /** R button action */
  rButton: string;
}

// ============================================================================
// Game Context
// ============================================================================

/**
 * Complete game context (runtime state)
 */
export interface GameContext {
  /** Current game state */
  state: GameState;
  /** Previous state (for transitions) */
  previousState: GameState;
  /** Overworld sub-state (if in overworld) */
  overworldState?: OverworldState;
  /** Menu sub-state (if in menu) */
  menuState?: MenuState;
  /** Battle context (if in battle) */
  battleContext?: BattleContext;
  /** Last battle result (if just finished) */
  lastBattleResult?: BattleResult;
  /** Player entity data */
  player: Player;
  /** Current save data */
  saveData: SaveData;
  /** Frame counter */
  frameCount: number;
  /** Delta time (ms since last frame) */
  deltaTime: number;
  /** Whether game is paused */
  isPaused: boolean;
  /** Active dialogue (if any) */
  activeDialogue?: DialogueState;
  /** Pending random encounter */
  pendingEncounter?: EncounterData;
}

/**
 * Dialogue state
 */
export interface DialogueState {
  /** Dialogue tree ID */
  dialogueId: string;
  /** Current node index */
  nodeIndex: number;
  /** Speaker name */
  speaker: string;
  /** Current text being displayed */
  currentText: string;
  /** Characters revealed so far */
  revealedChars: number;
  /** Whether waiting for input */
  waitingForInput: boolean;
  /** Available choices (if any) */
  choices?: string[];
}

/**
 * Random encounter data
 */
export interface EncounterData {
  /** Enemy IDs to spawn */
  enemies: string[];
  /** Whether this is a boss encounter */
  isBoss: boolean;
  /** Arena/background ID */
  arenaId: string;
  /** Escape allowed */
  canEscape: boolean;
}

// ============================================================================
// Event System
// ============================================================================

/**
 * Game event types
 */
export type GameEventType =
  | "state_changed"
  | "area_entered"
  | "area_exited"
  | "npc_interaction"
  | "item_obtained"
  | "chip_obtained"
  | "zenny_changed"
  | "hp_changed"
  | "battle_started"
  | "battle_ended"
  | "boss_defeated"
  | "story_flag_set"
  | "save_completed"
  | "load_completed";

/**
 * Game event
 */
export interface GameEvent {
  /** Event type */
  type: GameEventType;
  /** Timestamp */
  timestamp: number;
  /** Event data */
  data: Record<string, unknown>;
}

// ============================================================================
// Constants
// ============================================================================

/**
 * HP Memory value
 */
export const HP_MEMORY_VALUE = 20;

/**
 * Starting HP
 */
export const STARTING_HP = 100;

/**
 * Maximum HP cap
 */
export const MAX_HP_CAP = 1000;

/**
 * Random encounter rate (steps between checks)
 */
export const ENCOUNTER_CHECK_INTERVAL = 16;

/**
 * Base encounter chance (0-1)
 */
export const BASE_ENCOUNTER_CHANCE = 0.1;
