/**
 * Element Component
 *
 * Tracks the elemental type of an entity.
 * Used for element-based damage, weaknesses, and resistances.
 */

import type { Component } from "../types";
import { ComponentTypes } from "../types";

// ============================================================================
// Element Component
// ============================================================================

/**
 * Element types in the game
 */
export type Element = "fire" | "aqua" | "elec" | "wood" | "null" | "sword" | "wind" | "earth";

/**
 * Element component interface
 */
export interface ElementComponent extends Component {
  readonly type: typeof ComponentTypes.ELEMENT;
  /** The element type of this entity */
  element: Element;
}

/**
 * Create an element component
 * @param element - Element type
 * @returns Element component
 */
export function createElementComponent(
  element: Element
): ElementComponent {
  return {
    type: ComponentTypes.ELEMENT,
    element,
  };
}

/**
 * Check if an element is strong against another
 * Fire > Wood, Aqua > Fire, Elec > Aqua, Wood > Elec
 * @param attacker - Attacking element
 * @param defender - Defending element
 * @returns true if attacker is strong against defender
 */
export function isStrongAgainst(
  attacker: Element,
  defender: Element
): boolean {
  const strengths: Record<Element, Element> = {
    fire: "wood",
    aqua: "fire",
    elec: "aqua",
    wood: "elec",
    null: "null",
    sword: "null",
    wind: "null",
    earth: "null",
  };
  return strengths[attacker] === defender;
}

/**
 * Check if an element is weak against another
 * @param attacker - Attacking element
 * @param defender - Defending element
 * @returns true if attacker is weak against defender
 */
export function isWeakAgainst(
  attacker: Element,
  defender: Element
): boolean {
  return isStrongAgainst(defender, attacker);
}

/**
 * Check if two elements are the same
 * @param a - First element
 * @param b - Second element
 * @returns true if elements are the same
 */
export function isSameElement(a: Element, b: Element): boolean {
  return a === b;
}

/**
 * Check if an element has no effect on another
 * @param attacker - Attacking element
 * @param defender - Defending element
 * @returns true if attacker has no effect on defender
 */
export function hasNoEffect(
  attacker: Element,
  defender: Element
): boolean {
  // Null element has no weaknesses or strengths
  if (attacker === "null" || defender === "null") {
    return true;
  }
  return false;
}

/**
 * Get the multiplier for element-based damage
 * @param attacker - Attacking element
 * @param defender - Defending element
 * @returns Damage multiplier (0 = no effect, 0.5 = weak, 1 = neutral, 2 = strong)
 */
export function getElementMultiplier(
  attacker: Element,
  defender: Element
): number {
  if (hasNoEffect(attacker, defender)) {
    return 0;
  }
  if (isStrongAgainst(attacker, defender)) {
    return 2;
  }
  if (isWeakAgainst(attacker, defender)) {
    return 0.5;
  }
  return 1;
}

/**
 * Type guard for element component
 */
export function isElementComponent(
  component: Component
): component is ElementComponent {
  return component.type === ComponentTypes.ELEMENT;
}
