/**
 * Projectile System
 *
 * Handles projectile creation, movement, and collision detection.
 * Projectiles include buster shots, chip attacks, and enemy attacks.
 */

import type { World } from "../ecs/World";
import type { EntityId } from "../ecs/types";
import type { Element } from "@/types/chip";
import type { BattleGrid, GridPosition } from "@/types/battle";
import { ComponentTypes } from "../ecs/types";
import type { PositionComponent } from "../ecs/components/PositionComponent";
import type { TeamComponent, Team } from "../ecs/components/TeamComponent";
import type { HealthComponent } from "../ecs/components/HealthComponent";
import type { ElementComponent } from "../ecs/components/ElementComponent";
import { areEnemies } from "../ecs/components/TeamComponent";
import {
  calculateDamage,
  applyDamageToEntity,
  type DamageContext,
} from "./DamageCalculator";

// ============================================================================
// Projectile Types
// ============================================================================

/**
 * Projectile type classification
 */
export type ProjectileType = "buster" | "chip" | "enemy";

/**
 * Projectile direction
 */
export type ProjectileDirection = "left" | "right" | "up" | "down";

/**
 * Projectile data interface
 */
export interface Projectile {
  /** Entity ID of the projectile */
  entityId: EntityId;
  /** Type of projectile */
  type: ProjectileType;
  /** Element of the projectile */
  element: Element;
  /** Base damage */
  damage: number;
  /** Speed in pixels per second */
  speed: number;
  /** Movement direction */
  direction: ProjectileDirection;
  /** Whether projectile pierces through enemies */
  pierce: boolean;
  /** Owner team ('player' or 'enemy') */
  owner: Team;
  /** Owner entity ID */
  ownerId: EntityId;
  /** Current pixel position */
  position: { x: number; y: number };
  /** Current grid position */
  gridPosition: GridPosition;
  /** Whether projectile is active */
  active: boolean;
  /** Entities already hit (for pierce tracking) */
  hitEntities: Set<EntityId>;
  /** Charge level (for buster shots) */
  chargeLevel?: number;
  /** Whether this causes knockback */
  knockback?: boolean;
}

/**
 * Projectile creation options
 */
export interface CreateProjectileOptions {
  type: ProjectileType;
  element?: Element;
  damage: number;
  speed?: number;
  direction: ProjectileDirection;
  pierce?: boolean;
  owner: Team;
  ownerId: EntityId;
  position: { x: number; y: number };
  gridPosition: GridPosition;
  chargeLevel?: number;
  knockback?: boolean;
}

// ============================================================================
// Projectile Constants
// ============================================================================

/**
 * Default projectile speed in pixels per second
 */
export const DEFAULT_PROJECTILE_SPEED = 600;

/**
 * Grid cell dimensions for collision detection
 */
export const GRID_CELL_WIDTH = 64;
export const GRID_CELL_HEIGHT = 64;

// ============================================================================
// Projectile System
// ============================================================================

/**
 * Projectile System - Manages all projectiles in battle
 */
export class ProjectileSystem {
  /** Active projectiles */
  private projectiles: Map<EntityId, Projectile> = new Map();

  /** Grid offset for position calculations */
  private gridOffset: { x: number; y: number } = { x: 0, y: 0 };

  /**
   * Set grid offset for position calculations
   * @param offsetX - X offset in pixels
   * @param offsetY - Y offset in pixels
   */
  setGridOffset(offsetX: number, offsetY: number): void {
    this.gridOffset = { x: offsetX, y: offsetY };
  }

