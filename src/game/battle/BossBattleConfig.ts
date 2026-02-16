/**
 * BossBattleConfig - Boss battle integration helpers
 * 
 * Provides utilities for:
 * - Creating boss entities with proper components
 * - Fetching boss dialog (pre-battle, defeat, phase transitions)
 * - Calculating boss rewards (chips, zenny)
 * - Boss music configuration
 */

import { Entity } from "../ecs/Entity";
import type { EntityId } from "../ecs/types";
import { createHealthComponent } from "../ecs/components/HealthComponent";
import { createPositionFromGrid } from "../ecs/components/PositionComponent";
import { createSpriteComponent } from "../ecs/components/SpriteComponent";
import { createAIComponent } from "../ecs/components/AIComponent";
import { createTeamComponent } from "../ecs/components/TeamComponent";
import type { World } from "../ecs/World";
import type { BattleGrid } from "./BattleGrid";
import type { Dialog, DialogLine } from "../dialog/DialogSystem";
import type { Chip } from "@/types/chip";
import {
  getBossData,
  calculateBossHP,
  rollBossReward,
  calculateZennyReward,
  type BossData,
} from "@/data/bosses/bossData";
import { getDialog } from "@/data/story/dialogs";

// ============================================================================
// Types
// ============================================================================

/**
 * Boss battle configuration passed to BattleScreen
 */
export interface BossBattleSetup {
  /** Boss identifier (e.g., 'gutsman', 'protoman') */
  bossId: string;
  /** Boss version (1, 2, 3) - affects HP and rewards */
  version: number;
  /** Whether to show pre-battle dialog */
  showPreBattleDialog?: boolean;
  /** Whether to show defeat dialog */
  showDefeatDialog?: boolean;
}

/**
 * Boss entity creation result
 */
export interface BossEntityResult {
  /** Created entity ID */
  entityId: EntityId;
  /** Boss data used */
  bossData: BossData;
  /** Calculated HP for this version */
  hp: number;
  /** Music track ID */
  musicTrack: string;
}

/**
 * Boss reward calculation result
 */
export interface BossRewardResult {
  /** Chip reward (if any) */
  chip: Chip | null;
  /** Zenny reward */
  zenny: number;
  /** Story flags to set */
  flags: string[];
}

/**
 * Phase transition info for dialog display
 */
export interface PhaseTransitionInfo {
  /** Phase index (0, 1, 2) */
  phase: number;
  /** Dialog text to show */
  dialog: string;
  /** Whether boss gains super armor */
  superArmor: boolean;
}

// ============================================================================
// Boss Entity Creation
// ============================================================================

/**
 * Create a boss entity with all required components
 * 
 * @param world - ECS world to add entity to
 * @param grid - Battle grid to place entity on
 * @param bossId - Boss identifier
 * @param version - Boss version (1, 2, 3)
 * @returns Boss entity result or null if boss not found
 */
export function createBossEntity(
  world: World,
  grid: BattleGrid,
  bossId: string,
  version: number = 1
): BossEntityResult | null {
  const bossData = getBossData(bossId);
  if (!bossData) {
    console.error(`[BossBattleConfig] Boss not found: ${bossId}`);
    return null;
  }

  // Calculate HP based on version
  const hp = calculateBossHP(bossId, version);
  
  // Create entity with boss ID
  const entityId = `boss_${bossId}` as EntityId;
  const entity = new Entity(entityId);

  // Add health component
  entity.addComponent(createHealthComponent(hp, hp));

  // Add position component (use boss's configured start position)
  const { x, y } = bossData.startPosition;
  entity.addComponent(createPositionFromGrid(x, y, 40, 40));

  // Add sprite component (boss sprite key matches boss ID)
  entity.addComponent(createSpriteComponent(bossId));

  // Add team + AI components
  entity.addComponent(createTeamComponent("enemy"));
  entity.addComponent(createAIComponent(bossData.aiType, {
    stateData: {
      bossId,
      version,
      aiType: bossData.aiType,
    },
    bossPhase: 0,
  }));

  // Add boss tag for easy identification
  entity.addTag("boss");
  entity.addTag("enemy");

  // Add to world
  world.addEntity(entity);

  // Place on grid
  grid.placeEntity(entityId, x, y);

  console.debug(`[BossBattleConfig] Created boss entity: ${entityId} (HP: ${hp})`);

  return {
    entityId,
    bossData,
    hp,
    musicTrack: bossData.musicTrack,
  };
}

// ============================================================================
// Dialog Helpers
// ============================================================================

/**
 * Get pre-battle dialog for a boss
 * 
 * @param bossId - Boss identifier
 * @returns Dialog object or null if not found
 */
export function getBossPreBattleDialog(bossId: string): Dialog | null {
  // First try specific dialog ID from dialogs.ts
  const dialogId = `${bossId}_encounter`;
  const specificDialog = getDialog(dialogId);
  if (specificDialog) {
    return specificDialog;
  }

  // Fall back to boss data's preBattleDialog
  const bossData = getBossData(bossId);
  if (!bossData || bossData.preBattleDialog.length === 0) {
    return null;
  }

  // Create dialog from boss data
  return {
    id: `${bossId}_pre_battle`,
    lines: bossData.preBattleDialog.map((text): DialogLine => {
      // Parse speaker from text if format is "Speaker: text"
      const match = text.match(/^([^:]+):\s*(.+)$/);
      if (match && match[1] && match[2]) {
        return {
          speaker: match[1].trim(),
          text: match[2].trim(),
        };
      }
      return { text };
    }),
  };
}

