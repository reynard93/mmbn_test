/**
 * Attack Chip Effects
 * Cannon, Sword, Bomb, and other damage-dealing chip effects
 */

import type { ChipEffectHandler, ChipEffectContext, ChipEffectResult } from "../ChipEffectSystem";
import {
  createEmptyResult,
  createHitResult,
  getTargetPanels,
  calculateDamage,
} from "../ChipEffectSystem";
import { ComponentTypes } from "../../ecs/types";
import type { HealthComponent } from "../../ecs/components/HealthComponent";
import type { PositionComponent } from "../../ecs/components/PositionComponent";
import type { TeamComponent } from "../../ecs/components/TeamComponent";
import type { ElementComponent } from "../../ecs/components/ElementComponent";
import type { GridPosition } from "@/types/battle";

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
 * Get user's team
 */
function getUserTeam(ctx: ChipEffectContext): "player" | "enemy" | null {
  const entity = ctx.world.getEntity(ctx.userId);
  if (!entity) return null;
  const teamComp = entity.getComponent<TeamComponent>(ComponentTypes.TEAM);
  return teamComp?.team === "player" || teamComp?.team === "enemy" ? teamComp.team : null;
}

/**
 * Apply damage to entities at target positions
 */
function applyDamageToTargets(
  ctx: ChipEffectContext,
  targets: GridPosition[],
  damage: number
): ChipEffectResult {
  const hitEntities: string[] = [];
  let totalDamage = 0;
  const userTeam = getUserTeam(ctx);

  for (const target of targets) {
    const entityId = ctx.grid.getEntityAt(target.x, target.y);
    if (!entityId) continue;

    const entity = ctx.world.getEntity(entityId);
    if (!entity) continue;

    // Check if enemy (don't hit allies)
    const targetTeam = entity.getComponent<TeamComponent>(ComponentTypes.TEAM);
    if (targetTeam && userTeam && targetTeam.team === userTeam) continue;

    // Get health component
    const health = entity.getComponent<HealthComponent>(ComponentTypes.HEALTH);
    if (!health || health.isDead) continue;

    // Get panel type for damage calculation
    const panel = ctx.grid.getPanel(target.x, target.y);
    const panelType = panel?.type ?? "Normal";

    // Calculate final damage
    const targetElementComp = entity.getComponent<ElementComponent>(ComponentTypes.ELEMENT);
    const targetElement = targetElementComp?.element
      ? (targetElementComp.element.charAt(0).toUpperCase() + targetElementComp.element.slice(1))
      : "Null";
    const finalDamage = calculateDamage(
      damage,
      ctx.chip.chip.element,
      targetElement,
      panelType
    );

    // Apply damage (mutate health component directly for now)
    health.current = Math.max(0, health.current - finalDamage);
    health.isDead = health.current <= 0;

    hitEntities.push(entityId);
    totalDamage += finalDamage;
  }

  return createHitResult(hitEntities, totalDamage, targets);
}

// ============================================================================
// Cannon Family Effects
// ============================================================================

/**
 * Cannon - Fire projectile straight ahead
 * Damage: 40, Range: Line (stops at first enemy)
 */
export const cannonEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  const targets = getTargetPanels(ctx.grid, userPos, ctx.chip.chip.effect, ctx.facingDirection);
  return applyDamageToTargets(ctx, targets, ctx.chip.chip.baseDamage);
};

/**
 * HiCannon - Upgraded cannon with more damage
 * Damage: 80, Range: Line (stops at first enemy)
 */
export const hiCannonEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  const targets = getTargetPanels(ctx.grid, userPos, ctx.chip.chip.effect, ctx.facingDirection);
  return applyDamageToTargets(ctx, targets, ctx.chip.chip.baseDamage);
};

/**
 * M-Cannon - Mega cannon with massive damage
 * Damage: 120, Range: Line (stops at first enemy)
 */
export const mCannonEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  const targets = getTargetPanels(ctx.grid, userPos, ctx.chip.chip.effect, ctx.facingDirection);
  return applyDamageToTargets(ctx, targets, ctx.chip.chip.baseDamage);
};

// ============================================================================
// Sword Family Effects
// ============================================================================

/**
 * Sword - Basic sword slash to panel ahead
 * Damage: 80, Range: Single panel
 */
export const swordEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  const targets = getTargetPanels(ctx.grid, userPos, ctx.chip.chip.effect, ctx.facingDirection);
  return applyDamageToTargets(ctx, targets, ctx.chip.chip.baseDamage);
};

