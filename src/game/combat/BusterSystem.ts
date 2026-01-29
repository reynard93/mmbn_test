/**
 * Buster System
 *
 * Handles MegaMan's buster attack including charge mechanics.
 * Based on MECHANICS.md Section 1.3
 */

import type { World } from "../ecs/World";
import type { EntityId } from "../ecs/types";
import type { Element } from "@/types/chip";

// ============================================================================
// Buster Constants
// ============================================================================

/**
 * Charge time thresholds in milliseconds
 * Based on MECHANICS.md: Level 1 (~0.5s), Level 2 (~1s), Level 3 (~1.5s)
 */
export const CHARGE_THRESHOLDS = {
  LEVEL_1: 500, // 0.5 seconds
  LEVEL_2: 1000, // 1 second
  LEVEL_3: 1500, // 1.5 seconds (max)
} as const;

/**
 * Base buster damage values
 * Based on MECHANICS.md Section 1.3
 */
export const BUSTER_DAMAGE = {
  RAPID: 1, // Quick tap shots
  CHARGE_1: 10, // Light charge
  CHARGE_2: 20, // Medium charge
  CHARGE_3: 40, // Full charge
} as const;

/**
 * Buster fire rate in milliseconds between shots
 */
export const BUSTER_FIRE_RATE = {
  RAPID: 100, // 10 shots per second at max rapid
  BASE: 200, // 5 shots per second base
} as const;

/**
 * Charge level type
 */
export type ChargeLevel = 0 | 1 | 2 | 3;

// ============================================================================
// Buster Stats
// ============================================================================

/**
 * Buster upgrade stats
 * Based on MECHANICS.md Section 1.3
 */
export interface BusterStats {
  /** Attack level (1-5), affects damage multiplier */
  attackLevel: number;
  /** Rapid level (1-5), affects fire rate */
  rapidLevel: number;
  /** Charge level (1-5), affects charge speed */
  chargeLevel: number;
}

/**
 * Default buster stats (no upgrades)
 */
export const DEFAULT_BUSTER_STATS: BusterStats = {
  attackLevel: 1,
  rapidLevel: 1,
  chargeLevel: 1,
};

// ============================================================================
// Buster System
// ============================================================================

/**
 * Buster System - Manages buster charging and firing
 */
export class BusterSystem {
  /** Current charge time in milliseconds */
  private chargeTime: number = 0;

  /** Whether currently charging */
  private isCharging: boolean = false;

  /** Time since last rapid fire shot */
  private lastFireTime: number = 0;

  /** Current buster stats */
  private stats: BusterStats = { ...DEFAULT_BUSTER_STATS };

  /**
   * Start charging when A button held
   */
  startCharge(): void {
    if (!this.isCharging) {
      this.isCharging = true;
      this.chargeTime = 0;
    }
  }

  /**
   * Update charge timer
   * @param delta - Time elapsed in milliseconds
   */
  update(delta: number): void {
    if (this.isCharging) {
      // Charge speed is affected by chargeLevel stat
      // Higher chargeLevel = faster charging
      const chargeMultiplier = 1 + (this.stats.chargeLevel - 1) * 0.1;
      this.chargeTime += delta * chargeMultiplier;
    }

    // Update fire cooldown
    this.lastFireTime += delta;
  }

  /**
   * Get current charge level based on charge time
   * @returns Charge level 0-3
   */
  getChargeLevel(): ChargeLevel {
    if (this.chargeTime >= CHARGE_THRESHOLDS.LEVEL_3) {
      return 3;
    }
    if (this.chargeTime >= CHARGE_THRESHOLDS.LEVEL_2) {
      return 2;
    }
    if (this.chargeTime >= CHARGE_THRESHOLDS.LEVEL_1) {
      return 1;
    }
    return 0;
  }

  /**
   * Get charge progress as percentage (0-100)
   * @returns Charge percentage
   */
  getChargeProgress(): number {
    return Math.min(100, (this.chargeTime / CHARGE_THRESHOLDS.LEVEL_3) * 100);
  }

