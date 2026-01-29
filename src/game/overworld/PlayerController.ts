/**
 * PlayerController - Handles player movement and interaction in overworld
 * 
 * Implements grid-based movement with smooth animation transitions,
 * collision detection, and interaction with objects.
 */

import type { Direction } from '../input/InputManager';
import type { TileMap } from './TileMap';
import { isWalkable, getTile, getConnection, isInBounds } from './TileMap';
import type { Interactable, InteractableRegistry, InteractionResult } from './Interactable';
import { canInteract, getInteractionResult } from './Interactable';

// ============================================================================
// Types
// ============================================================================

/**
 * Cardinal directions for player facing
 */
export type FacingDirection = 'up' | 'down' | 'left' | 'right';

/**
 * Player state in the overworld
 */
export interface OverworldPlayer {
  /** Grid X position */
  x: number;
  /** Grid Y position */
  y: number;
  /** Direction player is facing */
  facing: FacingDirection;
  /** Whether player is currently moving */
  isMoving: boolean;
  /** Movement animation progress (0-1) */
  moveProgress: number;
  /** Previous X position (for interpolation) */
  prevX: number;
  /** Previous Y position (for interpolation) */
  prevY: number;
  /** Current animation state */
  animationState: PlayerAnimationState;
  /** Steps taken (for encounter calculation) */
  stepCount: number;
  /** Whether player can move (false during cutscenes, etc.) */
  canMove: boolean;
}

/**
 * Player animation states
 */
export type PlayerAnimationState = 'idle' | 'walk' | 'interact' | 'jack_in' | 'jack_out';

/**
 * Movement result
 */
export interface MoveResult {
  /** Whether movement was successful */
  success: boolean;
  /** Reason for failure (if any) */
  reason?: 'blocked' | 'out_of_bounds' | 'disabled' | 'already_moving';
  /** Connection triggered (if any) */
  connection?: ReturnType<typeof getConnection>;
}

/**
 * Interaction result from player controller
 */
export interface PlayerInteractionResult {
  /** Whether interaction occurred */
  success: boolean;
  /** The interactable that was interacted with */
  interactable?: Interactable;
  /** The result of the interaction */
  result?: InteractionResult;
  /** Position of interaction target */
  targetPosition?: { x: number; y: number };
}

// ============================================================================
// Constants
// ============================================================================

/** Movement speed in tiles per second */
export const MOVEMENT_SPEED = 4;

/** Time to move one tile in milliseconds */
export const TILE_MOVE_TIME_MS = 1000 / MOVEMENT_SPEED;

/** Direction vectors */
export const DIRECTION_VECTORS: Record<FacingDirection, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create a new overworld player at specified position
 */
export function createOverworldPlayer(
  x: number,
  y: number,
  facing: FacingDirection = 'down'
): OverworldPlayer {
  return {
    x,
    y,
    facing,
    isMoving: false,
    moveProgress: 0,
    prevX: x,
    prevY: y,
    animationState: 'idle',
    stepCount: 0,
    canMove: true,
  };
}

// ============================================================================
// PlayerController Class
// ============================================================================

/**
 * Controller for player movement and interaction in the overworld
 */
export class PlayerController {
  private storyFlags: Set<string>;

  constructor(storyFlags?: Set<string>) {
    this.storyFlags = storyFlags ?? new Set();
  }

  /**
   * Set story flags for interaction checks
   */
  setStoryFlags(flags: Set<string>): void {
    this.storyFlags = flags;
  }