  /**
   * Create a new projectile entity
   * @param world - ECS World
   * @param options - Projectile creation options
   * @returns Entity ID of created projectile
   */
  createProjectile(world: World, options: CreateProjectileOptions): EntityId {
    const entity = world.createEntity();
    entity.addTag("projectile");
    entity.addTag(options.type);

    const projectile: Projectile = {
      entityId: entity.id,
      type: options.type,
      element: options.element ?? "Null",
      damage: options.damage,
      speed: options.speed ?? DEFAULT_PROJECTILE_SPEED,
      direction: options.direction,
      pierce: options.pierce ?? false,
      owner: options.owner,
      ownerId: options.ownerId,
      position: { ...options.position },
      gridPosition: { ...options.gridPosition },
      active: true,
      hitEntities: new Set(),
      chargeLevel: options.chargeLevel,
      knockback: options.knockback ?? (options.chargeLevel ?? 0) > 0,
    };

    this.projectiles.set(entity.id, projectile);

    return entity.id;
  }

  /**
   * Update all projectiles (movement + collision)
   * @param world - ECS World
   * @param grid - Battle grid for bounds checking
   * @param delta - Time elapsed in milliseconds
   */
  update(world: World, grid: BattleGrid, delta: number): void {
    const deltaSeconds = delta / 1000;
    const toRemove: EntityId[] = [];

    for (const [entityId, projectile] of this.projectiles) {
      if (!projectile.active) {
        toRemove.push(entityId);
        continue;
      }

      // Move projectile
      this.moveProjectile(projectile, deltaSeconds);

      // Update grid position
      this.updateGridPosition(projectile);

      // Check bounds
      if (this.isOutOfBounds(projectile, grid)) {
        projectile.active = false;
        toRemove.push(entityId);
        continue;
      }

      // Check collision with entities
      const hitEntity = this.checkCollision(projectile, world);
      if (hitEntity) {
        this.handleCollision(world, projectile, hitEntity);

        // Remove if not piercing
        if (!projectile.pierce) {
          projectile.active = false;
          toRemove.push(entityId);
        }
      }
    }

    // Clean up inactive projectiles
    for (const entityId of toRemove) {
      this.removeProjectile(world, entityId);
    }
  }

  /**
   * Move projectile based on direction and speed
   */
  private moveProjectile(projectile: Projectile, deltaSeconds: number): void {
    const distance = projectile.speed * deltaSeconds;

    switch (projectile.direction) {
      case "left":
        projectile.position.x -= distance;
        break;
      case "right":
        projectile.position.x += distance;
        break;
      case "up":
        projectile.position.y -= distance;
        break;
      case "down":
        projectile.position.y += distance;
        break;
    }
  }

  /**
   * Update grid position based on pixel position
   */
  private updateGridPosition(projectile: Projectile): void {
    projectile.gridPosition.x = Math.floor(
      (projectile.position.x - this.gridOffset.x) / GRID_CELL_WIDTH
    );
    projectile.gridPosition.y = Math.floor(
      (projectile.position.y - this.gridOffset.y) / GRID_CELL_HEIGHT
    );
  }

  /**
   * Check if projectile is out of bounds
   */
  private isOutOfBounds(projectile: Projectile, grid: BattleGrid): boolean {
    const { x, y } = projectile.gridPosition;
    const gridHeight = grid.length;
    const gridWidth = grid[0]?.length ?? 0;

    return x < 0 || x >= gridWidth || y < 0 || y >= gridHeight;
  }

  /**
   * Check if projectile hit something
   * @param projectile - Projectile to check
   * @param world - ECS World
   * @returns Entity ID of hit entity, or null
   */
  checkCollision(projectile: Projectile, world: World): EntityId | null {
    // Get all entities with position, health, and team
    const entities = world.getEntitiesWith(
      ComponentTypes.POSITION,
      ComponentTypes.HEALTH,
      ComponentTypes.TEAM
    );

    for (const entity of entities) {
      // Skip self and already hit entities
      if (entity.id === projectile.ownerId) continue;
      if (projectile.hitEntities.has(entity.id)) continue;

      const position = entity.getComponent<PositionComponent>(
        ComponentTypes.POSITION
      );
      const team = entity.getComponent<TeamComponent>(ComponentTypes.TEAM);
      const health = entity.getComponent<HealthComponent>(ComponentTypes.HEALTH);

      if (!position || !team || !health) continue;
      if (health.isDead) continue;

      // Check if on same grid cell
      if (
        position.gridX === projectile.gridPosition.x &&
        position.gridY === projectile.gridPosition.y
      ) {
        // Check if enemy (projectile owner vs entity team)
        const ownerTeam: TeamComponent = {
          type: ComponentTypes.TEAM,
          team: projectile.owner,
        };

        if (areEnemies(ownerTeam, team)) {
          return entity.id;
        }
      }
    }

    return null;
  }

