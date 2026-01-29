/**
 * Entity Class
 *
 * An entity is a container for components. It has no behavior of its own -
 * all behavior comes from systems that process entities with specific components.
 */

import type { Component, ComponentType, EntityId } from "./types";

// ============================================================================
// Entity Class
// ============================================================================

/**
 * Entity - A container for components
 *
 * Entities are lightweight containers that hold components.
 * They have a unique ID and provide methods to add/remove/query components.
 */
export class Entity {
  /** Unique entity identifier */
  public readonly id: EntityId;

  /** Whether this entity is active (processed by systems) */
  public isActive: boolean = true;

  /** Component storage - maps component type to component instance */
  private components: Map<ComponentType, Component> = new Map();

  /** Tags for quick filtering (e.g., "player", "enemy", "projectile") */
  private tags: Set<string> = new Set();

  /**
   * Create a new entity
   * @param id - Unique identifier (auto-generated if not provided)
   */
  constructor(id?: EntityId) {
    this.id = id ?? generateEntityId();
  }

  // ==========================================================================
  // Component Management
  // ==========================================================================

  /**
   * Add a component to this entity
   * @param component - Component to add
   * @returns this entity (for chaining)
   */
  addComponent<T extends Component>(component: T): this {
    this.components.set(component.type, component);
    return this;
  }

  /**
   * Get a component by type
   * @param type - Component type to retrieve
   * @returns The component or undefined if not found
   */
  getComponent<T extends Component>(type: ComponentType): T | undefined {
    return this.components.get(type) as T | undefined;
  }

  /**
   * Check if entity has a component
   * @param type - Component type to check
   * @returns true if entity has the component
   */
  hasComponent(type: ComponentType): boolean {
    return this.components.has(type);
  }

  /**
   * Check if entity has all specified components
   * @param types - Component types to check
   * @returns true if entity has all components
   */
  hasComponents(...types: ComponentType[]): boolean {
    return types.every((type) => this.components.has(type));
  }

  /**
   * Remove a component from this entity
   * @param type - Component type to remove
   * @returns true if component was removed
   */
  removeComponent(type: ComponentType): boolean {
    return this.components.delete(type);
  }

  /**
   * Get all components on this entity
   * @returns Array of all components
   */
  getAllComponents(): Component[] {
    return Array.from(this.components.values());
  }

  /**
   * Get all component types on this entity
   * @returns Array of component type identifiers
   */
  getComponentTypes(): ComponentType[] {
    return Array.from(this.components.keys());
  }

  // ==========================================================================
  // Tag Management
  // ==========================================================================

  /**
   * Add a tag to this entity
   * @param tag - Tag to add
   * @returns this entity (for chaining)
   */
  addTag(tag: string): this {
    this.tags.add(tag);
    return this;
  }

  /**
   * Check if entity has a tag
   * @param tag - Tag to check
   * @returns true if entity has the tag
   */
  hasTag(tag: string): boolean {
    return this.tags.has(tag);
  }

  /**
   * Remove a tag from this entity
   * @param tag - Tag to remove
   * @returns true if tag was removed
   */
  removeTag(tag: string): boolean {
    return this.tags.delete(tag);
  }

  /**
   * Get all tags on this entity
   * @returns Array of tags
   */
  getTags(): string[] {
    return Array.from(this.tags);
  }

  // ==========================================================================
  // Lifecycle
  // ==========================================================================

  /**
   * Deactivate this entity (will not be processed by systems)
   */
  deactivate(): void {
    this.isActive = false;
  }

  /**
   * Activate this entity (will be processed by systems)
   */
  activate(): void {
    this.isActive = true;
  }

  /**
   * Clear all components and tags from this entity
   */
  clear(): void {
    this.components.clear();
    this.tags.clear();
  }
}

// ============================================================================
// Entity Factory
// ============================================================================

/** Counter for generating unique entity IDs */
let entityIdCounter = 0;

/**
 * Generate a unique entity ID
 * @returns Unique entity identifier
 */
function generateEntityId(): EntityId {
  return `entity_${++entityIdCounter}_${Date.now().toString(36)}`;
}

/**
 * Reset the entity ID counter (useful for testing)
 */
export function resetEntityIdCounter(): void {
  entityIdCounter = 0;
}

/**
 * Create a new entity with optional ID
 * @param id - Optional entity ID
 * @returns New entity instance
 */
export function createEntity(id?: EntityId): Entity {
  return new Entity(id);
}
