/**
 * PanelManager - Panel type effects and transitions
 * Based on MECHANICS.md Section 1.4
 */

import type { Panel } from "@/types/battle";
import type { PanelType, Element } from "@/types/chip";

// ============================================================================
// Panel Effect Definitions
// ============================================================================

/**
 * Effect configuration for a panel type
 */
export interface PanelEffect {
  /** Whether stepping on this panel causes damage */
  damagePerSecond?: number;
  /** HP regeneration per second while standing on panel */
  hpRegenPerSecond?: number;
  /** Whether panel breaks when stepped off (without ShadowShoes) */
  breakOnStep?: boolean;
  /** Whether panel is impassable (without AirShoes) */
  impassable?: boolean;
  /** Whether flying entities can pass over */
  allowFlying?: boolean;
  /** Whether movement is slippery (harder to control) */
  slippery?: boolean;
  /** Whether movement is slowed */
  slowMovement?: boolean;
  /** Damage multiplier for specific element (1.0 = normal) */
  elementMultiplier?: Partial<Record<Element, number>>;
  /** Whether projectiles are reflected */
  reflectsProjectiles?: boolean;
  /** Whether damage is halved */
  halveDamage?: boolean;
  /** Forced movement direction (for Arrow panels) */
  forcedDirection?: "up" | "down" | "left" | "right";
  /** Pull/push effect (for Magnet panels) */
  magnetEffect?: "pull" | "push";
  /** Reduces accuracy of attacks */
  reducesAccuracy?: boolean;
}

/**
 * Panel effects lookup table
 * Based on MECHANICS.md Section 1.4
 */
export const PANEL_EFFECTS: Record<PanelType, PanelEffect> = {
  Normal: {
    // No special effects
  },
  Cracked: {
    breakOnStep: true,
  },
  Hole: {
    impassable: true,
    allowFlying: true,
  },
  Grass: {
    hpRegenPerSecond: 10,
    elementMultiplier: {
      Fire: 2.0, // Fire attacks do double damage on grass
    },
  },
  Ice: {
    slippery: true,
    elementMultiplier: {
      Elec: 0.5, // Elec attacks do half damage on ice
    },
  },
  Lava: {
    damagePerSecond: 10,
    elementMultiplier: {
      Fire: 0.5, // Fire attacks do half damage on lava
      Aqua: 2.0, // Aqua attacks do double damage on lava
    },
  },
  Holy: {
    halveDamage: true,
    reflectsProjectiles: true,
  },
  Swamp: {
    damagePerSecond: 5,
    slowMovement: true,
  },
  Metal: {
    elementMultiplier: {
      Elec: 0.5, // Reflects electrical attacks
    },
  },
  Sand: {
    reducesAccuracy: true,
  },
  Water: {
    elementMultiplier: {
      Elec: 1.5, // Conducts electricity (+50% Elec damage)
    },
  },
  Magnet: {
    magnetEffect: "pull", // Default to pull, can be overridden per panel
  },
  Arrow: {
    forcedDirection: "right", // Default direction, overridden per panel
  },
  Crater: {
    impassable: true,
    allowFlying: true,
    // Permanent hole - does not regenerate
  },
};

// ============================================================================
// Panel Effect Functions
// ============================================================================

/**
 * Get the effect configuration for a panel type
 */
export function getPanelEffect(type: PanelType): PanelEffect {
  return PANEL_EFFECTS[type];
}

/**
 * Check if an entity can stand on a panel
 * @param panel The panel to check
 * @param hasAirShoes Whether the entity has AirShoes ability
 * @returns true if entity can stand on the panel
 */
export function canStandOn(panel: Panel, hasAirShoes: boolean = false): boolean {
  const effect = PANEL_EFFECTS[panel.type];
  
  if (effect.impassable) {
    return hasAirShoes && (effect.allowFlying ?? false);
  }
  
  return true;
}

/**
 * Check if a panel will break when stepped off
 * @param panel The panel to check
 * @param hasShadowShoes Whether the entity has ShadowShoes ability
 * @returns true if panel will break on step-off
 */
export function willBreakOnStep(panel: Panel, hasShadowShoes: boolean = false): boolean {
  if (hasShadowShoes) return false;
  
  const effect = PANEL_EFFECTS[panel.type];
  return effect.breakOnStep ?? false;
}

/**
 * Calculate damage per second from standing on a panel
 * @param panel The panel
 * @returns Damage per second (0 if no damage)
 */
export function getPanelDamage(panel: Panel): number {
  const effect = PANEL_EFFECTS[panel.type];
  return effect.damagePerSecond ?? 0;
}

/**
 * Calculate HP regeneration per second from standing on a panel
 * @param panel The panel
 * @returns HP regen per second (0 if no regen)
 */
export function getPanelRegen(panel: Panel): number {
  const effect = PANEL_EFFECTS[panel.type];
  return effect.hpRegenPerSecond ?? 0;
}

