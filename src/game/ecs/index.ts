/**
 * ECS (Entity-Component-System) Module
 *
 * Lightweight ECS architecture designed to integrate with react-native-game-engine.
 * The game-engine handles the game loop, while this ECS manages entity/component
 * relationships and system execution.
 *
 * @example
 * ```typescript
 * import {
 *   createWorld,
 *   createEntity,
 *   createPositionComponent,
 *   createHealthComponent,
 *   BaseSystem,
 * } from './game/ecs';
 *
 * // Create world
 * const world = createWorld();
 *
 * // Create entity with components
 * const player = world.createEntity('player')
 *   .addComponent(createPositionComponent(100, 100, 1, 1))
 *   .addComponent(createHealthComponent(100))
 *   .addTag('player');
 *
 * // Add systems
 * world.addSystem(new MovementSystem());
 *
 * // Update (called by game loop)
 * world.update(deltaTime);
 * ```
 */

// ============================================================================
// Core Types
// ============================================================================
export type {
  EntityId,
  ComponentType,
  Component,
  IEntity,
  System,
  ComponentTypeValue,
  QueryResult,
  QueryOptions,
} from "./types";

export { ComponentTypes } from "./types";

// ============================================================================
// Entity
// ============================================================================
export { Entity, createEntity, resetEntityIdCounter } from "./Entity";

// ============================================================================
// Component Base
// ============================================================================
export {
  createComponent,
  isComponent,
  cloneComponent,
  updateComponent,
} from "./Component";

// ============================================================================
// Components
// ============================================================================
export {
  // Position
  type PositionComponent,
  createPositionComponent,
  createPositionFromGrid,
  isPositionComponent,
  // Sprite
  type SpriteComponent,
  createSpriteComponent,
  isSpriteComponent,
  // Health
  type HealthComponent,
  createHealthComponent,
  applyDamage,
  applyHealing,
  isHealthComponent,
  // Collider
  type ColliderComponent,
  type ColliderShape,
  createColliderComponent,
  checkBoxCollision,
  isColliderComponent,
  // Team
  type TeamComponent,
  type Team,
  createTeamComponent,
  areEnemies,
  areAllies,
  isTeamComponent,
  // AI
  type AIComponent,
  type AIPattern,
  type AIState,
  createAIComponent,
  isAIComponent,
  // Chip
  type ChipComponent,
  createChipComponent,
  loadChips,
  getNextChip,
  advanceChip,
  isChipComponent,
} from "./components";

// ============================================================================
// System
// ============================================================================
export {
  BaseSystem,
  createSystem,
  sortSystemsByPriority,
} from "./System";

// ============================================================================
// World
// ============================================================================
export { World, createWorld } from "./World";
