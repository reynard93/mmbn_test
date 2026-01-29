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
