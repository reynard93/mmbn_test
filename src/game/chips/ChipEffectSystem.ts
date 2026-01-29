/**
 * ChipEffectSystem - Executes chip effects during battle
 * Based on MECHANICS.md Section 2 & 8.1
 */

import type { Chip, ChipInstance, AttackEffect, PanelType, StatusEffect } from "@/types/chip";
import type { World } from "../ecs/World";
import type { BattleGrid } from "../battle/BattleGrid";
import type { EntityId } from "../ecs/types";
import type { Entity } from "../ecs/Entity";
import type { GridPosition } from "@/types/battle";

// ============================================================================
// Types
// ============================================================================

/**
 * Context provided to chip effect handlers
 */
export interface ChipEffectContext {
  /** ECS World for entity queries */
  world: World;
  /** Battle grid for panel/position operations */
  grid: BattleGrid;
  /** Entity ID of the chip user */
  userId: EntityId;
  /** The chip instance being used */
  chip: ChipInstance;
  /** Optional target position for targeted chips */
  targetPosition?: GridPosition;
  /** Direction the user is facing (1 = right, -1 = left) */
  facingDirection: 1 | -1;
}

/**
 * Result of executing a chip effect
 */
export interface ChipEffectResult {
  /** Whether the effect executed successfully */
  success: boolean;
  /** Entities that were hit */
  hitEntities: EntityId[];
  /** Total damage dealt */
  totalDamage: number;
  /** Panels that were affected */
  affectedPanels: GridPosition[];
  /** Status effects applied */
  appliedStatuses: Array<{ entityId: EntityId; status: StatusEffect }>;
  /** Error message if failed */
  error?: string;
}

/**
 * Chip effect handler function signature
 */
export type ChipEffectHandler = (context: ChipEffectContext) => ChipEffectResult;

/**
 * Default empty result for failed/no-op effects
 */
export function createEmptyResult(success = false, error?: string): ChipEffectResult {
  return {
    success,
    hitEntities: [],
    totalDamage: 0,
    affectedPanels: [],
    appliedStatuses: [],
    error,
  };
}

/**
 * Create a successful result with hits
 */
export function createHitResult(
  hitEntities: EntityId[],
  totalDamage: number,
  affectedPanels: GridPosition[] = []
): ChipEffectResult {
  return {
    success: true,
    hitEntities,
    totalDamage,
    affectedPanels,
    appliedStatuses: [],
  };
}

// ============================================================================
// ChipEffectSystem
// ============================================================================

/**
 * ChipEffectSystem manages chip effect handlers and executes chips
 */
export class ChipEffectSystem {
  /** Map of chip name to effect handler */
  private handlers: Map<string, ChipEffectHandler> = new Map();

  /** Map of effect type to generic handler */
  private genericHandlers: Map<string, ChipEffectHandler> = new Map();

  /**
   * Register a specific chip effect handler
   * @param chipName - Name of the chip (e.g., "Cannon", "Sword")
   * @param handler - Effect handler function
   */
  registerEffect(chipName: string, handler: ChipEffectHandler): void {
    this.handlers.set(chipName.toLowerCase(), handler);
  }

  /**
   * Register a generic handler for an effect type
   * Used as fallback when no specific handler exists
   * @param effectType - Effect type (e.g., "damage", "heal")
   * @param handler - Generic handler function
   */
  registerGenericHandler(effectType: string, handler: ChipEffectHandler): void {
    this.genericHandlers.set(effectType, handler);
  }

  /**
   * Get handler for a chip
   * @param chipName - Name of the chip
   * @returns Handler or undefined
   */
  getHandler(chipName: string): ChipEffectHandler | undefined {
    return this.handlers.get(chipName.toLowerCase());
  }

  /**
   * Get generic handler for effect type
   * @param effectType - Effect type
   * @returns Handler or undefined
   */
  getGenericHandler(effectType: string): ChipEffectHandler | undefined {
    return this.genericHandlers.get(effectType);
  }

  /**
   * Execute a chip effect
   * @param context - Chip effect context
   * @returns Result of the effect execution
   */
  executeChip(context: ChipEffectContext): ChipEffectResult {
    const chipName = context.chip.chip.name;
    const effectType = context.chip.chip.effect.type;

    // Try specific handler first
    const specificHandler = this.getHandler(chipName);
    if (specificHandler) {
      return specificHandler(context);
    }

    // Fall back to generic handler
    const genericHandler = this.getGenericHandler(effectType);
    if (genericHandler) {
      return genericHandler(context);
    }

    // No handler found
    return createEmptyResult(false, `No handler for chip: ${chipName}`);
  }

  /**
   * Check if a chip has a registered handler
   * @param chipName - Name of the chip
   * @returns true if handler exists
   */
  hasHandler(chipName: string): boolean {
    return this.handlers.has(chipName.toLowerCase());
  }

  /**
   * Get all registered chip names
   * @returns Array of chip names
   */
  getRegisteredChips(): string[] {
    return Array.from(this.handlers.keys());
  }

