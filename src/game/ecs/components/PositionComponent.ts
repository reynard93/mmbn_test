/**
 * Position Component
 *
 * Tracks entity position in both pixel coordinates and grid coordinates.
 * Used for rendering (pixel) and game logic (grid).
 */

import type { Component, ComponentType } from "../types";
import { ComponentTypes } from "../types";

// ============================================================================
// Position Component
// ============================================================================

/**
 * Position component interface
 */
export interface PositionComponent extends Component {
  readonly type: typeof ComponentTypes.POSITION;
  /** X position in pixels (for rendering) */
  x: number;
  /** Y position in pixels (for rendering) */
  y: number;
  /** Grid column (0-5 for battle grid) */
  gridX: number;
  /** Grid row (0-2 for battle grid) */
  gridY: number;
}

/**
 * Create a position component
 * @param x - X position in pixels
 * @param y - Y position in pixels
 * @param gridX - Grid column
 * @param gridY - Grid row
 * @returns Position component
 */
export function createPositionComponent(
  x: number,
  y: number,
  gridX: number,
  gridY: number
): PositionComponent {
  return {
    type: ComponentTypes.POSITION,
    x,
    y,
    gridX,
    gridY,
  };
}

/**
 * Create a position component from grid coordinates only
 * Pixel coordinates will be calculated based on cell size
 * @param gridX - Grid column
 * @param gridY - Grid row
 * @param cellWidth - Width of each grid cell in pixels
 * @param cellHeight - Height of each grid cell in pixels
 * @param offsetX - Grid offset X in pixels
 * @param offsetY - Grid offset Y in pixels
 * @returns Position component
 */
export function createPositionFromGrid(
  gridX: number,
  gridY: number,
  cellWidth: number = 64,
  cellHeight: number = 64,
  offsetX: number = 0,
  offsetY: number = 0
): PositionComponent {
  return {
    type: ComponentTypes.POSITION,
    x: offsetX + gridX * cellWidth + cellWidth / 2,
    y: offsetY + gridY * cellHeight + cellHeight / 2,
    gridX,
    gridY,
  };
}

/**
 * Type guard for position component
 */
export function isPositionComponent(
  component: Component
): component is PositionComponent {
  return component.type === ComponentTypes.POSITION;
}
