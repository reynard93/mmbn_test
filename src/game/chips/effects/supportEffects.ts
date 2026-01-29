/**
 * Support Chip Effects
 * Recovery, Defense, Panel Change, and other utility chip effects
 */

import type { ChipEffectHandler, ChipEffectContext, ChipEffectResult } from "../ChipEffectSystem";
import { createEmptyResult, createHitResult, getTargetPanels } from "../ChipEffectSystem";
import { ComponentTypes } from "../../ecs/types";
import type { HealthComponent } from "../../ecs/components/HealthComponent";
import type { PositionComponent } from "../../ecs/components/PositionComponent";
import type { GridPosition } from "@/types/battle";
import type { PanelType, StatusEffect } from "@/types/chip";
import type { StatusEffect as InternalStatusEffect } from "../../ecs/components/StatusEffectComponent";
import {
  addStatusEffect,
  createStatusEffectComponent,
} from "../../ecs/components/StatusEffectComponent";

// ============================================================================
// Status Effect Type Mapping
// ============================================================================

/**
 * Map chip StatusEffectType to internal StatusEffect type
 * @param chipEffectType - The effect type from chip definition
 * @returns Internal status effect type
 */
function mapToInternalStatusEffect(chipEffectType: string): InternalStatusEffect | null {
  const mapping: Record<string, InternalStatusEffect> = {
    Paralyze: "paralyzed",
    Freeze: "frozen",
    Stun: "stunned",
    Blind: "blinded",
    Confuse: "confused",
    Poison: "poisoned",
    Slow: "slowed",
    Invisible: "weakened", // Invisible maps to weakened (cannot target = weaker)
    Barrier: "shielded",
    Aura: "shielded",
    SuperArmor: "shielded",
  };

  const internalType = mapping[chipEffectType];
  if (!internalType) {
    console.warn(`Unknown status effect type: ${chipEffectType}`);
    return null;
  }

  return internalType;
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get user's position from the grid
 */
function getUserPosition(ctx: ChipEffectContext): GridPosition | null {
  return ctx.grid.getEntityPosition(ctx.userId);
}

/**
 * Get user entity
 */
function getUserEntity(ctx: ChipEffectContext) {
  return ctx.world.getEntity(ctx.userId);
}

// ============================================================================
// Recovery Effects
// ============================================================================

/**
 * Generic recovery effect - heals user by chip's baseDamage amount
 * Used for Recov10, Recov30, Recov50, etc.
 */
export const recoveryEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const entity = getUserEntity(ctx);
  if (!entity) return createEmptyResult(false, "User entity not found");

  const health = entity.getComponent<HealthComponent>(ComponentTypes.HEALTH);
  if (!health) return createEmptyResult(false, "User has no health component");

  // Recovery chips use baseDamage field for heal amount (0 in chip data)
  // We need to parse the chip name to get the heal amount
  const chipName = ctx.chip.chip.name;
  let healAmount = 0;

  // Parse heal amount from chip name (Recov10, Recov30, etc.)
  const match = chipName.match(/Recov(\d+)/i);
  if (match && match[1]) {
    healAmount = parseInt(match[1], 10);
  }

  // Apply healing
  const oldHP = health.current;
  health.current = Math.min(health.max, health.current + healAmount);
  const actualHeal = health.current - oldHP;

  const userPos = getUserPosition(ctx);
  return {
    success: true,
    hitEntities: [ctx.userId],
    totalDamage: -actualHeal, // Negative damage = healing
    affectedPanels: userPos ? [userPos] : [],
    appliedStatuses: [],
  };
};

/**
 * Recov10 - Recovers 10 HP
 */
export const recov10Effect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const entity = getUserEntity(ctx);
  if (!entity) return createEmptyResult(false, "User entity not found");

  const health = entity.getComponent<HealthComponent>(ComponentTypes.HEALTH);
  if (!health) return createEmptyResult(false, "User has no health component");

  const oldHP = health.current;
  health.current = Math.min(health.max, health.current + 10);
  const actualHeal = health.current - oldHP;

  const userPos = getUserPosition(ctx);
  return {
    success: true,
    hitEntities: [ctx.userId],
    totalDamage: -actualHeal,
    affectedPanels: userPos ? [userPos] : [],
    appliedStatuses: [],
  };
};

