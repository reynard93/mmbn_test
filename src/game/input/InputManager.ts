/**
 * Input Manager - Centralized input state management for MMBN-style controls
 * Handles direction, button presses, and hold time tracking for charge attacks
 */

export type Direction = "up" | "down" | "left" | "right" | null;
export type Button = "A" | "B" | "L" | "R" | "Start" | "Select";

export interface InputState {
  direction: Direction;
  buttons: Record<Button, boolean>;
  // For charge tracking (in milliseconds)
  aButtonHoldTime: number;
  bButtonHoldTime: number;
}

type InputListener = (state: InputState) => void;

const createDefaultState = (): InputState => ({
  direction: null,
  buttons: {
    A: false,
    B: false,
    L: false,
    R: false,
    Start: false,
    Select: false,
  },
  aButtonHoldTime: 0,
  bButtonHoldTime: 0,
});

export class InputManager {
  private state: InputState;
  private listeners: Map<string, InputListener>;
  private listenerIdCounter: number;

  constructor() {
    this.state = createDefaultState();
    this.listeners = new Map();
    this.listenerIdCounter = 0;
  }

  /**
   * Set the current direction (from D-pad)
   */
  setDirection(direction: Direction): void {
    if (this.state.direction !== direction) {
      this.state = { ...this.state, direction };
      this.notifyListeners();
    }
  }

  /**
   * Press a button
   */
  pressButton(button: Button): void {
    if (!this.state.buttons[button]) {
      this.state = {
        ...this.state,
        buttons: { ...this.state.buttons, [button]: true },
      };
      this.notifyListeners();
    }
  }

  /**
   * Release a button
   */
  releaseButton(button: Button): void {
    if (this.state.buttons[button]) {
      // Reset hold time when button is released
      const updates: Partial<InputState> = {
        buttons: { ...this.state.buttons, [button]: false },
      };

      if (button === "A") {
        updates.aButtonHoldTime = 0;
      } else if (button === "B") {
        updates.bButtonHoldTime = 0;
      }

      this.state = { ...this.state, ...updates };
      this.notifyListeners();
    }
  }

  /**
   * Get current input state (immutable copy)
   */
  getState(): InputState {
    return { ...this.state };
  }

  /**
   * Subscribe to input state changes
   * @returns Unsubscribe function
   */
  subscribe(callback: InputListener): () => void {
    const id = String(this.listenerIdCounter++);
    this.listeners.set(id, callback);

    // Immediately call with current state
    callback(this.getState());

    return () => {
      this.listeners.delete(id);
    };
  }

  /**
   * Update hold times for buttons (call each frame)
   * @param delta Time since last frame in milliseconds
   */
  update(delta: number): void {
    let changed = false;
    const updates: Partial<InputState> = {};

    if (this.state.buttons.A) {
      updates.aButtonHoldTime = this.state.aButtonHoldTime + delta;
      changed = true;
    }

    if (this.state.buttons.B) {
      updates.bButtonHoldTime = this.state.bButtonHoldTime + delta;
      changed = true;
    }

    if (changed) {
      this.state = { ...this.state, ...updates };
      this.notifyListeners();
    }
  }

  /**
   * Reset all input state
   */
  reset(): void {
    this.state = createDefaultState();
    this.notifyListeners();
  }

  private notifyListeners(): void {
    const stateCopy = this.getState();
    this.listeners.forEach((listener) => {
      listener(stateCopy);
    });
  }
}

// Singleton instance for global access
export const inputManager = new InputManager();
