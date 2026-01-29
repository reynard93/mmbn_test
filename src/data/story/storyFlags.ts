/**
 * Story Flags System
 * 
 * Manages story progression flags and game state.
 * Flags are boolean values that track player progress.
 */

// ============================================================================
// Story Flag Definitions
// ============================================================================

/**
 * All available story flags in the game
 */
export const STORY_FLAGS = {
  // === PROLOGUE ===
  GAME_STARTED: 'game_started',
  WOKE_UP: 'woke_up',
  TALKED_TO_MOM: 'talked_to_mom',
  LEFT_HOUSE: 'left_house',

  // === TUTORIAL ===
  TUTORIAL_MOVEMENT: 'tutorial_movement',
  TUTORIAL_JACKIN: 'tutorial_jackin',
  TUTORIAL_BATTLE: 'tutorial_battle',
  TUTORIAL_FOLDER: 'tutorial_folder',
  TUTORIALS_COMPLETE: 'tutorials_complete',

  // === CHAPTER 1: THE AWAKENING ===
  CH1_STARTED: 'ch1_started',
  CH1_SCHOOL_ARRIVED: 'ch1_school_arrived',
  CH1_MET_DEX: 'ch1_met_dex',
  CH1_FIRST_JACKIN: 'ch1_first_jackin',
  CH1_VIRUS_ALERT: 'ch1_virus_alert',
  CH1_FIRST_BATTLE: 'ch1_first_battle',
  CH1_AREA_1_CLEAR: 'ch1_area_1_clear',
  CH1_AREA_2_CLEAR: 'ch1_area_2_clear',
  CH1_BOSS_DEFEATED: 'ch1_boss_defeated',
  CH1_COMPLETE: 'ch1_complete',

  // === CHAPTER 2: RIVAL SHOWDOWN ===
  CH2_STARTED: 'ch2_started',
  CH2_DEX_CHALLENGE: 'ch2_dex_challenge',
  CH2_GUTSMAN_DEFEATED: 'ch2_gutsman_defeated',
  CH2_COMPLETE: 'ch2_complete',

  // === SIDE QUESTS ===
  SIDE_MYSTERY_DATA_1: 'side_mystery_data_1',
  SIDE_MYSTERY_DATA_2: 'side_mystery_data_2',
  SIDE_MYSTERY_DATA_3: 'side_mystery_data_3',
  SIDE_MR_PROG_HELPED: 'side_mr_prog_helped',

  // === ITEMS & COLLECTIBLES ===
  HAS_KEY_ITEM_PASS: 'has_key_item_pass',
  HAS_KEY_ITEM_UNLOCKER: 'has_key_item_unlocker',

  // === BOSSES ===
  BOSS_1_DEFEATED: 'boss_1_defeated',
  BOSS_2_DEFEATED: 'boss_2_defeated',
  BOSS_GUTSMAN_DEFEATED: 'boss_gutsman_defeated',
} as const;

export type StoryFlagKey = (typeof STORY_FLAGS)[keyof typeof STORY_FLAGS];

// ============================================================================
// Story Flag Manager
// ============================================================================

/**
 * Manages the state of all story flags
 */
export class StoryFlagManager {
  private flags: Set<string> = new Set();
  private listeners: Array<(flag: string, value: boolean) => void> = [];

  /**
   * Check if a flag is set
   */
  hasFlag(flag: string): boolean {
    return this.flags.has(flag);
  }

  /**
   * Set a flag to true
   */
  setFlag(flag: string): void {
    if (!this.flags.has(flag)) {
      this.flags.add(flag);
      this.notifyListeners(flag, true);
    }
  }

  /**
   * Remove a flag (set to false)
   */
  clearFlag(flag: string): void {
    if (this.flags.has(flag)) {
      this.flags.delete(flag);
      this.notifyListeners(flag, false);
    }
  }

