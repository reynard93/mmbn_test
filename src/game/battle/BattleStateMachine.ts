/**
 * BattleStateMachine - Controls battle flow through phases
 * Based on MECHANICS.md Section 8.2, 9.2
 */

import type { BattleContext, BattlePhase } from "./BattleContext";

// ============================================================================
// Phase Handler Interface
// ============================================================================

/**
 * Interface for phase handlers
 * Each phase implements enter/update/exit lifecycle
 */
export interface PhaseHandler {
  /**
   * Called when entering this phase
   * Use for initialization, starting animations, etc.
   */
  enter(context: BattleContext): void;

  /**
   * Called every frame while in this phase
   * @param context - Battle context
   * @param delta - Time elapsed in milliseconds
   * @returns Next phase to transition to, or null to stay in current phase
   */
  update(context: BattleContext, delta: number): BattlePhase | null;

  /**
   * Called when exiting this phase
   * Use for cleanup, stopping animations, etc.
   */
  exit(context: BattleContext): void;
}

// ============================================================================
// Battle State Machine
// ============================================================================

/**
 * BattleStateMachine manages battle phase transitions
 *
 * Battle Flow:
 * 1. INTRO: Screen transition, "Battle Start" animation
 * 2. CHIP_SELECT: Player picks 0-5 chips from pool
 * 3. EXECUTION: Real-time combat until:
 *    - All enemies deleted -> RESULT (victory)
 *    - Player HP = 0 -> RESULT (defeat)
 *    - Custom gauge full -> back to CHIP_SELECT
 * 4. RESULT: Show rewards, busting level
 */
export class BattleStateMachine {
  private context: BattleContext;
  private phases: Map<BattlePhase, PhaseHandler>;
  private currentPhase: BattlePhase;
  private initialized: boolean = false;

  constructor(context: BattleContext) {
    this.context = context;
    this.phases = new Map();
    this.currentPhase = context.phase;
  }

  // ==========================================================================
  // Phase Registration
  // ==========================================================================

  /**
   * Register a phase handler
   * @param phase - Phase to register handler for
   * @param handler - Handler implementation
   */
  registerPhase(phase: BattlePhase, handler: PhaseHandler): void {
    this.phases.set(phase, handler);
  }

  /**
   * Register multiple phase handlers at once
   */
  registerPhases(handlers: Partial<Record<BattlePhase, PhaseHandler>>): void {
    for (const [phase, handler] of Object.entries(handlers)) {
      if (handler) {
        this.registerPhase(phase as BattlePhase, handler);
      }
    }
  }

  // ==========================================================================
  // State Machine Operations
  // ==========================================================================

  /**
   * Initialize the state machine
   * Enters the initial phase
   */
  initialize(): void {
    if (this.initialized) return;

    const handler = this.phases.get(this.currentPhase);
    if (handler) {
      handler.enter(this.context);
    }
    this.initialized = true;
  }

  /**
   * Update the state machine
   * @param delta - Time elapsed in milliseconds
   */
  update(delta: number): void {
    if (!this.initialized) {
      this.initialize();
    }

    const handler = this.phases.get(this.currentPhase);
    if (!handler) {
      console.warn(`No handler registered for phase: ${this.currentPhase}`);
      return;
    }

    // Update current phase and check for transition
    const nextPhase = handler.update(this.context, delta);

    if (nextPhase !== null && nextPhase !== this.currentPhase) {
      this.transitionTo(nextPhase);
    }
  }

  /**
   * Transition to a new phase
   * @param phase - Phase to transition to
   */
  transitionTo(phase: BattlePhase): void {
    if (phase === this.currentPhase) return;

    // Exit current phase
    const currentHandler = this.phases.get(this.currentPhase);
    if (currentHandler) {
      currentHandler.exit(this.context);
    }

    // Update phase
    const previousPhase = this.currentPhase;
    this.currentPhase = phase;
    this.context.phase = phase;

    // Enter new phase
    const nextHandler = this.phases.get(phase);
    if (nextHandler) {
      nextHandler.enter(this.context);
    }

    // Log transition for debugging
    if (__DEV__) {
      console.debug(`Battle phase: ${previousPhase} -> ${phase}`);
    }
  }

  // ==========================================================================
  // Accessors
  // ==========================================================================

  /**
   * Get current phase
   */
  getCurrentPhase(): BattlePhase {
    return this.currentPhase;
  }

  /**
   * Get battle context
   */
  getContext(): BattleContext {
    return this.context;
  }

  /**
   * Check if battle is over
   */
  isBattleOver(): boolean {
    return this.context.battleOver;
  }

  /**
   * Check if player won
   */
  didPlayerWin(): boolean | null {
    return this.context.playerWon;
  }

  // ==========================================================================
  // Debug/Testing
  // ==========================================================================

  /**
   * Force transition to a phase (for debug/testing)
   * Bypasses normal transition logic
   */
  forceTransition(phase: BattlePhase): void {
    console.warn(`Force transitioning to phase: ${phase}`);
    this.transitionTo(phase);
  }

  /**
   * Get registered phase names
   */
  getRegisteredPhases(): BattlePhase[] {
    return Array.from(this.phases.keys());
  }

  /**
   * Check if a phase is registered
   */
  hasPhase(phase: BattlePhase): boolean {
    return this.phases.has(phase);
  }
}

// ============================================================================
// Factory
// ============================================================================

/**
 * Create a new battle state machine
 */
export function createBattleStateMachine(
  context: BattleContext
): BattleStateMachine {
  return new BattleStateMachine(context);
}
