/**
 * Dialog Store - Zustand state management for dialog system
 * Manages dialog state, typewriter effect, and user interactions
 */

import { create } from "zustand";
import {
  dialogManager,
  type Dialog,
  type DialogLine,
  type DialogChoice,
} from "@/game/dialog/DialogSystem";

// ============================================================================
// Constants
// ============================================================================

/** Characters per second for typewriter effect */
const DEFAULT_TYPING_SPEED = 30;

/** Fast typing speed when player presses advance */
const FAST_TYPING_SPEED = 120;

// ============================================================================
// Store Interface
// ============================================================================

interface DialogStore {
  // State
  isActive: boolean;
  currentDialog: Dialog | null;
  currentLineIndex: number;
  displayedText: string;
  isTyping: boolean;
  typingSpeed: number;

  // Timing
  lastTypeTime: number;

  // Actions
  startDialog: (dialogId: string) => void;
  advanceDialog: () => void;
  selectChoice: (choiceIndex: number) => void;
  skipTyping: () => void;
  endDialog: () => void;

  // Internal
  update: (delta: number) => void;
  setTypingSpeed: (speed: number) => void;
}

// ============================================================================
// Store Implementation
// ============================================================================

export const useDialogStore = create<DialogStore>((set, get) => ({
  // Initial State
  isActive: false,
  currentDialog: null,
  currentLineIndex: 0,
  displayedText: "",
  isTyping: false,
  typingSpeed: DEFAULT_TYPING_SPEED,
  lastTypeTime: 0,

  // ==========================================================================
  // Actions
  // ==========================================================================

  /**
   * Start a dialog by ID
   */
  startDialog: (dialogId: string) => {
    const dialog = dialogManager.getDialog(dialogId);

    if (!dialog) {
      console.warn(`[DialogStore] Dialog not found: ${dialogId}`);
      return;
    }

    if (dialog.lines.length === 0) {
      console.warn(`[DialogStore] Dialog has no lines: ${dialogId}`);
      return;
    }

    set({
      isActive: true,
      currentDialog: dialog,
      currentLineIndex: 0,
      displayedText: "",
      isTyping: true,
      typingSpeed: DEFAULT_TYPING_SPEED,
      lastTypeTime: 0,
    });
  },

  /**
   * Advance to next line or end dialog
   * If typing, complete current line first
   */
  advanceDialog: () => {
    const { isActive, isTyping, currentDialog, currentLineIndex } = get();

    if (!isActive || !currentDialog) {
      return;
    }

    const currentLine = currentDialog.lines[currentLineIndex];

    // If typing, speed up or complete line
    if (isTyping) {
      // If already at fast speed, complete the line
      if (get().typingSpeed >= FAST_TYPING_SPEED) {
        if (currentLine) {
          set({
            displayedText: currentLine.text,
            isTyping: false,
          });
        }
      } else {
        // Speed up typing
        set({ typingSpeed: FAST_TYPING_SPEED });
      }
      return;
    }

    // If line has choices, don't auto-advance (wait for choice selection)
    if (currentLine?.choices && currentLine.choices.length > 0) {
      return;
    }

    // Move to next line
    const nextIndex = currentLineIndex + 1;

    if (nextIndex >= currentDialog.lines.length) {
      // Dialog complete
      get().endDialog();
    } else {
      // Next line
      set({
        currentLineIndex: nextIndex,
        displayedText: "",
        isTyping: true,
        typingSpeed: DEFAULT_TYPING_SPEED,
        lastTypeTime: 0,
      });
    }
  },

  /**
   * Select a choice and handle branching
   */
  selectChoice: (choiceIndex: number) => {
    const { isActive, currentDialog, currentLineIndex, isTyping } = get();

    if (!isActive || !currentDialog || isTyping) {
      return;
    }

    const currentLine = currentDialog.lines[currentLineIndex];

    if (!currentLine?.choices || choiceIndex >= currentLine.choices.length) {
      return;
    }

    const choice = currentLine.choices[choiceIndex];

    // Execute choice action if provided
    if (choice?.action) {
      choice.action();
    }

    // Branch to next dialog if provided
    if (choice?.nextDialog) {
      // End current and start new
      set({
        isActive: false,
        currentDialog: null,
        currentLineIndex: 0,
        displayedText: "",
        isTyping: false,
      });

      // Start the branched dialog
      get().startDialog(choice.nextDialog);
    } else {
      // Continue to next line or end
      const nextIndex = currentLineIndex + 1;

      if (nextIndex >= currentDialog.lines.length) {
        get().endDialog();
      } else {
        set({
          currentLineIndex: nextIndex,
          displayedText: "",
          isTyping: true,
          typingSpeed: DEFAULT_TYPING_SPEED,
          lastTypeTime: 0,
        });
      }
    }
  },

  /**
   * Skip typing and show full text immediately
   */
  skipTyping: () => {
    const { isActive, currentDialog, currentLineIndex, isTyping } = get();

    if (!isActive || !currentDialog || !isTyping) {
      return;
    }

    const currentLine = currentDialog.lines[currentLineIndex];

    if (currentLine) {
      set({
        displayedText: currentLine.text,
        isTyping: false,
      });
    }
  },

  /**
   * End the current dialog
   */
  endDialog: () => {
    const { currentDialog } = get();

    // Call onComplete callback if provided
    if (currentDialog?.onComplete) {
      currentDialog.onComplete();
    }

    set({
      isActive: false,
      currentDialog: null,
      currentLineIndex: 0,
      displayedText: "",
      isTyping: false,
      typingSpeed: DEFAULT_TYPING_SPEED,
    });
  },

  // ==========================================================================
  // Internal
  // ==========================================================================

  /**
   * Update typewriter effect
   * Call this in game loop with delta time in ms
   */
  update: (delta: number) => {
    const { isActive, isTyping, currentDialog, currentLineIndex, typingSpeed } =
      get();

    if (!isActive || !isTyping || !currentDialog) {
      return;
    }

    const currentLine = currentDialog.lines[currentLineIndex];

    if (!currentLine) {
      return;
    }

    const { displayedText, lastTypeTime } = get();
    const fullText = currentLine.text;

    // Already complete
    if (displayedText.length >= fullText.length) {
      set({ isTyping: false });
      return;
    }

    // Calculate time per character
    const msPerChar = 1000 / typingSpeed;
    const newTime = lastTypeTime + delta;

    // Check if we should add more characters
    if (newTime >= msPerChar) {
      const charsToAdd = Math.floor(newTime / msPerChar);
      const newLength = Math.min(
        displayedText.length + charsToAdd,
        fullText.length
      );
      const newDisplayedText = fullText.slice(0, newLength);
      const isComplete = newLength >= fullText.length;

      set({
        displayedText: newDisplayedText,
        isTyping: !isComplete,
        lastTypeTime: newTime % msPerChar,
      });
    } else {
      set({ lastTypeTime: newTime });
    }
  },

  /**
   * Set typing speed
   */
  setTypingSpeed: (speed: number) => {
    set({ typingSpeed: Math.max(1, speed) });
  },
}));

