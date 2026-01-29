/**
 * Team Component
 *
 * Identifies which team an entity belongs to.
 * Used for determining friendly fire, targeting, etc.
 */

import type { Component } from "../types";
import { ComponentTypes } from "../types";

// ============================================================================
// Team Component
// ============================================================================

/**
 * Team identifiers
 */
export type Team = "player" | "enemy" | "neutral";

/**
 * Team component interface
 */
export interface TeamComponent extends Component {
  readonly type: typeof ComponentTypes.TEAM;
  /** Team this entity belongs to */
  team: Team;
}

/**
 * Create a team component
 * @param team - Team identifier
 * @returns Team component
 */
export function createTeamComponent(team: Team): TeamComponent {
  return {
    type: ComponentTypes.TEAM,
    team,
  };
}

/**
 * Check if two team components are on opposing teams
 * @param a - First team component
 * @param b - Second team component
 * @returns true if teams are enemies
 */
export function areEnemies(a: TeamComponent, b: TeamComponent): boolean {
  if (a.team === "neutral" || b.team === "neutral") return false;
  return a.team !== b.team;
}

/**
 * Check if two team components are on the same team
 * @param a - First team component
 * @param b - Second team component
 * @returns true if teams are allies
 */
export function areAllies(a: TeamComponent, b: TeamComponent): boolean {
  if (a.team === "neutral" || b.team === "neutral") return false;
  return a.team === b.team;
}

/**
 * Type guard for team component
 */
export function isTeamComponent(
  component: Component
): component is TeamComponent {
  return component.type === ComponentTypes.TEAM;
}
