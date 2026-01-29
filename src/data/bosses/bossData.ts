/**
 * Boss Battle Data
 * Defines boss configurations, triggers, and rewards
 */

import type { Chip, Element } from "../../types/chip";
import type { GridPosition } from "../../types/battle";
import { getChipByName } from "../chips";

// ============================================================================
// Boss Data Types
// ============================================================================

/**
 * Boss enemy data definition
 */
export interface BossData {
  /** Unique boss identifier */
  id: string;
  /** Display name */
  name: string;
  /** Full name with .EXE */
  fullName: string;
  /** Boss description */
  description: string;
  /** Operator (Navi owner) */
  operator: string;
  /** Base HP (can be scaled for different versions) */
  baseHP: number;
  /** Elemental type */
  element: Element;
  /** AI behavior identifier */
  aiType: string;
  /** Starting position on grid */
  startPosition: GridPosition;
  /** Battle arena identifier */
  arenaId: string;
  /** Boss music track */
  musicTrack: string;
  /** Pre-battle dialog */
  preBattleDialog: string[];
  /** Post-battle (victory) dialog */
  victoryDialog: string[];
  /** Post-battle (defeat) dialog */
  defeatDialog: string[];
  /** Chip rewards by version */
  chipRewards: BossChipReward[];
  /** Zenny reward (base) */
  zennyReward: number;
  /** Story flags set on defeat */
  defeatFlags: string[];
}

/**
 * Boss chip reward definition
 */
export interface BossChipReward {
  /** Boss version (1, 2, 3, etc.) */
  version: number;
  /** Chip name to reward */
  chipName: string;
  /** Busting level required */
  bustingLevel: "S" | "A" | "B" | "C" | "D" | "any";
  /** Drop rate (0-1) */
  dropRate: number;
}

/**
 * Boss battle encounter trigger
 */
export interface BossTrigger {
  /** Boss ID to encounter */
  bossId: string;
  /** Version of boss (affects HP and rewards) */
  version: number;
  /** HP multiplier for this version */
  hpMultiplier: number;
  /** Location where encounter triggers */
  location: string;
  /** Required story flags to trigger */
  requiredFlags: string[];
  /** Whether encounter is repeatable */
  repeatable: boolean;
  /** Trigger type */
  triggerType: "story" | "random" | "npc" | "event";
  /** For NPC triggers: NPC to talk to */
  npcId?: string;
}

// ============================================================================
// Boss Definitions
// ============================================================================

export const BOSS_DATA: Record<string, BossData> = {
  gutsman: {
    id: "gutsman",
    name: "GutsMan",
    fullName: "GutsMan.EXE",
    description: "Dex's powerful NetNavi. Known for his incredible strength and ground-shaking punches.",
    operator: "Dex Ogreon",
    baseHP: 500,
    element: "Null",
    aiType: "gutsman",
    startPosition: { x: 4, y: 1 },
    arenaId: "arena_standard",
    musicTrack: "boss_gutsman",
    preBattleDialog: [
      "Dex: Ha! You think you can beat my GutsMan?",
      "Dex: GutsMan, show them what real power looks like!",
      "GutsMan: Guts! I'll crush you!",
    ],
    victoryDialog: [
      "Dex: No way... GutsMan lost?!",
      "GutsMan: Guts... I'm sorry, Dex...",
      "Dex: You got lucky this time! We'll be back stronger!",
    ],
    defeatDialog: [
      "Dex: Yeah! That's my GutsMan!",
      "GutsMan: Guts! Too easy!",
    ],
    chipRewards: [
      { version: 1, chipName: "GutsMan", bustingLevel: "S", dropRate: 0.5 },
      { version: 1, chipName: "GutsMan", bustingLevel: "A", dropRate: 0.25 },
      { version: 2, chipName: "GutsManV2", bustingLevel: "S", dropRate: 0.4 },
      { version: 2, chipName: "GutsManV2", bustingLevel: "A", dropRate: 0.15 },
      { version: 3, chipName: "GutsManV3", bustingLevel: "S", dropRate: 0.3 },
      { version: 3, chipName: "GutsManV3", bustingLevel: "A", dropRate: 0.1 },
    ],
    zennyReward: 1000,
    defeatFlags: ["boss_gutsman_defeated"],
  },

  protoman: {
    id: "protoman",
    name: "ProtoMan",
    fullName: "ProtoMan.EXE",
    description: "Chaud's elite NetNavi. A master swordsman with incredible speed and precision.",
    operator: "Eugene Chaud",
    baseHP: 600,
    element: "Null",
    aiType: "protoman",
    startPosition: { x: 5, y: 1 },
    arenaId: "arena_standard",
    musicTrack: "boss_protoman",
    preBattleDialog: [
      "Chaud: ...",
      "Chaud: ProtoMan, don't hold back.",
      "ProtoMan: Understood. Prepare yourself.",
    ],
    victoryDialog: [
      "Chaud: ...Not bad.",
      "ProtoMan: A worthy opponent.",
      "Chaud: We'll meet again. Be ready.",
    ],
    defeatDialog: [
      "Chaud: As expected.",
      "ProtoMan: You need more training.",
    ],
    chipRewards: [
      { version: 1, chipName: "ProtoMan", bustingLevel: "S", dropRate: 0.4 },
      { version: 1, chipName: "ProtoMan", bustingLevel: "A", dropRate: 0.2 },
      { version: 2, chipName: "ProtoManV2", bustingLevel: "S", dropRate: 0.35 },
      { version: 2, chipName: "ProtoManV2", bustingLevel: "A", dropRate: 0.12 },
      { version: 3, chipName: "ProtoManV3", bustingLevel: "S", dropRate: 0.25 },
      { version: 3, chipName: "ProtoManV3", bustingLevel: "A", dropRate: 0.08 },
    ],
    zennyReward: 1500,
    defeatFlags: ["boss_protoman_defeated"],
  },
};