  /**
   * Check if buster is currently charging
   */
  getIsCharging(): boolean {
    return this.isCharging;
  }

  /**
   * Fire buster (called on A release or tap)
   * @param world - ECS World
   * @param shooterId - Entity ID of the shooter
   * @param direction - Direction to fire ('left' or 'right')
   * @returns Entity ID of created projectile, or null if on cooldown
   */
  fire(
    world: World,
    shooterId: EntityId,
    direction: "left" | "right"
  ): EntityId | null {
    const chargeLevel = this.getChargeLevel();
    const damage = this.calculateDamage(chargeLevel, this.stats);

    // Check fire rate cooldown for rapid fire
    if (chargeLevel === 0) {
      const fireRate = this.getFireRate();
      if (this.lastFireTime < fireRate) {
        return null; // Still on cooldown
      }
    }

    // Reset state
    this.cancelCharge();
    this.lastFireTime = 0;

    // Create projectile entity
    const projectile = world.createEntity();
    projectile.addTag("projectile");
    projectile.addTag("buster");
    if (chargeLevel > 0) {
      projectile.addTag("charged");
    }

    // Store projectile data as metadata
    // The ProjectileSystem will handle movement and collision
    (projectile as unknown as Record<string, unknown>).projectileData = {
      type: "buster" as const,
      damage,
      chargeLevel,
      direction,
      ownerId: shooterId,
      element: "Null" as Element,
      speed: 600, // pixels per second
      pierce: false,
    };

    return projectile.id;
  }

  /**
   * Calculate damage based on charge level and stats
   * Formula: Base Damage * (1 + Attack Upgrade Level * 0.1)
   * @param chargeLevel - Current charge level (0-3)
   * @param stats - Buster stats
   * @returns Calculated damage
   */
  calculateDamage(chargeLevel: ChargeLevel, stats: BusterStats): number {
    let baseDamage: number;

    switch (chargeLevel) {
      case 0:
        baseDamage = BUSTER_DAMAGE.RAPID;
        break;
      case 1:
        baseDamage = BUSTER_DAMAGE.CHARGE_1;
        break;
      case 2:
        baseDamage = BUSTER_DAMAGE.CHARGE_2;
        break;
      case 3:
        baseDamage = BUSTER_DAMAGE.CHARGE_3;
        break;
    }

    // Apply attack level multiplier
    const multiplier = 1 + (stats.attackLevel - 1) * 0.1;
    return Math.floor(baseDamage * multiplier);
  }

  /**
   * Get fire rate based on rapid level
   * @returns Fire rate in milliseconds
   */
  getFireRate(): number {
    // Higher rapid level = faster fire rate
    const rapidMultiplier = 1 - (this.stats.rapidLevel - 1) * 0.15;
    return Math.max(
      BUSTER_FIRE_RATE.RAPID,
      BUSTER_FIRE_RATE.BASE * rapidMultiplier
    );
  }

  /**
   * Cancel charge and reset state
   */
  cancelCharge(): void {
    this.isCharging = false;
    this.chargeTime = 0;
  }

  /**
   * Set buster stats
   * @param stats - New buster stats
   */
  setStats(stats: Partial<BusterStats>): void {
    this.stats = { ...this.stats, ...stats };
  }

  /**
   * Get current buster stats
   */
  getStats(): BusterStats {
    return { ...this.stats };
  }

  /**
   * Reset buster system to initial state
   */
  reset(): void {
    this.chargeTime = 0;
    this.isCharging = false;
    this.lastFireTime = 0;
    this.stats = { ...DEFAULT_BUSTER_STATS };
  }
}

// ============================================================================
// Factory Function
// ============================================================================

/**
 * Create a new BusterSystem instance
 * @param stats - Optional initial stats
 * @returns BusterSystem instance
 */
export function createBusterSystem(stats?: Partial<BusterStats>): BusterSystem {
  const system = new BusterSystem();
  if (stats) {
    system.setStats(stats);
  }
  return system;
}
