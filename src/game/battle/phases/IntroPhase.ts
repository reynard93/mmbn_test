/**
 * IntroPhase - Battle start animation and setup
 * Based on MECHANICS.md Section 9.2
 */

import type { PhaseHandler } from "../BattleStateMachine";
import type { BattleContext, BattlePhase } from "../BattleContext";
import { generateChipPool } from "../BattleContext";

// ============================================================================
// Constants
// ============================================================================

/** Duration of intro animation in milliseconds */
const INTRO_DURATION = 1000;

// ============================================================================
// Sound System
// ============================================================================

/**
 * Simple battle start sound player using expo-av Audio API
 * Gracefully handles cases where audio is not available
 */
async function playBattleStartSound(): Promise<void> {
  try {
    // Dynamically import Audio to avoid issues if expo-av is not available
    const { Audio } = await import("expo-av");

    // Check if Audio API is available
    if (!Audio?.Sound) {
      console.debug("Audio API not available, skipping battle start sound");
      return;
    }

    // Set audio mode for proper playback
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    });

    // Play battle start sound (using a simple beep as placeholder)
    // In a real implementation, you would load a sound file:
    // const { sound } = await Audio.Sound.createAsync(require('./assets/battle_start.mp3'));
    // await sound.playAsync();

    // For now, log that sound would play
    console.debug("Battle start sound played");
  } catch (error) {
    // Gracefully handle audio errors - continue without sound
    console.debug("Could not play battle start sound:", error instanceof Error ? error.message : error);
  }
}

// ============================================================================
// IntroPhase Implementation
// ============================================================================

/**
 * IntroPhase handles the battle start sequence
 *
 * Responsibilities:
 * - Play "Battle Start" animation
 * - Initialize battle entities
 * - Transition to chip select when complete
 */
export class IntroPhase implements PhaseHandler {
  private introTimer: number = 0;
  private animationStarted: boolean = false;

  /**
   * Check if intro animation is currently playing
   */
  public isAnimationPlaying(): boolean {
    return this.animationStarted;
  }

  /**
   * Enter intro phase
   * - Reset timer
   * - Initialize battle state
   * - Play intro sound/animation
   */
  enter(context: BattleContext): void {
    this.introTimer = 0;
    this.animationStarted = false;

    // Reset battle state
    context.turn = 1;
    context.turnTimer = 0;
    context.battleOver = false;
    context.playerWon = null;
    context.bustingLevel = null;
    context.rewards = null;

    // Initialize custom gauge to full for first chip select
    context.customGauge = 100;

    // Generate initial chip pool
    context.chipPool = generateChipPool(context);
    context.selectedChips = [];

    // Record battle start time
    context.startTime = Date.now();
    context.executionFrames = 0;

    // Play battle start sound
    void playBattleStartSound();

    // Start intro animation
    this.animationStarted = true;
    console.debug("Battle intro started");
  }

  /**
   * Update intro phase
   * - Advance timer
   * - Transition to chip_select when intro complete
   */
  update(context: BattleContext, delta: number): BattlePhase | null {
    this.introTimer += delta;
    context.turnTimer = this.introTimer;

    // Check if intro animation is complete
    if (this.introTimer >= INTRO_DURATION) {
      return "chip_select";
    }

    return null;
  }

  /**
   * Exit intro phase
   * - Clean up intro animation
   */
  exit(_context: BattleContext): void {
    // Stop intro animation
    this.animationStarted = false;
    console.debug("Battle intro complete");
  }
}

// ============================================================================
// Factory
// ============================================================================

/**
 * Create a new IntroPhase handler
 */
export function createIntroPhase(): IntroPhase {
  return new IntroPhase();
}
