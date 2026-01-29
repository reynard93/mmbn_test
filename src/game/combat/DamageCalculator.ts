/**
 * Damage Calculator
 *
 * Handles damage calculation including elemental weaknesses and panel effects.
 * Based on MECHANICS.md Section 4
 */

import type { World } from "../ecs/World";
import type { EntityId } from "../ecs/types";
import type { Element, PanelType } from "@/types/chip";
import type { Panel } from "@/types/battle";
import {
  applyDamage as applyHealthDamage,
  type HealthComponent,
} from "../ecs/components/HealthComponent";
import { ComponentTypes } from "../ecs/types";

// ============================================================================
// Element Multipliers
// ============================================================================

/**
 * Element weakness chart
 * Weakness chain: Fire > Wood > Elec > Aqua > Fire
 * Based on MECHANICS.md Section 4.2
 *
 * Usage: ELEMENT_MULTIPLIERS[attackerElement][defenderElement]
 * Returns damage multiplier (0.5 = weak, 1.0 = neutral, 2.0 = strong)
 */
export const ELEMENT_MULTIPLIERS: Record<Element, Record<Element, number>> = {
  Fire: { Fire: 1.0, Aqua: 0.5, Elec: 1.0, Wood: 2.0, Null: 1.0 },
  Aqua: { Fire: 2.0, Aqua: 1.0, Elec: 0.5, Wood: 1.0, Null: 1.0 },
  Elec: { Fire: 1.0, Aqua: 2.0, Elec: 1.0, Wood: 0.5, Null: 1.0 },
  Wood: { Fire: 0.5, Aqua: 1.0, Elec: 2.0, Wood: 1.0, Null: 1.0 },
  Null: { Fire: 1.0, Aqua: 1.0, Elec: 1.0, Wood: 1.0, Null: 1.0 },
};

// ============================================================================
// Panel Damage Modifiers
// ============================================================================

/**
 * Panel effects on damage received
 * Based on MECHANICS.md Section 1.4
 */
export const PANEL_DAMAGE_MODIFIERS: Partial<Record<PanelType, number>> = {
  Holy: 0.5, // Half damage received
  Normal: 1.0,
  Cracked: 1.0,
  Hole: 1.0,
  Grass: 1.0,
  Ice: 1.0,
  Lava: 1.0,
  Swamp: 1.0,
  Metal: 1.0,
  Sand: 1.0,
  Water: 1.0,
  Magnet: 1.0,
  Arrow: 1.0,
  Crater: 1.0,
};

/**
 * Panel elemental interactions
 * Water panels conduct electricity (+50% Elec damage)
 * Grass panels burn with Fire (+50% Fire damage)
 */
export const PANEL_ELEMENT_BONUSES: Partial<
  Record<PanelType, Partial<Record<Element, number>>>
> = {
  Water: { Elec: 1.5 }, // Elec attacks deal 50% more on Water panels
  Grass: { Fire: 1.5 }, // Fire attacks deal 50% more on Grass panels
};

// ============================================================================
// Damage Context
// ============================================================================

/**
 * Context for damage calculation
 */
export interface DamageContext {
  /** Base damage before modifiers */
  baseDamage: number;
  /** Element of the attack */
  attackerElement: Element;
  /** Element of the defender */
  defenderElement: Element;
  /** Panel the attacker is standing on */
  attackerPosition?: Panel;
  /** Panel the defender is standing on */
  defenderPosition?: Panel;
  /** Whether this is a critical hit */
  isCritical?: boolean;
  /** Active status effects on defender */
  statusEffects?: string[];
  /** Defense level of defender (reduces damage) */
  defenseLevel?: number;
  /** Whether attack is breaking type (extra damage to frozen/barriers) */
  isBreaking?: boolean;
}

/**
 * Result of damage calculation
 */
export interface DamageResult {
  /** Final calculated damage */
  finalDamage: number;
  /** Whether elemental weakness was triggered */
  isWeakness: boolean;
  /** Whether elemental resistance was triggered */
  isResistance: boolean;
  /** Damage multiplier applied */
  multiplier: number;
  /** Breakdown of modifiers applied */
  modifiers: {
    element: number;
    panel: number;
    defense: number;
    critical: number;
    status: number;
  };
}

// ============================================================================
// Damage Calculation Functions
// ============================================================================

/**
 * Calculate final damage with all modifiers
 * Based on MECHANICS.md Section 4.2
 *
 * Formula: Base Damage * Element Multiplier * Panel Modifier * Defense Reduction
 *
 * @param context - Damage calculation context
 * @returns Damage result with breakdown
 */
