/**
 * GridMovement - Movement logic for entities on the battle grid
 * Based on MECHANICS.md Section 1.1
 */

import type { Panel, GridPosition } from "@/types/battle";
import type { EntityId } from "../ecs/types";
import { BattleGrid } from "./BattleGrid";
import {
  canStandOn,
  willBreakOnStep,
  isSlippery,
  slowsMovement,
  getForcedDirection,
} from "./PanelManager";

// ============================================================================
// Types
// ============================================================================

/**
 * Movement direction
 */
export type Direction = "up" | "down" | "left" | "right";

/**
 * Movement result
 */
export interface MovementResult {
  /** Whether movement was successful */
  success: boolean;
  /** New position after movement (same as old if failed) */
  newPosition: GridPosition;
  /** Panel that was stepped off (for crack handling) */
  steppedOffPanel?: Panel;
  /** Whether the stepped-off panel broke */
  panelBroke?: boolean;
  /** Whether movement was affected by ice (sliding) */
  slidOnIce?: boolean;
  /** Whether movement was slowed by swamp */
  wasSlowed?: boolean;
}

/**
 * Entity movement capabilities
 */
export interface MovementCapabilities {
  /** Can pass over holes */
  hasAirShoes?: boolean;
  /** Doesn't break cracked panels */
  hasShadowShoes?: boolean;
  /** Can move to enemy side */
  canCrossToEnemySide?: boolean;
  /** Can move to player side */
  canCrossToPlayerSide?: boolean;
  /** Movement speed multiplier (1.0 = normal) */
  speedMultiplier?: number;
}

// ============================================================================
// Direction Utilities
// ============================================================================

/**
 * Get the delta for a direction
 */
export function getDirectionDelta(direction: Direction): { dx: number; dy: number } {
  switch (direction) {
    case "up":
      return { dx: 0, dy: -1 };
    case "down":
      return { dx: 0, dy: 1 };
    case "left":
      return { dx: -1, dy: 0 };
    case "right":
      return { dx: 1, dy: 0 };
  }
}

/**
 * Get the opposite direction
 */
export function getOppositeDirection(direction: Direction): Direction {
  switch (direction) {
    case "up":
      return "down";
    case "down":
      return "up";
    case "left":
      return "right";
    case "right":
      return "left";
  }
}

/**
 * Get all adjacent positions
 */
export function getAdjacentPositions(x: number, y: number): GridPosition[] {
  return [
    { x: x, y: y - 1 },     // up
    { x: x, y: y + 1 },     // down
    { x: x - 1, y: y },     // left
    { x: x + 1, y: y },     // right
  ];
}

// ============================================================================
// Movement Validation
// ============================================================================

/**
 * Check if an entity can move in a direction
 * @param grid The battle grid
 * @param entityId Entity attempting to move
 * @param direction Direction to move
 * @param capabilities Entity's movement capabilities
 * @returns true if movement is allowed
 */
export function canMove(
  grid: BattleGrid,
  entityId: EntityId,
  direction: Direction,
  capabilities: MovementCapabilities = {}
): boolean {
  const currentPos = grid.getEntityPosition(entityId);
  if (!currentPos) return false;

  const { dx, dy } = getDirectionDelta(direction);
  const newX = currentPos.x + dx;
  const newY = currentPos.y + dy;

  // Check bounds
  if (!grid.isValidPosition(newX, newY)) return false;

  const currentPanel = grid.getPanel(currentPos.x, currentPos.y);
  const targetPanel = grid.getPanel(newX, newY);
  if (!currentPanel || !targetPanel) return false;

  // Check if target panel is passable
  if (!canStandOn(targetPanel, capabilities.hasAirShoes ?? false)) {
    return false;
  }

  // Check if target panel is occupied
  if (grid.getEntityAt(newX, newY) !== null) {
    return false;
  }

  // Check side crossing rules
  const crossingToEnemy = currentPanel.owner === "player" && targetPanel.owner === "enemy";
  const crossingToPlayer = currentPanel.owner === "enemy" && targetPanel.owner === "player";

  if (crossingToEnemy && !capabilities.canCrossToEnemySide) {
    return false;
  }

  if (crossingToPlayer && !capabilities.canCrossToPlayerSide) {
    return false;
  }

  return true;
}