/**
 * Recov30 - Recovers 30 HP
 */
export const recov30Effect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const entity = getUserEntity(ctx);
  if (!entity) return createEmptyResult(false, "User entity not found");

  const health = entity.getComponent<HealthComponent>(ComponentTypes.HEALTH);
  if (!health) return createEmptyResult(false, "User has no health component");

  const oldHP = health.current;
  health.current = Math.min(health.max, health.current + 30);
  const actualHeal = health.current - oldHP;

  const userPos = getUserPosition(ctx);
  return {
    success: true,
    hitEntities: [ctx.userId],
    totalDamage: -actualHeal,
    affectedPanels: userPos ? [userPos] : [],
    appliedStatuses: [],
  };
};

/**
 * Recov50 - Recovers 50 HP
 */
export const recov50Effect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const entity = getUserEntity(ctx);
  if (!entity) return createEmptyResult(false, "User entity not found");

  const health = entity.getComponent<HealthComponent>(ComponentTypes.HEALTH);
  if (!health) return createEmptyResult(false, "User has no health component");

  const oldHP = health.current;
  health.current = Math.min(health.max, health.current + 50);
  const actualHeal = health.current - oldHP;

  const userPos = getUserPosition(ctx);
  return {
    success: true,
    hitEntities: [ctx.userId],
    totalDamage: -actualHeal,
    affectedPanels: userPos ? [userPos] : [],
    appliedStatuses: [],
  };
};

// ============================================================================
// Defense Effects
// ============================================================================

/**
 * Barrier - Creates a barrier that blocks one hit
 */
export const barrierEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const entity = getUserEntity(ctx);
  if (!entity) return createEmptyResult(false, "User entity not found");

  const userPos = getUserPosition(ctx);
  const status: StatusEffect = { type: "Barrier", duration: -1 }; // -1 = until removed

  // Add status effect component to entity if not present
  if (!entity.hasComponent(ComponentTypes.STATUS_EFFECT)) {
    const statusComponent = createStatusEffectComponent();
    const internalEffect = mapToInternalStatusEffect("Barrier");
    if (internalEffect) {
      // Add shielded effect with -1 duration (until removed)
      const updatedComponent = addStatusEffect(statusComponent, internalEffect, -1);
      // Store component on entity for system processing
      (entity as { statusEffectComponent?: typeof updatedComponent }).statusEffectComponent = updatedComponent;
    }
  }

  return {
    success: true,
    hitEntities: [ctx.userId],
    totalDamage: 0,
    affectedPanels: userPos ? [userPos] : [],
    appliedStatuses: [{ entityId: ctx.userId, status }],
  };
};

/**
 * Barrier100 - Barrier that blocks up to 100 damage
 */
export const barrier100Effect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const entity = getUserEntity(ctx);
  if (!entity) return createEmptyResult(false, "User entity not found");

  const userPos = getUserPosition(ctx);
  const status: StatusEffect = { type: "Aura", duration: -1, threshold: 100 };

  // Add status effect component to entity if not present
  if (!entity.hasComponent(ComponentTypes.STATUS_EFFECT)) {
    const statusComponent = createStatusEffectComponent();
    const internalEffect = mapToInternalStatusEffect("Aura");
    if (internalEffect) {
      const updatedComponent = addStatusEffect(statusComponent, internalEffect, -1);
      (entity as { statusEffectComponent?: typeof updatedComponent }).statusEffectComponent = updatedComponent;
    }
  }

  return {
    success: true,
    hitEntities: [ctx.userId],
    totalDamage: 0,
    affectedPanels: userPos ? [userPos] : [],
    appliedStatuses: [{ entityId: ctx.userId, status }],
  };
};

/**
 * Invis - Make user intangible/invisible
 */
export const invisEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const entity = getUserEntity(ctx);
  if (!entity) return createEmptyResult(false, "User entity not found");

  const userPos = getUserPosition(ctx);
  const status: StatusEffect = { type: "Invisible", duration: 3 }; // 3 turns

  // Add status effect component to entity if not present
  if (!entity.hasComponent(ComponentTypes.STATUS_EFFECT)) {
    const statusComponent = createStatusEffectComponent();
    const internalEffect = mapToInternalStatusEffect("Invisible");
    if (internalEffect) {
      // Convert turns to frames (assuming 60fps, ~3 seconds per turn = 180 frames)
      const frames = status.duration * 180;
      const updatedComponent = addStatusEffect(statusComponent, internalEffect, frames);
      (entity as { statusEffectComponent?: typeof updatedComponent }).statusEffectComponent = updatedComponent;
    }
  }

  return {
    success: true,
    hitEntities: [ctx.userId],
    totalDamage: 0,
    affectedPanels: userPos ? [userPos] : [],
    appliedStatuses: [{ entityId: ctx.userId, status }],
  };
};