  /**
   * Handle collision between projectile and entity
   */
  private handleCollision(
    world: World,
    projectile: Projectile,
    targetId: EntityId
  ): void {
    const target = world.getEntity(targetId);
    if (!target) return;

    // Mark as hit for pierce tracking
    projectile.hitEntities.add(targetId);

    // Get target's element (default to Null)
    const targetElementComp = target.getComponent<ElementComponent>(ComponentTypes.ELEMENT);
    const targetElement: Element = targetElementComp?.element
      ? (targetElementComp.element.charAt(0).toUpperCase() + targetElementComp.element.slice(1)) as Element
      : "Null";

    // Calculate damage
    const damageContext: DamageContext = {
      baseDamage: projectile.damage,
      attackerElement: projectile.element,
      defenderElement: targetElement,
    };

    const result = calculateDamage(damageContext);

    // Apply damage
    applyDamageToEntity(world, targetId, result.finalDamage);

    // Apply knockback if charged shot
    if (projectile.knockback) {
      const targetPos = target.getComponent<PositionComponent>(ComponentTypes.POSITION);
      if (targetPos) {
        // Move entity back 1 panel opposite to projectile direction
        let knockbackX = 0;
        let knockbackY = 0;

        switch (projectile.direction) {
          case "left":
            knockbackX = 1; // Push right
            break;
          case "right":
            knockbackX = -1; // Push left
            break;
          case "up":
            knockbackY = 1; // Push down
            break;
          case "down":
            knockbackY = -1; // Push up
            break;
        }

        // Create updated position component
        const updatedPosition: PositionComponent = {
          ...targetPos,
          gridX: targetPos.gridX + knockbackX,
          gridY: targetPos.gridY + knockbackY,
        };
        target.addComponent(updatedPosition);
      }
    }

    // Grant invincibility frames to target
    const targetHealth = target.getComponent<HealthComponent>(ComponentTypes.HEALTH);
    if (targetHealth) {
      const updatedHealth: HealthComponent = {
        ...targetHealth,
        invincibilityFrames: 60, // 1 second of invincibility at 60fps
      };
      target.addComponent(updatedHealth);
    }
  }

  /**
   * Remove a projectile from the system
   */
  private removeProjectile(world: World, entityId: EntityId): void {
    this.projectiles.delete(entityId);
    world.destroyEntity(entityId);
  }

  /**
   * Get a projectile by entity ID
   */
  getProjectile(entityId: EntityId): Projectile | undefined {
    return this.projectiles.get(entityId);
  }

  /**
   * Get all active projectiles
   */
  getAllProjectiles(): Projectile[] {
    return Array.from(this.projectiles.values()).filter((p) => p.active);
  }

  /**
   * Get projectiles by owner
   */
  getProjectilesByOwner(ownerId: EntityId): Projectile[] {
    return Array.from(this.projectiles.values()).filter(
      (p) => p.active && p.ownerId === ownerId
    );
  }

  /**
   * Clear all projectiles
   */
  clear(world: World): void {
    for (const entityId of this.projectiles.keys()) {
      world.destroyEntity(entityId);
    }
    this.projectiles.clear();
  }

  /**
   * Reset the system
   */
  reset(world: World): void {
    this.clear(world);
    this.gridOffset = { x: 0, y: 0 };
  }
}

// ============================================================================
// Factory Function
// ============================================================================

/**
 * Create a new ProjectileSystem instance
 * @returns ProjectileSystem instance
 */
export function createProjectileSystem(): ProjectileSystem {
  return new ProjectileSystem();
}