// ============================================================================
// Selector Hooks
// ============================================================================

/** Is dialog currently active */
export const useDialogActive = () => useDialogStore((state) => state.isActive);

/** Current dialog being displayed */
export const useCurrentDialog = () =>
  useDialogStore((state) => state.currentDialog);

/** Current line index */
export const useCurrentLineIndex = () =>
  useDialogStore((state) => state.currentLineIndex);

/** Text being displayed (typewriter) */
export const useDisplayedText = () =>
  useDialogStore((state) => state.displayedText);

/** Is typewriter still typing */
export const useIsTyping = () => useDialogStore((state) => state.isTyping);

/** Current line data */
export const useCurrentLine = (): DialogLine | null => {
  const dialog = useDialogStore((state) => state.currentDialog);
  const index = useDialogStore((state) => state.currentLineIndex);

  if (!dialog || index >= dialog.lines.length) {
    return null;
  }

  return dialog.lines[index] ?? null;
};

/** Current choices (if any) */
export const useCurrentChoices = (): DialogChoice[] | null => {
  const line = useCurrentLine();
  return line?.choices ?? null;
};

/** Speaker name for current line */
export const useCurrentSpeaker = (): string | null => {
  const line = useCurrentLine();
  return line?.speaker ?? null;
};

/** Portrait key for current line */
export const useCurrentPortrait = (): string | null => {
  const line = useCurrentLine();
  return line?.portrait ?? null;
};
