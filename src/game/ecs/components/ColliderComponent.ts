/**
 * Collider Component
 *
 * Defines collision bounds for an entity.
 * Used for hit detection in combat.
 */

import type { Component } from "../types";
import { ComponentTypes } from "../types";

// ============================================================================
// Collider Component
// ============================================================================

/**
 * Collider shape types
 */
export type ColliderShape = "box" | "circle";

/**
 * Collider component interface
 */
export interface ColliderComponent extends Component {
  readonly type: typeof ComponentTypes.COLLIDER;
  /** Collider width in pixels */
  width: number;
  /** Collider height in pixels */
  height: number;
  /** Whether collider is active (can collide) */
  active: boolean;
  /** Offset from entity position (X) */
  offsetX: number;
  /** Offset from entity position (Y) */
  offsetY: number;
  /** Collider shape */
  shape: ColliderShape;
  /** Collision layer (for filtering collisions) */
  layer: string;
  /** Layers this collider can collide with */
  collidesWith: string[];
}

/**
 * Create a collider component
 * @param width - Collider width
 * @param height - Collider height
 * @param options - Optional collider settings
 * @returns Collider component
 */
export function createColliderComponent(
  width: number,
  height: number,
  options: Partial<
    Omit<ColliderComponent, "type" | "width" | "height">
  > = {}
): ColliderComponent {
  return {
    type: ComponentTypes.COLLIDER,
    width,
    height,
    active: options.active ?? true,
    offsetX: options.offsetX ?? 0,
    offsetY: options.offsetY ?? 0,
    shape: options.shape ?? "box",
    layer: options.layer ?? "default",
    collidesWith: options.collidesWith ?? ["default"],
  };
}

/**
 * Check if two box colliders overlap
 * @param a - First collider with position
 * @param aPos - Position of first collider
 * @param b - Second collider with position
 * @param bPos - Position of second collider
 * @returns true if colliders overlap
 */
export function checkBoxCollision(
  a: ColliderComponent,
  aPos: { x: number; y: number },
  b: ColliderComponent,
  bPos: { x: number; y: number }
): boolean {
  if (!a.active || !b.active) return false;

  const aLeft = aPos.x + a.offsetX - a.width / 2;
  const aRight = aPos.x + a.offsetX + a.width / 2;
  const aTop = aPos.y + a.offsetY - a.height / 2;
  const aBottom = aPos.y + a.offsetY + a.height / 2;

  const bLeft = bPos.x + b.offsetX - b.width / 2;
  const bRight = bPos.x + b.offsetX + b.width / 2;
  const bTop = bPos.y + b.offsetY - b.height / 2;
  const bBottom = bPos.y + b.offsetY + b.height / 2;

  return aLeft < bRight && aRight > bLeft && aTop < bBottom && aBottom > bTop;
}

/**
 * Type guard for collider component
 */
export function isColliderComponent(
  component: Component
): component is ColliderComponent {
  return component.type === ComponentTypes.COLLIDER;
}
