/**
 * ECS Components - Main Export
 *
 * All component types and factory functions.
 */

// Position Component
export type { PositionComponent } from "./PositionComponent";
export {
  createPositionComponent,
  createPositionFromGrid,
  isPositionComponent,
} from "./PositionComponent";

// Sprite Component
export type { SpriteComponent } from "./SpriteComponent";
export { createSpriteComponent, isSpriteComponent } from "./SpriteComponent";

// Health Component
export type { HealthComponent } from "./HealthComponent";
export {
  createHealthComponent,
  applyDamage,
  applyHealing,
  isHealthComponent,
} from "./HealthComponent";

// Collider Component
export type { ColliderComponent, ColliderShape } from "./ColliderComponent";
export {
  createColliderComponent,
  checkBoxCollision,
  isColliderComponent,
} from "./ColliderComponent";

// Team Component
export type { TeamComponent, Team } from "./TeamComponent";
export {
  createTeamComponent,
  areEnemies,
  areAllies,
  isTeamComponent,
} from "./TeamComponent";

// AI Component
export type { AIComponent, AIPattern, AIState } from "./AIComponent";
export { createAIComponent, isAIComponent } from "./AIComponent";

// Chip Component
export type { ChipComponent } from "./ChipComponent";
export {
  createChipComponent,
  loadChips,
  getNextChip,
  advanceChip,
  isChipComponent,
} from "./ChipComponent";

// Element Component
export type { ElementComponent, Element } from "./ElementComponent";
export {
  createElementComponent,
  isStrongAgainst,
  isWeakAgainst,
  isSameElement,
  hasNoEffect,
  getElementMultiplier,
  isElementComponent,
} from "./ElementComponent";

// Invincibility Component
export type { InvincibilityComponent } from "./InvincibilityComponent";
export {
  createInvincibilityComponent,
  updateInvincibility,
  grantInvincibility,
  removeInvincibility,
  isInvincibilityExpiring,
  getInvincibilityProgress,
  isInvincibilityComponent,
} from "./InvincibilityComponent";

// Status Effect Component
export type { StatusEffectComponent, StatusEffect, ActiveStatusEffect } from "./StatusEffectComponent";
export {
  createStatusEffectComponent,
  addStatusEffect,
  removeStatusEffect,
  updateStatusEffects,
  hasStatusEffect,
  getStatusEffect,
  hasAnyStatusEffect,
  getActiveStatusEffects,
  clearAllStatusEffects,
  isParalyzed,
  isFrozen,
  isBlinded,
  isAsleep,
  isSlowed,
  isStunned,
  isShielded,
  isCharged,
  isStatusEffectComponent,
} from "./StatusEffectComponent";
