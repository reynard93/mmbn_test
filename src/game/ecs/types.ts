/**
 * ECS Core Type Definitions
 *
 * Lightweight Entity-Component-System architecture designed to integrate
 * with react-native-game-engine. The game-engine handles the game loop,
 * while this ECS manages entity/component relationships.
 */

// ============================================================================
// Core ECS Types
// ============================================================================

/**
 * Unique identifier for entities
 */
export type EntityId = string;

/**
 * Component type identifier (used for component lookup)
 */
export type ComponentType = string;

/**
 * Base component interface - all components must implement this
 */
export interface Component {
  /** Component type identifier for lookup */
  readonly type: ComponentType;
}

/**
 * Minimal entity interface for system processing
 * (Full Entity class is in Entity.ts)
 */
export interface IEntity {
  /** Unique entity identifier */
  readonly id: EntityId;
  /** Whether this entity is active */
  isActive: boolean;
  /** Check if entity has a component */
  hasComponent(type: ComponentType): boolean;
  /** Check if entity has all specified components */
  hasComponents(...types: ComponentType[]): boolean;
  /** Get a component by type */
  getComponent<T extends Component>(type: ComponentType): T | undefined;
}

/**
 * System interface - processes entities with specific components
 */
export interface System {
  /** Unique system identifier */
  readonly name: string;

  /** Component types this system requires to process an entity */
  readonly requiredComponents: ComponentType[];

  /** Optional priority for system execution order (lower = earlier) */
  readonly priority?: number;

  /**
   * Update method called each frame
   * @param entities - Map of all entities in the world
   * @param delta - Time elapsed since last frame (ms)
   */
  update(entities: Map<EntityId, IEntity>, delta: number): void;

  /**
   * Optional initialization when system is added to world
   */
  init?(): void;

  /**
   * Optional cleanup when system is removed from world
   */
  destroy?(): void;
}

// ============================================================================
// Component Type Constants
// ============================================================================

/**
 * Standard component type identifiers
 * Using constants prevents typos and enables autocomplete
 */
export const ComponentTypes = {
  POSITION: "position",
  SPRITE: "sprite",
  HEALTH: "health",
  COLLIDER: "collider",
  TEAM: "team",
  AI: "ai",
  CHIP: "chip",
  VELOCITY: "velocity",
  ANIMATION: "animation",
  INPUT: "input",
  ELEMENT: "element",
  INVINCIBILITY: "invincibility",
  STATUS_EFFECT: "status_effect",
} as const;

/**
 * Type for component type values
 */
export type ComponentTypeValue =
  (typeof ComponentTypes)[keyof typeof ComponentTypes];

// ============================================================================
// Query Types
// ============================================================================

/**
 * Query result containing entities matching component requirements
 */
export interface QueryResult<T extends IEntity = IEntity> {
  /** Entities matching the query */
  entities: T[];
  /** Component types that were queried */
  componentTypes: ComponentType[];
}

/**
 * Options for entity queries
 */
export interface QueryOptions {
  /** Only include active entities */
  activeOnly?: boolean;
  /** Maximum number of results */
  limit?: number;
}
