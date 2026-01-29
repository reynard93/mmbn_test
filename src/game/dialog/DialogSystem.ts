/**
 * DialogSystem - MMBN-style dialog state machine
 * Manages dialog data registration and retrieval
 */

// ============================================================================
// Types
// ============================================================================

/**
 * A single line of dialog
 */
export interface DialogLine {
  /** Character name (null/undefined for narration) */
  speaker?: string;
  /** Dialog text to display */
  text: string;
  /** Speaker portrait key for lookup */
  portrait?: string;
  /** Optional choices for branching dialog */
  choices?: DialogChoice[];
}

/**
 * A choice in branching dialog
 */
export interface DialogChoice {
  /** Text displayed for this choice */
  text: string;
  /** ID of next dialog to jump to */
  nextDialog?: string;
  /** Custom action to execute when selected */
  action?: () => void;
}

/**
 * A complete dialog sequence
 */
export interface Dialog {
  /** Unique identifier */
  id: string;
  /** Lines in this dialog */
  lines: DialogLine[];
  /** Callback when dialog completes */
  onComplete?: () => void;
}

// ============================================================================
// Dialog Manager
// ============================================================================

/**
 * DialogManager - Registry for dialog data
 * 
 * Usage:
 * ```ts
 * const manager = new DialogManager();
 * 
 * manager.registerDialog({
 *   id: 'npc_greeting',
 *   lines: [
 *     { speaker: 'Lan', text: 'Hey, what\'s up?' },
 *     { speaker: 'Dex', text: 'Yo Lan! Ready for a NetBattle?' }
 *   ]
 * });
 * 
 * const dialog = manager.getDialog('npc_greeting');
 * ```
 */
export class DialogManager {
  private dialogs: Map<string, Dialog>;

  constructor() {
    this.dialogs = new Map();
  }

  /**
   * Register a dialog for later retrieval
   * @param dialog - Dialog to register
   */
  registerDialog(dialog: Dialog): void {
    if (!dialog.id) {
      console.warn('[DialogManager] Cannot register dialog without id');
      return;
    }

    if (this.dialogs.has(dialog.id)) {
      console.warn(`[DialogManager] Overwriting existing dialog: ${dialog.id}`);
    }

    this.dialogs.set(dialog.id, dialog);
  }

  /**
   * Register multiple dialogs at once
   * @param dialogs - Array of dialogs to register
   */
  registerDialogs(dialogs: Dialog[]): void {
    for (const dialog of dialogs) {
      this.registerDialog(dialog);
    }
  }

  /**
   * Get a dialog by ID
   * @param id - Dialog ID
   * @returns Dialog if found, undefined otherwise
   */
  getDialog(id: string): Dialog | undefined {
    return this.dialogs.get(id);
  }

  /**
   * Check if a dialog exists
   * @param id - Dialog ID
   * @returns true if dialog exists
   */
  hasDialog(id: string): boolean {
    return this.dialogs.has(id);
  }

  /**
   * Remove a dialog
   * @param id - Dialog ID
   * @returns true if dialog was removed
   */
  removeDialog(id: string): boolean {
    return this.dialogs.delete(id);
  }

  /**
   * Clear all registered dialogs
   */
  clear(): void {
    this.dialogs.clear();
  }

  /**
   * Get all registered dialog IDs
   * @returns Array of dialog IDs
   */
  getDialogIds(): string[] {
    return Array.from(this.dialogs.keys());
  }

  /**
   * Get the count of registered dialogs
   * @returns Number of dialogs
   */
  get count(): number {
    return this.dialogs.size;
  }
}

// ============================================================================
// Singleton Instance
// ============================================================================

/**
 * Global dialog manager instance
 */
export const dialogManager = new DialogManager();

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Create a simple dialog with just text lines
 * @param id - Dialog ID
 * @param lines - Array of text strings or line objects
 * @param speaker - Default speaker for all lines
 * @returns Dialog object
 */
export function createSimpleDialog(
  id: string,
  lines: (string | DialogLine)[],
  speaker?: string
): Dialog {
  return {
    id,
    lines: lines.map((line) => {
      if (typeof line === 'string') {
        return { speaker, text: line };
      }
      return line;
    }),
  };
}

/**
 * Create a narration dialog (no speaker)
 * @param id - Dialog ID
 * @param lines - Array of narration text
 * @returns Dialog object
 */
export function createNarration(id: string, lines: string[]): Dialog {
  return {
    id,
    lines: lines.map((text) => ({ text })),
  };
}

/**
 * Create a dialog with choices at the end
 * @param id - Dialog ID
 * @param lines - Dialog lines
 * @param choices - Choices for the final line
 * @returns Dialog object
 */
export function createChoiceDialog(
  id: string,
  lines: DialogLine[],
  choices: DialogChoice[]
): Dialog {
  const dialogLines = [...lines];
  
  // Add choices to the last line
  const lastLine = dialogLines[dialogLines.length - 1];
  if (lastLine) {
    dialogLines[dialogLines.length - 1] = {
      speaker: lastLine.speaker,
      text: lastLine.text,
      portrait: lastLine.portrait,
      choices,
    };
  }

  return { id, lines: dialogLines };
}
