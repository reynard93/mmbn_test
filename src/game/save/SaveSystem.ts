/**
 * SaveSystem - Persistent storage via AsyncStorage
 * Handles save/load operations with version migrations
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  type SaveData,
  SAVE_VERSION,
  createDefaultSaveData,
  isValidSaveData,
} from "./SaveData";

const SAVE_KEY = "@mmbn_save";

/**
 * Save system for game persistence
 * - Single save slot
 * - Automatic version migrations
 * - Validation on load
 */
export class SaveSystem {
  private readonly saveKey: string;

  constructor(saveKey: string = SAVE_KEY) {
    this.saveKey = saveKey;
  }

  // ==========================================================================
  // Core Operations
  // ==========================================================================

  /**
   * Save game data to AsyncStorage
   * @returns true if save succeeded
   */
  async save(data: SaveData): Promise<boolean> {
    try {
      // Update timestamp
      const saveData: SaveData = {
        ...data,
        timestamp: Date.now(),
        version: SAVE_VERSION,
      };

      const json = JSON.stringify(saveData);
      await AsyncStorage.setItem(this.saveKey, json);

      return true;
    } catch (error) {
      console.error("[SaveSystem] Save failed:", error);
      return false;
    }
  }

  /**
   * Load game data from AsyncStorage
   * @returns SaveData or null if no save exists
   */
  async load(): Promise<SaveData | null> {
    try {
      const json = await AsyncStorage.getItem(this.saveKey);

      if (!json) {
        return null;
      }

      const data: unknown = JSON.parse(json);

      // Validate structure
      if (!isValidSaveData(data)) {
        console.warn("[SaveSystem] Invalid save data structure");
        return null;
      }

      // Apply migrations if needed
      const migrated = this.migrate(data);

      return migrated;
    } catch (error) {
      console.error("[SaveSystem] Load failed:", error);
      return null;
    }
  }

  /**
   * Check if a save exists
   */
  async hasSave(): Promise<boolean> {
    try {
      const json = await AsyncStorage.getItem(this.saveKey);
      return json !== null;
    } catch {
      return false;
    }
  }

  /**
   * Delete save data
   * @returns true if deletion succeeded
   */
  async deleteSave(): Promise<boolean> {
    try {
      await AsyncStorage.removeItem(this.saveKey);
      return true;
    } catch (error) {
      console.error("[SaveSystem] Delete failed:", error);
      return false;
    }
  }

  // ==========================================================================
  // Migration System
  // ==========================================================================

  /**
   * Migrate save data from older versions
   * Apply migrations sequentially: v1 -> v2 -> v3 -> current
   */
  migrate(data: SaveData): SaveData {
    let migrated = { ...data };

    // Migration: v0 -> v1
    if (migrated.version < 1) {
      migrated = this.migrateV0ToV1(migrated);
    }

    // Future migrations go here:
    // if (migrated.version < 2) {
    //   migrated = this.migrateV1ToV2(migrated);
    // }

    // Ensure version is current
    migrated.version = SAVE_VERSION;

    return migrated;
  }

  /**
   * Migration from v0 (legacy) to v1
   */
  private migrateV0ToV1(data: SaveData): SaveData {
    // v0 had no version field, ensure defaults exist
    return {
      ...createDefaultSaveData(),
      ...data,
      version: 1,
    };
  }
}

// ============================================================================
// Singleton Instance
// ============================================================================

/** Default save system instance */
export const saveSystem = new SaveSystem();

// ============================================================================
// Convenience Functions
// ============================================================================

/**
 * Quick save using default instance
 */
export async function quickSave(data: SaveData): Promise<boolean> {
  return saveSystem.save(data);
}

/**
 * Quick load using default instance
 */
export async function quickLoad(): Promise<SaveData | null> {
  return saveSystem.load();
}

/**
 * Check for existing save using default instance
 */
export async function hasSaveData(): Promise<boolean> {
  return saveSystem.hasSave();
}