  /**
   * Attempt to move player in a direction
   * @returns Updated player state and move result
   */
  move(
    player: OverworldPlayer,
    direction: Direction,
    map: TileMap
  ): { player: OverworldPlayer; result: MoveResult } {
    // Can't move if direction is null
    if (direction === null) {
      return { player, result: { success: false, reason: 'disabled' } };
    }

    // Can't move if player is disabled
    if (!player.canMove) {
      return { player, result: { success: false, reason: 'disabled' } };
    }

    // Can't start new movement while already moving
    if (player.isMoving) {
      return { player, result: { success: false, reason: 'already_moving' } };
    }

    // Update facing direction
    const facingDirection = direction as FacingDirection;
    const vector = DIRECTION_VECTORS[facingDirection];
    const targetX = player.x + vector.dx;
    const targetY = player.y + vector.dy;

    // Check bounds
    if (!isInBounds(map, targetX, targetY)) {
      // Check for edge connection
      const connection = getConnection(map, player.x, player.y);
      if (connection && !connection.requiresInteraction) {
        return {
          player: { ...player, facing: facingDirection },
          result: { success: false, reason: 'out_of_bounds', connection },
        };
      }
      return {
        player: { ...player, facing: facingDirection },
        result: { success: false, reason: 'out_of_bounds' },
      };
    }

    // Check if target tile is walkable
    if (!isWalkable(map, targetX, targetY)) {
      return {
        player: { ...player, facing: facingDirection },
        result: { success: false, reason: 'blocked' },
      };
    }

    // Check for auto-connection at target position
    const connection = getConnection(map, targetX, targetY);

    // Start movement
    const newPlayer: OverworldPlayer = {
      ...player,
      facing: facingDirection,
      isMoving: true,
      moveProgress: 0,
      prevX: player.x,
      prevY: player.y,
      x: targetX,
      y: targetY,
      animationState: 'walk',
    };

    return {
      player: newPlayer,
      result: {
        success: true,
        connection: connection?.requiresInteraction ? undefined : connection,
      },
    };
  }

  /**
   * Update player movement animation
   * @param delta Time since last update in milliseconds
   * @returns Updated player state and whether movement completed
   */
  update(
    player: OverworldPlayer,
    delta: number
  ): { player: OverworldPlayer; completed: boolean } {
    if (!player.isMoving) {
      return { player, completed: false };
    }

    // Calculate progress increment
    const progressIncrement = delta / TILE_MOVE_TIME_MS;
    const newProgress = Math.min(1, player.moveProgress + progressIncrement);

    if (newProgress >= 1) {
      // Movement complete
      return {
        player: {
          ...player,
          isMoving: false,
          moveProgress: 0,
          prevX: player.x,
          prevY: player.y,
          animationState: 'idle',
          stepCount: player.stepCount + 1,
        },
        completed: true,
      };
    }

    // Movement in progress
    return {
      player: {
        ...player,
        moveProgress: newProgress,
      },
      completed: false,
    };
  }

  /**
   * Get interpolated position for smooth rendering
   */
  getInterpolatedPosition(player: OverworldPlayer): { x: number; y: number } {
    if (!player.isMoving) {
      return { x: player.x, y: player.y };
    }

    // Ease function for smoother movement
    const eased = this.easeInOutQuad(player.moveProgress);
    
    return {
      x: player.prevX + (player.x - player.prevX) * eased,
      y: player.prevY + (player.y - player.prevY) * eased,
    };
  }

  /**
   * Attempt to interact with object in front of player
   */
  interact(
    player: OverworldPlayer,
    _map: TileMap,
    registry: InteractableRegistry
  ): PlayerInteractionResult {
    // Can't interact while moving
    if (player.isMoving) {
      return { success: false };
    }

    // Get position in front of player
    const vector = DIRECTION_VECTORS[player.facing];
    const targetX = player.x + vector.dx;
    const targetY = player.y + vector.dy;

    // Check for interactable at target position
    const interactable = registry.getAtPosition(targetX, targetY);
    
    if (!interactable) {
      // Also check current position (for floor items, jack-in points)
      const currentInteractable = registry.getAtPosition(player.x, player.y);
      if (currentInteractable && canInteract(currentInteractable, this.storyFlags)) {
        return {
          success: true,
          interactable: currentInteractable,
          result: getInteractionResult(currentInteractable),
          targetPosition: { x: player.x, y: player.y },
        };
      }
      return { success: false };
    }

    // Check if we can interact
    if (!canInteract(interactable, this.storyFlags)) {
      return { success: false };
    }

    // Get interaction result
    const result = getInteractionResult(interactable);

    return {
      success: true,
      interactable,
      result,
      targetPosition: { x: targetX, y: targetY },
    };
  }