  /**
   * Toggle a flag
   */
  toggleFlag(flag: string): boolean {
    if (this.hasFlag(flag)) {
      this.clearFlag(flag);
      return false;
    } else {
      this.setFlag(flag);
      return true;
    }
  }

  /**
   * Check multiple flags (all must be true)
   */
  hasAllFlags(flags: string[]): boolean {
    return flags.every(flag => this.hasFlag(flag));
  }

  /**
   * Check multiple flags (any must be true)
   */
  hasAnyFlag(flags: string[]): boolean {
    return flags.some(flag => this.hasFlag(flag));
  }

  /**
   * Get all set flags
   */
  getAllFlags(): string[] {
    return Array.from(this.flags);
  }

  /**
   * Get the count of set flags
   */
  getFlagCount(): number {
    return this.flags.size;
  }

  /**
   * Clear all flags
   */
  clearAllFlags(): void {
    this.flags.clear();
  }

  /**
   * Load flags from array (for save/load)
   */
  loadFlags(flags: string[]): void {
    this.flags = new Set(flags);
  }

  /**
   * Add a listener for flag changes
   */
  addListener(listener: (flag: string, value: boolean) => void): () => void {
    this.listeners.push(listener);
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index !== -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  private notifyListeners(flag: string, value: boolean): void {
    this.listeners.forEach(listener => listener(flag, value));
  }
}

// ============================================================================
// Singleton Instance
// ============================================================================

export const storyFlags = new StoryFlagManager();

// ============================================================================
// Story Progress Helpers
// ============================================================================

/**
 * Get current chapter based on flags
 */
export function getCurrentChapter(): number {
  if (storyFlags.hasFlag(STORY_FLAGS.CH2_COMPLETE)) return 3;
  if (storyFlags.hasFlag(STORY_FLAGS.CH1_COMPLETE)) return 2;
  if (storyFlags.hasFlag(STORY_FLAGS.CH1_STARTED)) return 1;
  return 0; // Prologue
}

/**
 * Get chapter progress percentage
 */
export function getChapterProgress(chapter: number): number {
  const chapterFlags: Record<number, string[]> = {
    1: [
      STORY_FLAGS.CH1_STARTED,
      STORY_FLAGS.CH1_SCHOOL_ARRIVED,
      STORY_FLAGS.CH1_MET_DEX,
      STORY_FLAGS.CH1_FIRST_JACKIN,
      STORY_FLAGS.CH1_FIRST_BATTLE,
      STORY_FLAGS.CH1_AREA_1_CLEAR,
      STORY_FLAGS.CH1_AREA_2_CLEAR,
      STORY_FLAGS.CH1_BOSS_DEFEATED,
      STORY_FLAGS.CH1_COMPLETE,
    ],
    2: [
      STORY_FLAGS.CH2_STARTED,
      STORY_FLAGS.CH2_DEX_CHALLENGE,
      STORY_FLAGS.CH2_GUTSMAN_DEFEATED,
      STORY_FLAGS.CH2_COMPLETE,
    ],
  };

  const flags = chapterFlags[chapter];
  if (!flags) return 0;

  const completedCount = flags.filter(flag => storyFlags.hasFlag(flag)).length;
  return Math.floor((completedCount / flags.length) * 100);
}

/**
 * Check if an area is unlocked
 */
export function isAreaUnlocked(areaId: string): boolean {
  const areaRequirements: Record<string, string[]> = {
    lans_room: [],
    lans_house_1f: [STORY_FLAGS.WOKE_UP],
    acdc_town: [STORY_FLAGS.LEFT_HOUSE],
    school_entrance: [STORY_FLAGS.CH1_SCHOOL_ARRIVED],
    dex_house: [STORY_FLAGS.CH1_MET_DEX],
    lans_pc_hp: [STORY_FLAGS.TUTORIAL_JACKIN],
    acdc_area_1: [STORY_FLAGS.CH1_FIRST_JACKIN],
    acdc_area_2: [STORY_FLAGS.CH1_AREA_1_CLEAR],
    acdc_area_3: [STORY_FLAGS.CH1_AREA_2_CLEAR],
    school_net: [STORY_FLAGS.CH1_SCHOOL_ARRIVED],
  };

  const requirements = areaRequirements[areaId];
  if (!requirements) return true;

  return storyFlags.hasAllFlags(requirements);
}

/**
 * Get next story objective
 */
export function getNextObjective(): string {
  if (!storyFlags.hasFlag(STORY_FLAGS.WOKE_UP)) {
    return "Wake up and talk to MegaMan";
  }
  if (!storyFlags.hasFlag(STORY_FLAGS.TALKED_TO_MOM)) {
    return "Go downstairs and talk to Mom";
  }
  if (!storyFlags.hasFlag(STORY_FLAGS.LEFT_HOUSE)) {
    return "Leave the house to go to school";
  }
  if (!storyFlags.hasFlag(STORY_FLAGS.CH1_SCHOOL_ARRIVED)) {
    return "Go to ACDC School";
  }
  if (!storyFlags.hasFlag(STORY_FLAGS.CH1_FIRST_JACKIN)) {
    return "Jack into your PC to explore the Net";
  }
  if (!storyFlags.hasFlag(STORY_FLAGS.CH1_AREA_1_CLEAR)) {
    return "Explore ACDC Area 1 and clear the viruses";
  }
  if (!storyFlags.hasFlag(STORY_FLAGS.CH1_AREA_2_CLEAR)) {
    return "Continue to ACDC Area 2";
  }
  if (!storyFlags.hasFlag(STORY_FLAGS.CH1_BOSS_DEFEATED)) {
    return "Defeat the boss in ACDC Area 3";
  }
  if (!storyFlags.hasFlag(STORY_FLAGS.CH2_GUTSMAN_DEFEATED)) {
    return "Challenge Dex to a NetBattle";
  }
  return "Explore and find new adventures!";
}

// ============================================================================
// Debug Functions
// ============================================================================

/**
 * Set all tutorial flags (for skipping tutorial)
 */
export function skipTutorials(): void {
  storyFlags.setFlag(STORY_FLAGS.TUTORIAL_MOVEMENT);
  storyFlags.setFlag(STORY_FLAGS.TUTORIAL_JACKIN);
  storyFlags.setFlag(STORY_FLAGS.TUTORIAL_BATTLE);
  storyFlags.setFlag(STORY_FLAGS.TUTORIAL_FOLDER);
  storyFlags.setFlag(STORY_FLAGS.TUTORIALS_COMPLETE);
}

/**
 * Complete chapter 1 (for testing)
 */
export function completeChapter1(): void {
  storyFlags.setFlag(STORY_FLAGS.GAME_STARTED);
  storyFlags.setFlag(STORY_FLAGS.WOKE_UP);
  storyFlags.setFlag(STORY_FLAGS.TALKED_TO_MOM);
  storyFlags.setFlag(STORY_FLAGS.LEFT_HOUSE);
  storyFlags.setFlag(STORY_FLAGS.CH1_STARTED);
  storyFlags.setFlag(STORY_FLAGS.CH1_SCHOOL_ARRIVED);
  storyFlags.setFlag(STORY_FLAGS.CH1_MET_DEX);
  storyFlags.setFlag(STORY_FLAGS.CH1_FIRST_JACKIN);
  storyFlags.setFlag(STORY_FLAGS.CH1_FIRST_BATTLE);
  storyFlags.setFlag(STORY_FLAGS.CH1_AREA_1_CLEAR);
  storyFlags.setFlag(STORY_FLAGS.CH1_AREA_2_CLEAR);
  storyFlags.setFlag(STORY_FLAGS.CH1_BOSS_DEFEATED);
  storyFlags.setFlag(STORY_FLAGS.BOSS_1_DEFEATED);
  storyFlags.setFlag(STORY_FLAGS.CH1_COMPLETE);
  skipTutorials();
}
