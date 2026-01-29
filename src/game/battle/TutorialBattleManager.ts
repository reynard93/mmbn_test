/**
 * TutorialBattleManager - Guides new players through battle mechanics
 *
 * Tutorial Flow:
 * 1. movement - Learn D-pad movement during execution phase
 * 2. buster - Learn B button to fire buster
 * 3. chip_select - Learn chip selection (codes, same-name matching)
 * 4. chip_use - Learn using chips in battle
 * 5. complete - Tutorial finished, enemy defeated
 *
 * Based on MECHANICS.md Section 9 (Battle System)
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import type { BattleContext, BattlePhase } from "./BattleContext";
import type { BattleStateMachine } from "./BattleStateMachine";
import type { Dialog } from "../dialog/DialogSystem";
import { getDialog } from "@/data/story/dialogs";
import type { EnemyConfig } from "@/data/mockEnemies";

// ============================================================================
// Constants
// ============================================================================

/** AsyncStorage key for tutorial completion */
const TUTORIAL_COMPLETE_KEY = "@mmbn/tutorial_complete";

/** Tutorial steps in order */
export type TutorialStep =
  | "intro"
  | "movement"
  | "buster"
  | "chip_select"
  | "chip_use"
  | "complete";

/** All steps in sequence */
const TUTORIAL_STEPS: TutorialStep[] = [
  "intro",
  "movement",
  "buster",
  "chip_select",
  "chip_use",
  "complete",
];

/** Tutorial prompts for each step (beyond base dialogs) */
const TUTORIAL_PROMPTS: Record<TutorialStep, string[]> = {
  intro: [
    "This is a virus battle!",
    "Let me teach you the basics.",
  ],
  movement: [
    "Use the D-Pad to move around!",
    "Stay on your side of the grid (left 3 columns).",
    "Try moving now!",
  ],
  buster: [
    "Press the B button to fire your Buster!",
    "Hold B to charge for a powerful shot!",
    "Try hitting the enemy!",
  ],
  chip_select: [
    "When the Custom Gauge fills, you can select chips!",
    "Chips with the same CODE can be used together.",
    "Chips with the same NAME can also be combined.",
    "Select your chips and press OK!",
  ],
  chip_use: [
    "Now use your chips in battle!",
    "Press A to use the next chip in your queue.",
    "Defeat the virus to complete the tutorial!",
  ],
  complete: [
    "Excellent work!",
    "You've mastered the basics of NetBattling!",
  ],
};

// ============================================================================
// Tutorial Enemy Config
// ============================================================================

/**
 * Weak tutorial enemy - passive Mettaur
 * Uses 'stationary' pattern so it won't attack
 */
export const TUTORIAL_ENEMY_CONFIG: EnemyConfig = {
  id: "tutorial_mettaur",
  name: "Mettaur",
  hp: 20, // Low HP for easy practice
  gridX: 4, // Center of enemy side
  gridY: 1,
  spriteKey: "mettaur",
};

// ============================================================================
// TutorialBattleManager Class
// ============================================================================

/**
 * Manages tutorial battle flow
 *
 * Features:
 * - Pauses battle at key learning moments
 * - Shows instructional dialogs
 * - Tracks player actions for step progression
 * - Stores completion in AsyncStorage
 */
export class TutorialBattleManager {
  /** Current tutorial step */
  private currentStep: TutorialStep = "intro";

  /** Whether tutorial is paused for dialog */
  private isPaused: boolean = false;

  /** Callback to show dialog */
  private onShowDialog: ((dialog: Dialog) => void) | null = null;

  /** Callback when tutorial completes */
  private onComplete: (() => void) | null = null;

  /** Callback when step changes */
  private onStepChange: ((step: TutorialStep) => void) | null = null;

  /** Tracking flags */
  private hasMovedOnce: boolean = false;
  private hasFiredBuster: boolean = false;
  private hasSelectedChips: boolean = false;
  private hasUsedChip: boolean = false;

  /** Timer for auto-progression */
  private stepTimer: number = 0;

