/**
 * useInput - React hook for accessing input state in game systems
 * Provides reactive access to direction, button states, and hold times
 */

import { useState, useEffect, useCallback, useRef } from "react";
import {
  InputState,
  Direction,
  Button,
  inputManager,
} from "./InputManager";

const defaultState: InputState = {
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
};

interface UseInputReturn {
  /** Current direction from D-pad */
  direction: Direction;
  /** Check if a button is currently pressed */
  isPressed: (button: Button) => boolean;
  /** A button hold time in milliseconds (for charge attacks) */
  aHoldTime: number;
  /** B button hold time in milliseconds */
  bHoldTime: number;
  /** Full input state (for advanced use) */
  state: InputState;
}

/**
 * Hook to access current input state
 * Automatically subscribes to input changes
 */
export function useInput(): UseInputReturn {
  const [state, setState] = useState<InputState>(defaultState);

  useEffect(() => {
    const unsubscribe = inputManager.subscribe(setState);
    return unsubscribe;
  }, []);

  const isPressed = useCallback(
    (button: Button): boolean => {
      return state.buttons[button];
    },
    [state.buttons]
  );

  return {
    direction: state.direction,
    isPressed,
    aHoldTime: state.aButtonHoldTime,
    bHoldTime: state.bButtonHoldTime,
    state,
  };
}

/**
 * Hook for tracking button press events (not just state)
 * Useful for triggering one-time actions on press/release
 */
interface ButtonEventCallbacks {
  onPress?: (button: Button) => void;
  onRelease?: (button: Button) => void;
  onChargeReady?: (button: Button, holdTime: number) => void;
}

export function useInputEvents(
  callbacks: ButtonEventCallbacks,
  chargeThreshold: number = 1000 // 1 second default
): void {
  const prevState = useRef<InputState>(defaultState);
  const chargeNotified = useRef<Record<Button, boolean>>({
    A: false,
    B: false,
    L: false,
    R: false,
    Start: false,
    Select: false,
  });

  useEffect(() => {
    const unsubscribe = inputManager.subscribe((newState) => {
      const prev = prevState.current;

      // Check for button press/release events
      (Object.keys(newState.buttons) as Button[]).forEach((button) => {
        const wasPressed = prev.buttons[button];
        const isPressed = newState.buttons[button];

        if (!wasPressed && isPressed) {
          // Button just pressed
          callbacks.onPress?.(button);
          chargeNotified.current[button] = false;
        } else if (wasPressed && !isPressed) {
          // Button just released
          callbacks.onRelease?.(button);
          chargeNotified.current[button] = false;
        }
      });

      // Check for charge ready (A and B buttons)
      if (callbacks.onChargeReady) {
        if (
          newState.aButtonHoldTime >= chargeThreshold &&
          !chargeNotified.current.A
        ) {
          callbacks.onChargeReady("A", newState.aButtonHoldTime);
          chargeNotified.current.A = true;
        }
        if (
          newState.bButtonHoldTime >= chargeThreshold &&
          !chargeNotified.current.B
        ) {
          callbacks.onChargeReady("B", newState.bButtonHoldTime);
          chargeNotified.current.B = true;
        }
      }

      prevState.current = newState;
    });

    return unsubscribe;
  }, [callbacks, chargeThreshold]);
}

/**
 * Hook for direction change events
 * Useful for grid movement that should only trigger once per direction press
 */
export function useDirectionEvents(
  onDirectionChange: (direction: Direction, prevDirection: Direction) => void
): void {
  const prevDirection = useRef<Direction>(null);

  useEffect(() => {
    const unsubscribe = inputManager.subscribe((state) => {
      if (state.direction !== prevDirection.current) {
        onDirectionChange(state.direction, prevDirection.current);
        prevDirection.current = state.direction;
      }
    });

    return unsubscribe;
  }, [onDirectionChange]);
}
