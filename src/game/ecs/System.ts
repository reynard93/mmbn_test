/**
 * System Base Class
 *
 * Systems contain the logic that operates on entities with specific components.
 * This provides a base class with common functionality.
 */

import type {
  System,
  ComponentType,
  EntityId,
  IEntity,
} from "./types";
import type { Entity } from "./Entity";

// ============================================================================
// Abstract Base System
// ============================================================================

/**
 * Abstract base class for systems
 *
 * Provides common functionality and enforces the System interface.
 * Extend this class to create custom systems.
 */
export abstract class BaseSystem implements System {
  /** Unique system identifier */
  public abstract readonly name: string;

  /** Component types this system requires */
  public abstract readonly requiredComponents: ComponentType[];

  /** System execution priority (lower = earlier) */
  public readonly priority: number;

  constructor(priority: number = 0) {
    this.priority = priority;
  }

  /**
   * Update method called each frame
   * Override this in subclasses to implement system logic
   */
  public abstract update(
    entities: Map<EntityId, IEntity>,
    delta: number
  ): void;

  /**
   * Optional initialization when system is added to world
   */
  public init(): void {
    // Override in subclass if needed
  }

  /**
   * Optional cleanup when system is removed from world
   */
  public destroy(): void {
    // Override in subclass if needed
  }

  /**
   * Filter entities to only those with required components
   * @param entities - All entities
   * @returns Entities that have all required components
   */
  protected filterEntities(entities: Map<EntityId, IEntity>): IEntity[] {
    const result: IEntity[] = [];
    for (const entity of entities.values()) {
      if (
        entity.isActive &&
        entity.hasComponents(...this.requiredComponents)
      ) {
        result.push(entity);
      }
    }
    return result;
  }

  /**
   * Get a single entity by ID if it has required components
   * @param entities - All entities
   * @param id - Entity ID to find
   * @returns Entity or undefined
   */
  protected getEntity(
    entities: Map<EntityId, IEntity>,
    id: EntityId
  ): IEntity | undefined {
    const entity = entities.get(id);
    if (
      entity &&
      entity.isActive &&
      entity.hasComponents(...this.requiredComponents)
    ) {
      return entity;
    }
    return undefined;
  }
}

// ============================================================================
// System Factory
// ============================================================================

/**
 * Create a simple system from a function
 * Useful for quick prototyping or simple systems
 *
 * @param name - System name
 * @param requiredComponents - Required component types
 * @param updateFn - Update function
 * @param priority - Optional priority
 * @returns System instance
 */
export function createSystem(
  name: string,
  requiredComponents: ComponentType[],
  updateFn: (entities: Map<EntityId, IEntity>, delta: number) => void,
  priority: number = 0
): System {
  return {
    name,
    requiredComponents,
    priority,
    update: updateFn,
  };
}

// ============================================================================
// System Utilities
// ============================================================================

/**
 * Sort systems by priority (lower priority = earlier execution)
 * @param systems - Systems to sort
 * @returns Sorted systems array
 */
export function sortSystemsByPriority(systems: System[]): System[] {
  return [...systems].sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0));
}