/**
 * Check if movement to a specific position is valid
 */
export function canMoveTo(
  grid: BattleGrid,
  entityId: EntityId,
  targetX: number,
  targetY: number,
  capabilities: MovementCapabilities = {}
): boolean {
  const currentPos = grid.getEntityPosition(entityId);
  if (!currentPos) return false;

  // Must be adjacent
  const dx = Math.abs(targetX - currentPos.x);
  const dy = Math.abs(targetY - currentPos.y);
  if (dx + dy !== 1) return false;

  // Determine direction
  let direction: Direction;
  if (targetX > currentPos.x) direction = "right";
  else if (targetX < currentPos.x) direction = "left";
  else if (targetY > currentPos.y) direction = "down";
  else direction = "up";

  return canMove(grid, entityId, direction, capabilities);
}

// ============================================================================
// Movement Execution
// ============================================================================

/**
 * Move an entity on the grid
 * @param grid The battle grid
 * @param entityId Entity to move
 * @param direction Direction to move
 * @param capabilities Entity's movement capabilities
 * @returns Movement result
 */
export function moveEntityOnGrid(
  grid: BattleGrid,
  entityId: EntityId,
  direction: Direction,
  capabilities: MovementCapabilities = {}
): MovementResult {
  const currentPos = grid.getEntityPosition(entityId);
  if (!currentPos) {
    return {
      success: false,
      newPosition: { x: 0, y: 0 },
    };
  }

  // Check if movement is allowed
  if (!canMove(grid, entityId, direction, capabilities)) {
    return {
      success: false,
      newPosition: currentPos,
    };
  }

  const { dx, dy } = getDirectionDelta(direction);
  const newX = currentPos.x + dx;
  const newY = currentPos.y + dy;

  const steppedOffPanel = grid.getPanel(currentPos.x, currentPos.y);
  const targetPanel = grid.getPanel(newX, newY);

  // Execute the move
  const moved = grid.moveEntity(entityId, newX, newY);
  if (!moved) {
    return {
      success: false,
      newPosition: currentPos,
    };
  }

  const result: MovementResult = {
    success: true,
    newPosition: { x: newX, y: newY },
    steppedOffPanel: steppedOffPanel ?? undefined,
  };

  // Handle cracked panel breaking
  if (steppedOffPanel && willBreakOnStep(steppedOffPanel, capabilities.hasShadowShoes ?? false)) {
    grid.crackPanel(currentPos.x, currentPos.y);
    result.panelBroke = true;
  }

  // Check for ice sliding
  if (targetPanel && isSlippery(targetPanel)) {
    result.slidOnIce = true;
  }

  // Check for swamp slowing
  if (targetPanel && slowsMovement(targetPanel)) {
    result.wasSlowed = true;
  }

  return result;
}

/**
 * Handle ice sliding - continue movement in same direction until stopped
 * @param grid The battle grid
 * @param entityId Entity sliding
 * @param direction Direction of slide
 * @param capabilities Entity's movement capabilities
 * @returns Final position after sliding
 */
export function handleIceSlide(
  grid: BattleGrid,
  entityId: EntityId,
  direction: Direction,
  capabilities: MovementCapabilities = {}
): GridPosition {
  let currentPos = grid.getEntityPosition(entityId);
  if (!currentPos) return { x: 0, y: 0 };

  // Keep sliding until we can't move anymore or hit non-ice panel
  while (true) {
    const panel = grid.getPanelAt(currentPos);
    if (!panel || !isSlippery(panel)) {
      break;
    }

    if (!canMove(grid, entityId, direction, capabilities)) {
      break;
    }

    const result = moveEntityOnGrid(grid, entityId, direction, capabilities);
    if (!result.success) {
      break;
    }

    currentPos = result.newPosition;
  }

  return currentPos;
}

// ============================================================================
// Panel Queries
// ============================================================================

/**
 * Get all adjacent panels to a position
 */
export function getAdjacentPanels(grid: BattleGrid, x: number, y: number): Panel[] {
  const panels: Panel[] = [];
  const positions = getAdjacentPositions(x, y);

  for (const pos of positions) {
    const panel = grid.getPanel(pos.x, pos.y);
    if (panel) {
      panels.push(panel);
    }
  }

  return panels;
}

