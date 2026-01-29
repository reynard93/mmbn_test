/**
 * Input System - Touch-based controls for MMBN-style gameplay
 *
 * Components:
 * - InputManager: Centralized input state management
 * - VirtualDPad: On-screen directional pad
 * - ActionButtons: A, B, L, R buttons
 * - TouchControls: Complete control overlay
 * - useInput: React hook for accessing input state
 */

// Core types and manager
export {
  Direction,
  Button,
  InputState,
  InputManager,
  inputManager,
} from "./InputManager";

// UI Components
export { VirtualDPad } from "./VirtualDPad";
export { ActionButtons } from "./ActionButtons";
export { TouchControls } from "./TouchControls";

// Hooks
export { useInput, useInputEvents, useDirectionEvents } from "./useInput";