/**
 * Shadow - Extended invisibility
 */
export const shadowEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const entity = getUserEntity(ctx);
  if (!entity) return createEmptyResult(false, "User entity not found");

  const userPos = getUserPosition(ctx);
  const status: StatusEffect = { type: "Invisible", duration: 5 }; // 5 turns

  // Add status effect component to entity if not present
  if (!entity.hasComponent(ComponentTypes.STATUS_EFFECT)) {
    const statusComponent = createStatusEffectComponent();
    const internalEffect = mapToInternalStatusEffect("Invisible");
    if (internalEffect) {
      // Convert turns to frames (assuming 60fps, ~3 seconds per turn = 180 frames)
      const frames = status.duration * 180;
      const updatedComponent = addStatusEffect(statusComponent, internalEffect, frames);
      (entity as { statusEffectComponent?: typeof updatedComponent }).statusEffectComponent = updatedComponent;
    }
  }

  return {
    success: true,
    hitEntities: [ctx.userId],
    totalDamage: 0,
    affectedPanels: userPos ? [userPos] : [],
    appliedStatuses: [{ entityId: ctx.userId, status }],
  };
};

// ============================================================================
// Panel Change Effects
// ============================================================================

/**
 * AreaGrab - Steal frontmost enemy column
 */
export const areaGrabEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  // Determine which side to grab from
  const side = ctx.facingDirection === 1 ? "player" : "enemy";
  ctx.grid.areaGrab(side);

  // Get affected panels (the column that was grabbed)
  const affectedPanels: GridPosition[] = [];
  if (side === "player") {
    // Player grabbed enemy column - find leftmost enemy column
    for (let x = 0; x < 6; x++) {
      const panel = ctx.grid.getPanel(x, 0);
      if (panel?.owner === "player" && x >= 3) {
        for (let y = 0; y < 3; y++) {
          affectedPanels.push({ x, y });
        }
        break;
      }
    }
  }

  return {
    success: true,
    hitEntities: [],
    totalDamage: 0,
    affectedPanels,
    appliedStatuses: [],
  };
};

/**
 * PanelGrab - Steal one enemy panel
 */
export const panelGrabEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  // Grab the panel directly ahead
  const targetX = userPos.x + ctx.facingDirection;
  const panel = ctx.grid.getPanel(targetX, userPos.y);

  if (panel) {
    const newOwner = ctx.facingDirection === 1 ? "player" : "enemy";
    ctx.grid.setPanelOwner(targetX, userPos.y, newOwner);
  }

  return {
    success: true,
    hitEntities: [],
    totalDamage: 0,
    affectedPanels: panel ? [{ x: targetX, y: userPos.y }] : [],
    appliedStatuses: [],
  };
};

/**
 * Generic panel change effect
 * Changes panels to the type specified in chip effect
 */
export const panelChangeEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  const effect = ctx.chip.chip.effect;
  const panelType = effect.panelType;
  if (!panelType) return createEmptyResult(false, "No panel type specified");

  const targets = getTargetPanels(ctx.grid, userPos, effect, ctx.facingDirection);

  for (const target of targets) {
    ctx.grid.setPanelType(target.x, target.y, panelType);
  }

  return {
    success: true,
    hitEntities: [],
    totalDamage: 0,
    affectedPanels: targets,
    appliedStatuses: [],
  };
};

/**
 * IceSeed - Changes panels to ice
 */
export const iceSeedEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  // 2x2 area ahead
  const targets: GridPosition[] = [];
  const startX = userPos.x + ctx.facingDirection;

  for (let dx = 0; dx < 2; dx++) {
    for (let dy = -1; dy <= 0; dy++) {
      const x = startX + ctx.facingDirection * dx;
      const y = userPos.y + dy;
      if (ctx.grid.isValidPosition(x, y)) {
        ctx.grid.setPanelType(x, y, "Ice");
        targets.push({ x, y });
      }
    }
  }

  return {
    success: true,
    hitEntities: [],
    totalDamage: 0,
    affectedPanels: targets,
    appliedStatuses: [],
  };
};

