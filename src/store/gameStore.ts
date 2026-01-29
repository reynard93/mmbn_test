/**
 * Game Store - Core game state management
 * Handles player progress, stats, and save/load integration
 */

import { create } from "zustand";
import type { SaveData } from "@/game/save/SaveData";
import { SAVE_VERSION } from "@/game/save/SaveData";
import type { ChipCode } from "@/types/chip";
import { useFolderStore } from "./folderStore";
import { getChipById } from "@/data/chips";

// ============================================================================
// Store Interface
// ============================================================================

interface GameStore {
  // ==========================================================================
  // Player Stats
  // ==========================================================================

  /** Current HP */
  playerHP: number;

  /** Maximum HP */
  maxHP: number;

  /** Currency */
  zenny: number;

  // ==========================================================================
  // Story Progress
  // ==========================================================================

  /** Current area/location */
  currentArea: string;

  /** Story flags for progress tracking */
  storyFlags: Record<string, boolean>;

  // ==========================================================================
  // Statistics
  // ==========================================================================

  /** Total viruses deleted */
  virusesDeleted: number;

  /** Total battles won */
  battlesWon: number;

  /** Total play time in seconds */
  playTimeSeconds: number;

  // ==========================================================================
  // Actions - Player Stats
  // ==========================================================================

  /** Set current HP (clamped to 0-maxHP) */
  setHP: (hp: number) => void;

  /** Set maximum HP */
  setMaxHP: (maxHP: number) => void;

  /** Add/subtract zenny */
  addZenny: (amount: number) => void;

  /** Heal player by amount */
  heal: (amount: number) => void;

  /** Deal damage to player */
  takeDamage: (amount: number) => void;

  // ==========================================================================
  // Actions - Story Progress
  // ==========================================================================

  /** Set current area */
  setArea: (area: string) => void;

  /** Set a story flag */
  setFlag: (flag: string, value: boolean) => void;

  /** Check if flag is set */
  hasFlag: (flag: string) => boolean;

  // ==========================================================================
  // Actions - Statistics
  // ==========================================================================

  /** Increment viruses deleted counter */
  addVirusDeleted: (count?: number) => void;

  /** Increment battles won counter */
  addBattleWon: () => void;

  /** Add to play time */
  addPlayTime: (seconds: number) => void;

  // ==========================================================================
  // Save/Load Integration
  // ==========================================================================

  /** Load state from save data */
  loadFromSave: (save: SaveData) => void;

  /** Create save data from current state */
  createSaveData: () => SaveData;

  /** Reset to new game state */
  resetToNewGame: () => void;
}

// ============================================================================
// Default Values
// ============================================================================

const DEFAULT_HP = 100;
const DEFAULT_AREA = "ACDC_Town";

// ============================================================================
// Store Implementation
// ============================================================================