/**
 * Get all panels an entity can move to
 */
export function getMovablePanels(
  grid: BattleGrid,
  entityId: EntityId,
  capabilities: MovementCapabilities = {}
): Panel[] {
  const currentPos = grid.getEntityPosition(entityId);
  if (!currentPos) return [];

  const panels: Panel[] = [];
  const directions: Direction[] = ["up", "down", "left", "right"];

  for (const direction of directions) {
    if (canMove(grid, entityId, direction, capabilities)) {
      const { dx, dy } = getDirectionDelta(direction);
      const panel = grid.getPanel(currentPos.x + dx, currentPos.y + dy);
      if (panel) {
        panels.push(panel);
      }
    }
  }

  return panels;
}

/**
 * Get panels in a line from a position
 * @param grid The battle grid
 * @param startX Starting X position
 * @param startY Starting Y position
 * @param direction Direction of the line
 * @param maxDistance Maximum panels to check (-1 for unlimited)
 * @returns Array of panels in the line (not including start)
 */
export function getPanelsInLine(
  grid: BattleGrid,
  startX: number,
  startY: number,
  direction: Direction,
  maxDistance: number = -1
): Panel[] {
  const panels: Panel[] = [];
  const { dx, dy } = getDirectionDelta(direction);
  let x = startX + dx;
  let y = startY + dy;
  let distance = 0;

  while (grid.isValidPosition(x, y)) {
    if (maxDistance >= 0 && distance >= maxDistance) break;

    const panel = grid.getPanel(x, y);
    if (panel) {
      panels.push(panel);
    }

    x += dx;
    y += dy;
    distance++;
  }

  return panels;
}

/**
 * Find path between two positions (simple BFS)
 * @param grid The battle grid
 * @param startX Starting X
 * @param startY Starting Y
 * @param endX Target X
 * @param endY Target Y
 * @param capabilities Movement capabilities
 * @returns Array of directions to reach target, or null if no path
 */
export function findPath(
  grid: BattleGrid,
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  capabilities: MovementCapabilities = {}
): Direction[] | null {
  if (startX === endX && startY === endY) return [];

  const visited = new Set<string>();
  const queue: Array<{ x: number; y: number; path: Direction[] }> = [
    { x: startX, y: startY, path: [] },
  ];

  const key = (x: number, y: number) => `${x},${y}`;
  visited.add(key(startX, startY));

  const directions: Direction[] = ["up", "down", "left", "right"];

  while (queue.length > 0) {
    const current = queue.shift()!;

    for (const direction of directions) {
      const { dx, dy } = getDirectionDelta(direction);
      const newX = current.x + dx;
      const newY = current.y + dy;

      if (!grid.isValidPosition(newX, newY)) continue;
      if (visited.has(key(newX, newY))) continue;

      const panel = grid.getPanel(newX, newY);
      if (!panel) continue;
      if (!canStandOn(panel, capabilities.hasAirShoes ?? false)) continue;
      if (grid.getEntityAt(newX, newY) !== null && !(newX === endX && newY === endY)) continue;

      const newPath = [...current.path, direction];

      if (newX === endX && newY === endY) {
        return newPath;
      }

      visited.add(key(newX, newY));
      queue.push({ x: newX, y: newY, path: newPath });
    }
  }

  return null;
}

// ============================================================================
// Arrow Panel Handling
// ============================================================================

/**
 * Apply forced movement from Arrow panels
 * @param grid The battle grid
 * @param entityId Entity on arrow panel
 * @param capabilities Entity's movement capabilities
 * @returns New position after forced movement
 */
export function applyArrowMovement(
  grid: BattleGrid,
  entityId: EntityId,
  capabilities: MovementCapabilities = {}
): MovementResult {
  const currentPos = grid.getEntityPosition(entityId);
  if (!currentPos) {
    return { success: false, newPosition: { x: 0, y: 0 } };
  }

  const panel = grid.getPanelAt(currentPos);
  if (!panel) {
    return { success: false, newPosition: currentPos };
  }

  const forcedDirection = getForcedDirection(panel);
  if (!forcedDirection) {
    return { success: false, newPosition: currentPos };
  }

  return moveEntityOnGrid(grid, entityId, forcedDirection, capabilities);
}
