/**
 * Component Base Types
 *
 * Components are pure data containers with no behavior.
 * This file provides base component creation utilities.
 */

import type { Component, ComponentType } from "./types";

// ============================================================================
// Component Factory
// ============================================================================

/**
 * Create a component with the specified type and data
 * @param type - Component type identifier
 * @param data - Component data (excluding type)
 * @returns Component with type and data merged
 */
export function createComponent<T extends Omit<Component, "type">>(
  type: ComponentType,
  data: T
): T & Component {
  return {
    ...data,
    type,
  };
}

// ============================================================================
// Component Type Guard
// ============================================================================

/**
 * Type guard to check if an object is a valid component
 * @param obj - Object to check
 * @returns true if object is a valid component
 */
export function isComponent(obj: unknown): obj is Component {
  return (
    typeof obj === "object" &&
    obj !== null &&
    "type" in obj &&
    typeof (obj as Component).type === "string"
  );
}

// ============================================================================
// Component Utilities
// ============================================================================

/**
 * Clone a component (shallow copy)
 * @param component - Component to clone
 * @returns New component with same data
 */
export function cloneComponent<T extends Component>(component: T): T {
  return { ...component };
}

/**
 * Merge component data (creates new component, doesn't mutate)
 * @param component - Original component
 * @param updates - Partial updates to apply
 * @returns New component with updates applied
 */
export function updateComponent<T extends Component>(
  component: T,
  updates: Partial<Omit<T, "type">>
): T {
  return {
    ...component,
    ...updates,
  };
}
