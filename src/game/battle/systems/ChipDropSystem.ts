/**
 * ChipDropSystem - Handles chip drops from defeated enemies
 * Based on MECHANICS.md Section 5.2
 */

import type { Chip } from "@/types/chip";
import type { EntityId } from "../../ecs/types";

// ============================================================================
// Constants
// ============================================================================

/** Base drop rate for chips (before multipliers) */
const BASE_DROP_RATE = 0.1;

/** Drop rate multiplier by busting level */
const BUSTING_MULTIPLIERS: Record<string, number> = {
  S: 3.0,
  A: 2.0,
  B: 1.5,
  C: 1.0,
  D: 0.5,
};

/** Maximum chips that can drop from a single enemy */
const MAX_DROPS_PER_ENEMY = 3;

// ============================================================================
// Enemy Drop Tables
// ============================================================================

/**
 * Enemy drop definitions
 * Each enemy has potential chip drops with base drop rates
 */
interface EnemyDropTable {
  /** Chip ID to drop */
  chipId: number;
  /** Base drop rate (0.0-1.0) */
  baseRate: number;
}

/**
 * Enemy chip drop tables by enemy type
 * In a full implementation, this would be loaded from data files
 */
const ENEMY_DROP_TABLES: Record<string, EnemyDropTable[]> = {
  // Basic enemies
  Mettaur: [
    { chipId: 10, baseRate: 0.15 }, // Cannon
    { chipId: 1, baseRate: 0.10 }, // Buster
  ],
  Protodrone: [
    { chipId: 50, baseRate: 0.12 }, // Sword
    { chipId: 30, baseRate: 0.10 }, // WideSword
  ],
  Swordy: [
    { chipId: 50, baseRate: 0.20 }, // Sword
    { chipId: 51, baseRate: 0.08 }, // LongSword
  ],
  Ratty: [
    { chipId: 70, baseRate: 0.15 }, // Wind
    { chipId: 10, baseRate: 0.10 }, // Cannon
  ],
  // Add more enemies as needed
};

// ============================================================================
// Chip Drop System
// ============================================================================

/**
 * ChipDropSystem handles random chip drops from defeated enemies
 *
 * Drop rates are affected by:
 * - Enemy type (each enemy has specific drop tables)
 * - Busting level (higher = better drops)
 * - Chip rarity (rarer chips drop less frequently)
 */
export class ChipDropSystem {
  /**
   * Get potential drops for an enemy type
   */
  getEnemyDropTable(enemyType: string): EnemyDropTable[] {
    return ENEMY_DROP_TABLES[enemyType] ?? [];
  }

  /**
   * Calculate drop chance for a specific chip
   */
  calculateDropChance(
    baseRate: number,
    bustingLevel: string
  ): number {
    const multiplier = BUSTING_MULTIPLIERS[bustingLevel] ?? 1.0;
    return Math.min(1.0, baseRate * multiplier);
  }

  /**
   * Determine which chips drop from a defeated enemy
   * @param enemyType - Type of enemy defeated
   * @param bustingLevel - Player's busting level
   * @returns Array of chip IDs that dropped (may be empty)
   */
  determineDrops(
    enemyType: string,
    bustingLevel: string
  ): number[] {
    const dropTable = this.getEnemyDropTable(enemyType);
    if (dropTable.length === 0) {
      return [];
    }

    const droppedChips: number[] = [];

    // Roll for each potential drop
    for (const drop of dropTable) {
      // Limit drops per enemy
      if (droppedChips.length >= MAX_DROPS_PER_ENEMY) {
        break;
      }

      const dropChance = this.calculateDropChance(
        drop.baseRate,
        bustingLevel
      );

      if (Math.random() < dropChance) {
        droppedChips.push(drop.chipId);
      }
    }

    return droppedChips;
  }

  /**
   * Calculate chips dropped for all defeated enemies
   * @param enemyTypes - Array of enemy types defeated
   * @param bustingLevel - Player's busting level
   * @returns Array of chip IDs that dropped from all enemies
   */
  calculateTotalDrops(
    enemyTypes: string[],
    bustingLevel: string
  ): number[] {
    const allDrops: number[] = [];

    for (const enemyType of enemyTypes) {
      const drops = this.determineDrops(enemyType, bustingLevel);
      allDrops.push(...drops);
    }

    // Remove duplicates
    return [...new Set(allDrops)];
  }
}

// ============================================================================
// Factory
// ============================================================================

/**
 * Create a new ChipDropSystem instance
 */
export function createChipDropSystem(): ChipDropSystem {
  return new ChipDropSystem();
}
