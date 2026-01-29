/**
 * Combat System Exports
 *
 * Central export point for all combat-related systems and utilities.
 */

// ============================================================================
// Buster System
// ============================================================================

export {
  BusterSystem,
  createBusterSystem,
  CHARGE_THRESHOLDS,
  BUSTER_DAMAGE,
  BUSTER_FIRE_RATE,
  DEFAULT_BUSTER_STATS,
  type BusterStats,
  type ChargeLevel,
} from "./BusterSystem";

// ============================================================================
// Damage Calculator
// ============================================================================

export {
  calculateDamage,
  applyDamageToEntity,
  getKnockbackDirection,
  hasElementalAdvantage,
  getCounterElement,
  getWeakElement,
  ELEMENT_MULTIPLIERS,
  PANEL_DAMAGE_MODIFIERS,
  PANEL_ELEMENT_BONUSES,
  type DamageContext,
  type DamageResult,
} from "./DamageCalculator";

// ============================================================================
// Projectile System
// ============================================================================

export {
  ProjectileSystem,
  createProjectileSystem,
  DEFAULT_PROJECTILE_SPEED,
  GRID_CELL_WIDTH,
  GRID_CELL_HEIGHT,
  type Projectile,
  type ProjectileType,
  type ProjectileDirection,
  type CreateProjectileOptions,
} from "./ProjectileSystem";

// ============================================================================
// Invincibility System
// ============================================================================

export {
  InvincibilitySystem,
  createInvincibilitySystem,
  INVINCIBILITY_DURATION,
  EXTENDED_INVINCIBILITY_DURATION,
  INVINCIBILITY_FLASH_RATE,
  type InvincibilityState,
} from "./InvincibilitySystem";