  /** Whether enemy AI should be disabled */
  private enemyPassive: boolean = true;

  // ==========================================================================
  // Initialization
  // ==========================================================================

  constructor() {
    this.reset();
  }

  /**
   * Reset tutorial state
   */
  reset(): void {
    this.currentStep = "intro";
    this.isPaused = false;
    this.hasMovedOnce = false;
    this.hasFiredBuster = false;
    this.hasSelectedChips = false;
    this.hasUsedChip = false;
    this.stepTimer = 0;
    this.enemyPassive = true;
  }

  // ==========================================================================
  // Event Handlers
  // ==========================================================================

  /**
   * Set dialog callback
   */
  setOnShowDialog(callback: (dialog: Dialog) => void): void {
    this.onShowDialog = callback;
  }

  /**
   * Set completion callback
   */
  setOnComplete(callback: () => void): void {
    this.onComplete = callback;
  }

  /**
   * Set step change callback
   */
  setOnStepChange(callback: (step: TutorialStep) => void): void {
    this.onStepChange = callback;
  }

  // ==========================================================================
  // Tutorial Flow
  // ==========================================================================

  /**
   * Start the tutorial
   */
  start(): void {
    this.reset();
    this.showStepDialog();
  }

  /**
   * Update tutorial state
   * Called every frame during battle
   */
  update(context: BattleContext, delta: number): void {
    if (this.isPaused) return;

    this.stepTimer += delta;

    // Check for step progression based on current step
    switch (this.currentStep) {
      case "intro":
        // Auto-advance after showing dialog
        if (this.stepTimer > 500) {
          this.advanceStep();
        }
        break;

      case "movement":
        if (this.hasMovedOnce && this.stepTimer > 2000) {
          this.advanceStep();
        }
        break;

      case "buster":
        if (this.hasFiredBuster && this.stepTimer > 2000) {
          this.advanceStep();
        }
        break;

      case "chip_select":
        // Advances when player confirms chip selection
        if (this.hasSelectedChips) {
          this.advanceStep();
        }
        break;

      case "chip_use":
        // Advances when player uses a chip or defeats enemy
        if (this.hasUsedChip || context.battleOver) {
          this.advanceStep();
        }
        break;

      case "complete":
        // Tutorial finished
        break;
    }
  }

  /**
   * Advance to next tutorial step
   */
  private advanceStep(): void {
    const currentIndex = TUTORIAL_STEPS.indexOf(this.currentStep);
    if (currentIndex < TUTORIAL_STEPS.length - 1) {
      this.currentStep = TUTORIAL_STEPS[currentIndex + 1]!;
      this.stepTimer = 0;
      this.onStepChange?.(this.currentStep);
      this.showStepDialog();

      if (this.currentStep === "complete") {
        this.completeTutorial();
      }
    }
  }

  /**
   * Show dialog for current step
   */
  private showStepDialog(): void {
    if (!this.onShowDialog) return;

    // Try to get predefined dialog first
    let dialog: Dialog | undefined;

    switch (this.currentStep) {
      case "movement":
        dialog = getDialog("tutorial_movement");
        break;
      case "buster":
      case "chip_use":
        dialog = getDialog("tutorial_battle");
        break;
      case "chip_select":
        dialog = getDialog("chip_select_tutorial");
        break;
    }

    // Fall back to step prompts if no predefined dialog
    if (!dialog) {
      const prompts = TUTORIAL_PROMPTS[this.currentStep];
      dialog = {
        id: `tutorial_${this.currentStep}`,
        lines: prompts.map((text) => ({
          speaker: "MegaMan.EXE",
          text,
          portrait: "portrait_megaman",
        })),
      };
    }

    this.isPaused = true;
    this.onShowDialog(dialog);
  }

  /**
   * Called when dialog is dismissed
   */
  onDialogDismissed(): void {
    this.isPaused = false;
    this.stepTimer = 0;
  }

  // ==========================================================================
  // Player Action Tracking
  // ==========================================================================

  /**
   * Called when player moves
   */
  onPlayerMove(): void {
    if (this.currentStep === "movement") {
      this.hasMovedOnce = true;
    }
  }