// ============================================================================
// Boss Battle Triggers
// ============================================================================

export const BOSS_TRIGGERS: BossTrigger[] = [
  // GutsMan encounters
  {
    bossId: "gutsman",
    version: 1,
    hpMultiplier: 1.0,
    location: "acdc_area_3",
    requiredFlags: ["intro_complete", "met_dex"],
    repeatable: false,
    triggerType: "story",
  },
  {
    bossId: "gutsman",
    version: 2,
    hpMultiplier: 1.5,
    location: "acdc_area_3",
    requiredFlags: ["boss_gutsman_defeated"],
    repeatable: true,
    triggerType: "npc",
    npcId: "dex_navi",
  },
  {
    bossId: "gutsman",
    version: 3,
    hpMultiplier: 2.0,
    location: "undernet_1",
    requiredFlags: ["boss_gutsman_defeated", "undernet_access"],
    repeatable: true,
    triggerType: "random",
  },

  // ProtoMan encounters
  {
    bossId: "protoman",
    version: 1,
    hpMultiplier: 1.0,
    location: "school_network",
    requiredFlags: ["school_network_access"],
    repeatable: false,
    triggerType: "story",
  },
  {
    bossId: "protoman",
    version: 2,
    hpMultiplier: 1.4,
    location: "scilab_network",
    requiredFlags: ["boss_protoman_defeated", "scilab_access"],
    repeatable: true,
    triggerType: "event",
  },
  {
    bossId: "protoman",
    version: 3,
    hpMultiplier: 2.0,
    location: "undernet_2",
    requiredFlags: ["boss_protoman_defeated", "undernet_access"],
    repeatable: true,
    triggerType: "random",
  },
];

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get boss data by ID
 */
export function getBossData(bossId: string): BossData | undefined {
  return BOSS_DATA[bossId];
}

/**
 * Get all triggers for a specific boss
 */
export function getBossTriggers(bossId: string): BossTrigger[] {
  return BOSS_TRIGGERS.filter(trigger => trigger.bossId === bossId);
}

/**
 * Get triggers for a specific location
 */
export function getTriggersAtLocation(location: string): BossTrigger[] {
  return BOSS_TRIGGERS.filter(trigger => trigger.location === location);
}

/**
 * Check if a trigger can activate based on story flags
 */
export function canTriggerActivate(
  trigger: BossTrigger, 
  currentFlags: Set<string>
): boolean {
  return trigger.requiredFlags.every(flag => currentFlags.has(flag));
}

/**
 * Calculate boss HP for a specific version
 */
export function calculateBossHP(bossId: string, version: number): number {
  const boss = BOSS_DATA[bossId];
  if (!boss) return 0;

  const trigger = BOSS_TRIGGERS.find(t => t.bossId === bossId && t.version === version);
  const multiplier = trigger?.hpMultiplier ?? 1.0;

  return Math.floor(boss.baseHP * multiplier);
}

/**
 * Get potential chip reward for defeating a boss
 */
export function rollBossReward(
  bossId: string, 
  version: number, 
  bustingLevel: "S" | "A" | "B" | "C" | "D"
): Chip | null {
  const boss = BOSS_DATA[bossId];
  if (!boss) return null;

  // Find applicable rewards for this version
  const applicableRewards = boss.chipRewards.filter(reward => {
    if (reward.version !== version) return false;
    
    // Check busting level hierarchy: S > A > B > C > D
    const bustingOrder = ["S", "A", "B", "C", "D"];
    const rewardIndex = bustingOrder.indexOf(reward.bustingLevel);
    const playerIndex = bustingOrder.indexOf(bustingLevel);
    
    // Player can get reward if they meet or exceed the required busting level
    return playerIndex <= rewardIndex || reward.bustingLevel === "any";
  });

  // Roll for each applicable reward
  for (const reward of applicableRewards) {
    if (Math.random() < reward.dropRate) {
      return getChipByName(reward.chipName) ?? null;
    }
  }

  return null;
}

/**
 * Calculate zenny reward based on version and busting level
 */
export function calculateZennyReward(
  bossId: string, 
  version: number, 
  bustingLevel: "S" | "A" | "B" | "C" | "D"
): number {
  const boss = BOSS_DATA[bossId];
  if (!boss) return 0;

  // Multipliers based on busting level
  const bustingMultipliers: Record<string, number> = {
    S: 2.0,
    A: 1.5,
    B: 1.2,
    C: 1.0,
    D: 0.8,
  };

  const trigger = BOSS_TRIGGERS.find(t => t.bossId === bossId && t.version === version);
  const versionMultiplier = (trigger?.hpMultiplier ?? 1.0);
  const bustingMultiplier = bustingMultipliers[bustingLevel] ?? 1.0;

  return Math.floor(boss.zennyReward * versionMultiplier * bustingMultiplier);
}

/**
 * Get all unique boss IDs
 */
export function getAllBossIds(): string[] {
  return Object.keys(BOSS_DATA);
}

/**
 * Get bosses available at a location with current flags
 */
export function getAvailableBosses(
  location: string, 
  currentFlags: Set<string>
): Array<{ boss: BossData; trigger: BossTrigger }> {
  const triggers = getTriggersAtLocation(location);
  const available: Array<{ boss: BossData; trigger: BossTrigger }> = [];

  for (const trigger of triggers) {
    if (canTriggerActivate(trigger, currentFlags)) {
      const boss = getBossData(trigger.bossId);
      if (boss) {
        available.push({ boss, trigger });
      }
    }
  }

  return available;
}