/**
 * WideSword - Wide slash hitting 3 panels (column ahead)
 * Damage: 100, Range: 1x3 column
 */
export const wideSwordEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  // WideSword hits the column ahead (3 vertical panels)
  const targets: GridPosition[] = [];
  const targetX = userPos.x + ctx.facingDirection;

  for (let y = 0; y < 3; y++) {
    if (ctx.grid.isValidPosition(targetX, y)) {
      targets.push({ x: targetX, y });
    }
  }

  return applyDamageToTargets(ctx, targets, ctx.chip.chip.baseDamage);
};

/**
 * LongSword - Extended reach sword hitting 2 panels ahead
 * Damage: 120, Range: 2 panels in line
 */
export const longSwordEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  // LongSword hits 2 panels ahead
  const targets: GridPosition[] = [];
  for (let i = 1; i <= 2; i++) {
    const targetX = userPos.x + ctx.facingDirection * i;
    if (ctx.grid.isValidPosition(targetX, userPos.y)) {
      targets.push({ x: targetX, y: userPos.y });
    }
  }

  return applyDamageToTargets(ctx, targets, ctx.chip.chip.baseDamage);
};

/**
 * FireSword - Fire-element sword
 * Damage: 140, Element: Fire
 */
export const fireSwordEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  const targets = getTargetPanels(ctx.grid, userPos, ctx.chip.chip.effect, ctx.facingDirection);
  return applyDamageToTargets(ctx, targets, ctx.chip.chip.baseDamage);
};

/**
 * AquaSword - Aqua-element sword
 * Damage: 140, Element: Aqua
 */
export const aquaSwordEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  const targets = getTargetPanels(ctx.grid, userPos, ctx.chip.chip.effect, ctx.facingDirection);
  return applyDamageToTargets(ctx, targets, ctx.chip.chip.baseDamage);
};

/**
 * ElecSword - Elec-element sword
 * Damage: 140, Element: Elec
 */
export const elecSwordEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  const targets = getTargetPanels(ctx.grid, userPos, ctx.chip.chip.effect, ctx.facingDirection);
  return applyDamageToTargets(ctx, targets, ctx.chip.chip.baseDamage);
};

/**
 * WoodSword - Wood-element sword
 * Damage: 140, Element: Wood
 */
export const woodSwordEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  const targets = getTargetPanels(ctx.grid, userPos, ctx.chip.chip.effect, ctx.facingDirection);
  return applyDamageToTargets(ctx, targets, ctx.chip.chip.baseDamage);
};

// ============================================================================
// Bomb Family Effects
// ============================================================================

/**
 * MiniBomb - Throws a small bomb 3 panels ahead
 * Damage: 50, Range: Single panel with delay
 */
export const miniBombEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  // Bomb lands 3 panels ahead
  const targetX = userPos.x + ctx.facingDirection * 3;
  const targets: GridPosition[] = [];

  if (ctx.grid.isValidPosition(targetX, userPos.y)) {
    targets.push({ x: targetX, y: userPos.y });
  }

  return applyDamageToTargets(ctx, targets, ctx.chip.chip.baseDamage);
};

/**
 * LilBomb - Bomb that explodes in cross pattern
 * Damage: 80, Range: Cross pattern
 */
export const lilBombEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  // Bomb lands 3 panels ahead, explodes in cross
  const centerX = userPos.x + ctx.facingDirection * 3;
  const centerY = userPos.y;
  const targets: GridPosition[] = [];

  // Center
  if (ctx.grid.isValidPosition(centerX, centerY)) {
    targets.push({ x: centerX, y: centerY });
  }
  // Up
  if (ctx.grid.isValidPosition(centerX, centerY - 1)) {
    targets.push({ x: centerX, y: centerY - 1 });
  }
  // Down
  if (ctx.grid.isValidPosition(centerX, centerY + 1)) {
    targets.push({ x: centerX, y: centerY + 1 });
  }
  // Left
  if (ctx.grid.isValidPosition(centerX - 1, centerY)) {
    targets.push({ x: centerX - 1, y: centerY });
  }
  // Right
  if (ctx.grid.isValidPosition(centerX + 1, centerY)) {
    targets.push({ x: centerX + 1, y: centerY });
  }

  return applyDamageToTargets(ctx, targets, ctx.chip.chip.baseDamage);
};