  /**
   * Called when player fires buster
   */
  onBusterFired(): void {
    if (this.currentStep === "buster") {
      this.hasFiredBuster = true;
    }
  }

  /**
   * Called when player confirms chip selection
   */
  onChipSelectionConfirmed(): void {
    if (this.currentStep === "chip_select") {
      this.hasSelectedChips = true;
    }
  }

  /**
   * Called when player uses a chip
   */
  onChipUsed(): void {
    if (this.currentStep === "chip_use") {
      this.hasUsedChip = true;
    }
  }

  // ==========================================================================
  // Phase Hooks
  // ==========================================================================

  /**
   * Called when battle phase changes
   * Returns true if tutorial wants to intercept/pause
   */
  onPhaseChange(
    phase: BattlePhase,
    _context: BattleContext,
    _stateMachine: BattleStateMachine
  ): boolean {
    // Show chip select tutorial when entering chip_select phase
    if (phase === "chip_select" && this.currentStep === "chip_select") {
      this.showStepDialog();
      return true; // Pause before showing chip select UI
    }

    return false;
  }

  /**
   * Called when entering execution phase
   */
  onEnterExecution(): void {
    // If we haven't covered movement/buster yet, show those tutorials
    if (this.currentStep === "intro") {
      this.advanceStep(); // -> movement
    }
  }

  // ==========================================================================
  // Completion
  // ==========================================================================

  /**
   * Mark tutorial as complete
   */
  private async completeTutorial(): Promise<void> {
    try {
      await AsyncStorage.setItem(TUTORIAL_COMPLETE_KEY, "true");
    } catch (error) {
      console.warn("Failed to save tutorial completion:", error);
    }

    this.onComplete?.();
  }

  /**
   * Check if tutorial has been completed before
   */
  static async hasCompletedTutorial(): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(TUTORIAL_COMPLETE_KEY);
      return value === "true";
    } catch (error) {
      console.warn("Failed to read tutorial completion:", error);
      return false;
    }
  }

  /**
   * Reset tutorial completion (for testing)
   */
  static async resetTutorialCompletion(): Promise<void> {
    try {
      await AsyncStorage.removeItem(TUTORIAL_COMPLETE_KEY);
    } catch (error) {
      console.warn("Failed to reset tutorial completion:", error);
    }
  }

  // ==========================================================================
  // Getters
  // ==========================================================================

  /**
   * Get current tutorial step
   */
  getCurrentStep(): TutorialStep {
    return this.currentStep;
  }

  /**
   * Check if tutorial is paused
   */
  getIsPaused(): boolean {
    return this.isPaused;
  }

  /**
   * Check if enemy should be passive (no attacks)
   */
  isEnemyPassive(): boolean {
    return this.enemyPassive;
  }

  /**
   * Get step-specific prompt text for HUD display
   */
  getPromptText(): string | null {
    switch (this.currentStep) {
      case "movement":
        return this.hasMovedOnce ? "Great! Keep practicing!" : "Use D-Pad to move";
      case "buster":
        return this.hasFiredBuster ? "Nice shot!" : "Press B to fire Buster";
      case "chip_select":
        return "Select chips with same code or name";
      case "chip_use":
        return "Press A to use your chip!";
      default:
        return null;
    }
  }
}

// ============================================================================
// Factory
// ============================================================================

/**
 * Create a new TutorialBattleManager instance
 */
export function createTutorialBattleManager(): TutorialBattleManager {
  return new TutorialBattleManager();
}

// ============================================================================
// Tutorial Battle Config Helper
// ============================================================================

/**
 * Create battle config for tutorial mode
 * Uses single weak enemy and ensures proper setup
 */
export function createTutorialBattleConfig(
  playerFolder: import("@/types/chip").ChipInstance[]
): import("@/types/battle").BattleConfig {
  return {
    playerHP: 100,
    playerMaxHP: 100,
    folder: playerFolder,
    enemies: [TUTORIAL_ENEMY_CONFIG.id],
  };
}