export function calculateDamage(context: DamageContext): DamageResult {
  const {
    baseDamage,
    attackerElement,
    defenderElement,
    defenderPosition,
    isCritical = false,
    statusEffects = [],
    defenseLevel = 0,
    isBreaking = false,
  } = context;

  // Element multiplier
  const elementMultiplier =
    ELEMENT_MULTIPLIERS[attackerElement]?.[defenderElement] ?? 1.0;
  const isWeakness = elementMultiplier > 1.0;
  const isResistance = elementMultiplier < 1.0;

  // Panel damage modifier (defender's panel)
  let panelMultiplier = 1.0;
  if (defenderPosition) {
    // Base panel modifier
    panelMultiplier =
      PANEL_DAMAGE_MODIFIERS[defenderPosition.type] ?? 1.0;

    // Panel elemental bonus
    const panelElementBonus =
      PANEL_ELEMENT_BONUSES[defenderPosition.type]?.[attackerElement];
    if (panelElementBonus) {
      panelMultiplier *= panelElementBonus;
    }
  }

  // Defense reduction: Each defense level reduces damage by 10%
  // Formula: Damage * (1 - Defense Level * 0.1)
  const defenseMultiplier = Math.max(0.1, 1 - defenseLevel * 0.1);

  // Critical hit multiplier (1.5x damage)
  const criticalMultiplier = isCritical ? 1.5 : 1.0;

  // Status effect modifiers
  let statusMultiplier = 1.0;
  if (statusEffects.includes("Freeze") && isBreaking) {
    // Breaking attacks deal double damage to frozen targets
    statusMultiplier *= 2.0;
  }

  // Calculate final damage
  const totalMultiplier =
    elementMultiplier *
    panelMultiplier *
    defenseMultiplier *
    criticalMultiplier *
    statusMultiplier;

  const finalDamage = Math.max(1, Math.floor(baseDamage * totalMultiplier));

  return {
    finalDamage,
    isWeakness,
    isResistance,
    multiplier: totalMultiplier,
    modifiers: {
      element: elementMultiplier,
      panel: panelMultiplier,
      defense: defenseMultiplier,
      critical: criticalMultiplier,
      status: statusMultiplier,
    },
  };
}

/**
 * Apply damage to an entity in the ECS world
 * @param world - ECS World
 * @param targetId - Entity ID to damage
 * @param damage - Damage amount
 * @param ignoreInvincibility - Whether to ignore I-frames
 * @returns Updated health component or null if entity not found
 */
export function applyDamageToEntity(
  world: World,
  targetId: EntityId,
  damage: number,
  ignoreInvincibility: boolean = false
): HealthComponent | null {
  const entity = world.getEntity(targetId);
  if (!entity) return null;

  const health = entity.getComponent<HealthComponent>(ComponentTypes.HEALTH);
  if (!health) return null;

  const updatedHealth = applyHealthDamage(health, damage, ignoreInvincibility);

  // Update the component on the entity
  entity.addComponent(updatedHealth);

  return updatedHealth;
}

/**
 * Get knockback direction based on attacker and target positions
 * @param attackerX - Attacker's X grid position
 * @param targetX - Target's X grid position
 * @returns Knockback direction or null if same position
 */
export function getKnockbackDirection(
  attackerX: number,
  targetX: number
): "left" | "right" | null {
  if (attackerX < targetX) {
    return "right"; // Push target away from attacker
  }
  if (attackerX > targetX) {
    return "left";
  }
  return null; // Same position, no knockback
}

/**
 * Check if an element is strong against another
 * @param attacker - Attacking element
 * @param defender - Defending element
 * @returns true if attacker has advantage
 */
export function hasElementalAdvantage(
  attacker: Element,
  defender: Element
): boolean {
  return (ELEMENT_MULTIPLIERS[attacker]?.[defender] ?? 1.0) > 1.0;
}

/**
 * Get the element that is strong against the given element
 * @param element - Element to counter
 * @returns Counter element or Null if no counter
 */
export function getCounterElement(element: Element): Element {
  switch (element) {
    case "Fire":
      return "Aqua";
    case "Aqua":
      return "Elec";
    case "Elec":
      return "Wood";
    case "Wood":
      return "Fire";
    default:
      return "Null";
  }
}

/**
 * Get the element that is weak to the given element
 * @param element - Element to find weakness for
 * @returns Weak element or Null if no weakness
 */
export function getWeakElement(element: Element): Element {
  switch (element) {
    case "Fire":
      return "Wood";
    case "Aqua":
      return "Fire";
    case "Elec":
      return "Aqua";
    case "Wood":
      return "Elec";
    default:
      return "Null";
  }
}