/**
 * Get defeat (victory) dialog for a boss
 * 
 * @param bossId - Boss identifier
 * @returns Dialog object or null if not found
 */
export function getBossDefeatDialog(bossId: string): Dialog | null {
  // First try specific dialog ID from dialogs.ts
  const dialogId = `${bossId}_defeated`;
  const specificDialog = getDialog(dialogId);
  if (specificDialog) {
    return specificDialog;
  }

  // Fall back to boss data's victoryDialog
  const bossData = getBossData(bossId);
  if (!bossData || bossData.victoryDialog.length === 0) {
    return null;
  }

  // Create dialog from boss data
  return {
    id: `${bossId}_defeat`,
    lines: bossData.victoryDialog.map((text): DialogLine => {
      const match = text.match(/^([^:]+):\s*(.+)$/);
      if (match && match[1] && match[2]) {
        return {
          speaker: match[1].trim(),
          text: match[2].trim(),
        };
      }
      return { text };
    }),
  };
}

/**
 * Get phase transition dialog for a boss
 * Used when boss enters a new phase during battle
 * 
 * @param bossId - Boss identifier
 * @param phase - Phase index (0, 1, 2)
 * @returns Phase transition info or null
 */
export function getBossPhaseTransition(
  bossId: string,
  phase: number
): PhaseTransitionInfo | null {
  // Phase dialog comes from the boss AI's phase configuration
  // Import the phase configs directly
  const phaseDialogs: Record<string, string[]> = {
    gutsman: [
      "Guts! I'll crush you!",
      "Grrr! Now I'm mad!",
      "GUUUUTS! Full power!",
    ],
    protoman: [
      "...",
      "Not bad... but not good enough.",
      "Time to get serious. DeltaRay Edge!",
    ],
  };

  const dialogs = phaseDialogs[bossId];
  if (!dialogs || phase >= dialogs.length) {
    return null;
  }

  // Super armor is only in phase 3 for GutsMan
  const superArmorPhases: Record<string, number[]> = {
    gutsman: [2], // Phase 3 (index 2)
    protoman: [], // ProtoMan relies on evasion
  };

  return {
    phase,
    dialog: dialogs[phase] ?? "",
    superArmor: superArmorPhases[bossId]?.includes(phase) ?? false,
  };
}

// ============================================================================
// Rewards
// ============================================================================

/**
 * Calculate rewards for defeating a boss
 * 
 * @param bossId - Boss identifier
 * @param version - Boss version (1, 2, 3)
 * @param bustingLevel - Player's busting level (S, A, B, C, D)
 * @returns Reward result
 */
export function getBossRewards(
  bossId: string,
  version: number,
  bustingLevel: "S" | "A" | "B" | "C" | "D"
): BossRewardResult {
  const bossData = getBossData(bossId);
  if (!bossData) {
    return {
      chip: null,
      zenny: 0,
      flags: [],
    };
  }

  // Roll for chip reward
  const chip = rollBossReward(bossId, version, bustingLevel);

  // Calculate zenny reward
  const zenny = calculateZennyReward(bossId, version, bustingLevel);

  return {
    chip,
    zenny,
    flags: bossData.defeatFlags,
  };
}

// ============================================================================
// Music
// ============================================================================

/**
 * Get the music track ID for a boss battle
 * 
 * @param bossId - Boss identifier
 * @returns Music track ID or default boss music
 */
export function getBossMusicTrack(bossId: string): string {
  const bossData = getBossData(bossId);
  return bossData?.musicTrack ?? "boss_battle";
}

/**
 * Standard boss music track IDs
 */
export const BOSS_MUSIC = {
  /** Generic boss battle music */
  BOSS_BATTLE: "boss_battle",
  /** GutsMan specific music */
  BOSS_GUTSMAN: "boss_gutsman",
  /** ProtoMan specific music */
  BOSS_PROTOMAN: "boss_protoman",
} as const;

// ============================================================================
// Validation
// ============================================================================

/**
 * Check if a boss ID is valid
 * 
 * @param bossId - Boss identifier to check
 * @returns true if boss exists
 */
export function isValidBoss(bossId: string): boolean {
  return getBossData(bossId) !== undefined;
}

/**
 * Get list of all available boss IDs
 * 
 * @returns Array of boss IDs
 */
export function getAvailableBossIds(): string[] {
  return ["gutsman", "protoman"];
}

// ============================================================================
// Battle Config Creation
// ============================================================================

/**
 * Create a complete boss battle configuration
 * Combines boss data, dialog, and music into a setup object
 * 
 * @param bossId - Boss identifier
 * @param version - Boss version
 * @returns Complete boss battle setup
 */
export function createBossBattleSetup(
  bossId: string,
  version: number = 1
): BossBattleSetup | null {
  if (!isValidBoss(bossId)) {
    console.error(`[BossBattleConfig] Invalid boss ID: ${bossId}`);
    return null;
  }

  return {
    bossId,
    version,
    showPreBattleDialog: true,
    showDefeatDialog: true,
  };
}