  /**
   * Clear all handlers (useful for testing)
   */
  clear(): void {
    this.handlers.clear();
    this.genericHandlers.clear();
  }
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Get target panels based on attack range
 * @param grid - Battle grid
 * @param origin - Origin position
 * @param effect - Attack effect definition
 * @param direction - Facing direction (1 = right, -1 = left)
 * @returns Array of target positions
 */
export function getTargetPanels(
  grid: BattleGrid,
  origin: GridPosition,
  effect: AttackEffect,
  direction: 1 | -1
): GridPosition[] {
  const targets: GridPosition[] = [];

  switch (effect.range) {
    case "single": {
      // Single panel ahead
      const targetX = origin.x + direction;
      if (grid.isValidPosition(targetX, origin.y)) {
        targets.push({ x: targetX, y: origin.y });
      }
      break;
    }

    case "line": {
      // Straight line in facing direction
      const maxRange = effect.areaSize?.width ?? 6;
      for (let i = 1; i <= maxRange; i++) {
        const targetX = origin.x + direction * i;
        if (!grid.isValidPosition(targetX, origin.y)) break;
        targets.push({ x: targetX, y: origin.y });
        // Stop at first hit unless piercing
        if (!effect.piercing) {
          const entityAt = grid.getEntityAt(targetX, origin.y);
          if (entityAt) break;
        }
      }
      break;
    }

    case "column": {
      // Vertical column
      const targetX = origin.x + direction;
      for (let y = 0; y < 3; y++) {
        if (grid.isValidPosition(targetX, y)) {
          targets.push({ x: targetX, y });
        }
      }
      break;
    }

    case "area": {
      // Rectangle area
      const width = effect.areaSize?.width ?? 1;
      const height = effect.areaSize?.height ?? 1;
      const startX = origin.x + direction;
      const startY = Math.max(0, origin.y - Math.floor(height / 2));

      for (let dx = 0; dx < width; dx++) {
        for (let dy = 0; dy < height; dy++) {
          const x = startX + direction * dx;
          const y = startY + dy;
          if (grid.isValidPosition(x, y)) {
            targets.push({ x, y });
          }
        }
      }
      break;
    }

    case "cross": {
      // + shape centered on target
      const centerX = origin.x + direction;
      const centerY = origin.y;
      // Center
      if (grid.isValidPosition(centerX, centerY)) {
        targets.push({ x: centerX, y: centerY });
      }
      // Up
      if (grid.isValidPosition(centerX, centerY - 1)) {
        targets.push({ x: centerX, y: centerY - 1 });
      }
      // Down
      if (grid.isValidPosition(centerX, centerY + 1)) {
        targets.push({ x: centerX, y: centerY + 1 });
      }
      // Behind target
      if (grid.isValidPosition(centerX + direction, centerY)) {
        targets.push({ x: centerX + direction, y: centerY });
      }
      break;
    }

    case "spread": {
      // Fan pattern (3x3 centered on target)
      const centerX = origin.x + direction;
      for (let dx = 0; dx < 2; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const x = centerX + direction * dx;
          const y = origin.y + dy;
          if (grid.isValidPosition(x, y)) {
            targets.push({ x, y });
          }
        }
      }
      break;
    }

    case "all": {
      // All enemy panels (columns 3-5 for player, 0-2 for enemy)
      const startCol = direction === 1 ? 3 : 0;
      const endCol = direction === 1 ? 6 : 3;
      for (let x = startCol; x < endCol; x++) {
        for (let y = 0; y < 3; y++) {
          targets.push({ x, y });
        }
      }
      break;
    }

    case "self": {
      // Self-targeting
      targets.push({ x: origin.x, y: origin.y });
      break;
    }
  }

  return targets;
}

/**
 * Calculate damage with elemental modifiers
 * @param baseDamage - Base chip damage
 * @param chipElement - Chip element
 * @param targetElement - Target's element
 * @param panelType - Panel type target is standing on
 * @returns Modified damage value
 */
export function calculateDamage(
  baseDamage: number,
  chipElement: string,
  targetElement: string,
  panelType: PanelType
): number {
  let damage = baseDamage;

  // Elemental weakness chain: Fire > Wood > Elec > Aqua > Fire
  const weaknessMap: Record<string, string> = {
    Fire: "Wood",
    Wood: "Elec",
    Elec: "Aqua",
    Aqua: "Fire",
  };

  // Check for weakness (2x damage)
  if (weaknessMap[chipElement] === targetElement) {
    damage *= 2;
  }

  // Panel bonuses
  if (panelType === "Water" && chipElement === "Elec") {
    damage *= 1.5; // Elec on water = +50%
  }
  if (panelType === "Grass" && chipElement === "Fire") {
    damage *= 2; // Fire on grass = 2x
  }
  if (panelType === "Ice" && chipElement === "Fire") {
    damage *= 0.5; // Fire on ice = -50%
  }

  return Math.floor(damage);
}

// ============================================================================
// Singleton Instance
// ============================================================================

/**
 * Global chip effect system instance
 * Pre-registered with all chip effects
 */
export const chipEffectSystem = new ChipEffectSystem();