/**
 * LavaSeed - Changes panels to lava
 */
export const lavaSeedEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  const targets: GridPosition[] = [];
  const startX = userPos.x + ctx.facingDirection;

  for (let dx = 0; dx < 2; dx++) {
    for (let dy = -1; dy <= 0; dy++) {
      const x = startX + ctx.facingDirection * dx;
      const y = userPos.y + dy;
      if (ctx.grid.isValidPosition(x, y)) {
        ctx.grid.setPanelType(x, y, "Lava");
        targets.push({ x, y });
      }
    }
  }

  return {
    success: true,
    hitEntities: [],
    totalDamage: 0,
    affectedPanels: targets,
    appliedStatuses: [],
  };
};

/**
 * GrassSeed - Changes panels to grass
 */
export const grassSeedEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  const targets: GridPosition[] = [];
  const startX = userPos.x + ctx.facingDirection;

  for (let dx = 0; dx < 2; dx++) {
    for (let dy = -1; dy <= 0; dy++) {
      const x = startX + ctx.facingDirection * dx;
      const y = userPos.y + dy;
      if (ctx.grid.isValidPosition(x, y)) {
        ctx.grid.setPanelType(x, y, "Grass");
        targets.push({ x, y });
      }
    }
  }

  return {
    success: true,
    hitEntities: [],
    totalDamage: 0,
    affectedPanels: targets,
    appliedStatuses: [],
  };
};

/**
 * Repair - Repairs broken panels on your side
 */
export const repairEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  const side = ctx.facingDirection === 1 ? "player" : "enemy";
  const panels = ctx.grid.getPanelsByOwner(side);
  const affectedPanels: GridPosition[] = [];

  for (const panel of panels) {
    if (panel.type === "Hole" || panel.type === "Cracked") {
      ctx.grid.repairPanel(panel.x, panel.y);
      affectedPanels.push({ x: panel.x, y: panel.y });
    }
  }

  return {
    success: true,
    hitEntities: [],
    totalDamage: 0,
    affectedPanels,
    appliedStatuses: [],
  };
};

// ============================================================================
// Generic Heal Handler
// ============================================================================

/**
 * Generic heal effect handler
 * Used as fallback for heal chips without specific handlers
 */
export const genericHealEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  return recoveryEffect(ctx);
};

/**
 * Generic status effect handler
 */
export const genericStatusEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const entity = getUserEntity(ctx);
  if (!entity) return createEmptyResult(false, "User entity not found");

  const effect = ctx.chip.chip.effect;
  const statusEffect = effect.statusEffect;
  if (!statusEffect) return createEmptyResult(false, "No status effect specified");

  const userPos = getUserPosition(ctx);

  return {
    success: true,
    hitEntities: [ctx.userId],
    totalDamage: 0,
    affectedPanels: userPos ? [userPos] : [],
    appliedStatuses: [{ entityId: ctx.userId, status: statusEffect }],
  };
};

// ============================================================================
// Effect Registration Map
// ============================================================================

/**
 * Map of chip names to their effect handlers
 */
export const supportEffects: Record<string, ChipEffectHandler> = {
  // Recovery family
  recov10: recov10Effect,
  recov30: recov30Effect,
  recov50: recov50Effect,
  recov80: recoveryEffect,
  recov120: recoveryEffect,
  recov150: recoveryEffect,
  recov200: recoveryEffect,
  recov300: recoveryEffect,

  // Defense family
  barrier: barrierEffect,
  barrier100: barrier100Effect,
  barrier200: barrier100Effect, // Same logic, different threshold
  invis: invisEffect,
  shadow: shadowEffect,

  // Panel change family
  areagrab: areaGrabEffect,
  panelgrab: panelGrabEffect,
  iceseed: iceSeedEffect,
  lavaseed: lavaSeedEffect,
  grassseed: grassSeedEffect,
  holyseed: panelChangeEffect,
  sandseed: panelChangeEffect,
  metalseed: panelChangeEffect,
  repair: repairEffect,
};
