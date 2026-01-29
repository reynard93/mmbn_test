/**
 * SaveData - Structure for game persistence
 * Version migrations handled by SaveSystem
 */

import type { ChipCode } from "@/types/chip";

// Current save version - increment when schema changes
export const SAVE_VERSION = 1;

/**
 * Serializable save data structure
 * Uses tuples for Maps to ensure JSON compatibility
 */
export interface SaveData {
  /** Schema version for migrations */
  version: number;

  /** Unix timestamp when save was created */
  timestamp: number;

  // ============================================================================
  // Player Progress
  // ============================================================================

  /** Current HP */
  playerHP: number;

  /** Maximum HP */
  maxHP: number;

  /** Currency */
  zenny: number;

  // ============================================================================
  // Chip Collection
  // ============================================================================

  /**
   * Chip library - all owned chips
   * Serialized as [chipId, count][]
   */
  library: [number, number][];

  /**
   * Active folder - equipped chips
   * Serialized as [chipId, code][]
   */
  folder: [number, ChipCode][];

  // ============================================================================
  // Story Progress
  // ============================================================================

  /** Current area/location identifier */
  currentArea: string;

  /** Story flags for progress tracking */
  storyFlags: Record<string, boolean>;

  // ============================================================================
  // Statistics
  // ============================================================================

  /** Total viruses deleted */
  virusesDeleted: number;

  /** Total battles won */
  battlesWon: number;

  /** Total play time in seconds */
  playTime: number;
}

/**
 * Default save data for new game
 */
export function createDefaultSaveData(): SaveData {
  return {
    version: SAVE_VERSION,
    timestamp: Date.now(),

    // Player
    playerHP: 100,
    maxHP: 100,
    zenny: 0,

    // Chips - empty, will be initialized by game
    library: [],
    folder: [],

    // Story
    currentArea: "ACDC_Town",
    storyFlags: {},

    // Stats
    virusesDeleted: 0,
    battlesWon: 0,
    playTime: 0,
  };
}

/**
 * Validate save data structure
 * Returns true if data has required fields
 */
export function isValidSaveData(data: unknown): data is SaveData {
  if (!data || typeof data !== "object") return false;

  const save = data as Partial<SaveData>;

  return (
    typeof save.version === "number" &&
    typeof save.timestamp === "number" &&
    typeof save.playerHP === "number" &&
    typeof save.maxHP === "number" &&
    typeof save.zenny === "number" &&
    Array.isArray(save.library) &&
    Array.isArray(save.folder) &&
    typeof save.currentArea === "string" &&
    typeof save.storyFlags === "object" &&
    save.storyFlags !== null &&
    typeof save.virusesDeleted === "number" &&
    typeof save.battlesWon === "number" &&
    typeof save.playTime === "number"
  );
}
