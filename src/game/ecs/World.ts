/**
 * World Manager
 *
 * The World is the container for all entities and systems.
 * It manages entity lifecycle and coordinates system updates.
 */

import type {
  System,
  ComponentType,
  EntityId,
  QueryOptions,
} from "./types";
import { Entity, createEntity } from "./Entity";
import { sortSystemsByPriority } from "./System";

// ============================================================================
// World Class
// ============================================================================

/**
 * World - Container for entities and systems
 *
 * The World manages:
 * - Entity creation and destruction
 * - System registration and execution
 * - Entity queries by component
 */
export class World {
  /** All entities in the world */
  private entities: Map<EntityId, Entity> = new Map();

  /** All registered systems (sorted by priority) */
  private systems: System[] = [];

  /** Entities pending destruction (destroyed at end of update) */
  private pendingDestruction: Set<EntityId> = new Set();

  /** Whether the world is currently updating */
  private isUpdating: boolean = false;

  // ==========================================================================
  // Entity Management
  // ==========================================================================

  /**
   * Create a new entity in the world
   * @param id - Optional entity ID
   * @returns The created entity
   */
  createEntity(id?: EntityId): Entity {
    const entity = createEntity(id);
    this.entities.set(entity.id, entity);
    return entity;
  }

  /**
   * Add an existing entity to the world
   * @param entity - Entity to add
   * @returns The added entity
   */
  addEntity(entity: Entity): Entity {
    this.entities.set(entity.id, entity);
    return entity;
  }

  /**
   * Get an entity by ID
   * @param id - Entity ID
   * @returns Entity or undefined
   */
  getEntity(id: EntityId): Entity | undefined {
    return this.entities.get(id);
  }

  /**
   * Check if an entity exists
   * @param id - Entity ID
   * @returns true if entity exists
   */
  hasEntity(id: EntityId): boolean {
    return this.entities.has(id);
  }

  /**
   * Destroy an entity
   * If called during update, destruction is deferred to end of update
   * @param id - Entity ID to destroy
   */
  destroyEntity(id: EntityId): void {
    if (this.isUpdating) {
      this.pendingDestruction.add(id);
    } else {
      this.removeEntity(id);
    }
  }

  /**
   * Immediately remove an entity (internal use)
   */
  private removeEntity(id: EntityId): void {
    const entity = this.entities.get(id);
    if (entity) {
      entity.clear();
      this.entities.delete(id);
    }
  }

  /**
   * Get all entities
   * @returns Map of all entities
   */
  getAllEntities(): Map<EntityId, Entity> {
    return this.entities;
  }

  /**
   * Get entity count
   * @returns Number of entities
   */
  getEntityCount(): number {
    return this.entities.size;
  }

  // ==========================================================================
  // Entity Queries
  // ==========================================================================

  /**
   * Get all entities with specified components
   * @param componentTypes - Required component types
   * @param options - Query options
   * @returns Array of matching entities
   */
  getEntitiesWith(
    ...componentTypes: ComponentType[]
  ): Entity[];
  getEntitiesWith(
    componentTypes: ComponentType[],
    options?: QueryOptions
  ): Entity[];
  getEntitiesWith(
    componentTypesOrFirst: ComponentType | ComponentType[],
    optionsOrSecond?: QueryOptions | ComponentType,
    ...rest: ComponentType[]
  ): Entity[] {
    // Handle overloads
    let componentTypes: ComponentType[];
    let options: QueryOptions = {};

    if (Array.isArray(componentTypesOrFirst)) {
      componentTypes = componentTypesOrFirst;
      options = (optionsOrSecond as QueryOptions) ?? {};
    } else {
      componentTypes = [
        componentTypesOrFirst,
        ...(typeof optionsOrSecond === "string" ? [optionsOrSecond] : []),
        ...rest,
      ];
    }

    const result: Entity[] = [];
    const activeOnly = options.activeOnly ?? true;
    const limit = options.limit ?? Infinity;

    for (const entity of this.entities.values()) {
      if (result.length >= limit) break;
      if (activeOnly && !entity.isActive) continue;
      if (entity.hasComponents(...componentTypes)) {
        result.push(entity);
      }
    }

    return result;
  }

  /**
   * Get first entity with specified components
   * @param componentTypes - Required component types
   * @returns First matching entity or undefined
   */
  getFirstEntityWith(...componentTypes: ComponentType[]): Entity | undefined {
    for (const entity of this.entities.values()) {
      if (entity.isActive && entity.hasComponents(...componentTypes)) {
        return entity;
      }
    }
    return undefined;
  }

  /**
   * Get entities by tag
   * @param tag - Tag to search for
   * @returns Array of entities with the tag
   */
  getEntitiesByTag(tag: string): Entity[] {
    const result: Entity[] = [];
    for (const entity of this.entities.values()) {
      if (entity.isActive && entity.hasTag(tag)) {
        result.push(entity);
      }
    }
    return result;
  }

  /**
   * Get first entity by tag
   * @param tag - Tag to search for
   * @returns First entity with tag or undefined
   */
  getFirstEntityByTag(tag: string): Entity | undefined {
    for (const entity of this.entities.values()) {
      if (entity.isActive && entity.hasTag(tag)) {
        return entity;
      }
    }
    return undefined;
  }

  // ==========================================================================
  // System Management
  // ==========================================================================

  /**
   * Add a system to the world
   * @param system - System to add
   */
  addSystem(system: System): void {
    this.systems.push(system);
    this.systems = sortSystemsByPriority(this.systems);
    system.init?.();
  }

  /**
   * Remove a system from the world
   * @param name - System name to remove
   * @returns true if system was removed
   */
  removeSystem(name: string): boolean {
    const index = this.systems.findIndex((s) => s.name === name);
    if (index !== -1) {
      const system = this.systems[index]!;
      system.destroy?.();
      this.systems.splice(index, 1);
      return true;
    }
    return false;
  }

  /**
   * Get a system by name
   * @param name - System name
   * @returns System or undefined
   */
  getSystem(name: string): System | undefined {
    return this.systems.find((s) => s.name === name);
  }

  /**
   * Get all systems
   * @returns Array of all systems
   */
  getAllSystems(): System[] {
    return this.systems;
  }

  // ==========================================================================
  // Update Loop
  // ==========================================================================

  /**
   * Update all systems
   * @param delta - Time elapsed since last update (ms)
   */
  update(delta: number): void {
    this.isUpdating = true;

    // Run all systems in priority order
    for (const system of this.systems) {
      system.update(this.entities, delta);
    }

    // Process pending destructions
    for (const id of this.pendingDestruction) {
      this.removeEntity(id);
    }
    this.pendingDestruction.clear();

    this.isUpdating = false;
  }

  // ==========================================================================
  // Lifecycle
  // ==========================================================================

  /**
   * Clear all entities and systems
   */
  clear(): void {
    // Destroy all systems
    for (const system of this.systems) {
      system.destroy?.();
    }
    this.systems = [];

    // Clear all entities
    for (const entity of this.entities.values()) {
      entity.clear();
    }
    this.entities.clear();
    this.pendingDestruction.clear();
  }

  /**
   * Reset the world (clear and reinitialize)
   */
  reset(): void {
    this.clear();
  }
}

// ============================================================================
// World Factory
// ============================================================================

/**
 * Create a new world instance
 * @returns New World instance
 */
export function createWorld(): World {
  return new World();
}