export const useGameStore = create<GameStore>((set, get) => ({
  // Initial State
  playerHP: DEFAULT_HP,
  maxHP: DEFAULT_HP,
  zenny: 0,
  currentArea: DEFAULT_AREA,
  storyFlags: {},
  virusesDeleted: 0,
  battlesWon: 0,
  playTimeSeconds: 0,

  // ==========================================================================
  // Player Stats Actions
  // ==========================================================================

  setHP: (hp: number) => {
    const { maxHP } = get();
    set({ playerHP: Math.max(0, Math.min(hp, maxHP)) });
  },

  setMaxHP: (maxHP: number) => {
    const { playerHP } = get();
    set({
      maxHP: Math.max(1, maxHP),
      // Clamp current HP to new max
      playerHP: Math.min(playerHP, maxHP),
    });
  },

  addZenny: (amount: number) => {
    const { zenny } = get();
    set({ zenny: Math.max(0, zenny + amount) });
  },

  heal: (amount: number) => {
    const { playerHP, maxHP } = get();
    set({ playerHP: Math.min(playerHP + amount, maxHP) });
  },

  takeDamage: (amount: number) => {
    const { playerHP } = get();
    set({ playerHP: Math.max(0, playerHP - amount) });
  },

  // ==========================================================================
  // Story Progress Actions
  // ==========================================================================

  setArea: (area: string) => {
    set({ currentArea: area });
  },

  setFlag: (flag: string, value: boolean) => {
    const { storyFlags } = get();
    set({ storyFlags: { ...storyFlags, [flag]: value } });
  },

  hasFlag: (flag: string) => {
    return get().storyFlags[flag] ?? false;
  },

  // ==========================================================================
  // Statistics Actions
  // ==========================================================================

  addVirusDeleted: (count: number = 1) => {
    const { virusesDeleted } = get();
    set({ virusesDeleted: virusesDeleted + count });
  },

  addBattleWon: () => {
    const { battlesWon } = get();
    set({ battlesWon: battlesWon + 1 });
  },

  addPlayTime: (seconds: number) => {
    const { playTimeSeconds } = get();
    set({ playTimeSeconds: playTimeSeconds + seconds });
  },

  // ==========================================================================
  // Save/Load Integration
  // ==========================================================================

  loadFromSave: (save: SaveData) => {
    // Update game store state
    set({
      playerHP: save.playerHP,
      maxHP: save.maxHP,
      zenny: save.zenny,
      currentArea: save.currentArea,
      storyFlags: save.storyFlags,
      virusesDeleted: save.virusesDeleted,
      battlesWon: save.battlesWon,
      playTimeSeconds: save.playTime,
    });

    // Restore folder store state
    // Convert library array to Map
    const library = new Map<number, number>(save.library);

    // Convert folder array to ChipInstances
    const folder = save.folder
      .map(([chipId, code]) => {
        const chip = getChipById(chipId);
        if (!chip) return null;
        return { chip, code };
      })
      .filter((item): item is { chip: NonNullable<ReturnType<typeof getChipById>>; code: ChipCode } => item !== null);

    // Apply to folder store
    useFolderStore.setState({ library, folder });
  },

  createSaveData: () => {
    const gameState = get();
    const folderState = useFolderStore.getState();

    // Convert library Map to array
    const library: [number, number][] = Array.from(folderState.library.entries());

    // Convert folder ChipInstances to array
    const folder: [number, ChipCode][] = folderState.folder.map((ci) => [
      ci.chip.id,
      ci.code,
    ]);

    return {
      version: SAVE_VERSION,
      timestamp: Date.now(),

      // Player
      playerHP: gameState.playerHP,
      maxHP: gameState.maxHP,
      zenny: gameState.zenny,

      // Chips
      library,
      folder,

      // Story
      currentArea: gameState.currentArea,
      storyFlags: gameState.storyFlags,

      // Stats
      virusesDeleted: gameState.virusesDeleted,
      battlesWon: gameState.battlesWon,
      playTime: gameState.playTimeSeconds,
    };
  },

  resetToNewGame: () => {
    set({
      playerHP: DEFAULT_HP,
      maxHP: DEFAULT_HP,
      zenny: 0,
      currentArea: DEFAULT_AREA,
      storyFlags: {},
      virusesDeleted: 0,
      battlesWon: 0,
      playTimeSeconds: 0,
    });

    // Reset folder store
    useFolderStore.getState().initializeStarterFolder();
  },
}));

// ============================================================================
// Selector Hooks
// ============================================================================

export const usePlayerHP = () => useGameStore((s) => s.playerHP);
export const usePlayerMaxHP = () => useGameStore((s) => s.maxHP);
export const useZenny = () => useGameStore((s) => s.zenny);
export const useCurrentArea = () => useGameStore((s) => s.currentArea);
export const usePlayTime = () => useGameStore((s) => s.playTimeSeconds);
export const useBattlesWon = () => useGameStore((s) => s.battlesWon);
export const useVirusesDeleted = () => useGameStore((s) => s.virusesDeleted);

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Format play time as HH:MM:SS
 */
export function formatPlayTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}