/**
 * Calculate element damage multiplier for an attack on a panel
 * @param panel The panel being attacked on
 * @param element The element of the attack
 * @returns Damage multiplier (1.0 = normal)
 */
export function getElementMultiplier(panel: Panel, element: Element): number {
  const effect = PANEL_EFFECTS[panel.type];
  return effect.elementMultiplier?.[element] ?? 1.0;
}

/**
 * Check if panel halves incoming damage (Holy panel)
 */
export function halvesDamage(panel: Panel): boolean {
  const effect = PANEL_EFFECTS[panel.type];
  return effect.halveDamage ?? false;
}

/**
 * Check if panel reflects projectiles (Holy panel)
 */
export function reflectsProjectiles(panel: Panel): boolean {
  const effect = PANEL_EFFECTS[panel.type];
  return effect.reflectsProjectiles ?? false;
}

/**
 * Check if panel has slippery movement (Ice panel)
 */
export function isSlippery(panel: Panel): boolean {
  const effect = PANEL_EFFECTS[panel.type];
  return effect.slippery ?? false;
}

/**
 * Check if panel slows movement (Swamp panel)
 */
export function slowsMovement(panel: Panel): boolean {
  const effect = PANEL_EFFECTS[panel.type];
  return effect.slowMovement ?? false;
}

/**
 * Check if panel reduces accuracy (Sand panel)
 */
export function reducesAccuracy(panel: Panel): boolean {
  const effect = PANEL_EFFECTS[panel.type];
  return effect.reducesAccuracy ?? false;
}

/**
 * Get forced movement direction for Arrow panels
 * @param panel The panel (should be Arrow type)
 * @returns Direction or null if not an Arrow panel
 */
export function getForcedDirection(panel: Panel): "up" | "down" | "left" | "right" | null {
  if (panel.type !== "Arrow") return null;
  return panel.arrowDirection ?? "right";
}

/**
 * Get magnet effect for Magnet panels
 * @param panel The panel (should be Magnet type)
 * @returns Effect or null if not a Magnet panel
 */
export function getMagnetEffect(panel: Panel): "pull" | "push" | null {
  if (panel.type !== "Magnet") return null;
  return panel.magnetDirection ?? "pull";
}

// ============================================================================
// Panel Transition Functions
// ============================================================================

/**
 * Determine what panel type results from an elemental attack
 * @param currentType Current panel type
 * @param attackElement Element of the attack
 * @returns New panel type (or same if no change)
 */
export function getPanelTransition(currentType: PanelType, attackElement: Element): PanelType {
  // Fire attacks on Grass -> Normal (burns grass)
  if (currentType === "Grass" && attackElement === "Fire") {
    return "Normal";
  }
  
  // Aqua attacks on Lava -> Normal (cools lava)
  if (currentType === "Lava" && attackElement === "Aqua") {
    return "Normal";
  }
  
  // Fire attacks on Ice -> Water (melts ice)
  if (currentType === "Ice" && attackElement === "Fire") {
    return "Water";
  }
  
  // Elec attacks on Water -> Normal (evaporates water)
  if (currentType === "Water" && attackElement === "Elec") {
    return "Normal";
  }
  
  return currentType;
}

/**
 * Panel type priority for display/rendering
 * Higher number = rendered on top
 */
export const PANEL_RENDER_PRIORITY: Record<PanelType, number> = {
  Normal: 0,
  Cracked: 1,
  Hole: 0,
  Grass: 2,
  Ice: 2,
  Lava: 3,
  Holy: 4,
  Swamp: 2,
  Metal: 2,
  Sand: 2,
  Water: 2,
  Magnet: 3,
  Arrow: 3,
  Crater: 0,
};

/**
 * Panel colors for rendering (player side / enemy side)
 */
export const PANEL_COLORS: Record<PanelType, { player: string; enemy: string }> = {
  Normal: { player: "#FF6B6B", enemy: "#4DABF7" },      // Red / Blue
  Cracked: { player: "#CC5555", enemy: "#3D8BD4" },    // Darker red / blue
  Hole: { player: "#1A1A1A", enemy: "#1A1A1A" },       // Black
  Grass: { player: "#51CF66", enemy: "#51CF66" },      // Green
  Ice: { player: "#74C0FC", enemy: "#74C0FC" },        // Light blue
  Lava: { player: "#FF8C00", enemy: "#FF8C00" },       // Orange
  Holy: { player: "#FFE066", enemy: "#FFE066" },       // Yellow/Gold
  Swamp: { player: "#8B4513", enemy: "#8B4513" },      // Brown
  Metal: { player: "#ADB5BD", enemy: "#ADB5BD" },      // Gray
  Sand: { player: "#F4D03F", enemy: "#F4D03F" },       // Sandy yellow
  Water: { player: "#339AF0", enemy: "#339AF0" },      // Blue
  Magnet: { player: "#9775FA", enemy: "#9775FA" },     // Purple
  Arrow: { player: "#20C997", enemy: "#20C997" },      // Teal
  Crater: { player: "#0D0D0D", enemy: "#0D0D0D" },     // Very dark
};