  /**
   * Check for interactable at current position (for auto-interactions)
   */
  checkCurrentPosition(
    player: OverworldPlayer,
    registry: InteractableRegistry
  ): Interactable | null {
    const interactable = registry.getAtPosition(player.x, player.y);
    if (interactable && canInteract(interactable, this.storyFlags)) {
      return interactable;
    }
    return null;
  }

  /**
   * Check for door/connection that requires interaction
   */
  checkDoorInteraction(
    player: OverworldPlayer,
    map: TileMap
  ): ReturnType<typeof getConnection> | null {
    const vector = DIRECTION_VECTORS[player.facing];
    const targetX = player.x + vector.dx;
    const targetY = player.y + vector.dy;

    const tile = getTile(map, targetX, targetY);
    if (tile?.type === 'door') {
      const connection = getConnection(map, targetX, targetY);
      if (connection?.requiresInteraction) {
        return connection;
      }
    }

    return null;
  }

  /**
   * Teleport player to a position (for map transitions)
   */
  teleport(
    player: OverworldPlayer,
    x: number,
    y: number,
    facing?: FacingDirection
  ): OverworldPlayer {
    return {
      ...player,
      x,
      y,
      prevX: x,
      prevY: y,
      facing: facing ?? player.facing,
      isMoving: false,
      moveProgress: 0,
      animationState: 'idle',
    };
  }

  /**
   * Set player animation state
   */
  setAnimationState(
    player: OverworldPlayer,
    state: PlayerAnimationState
  ): OverworldPlayer {
    return { ...player, animationState: state };
  }

  /**
   * Enable or disable player movement
   */
  setCanMove(player: OverworldPlayer, canMove: boolean): OverworldPlayer {
    return { ...player, canMove };
  }

  /**
   * Reset step counter (after encounter)
   */
  resetStepCount(player: OverworldPlayer): OverworldPlayer {
    return { ...player, stepCount: 0 };
  }

  /**
   * Check if encounter should trigger
   */
  shouldTriggerEncounter(
    player: OverworldPlayer,
    map: TileMap,
    baseChance: number = 0.1
  ): boolean {
    if (!map.hasEncounters) {
      return false;
    }

    const tile = getTile(map, player.x, player.y);
    if (!tile) {
      return false;
    }

    // Check if tile is an encounter zone
    const isEncounterZone = tile.metadata?.encounterZone ?? (tile.type === 'grass');
    if (!isEncounterZone) {
      return false;
    }

    // Calculate encounter chance
    const tileRate = tile.metadata?.encounterRate ?? 1.0;
    const mapRate = map.baseEncounterRate ?? baseChance;
    const finalChance = mapRate * tileRate;

    // Increase chance based on steps taken
    const stepBonus = Math.min(player.stepCount * 0.01, 0.3);
    
    return Math.random() < (finalChance + stepBonus);
  }

  // ============================================================================
  // Private Helpers
  // ============================================================================

  /**
   * Ease-in-out quadratic function for smooth movement
   */
  private easeInOutQuad(t: number): number {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
}

// ============================================================================
// Singleton Instance
// ============================================================================

/**
 * Default player controller instance
 */
export const playerController = new PlayerController();

// ============================================================================
// Hooks for React Integration
// ============================================================================

/**
 * Get pixel position from grid position for rendering
 */
export function getPixelPosition(
  gridX: number,
  gridY: number,
  tileSize: number,
  offsetX: number = 0,
  offsetY: number = 0
): { pixelX: number; pixelY: number } {
  return {
    pixelX: gridX * tileSize + offsetX,
    pixelY: gridY * tileSize + offsetY,
  };
}

/**
 * Get grid position from pixel position
 */
export function getGridPosition(
  pixelX: number,
  pixelY: number,
  tileSize: number,
  offsetX: number = 0,
  offsetY: number = 0
): { gridX: number; gridY: number } {
  return {
    gridX: Math.floor((pixelX - offsetX) / tileSize),
    gridY: Math.floor((pixelY - offsetY) / tileSize),
  };
}
