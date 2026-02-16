/**
 * AI Component
 *
 * Stores AI behavior pattern and state for enemy entities.
 */

import type { Component } from "../types";
import { ComponentTypes } from "../types";

// ============================================================================
// AI Component
// ============================================================================

/**
 * AI behavior identifier.
 *
 * Supports legacy high-level patterns (aggressive/defensive/etc.) and
 * concrete behavior keys registered in EnemyAI (e.g. "mettaur", "gutsman").
 */
export type AIPattern =
  | "aggressive"
  | "defensive"
  | "evasive"
  | "tactical"
  | "stationary"
  | "patrol"
  | "boss"
  | (string & {});

/**
 * AI state machine states
 */
export type AIState =
  | "idle"
  | "moving"
  | "attacking"
  | "recovering"
  | "stunned"
  | "fleeing";

/**
 * AI component interface
 */
export interface AIComponent extends Component {
  readonly type: typeof ComponentTypes.AI;
  /** AI behavior pattern */
  pattern: AIPattern;
  /** Current AI state */
  state: AIState;
  /** Frames until next action */
  actionCooldown: number;
  /** Target entity ID (if any) */
  targetId: string | null;
  /** Custom state data for complex AI */
  stateData: Record<string, unknown>;
  /** Current boss phase (for boss pattern) */
  bossPhase: number;
}

/**
 * Create an AI component
 * @param pattern - AI behavior pattern
 * @param options - Optional AI settings
 * @returns AI component
 */
export function createAIComponent(
  pattern: AIPattern,
  options: Partial<Omit<AIComponent, "type" | "pattern">> = {}
): AIComponent {
  return {
    type: ComponentTypes.AI,
    pattern,
    state: options.state ?? "idle",
    actionCooldown: options.actionCooldown ?? 0,
    targetId: options.targetId ?? null,
    stateData: options.stateData ?? {},
    bossPhase: options.bossPhase ?? 0,
  };
}

/**
 * Type guard for AI component
 */
export function isAIComponent(component: Component): component is AIComponent {
  return component.type === ComponentTypes.AI;
}