/**
 * BigBomb - Large bomb with wide explosion
 * Damage: 120, Range: 2x2 area
 */
export const bigBombEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  // Bomb lands 3 panels ahead, explodes in 2x2
  const startX = userPos.x + ctx.facingDirection * 3;
  const startY = Math.max(0, userPos.y - 1);
  const targets: GridPosition[] = [];

  for (let dx = 0; dx < 2; dx++) {
    for (let dy = 0; dy < 2; dy++) {
      const x = startX + ctx.facingDirection * dx;
      const y = startY + dy;
      if (ctx.grid.isValidPosition(x, y)) {
        targets.push({ x, y });
      }
    }
  }

  return applyDamageToTargets(ctx, targets, ctx.chip.chip.baseDamage);
};

/**
 * Bomb - Standard bomb with spread explosion
 * Damage: 100, Range: Spread pattern
 */
export const bombEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  const targets = getTargetPanels(ctx.grid, userPos, ctx.chip.chip.effect, ctx.facingDirection);
  return applyDamageToTargets(ctx, targets, ctx.chip.chip.baseDamage);
};

// ============================================================================
// Wave Family Effects
// ============================================================================

/**
 * Wave - Shockwave travels along the ground
 * Damage: 60, Range: Line (piercing)
 */
export const waveEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  // Wave travels entire row
  const targets: GridPosition[] = [];
  for (let i = 1; i <= 6; i++) {
    const targetX = userPos.x + ctx.facingDirection * i;
    if (ctx.grid.isValidPosition(targetX, userPos.y)) {
      targets.push({ x: targetX, y: userPos.y });
    }
  }

  return applyDamageToTargets(ctx, targets, ctx.chip.chip.baseDamage);
};

// ============================================================================
// Tower Family Effects
// ============================================================================

/**
 * AquaTower - Water tower travels down the row
 * Damage: 80, Element: Aqua, Range: Line (piercing)
 */
export const aquaTowerEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  // Tower travels entire row
  const targets: GridPosition[] = [];
  for (let i = 1; i <= 6; i++) {
    const targetX = userPos.x + ctx.facingDirection * i;
    if (ctx.grid.isValidPosition(targetX, userPos.y)) {
      targets.push({ x: targetX, y: userPos.y });
    }
  }

  return applyDamageToTargets(ctx, targets, ctx.chip.chip.baseDamage);
};

/**
 * FireTower - Fire tower travels down the row
 * Damage: 80, Element: Fire, Range: Line (piercing)
 */
export const fireTowerEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  const targets: GridPosition[] = [];
  for (let i = 1; i <= 6; i++) {
    const targetX = userPos.x + ctx.facingDirection * i;
    if (ctx.grid.isValidPosition(targetX, userPos.y)) {
      targets.push({ x: targetX, y: userPos.y });
    }
  }

  return applyDamageToTargets(ctx, targets, ctx.chip.chip.baseDamage);
};

// ============================================================================
// Generic Damage Handler
// ============================================================================

/**
 * Generic damage effect handler
 * Used as fallback for chips without specific handlers
 */
export const genericDamageEffect: ChipEffectHandler = (ctx: ChipEffectContext): ChipEffectResult => {
  const userPos = getUserPosition(ctx);
  if (!userPos) return createEmptyResult(false, "User position not found");

  const targets = getTargetPanels(ctx.grid, userPos, ctx.chip.chip.effect, ctx.facingDirection);
  return applyDamageToTargets(ctx, targets, ctx.chip.chip.baseDamage);
};

// ============================================================================
// Effect Registration Map
// ============================================================================

/**
 * Map of chip names to their effect handlers
 */
export const attackEffects: Record<string, ChipEffectHandler> = {
  // Cannon family
  cannon: cannonEffect,
  hicannon: hiCannonEffect,
  "m-cannon": mCannonEffect,

  // Sword family
  sword: swordEffect,
  wideswrd: wideSwordEffect,
  longswrd: longSwordEffect,
  fireswrd: fireSwordEffect,
  aquaswrd: aquaSwordEffect,
  elecswrd: elecSwordEffect,
  woodswrd: woodSwordEffect,

  // Bomb family
  minibomb: miniBombEffect,
  lilbomb: lilBombEffect,
  bigbomb: bigBombEffect,
  bomb: bombEffect,

  // Wave family
  wave: waveEffect,

  // Tower family
  aquatower: aquaTowerEffect,
  firetower: fireTowerEffect,
};
