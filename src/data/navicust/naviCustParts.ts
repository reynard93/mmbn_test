/**
 * NaviCust Parts Database
 * Based on MMBN3+ NaviCustomizer system
 * 
 * NaviCust allows players to customize MegaMan with programs
 * that provide passive abilities, stat boosts, and special effects.
 */

import type { Element } from "../../types/chip";

// ============================================================================
// NaviCust Types
// ============================================================================

/**
 * Program color determines placement rules
 * - White programs can be placed anywhere
 * - Colored programs must touch the command line of matching color
 */
export type ProgramColor = "white" | "pink" | "yellow" | "green" | "blue" | "red";

/**
 * Program shape for grid placement
 */
export type ProgramShape = 
  | "1x1"      // Single square
  | "2x1"      // Horizontal bar
  | "1x2"      // Vertical bar  
  | "2x2"      // Small square
  | "L"        // L-shaped
  | "L_flip"   // L-shaped flipped
  | "T"        // T-shaped
  | "T_flip"   // T-shaped flipped
  | "S"        // S-shaped
  | "Z"        // Z-shaped
  | "I3"       // 3-length line
  | "I4"       // 4-length line
  | "plus"     // + shape
  | "custom";  // Custom defined

/**
 * Effect type for the program
 */
export type ProgramEffectType =
  | "hp_boost"
  | "attack_boost"
  | "charge_boost"
  | "rapid_boost"
  | "custom_boost"
  | "movement"
  | "defense"
  | "status_immunity"
  | "element_boost"
  | "buster_change"
  | "special";

/**
 * Program rarity
 */
export type ProgramRarity = "common" | "uncommon" | "rare" | "secret";

/**
 * NaviCust Program definition
 */
export interface NaviCustProgram {
  /** Unique program ID */
  id: number;
  /** Program name */
  name: string;
  /** Description of effect */
  description: string;
  /** Program color */
  color: ProgramColor;
  /** Shape type */
  shape: ProgramShape;
  /** Custom shape definition (if shape is 'custom') */
  customShape?: boolean[][];
  /** Effect type */
  effectType: ProgramEffectType;
  /** Effect value (varies by type) */
  effectValue: number | string | Record<string, unknown>;
  /** Compression code (compresses to fit better) */
  compressionCode?: string;
  /** Bug effect when placed incorrectly */
  bugEffect?: string;
  /** Rarity */
  rarity: ProgramRarity;
  /** Memory usage in MB (optional, some games use this) */
  memoryUsage?: number;
}

/**
 * Predefined shape patterns
 * true = occupied cell, false = empty
 */
export const SHAPE_PATTERNS: Record<Exclude<ProgramShape, 'custom'>, boolean[][]> = {
  "1x1": [[true]],
  "2x1": [[true, true]],
  "1x2": [[true], [true]],
  "2x2": [[true, true], [true, true]],
  "L": [[true, false], [true, false], [true, true]],
  "L_flip": [[false, true], [false, true], [true, true]],
  "T": [[true, true, true], [false, true, false]],
  "T_flip": [[false, true, false], [true, true, true]],
  "S": [[false, true, true], [true, true, false]],
  "Z": [[true, true, false], [false, true, true]],
  "I3": [[true], [true], [true]],
  "I4": [[true], [true], [true], [true]],
  "plus": [[false, true, false], [true, true, true], [false, true, false]],
};

// ============================================================================
// NaviCust Programs Database
// ============================================================================

export const NAVICUST_PROGRAMS: NaviCustProgram[] = [
  // ============================================================================
  // HP BOOST PROGRAMS
  // ============================================================================
  {
    id: 1,
    name: "HP+50",
    description: "Max HP +50",
    color: "white",
    shape: "2x1",
    effectType: "hp_boost",
    effectValue: 50,
    rarity: "common",
  },
  {
    id: 2,
    name: "HP+100",
    description: "Max HP +100",
    color: "white",
    shape: "2x2",
    effectType: "hp_boost",
    effectValue: 100,
    rarity: "uncommon",
  },
  {
    id: 3,
    name: "HP+200",
    description: "Max HP +200",
    color: "pink",
    shape: "L",
    effectType: "hp_boost",
    effectValue: 200,
    rarity: "rare",
    bugEffect: "HP drains over time in battle",
  },
  {
    id: 4,
    name: "HP+300",
    description: "Max HP +300",
    color: "pink",
    shape: "T",
    effectType: "hp_boost",
    effectValue: 300,
    rarity: "rare",
    compressionCode: "ALNC",
    bugEffect: "HP drains over time in battle",
  },
  {
    id: 5,
    name: "HP+500",
    description: "Max HP +500",
    color: "pink",
    shape: "plus",
    effectType: "hp_boost",
    effectValue: 500,
    rarity: "secret",
    compressionCode: "JHGFO",
    bugEffect: "HP drains rapidly in battle",
  },

  // ============================================================================
  // ATTACK BOOST PROGRAMS
  // ============================================================================
  {
    id: 10,
    name: "Attack+1",
    description: "Buster Attack +1",
    color: "white",
    shape: "1x1",
    effectType: "attack_boost",
    effectValue: 1,
    rarity: "common",
  },
  {
    id: 11,
    name: "Attack+2",
    description: "Buster Attack +2",
    color: "yellow",
    shape: "1x2",
    effectType: "attack_boost",
    effectValue: 2,
    rarity: "uncommon",
    bugEffect: "Buster damage reduced by 50%",
  },
  {
    id: 12,
    name: "Attack+3",
    description: "Buster Attack +3",
    color: "yellow",
    shape: "L",
    effectType: "attack_boost",
    effectValue: 3,
    rarity: "rare",
    bugEffect: "Buster damage reduced by 50%",
  },
  {
    id: 13,
    name: "Attack+5",
    description: "Buster Attack +5",
    color: "yellow",
    shape: "T",
    effectType: "attack_boost",
    effectValue: 5,
    rarity: "secret",
    compressionCode: "WTRSK",
    bugEffect: "Buster damage reduced to 1",
  },

  // ============================================================================
  // CHARGE BOOST PROGRAMS
  // ============================================================================
  {
    id: 20,
    name: "Charge+1",
    description: "Charge Speed +1",
    color: "white",
    shape: "1x1",
    effectType: "charge_boost",
    effectValue: 1,
    rarity: "common",
  },
  {
    id: 21,
    name: "Charge+2",
    description: "Charge Speed +2",
    color: "green",
    shape: "1x2",
    effectType: "charge_boost",
    effectValue: 2,
    rarity: "uncommon",
    bugEffect: "Cannot charge buster",
  },
  {
    id: 22,
    name: "Charge+3",
    description: "Charge Speed +3",
    color: "green",
    shape: "L",
    effectType: "charge_boost",
    effectValue: 3,
    rarity: "rare",
    bugEffect: "Cannot charge buster",
  },
  {
    id: 23,
    name: "Charge+5",
    description: "Charge Speed +5 (Max)",
    color: "green",
    shape: "plus",
    effectType: "charge_boost",
    effectValue: 5,
    rarity: "secret",
    compressionCode: "ASMNJ",
    bugEffect: "Cannot charge buster",
  },

  // ============================================================================
  // RAPID BOOST PROGRAMS
  // ============================================================================
  {
    id: 30,
    name: "Rapid+1",
    description: "Buster Rapid +1",
    color: "white",
    shape: "1x1",
    effectType: "rapid_boost",
    effectValue: 1,
    rarity: "common",
  },
  {
    id: 31,
    name: "Rapid+2",
    description: "Buster Rapid +2",
    color: "blue",
    shape: "1x2",
    effectType: "rapid_boost",
    effectValue: 2,
    rarity: "uncommon",
    bugEffect: "Buster fires very slowly",
  },
  {
    id: 32,
    name: "Rapid+3",
    description: "Buster Rapid +3",
    color: "blue",
    shape: "L",
    effectType: "rapid_boost",
    effectValue: 3,
    rarity: "rare",
    bugEffect: "Buster fires very slowly",
  },
  {
    id: 33,
    name: "Rapid+5",
    description: "Buster Rapid +5 (Max)",
    color: "blue",
    shape: "plus",
    effectType: "rapid_boost",
    effectValue: 5,
    rarity: "secret",
    compressionCode: "BTLJH",
    bugEffect: "Buster fires very slowly",
  },

  // ============================================================================
  // CUSTOM GAUGE PROGRAMS
  // ============================================================================
  {
    id: 40,
    name: "Custom1",
    description: "Start with 1 extra chip selection",
    color: "white",
    shape: "2x1",
    effectType: "custom_boost",
    effectValue: 1,
    rarity: "uncommon",
  },
  {
    id: 41,
    name: "Custom2",
    description: "Start with 2 extra chip selections",
    color: "red",
    shape: "2x2",
    effectType: "custom_boost",
    effectValue: 2,
    rarity: "rare",
    bugEffect: "Can only select 1 chip at a time",
  },
  {
    id: 42,
    name: "MegaFolder1",
    description: "+1 MegaChip allowed in folder",
    color: "red",
    shape: "T",
    effectType: "special",
    effectValue: { megaChips: 1 },
    rarity: "rare",
    bugEffect: "MegaChips deal half damage",
  },
  {
    id: 43,
    name: "MegaFolder2",
    description: "+2 MegaChips allowed in folder",
    color: "red",
    shape: "plus",
    effectType: "special",
    effectValue: { megaChips: 2 },
    rarity: "secret",
    compressionCode: "GKSJQ",
    bugEffect: "MegaChips deal half damage",
  },

  // ============================================================================
  // MOVEMENT PROGRAMS
  // ============================================================================
  {
    id: 50,
    name: "AirShoes",
    description: "Walk over holes and broken panels",
    color: "pink",
    shape: "L",
    effectType: "movement",
    effectValue: "airshoes",
    rarity: "uncommon",
    bugEffect: "Fall into holes",
  },
  {
    id: 51,
    name: "FloatShoes",
    description: "Immune to panel effects",
    color: "pink",
    shape: "L_flip",
    effectType: "movement",
    effectValue: "floatshoes",
    rarity: "rare",
    bugEffect: "Take double damage from panel effects",
  },
  {
    id: 52,
    name: "ShadowShoes",
    description: "Don't crack panels when stepping off",
    color: "green",
    shape: "S",
    effectType: "movement",
    effectValue: "shadowshoes",
    rarity: "uncommon",
    bugEffect: "Crack panels on every step",
  },

  // ============================================================================
  // DEFENSE PROGRAMS
  // ============================================================================
  {
    id: 60,
    name: "UnderShirt",
    description: "Survive fatal hit with 1 HP (once per battle)",
    color: "white",
    shape: "2x2",
    effectType: "defense",
    effectValue: "undershirt",
    rarity: "uncommon",
  },
  {
    id: 61,
    name: "SuperArmor",
    description: "Cannot be pushed or pulled by attacks",
    color: "yellow",
    shape: "T",
    effectType: "defense",
    effectValue: "superarmor",
    rarity: "rare",
    bugEffect: "Pushed by any attack",
  },
  {
    id: 62,
    name: "Shield",
    description: "Auto-shield blocks first attack each turn",
    color: "blue",
    shape: "2x2",
    effectType: "defense",
    effectValue: "autoshield",
    rarity: "rare",
    bugEffect: "Shield broken faster",
  },

  // ============================================================================
  // STATUS IMMUNITY PROGRAMS
  // ============================================================================
  {
    id: 70,
    name: "StatusGuard",
    description: "Immune to status effects",
    color: "green",
    shape: "T",
    effectType: "status_immunity",
    effectValue: "all",
    rarity: "rare",
    bugEffect: "Status effects last twice as long",
  },
  {
    id: 71,
    name: "FreezeGuard",
    description: "Immune to freeze",
    color: "blue",
    shape: "1x2",
    effectType: "status_immunity",
    effectValue: "freeze",
    rarity: "uncommon",
  },
  {
    id: 72,
    name: "ParaGuard",
    description: "Immune to paralysis",
    color: "yellow",
    shape: "1x2",
    effectType: "status_immunity",
    effectValue: "paralyze",
    rarity: "uncommon",
  },
  {
    id: 73,
    name: "BurnGuard",
    description: "Immune to burning",
    color: "red",
    shape: "1x2",
    effectType: "status_immunity",
    effectValue: "burn",
    rarity: "uncommon",
  },
  {
    id: 74,
    name: "ConfuseGuard",
    description: "Immune to confusion",
    color: "pink",
    shape: "1x2",
    effectType: "status_immunity",
    effectValue: "confuse",
    rarity: "uncommon",
  },

  // ============================================================================
  // ELEMENT BOOST PROGRAMS
  // ============================================================================
  {
    id: 80,
    name: "FireBody",
    description: "Fire chips deal +20% damage",
    color: "red",
    shape: "L",
    effectType: "element_boost",
    effectValue: { element: "Fire", boost: 0.2 },
    rarity: "uncommon",
    bugEffect: "Take double damage from water",
  },
  {
    id: 81,
    name: "AquaBody",
    description: "Aqua chips deal +20% damage",
    color: "blue",
    shape: "L",
    effectType: "element_boost",
    effectValue: { element: "Aqua", boost: 0.2 },
    rarity: "uncommon",
    bugEffect: "Take double damage from elec",
  },
  {
    id: 82,
    name: "ElecBody",
    description: "Elec chips deal +20% damage",
    color: "yellow",
    shape: "L",
    effectType: "element_boost",
    effectValue: { element: "Elec", boost: 0.2 },
    rarity: "uncommon",
    bugEffect: "Take double damage from wood",
  },
  {
    id: 83,
    name: "WoodBody",
    description: "Wood chips deal +20% damage",
    color: "green",
    shape: "L",
    effectType: "element_boost",
    effectValue: { element: "Wood", boost: 0.2 },
    rarity: "uncommon",
    bugEffect: "Take double damage from fire",
  },

  // ============================================================================
  // BUSTER CHANGE PROGRAMS
  // ============================================================================
  {
    id: 90,
    name: "BusterMAX",
    description: "Buster shoots 5 rapid shots",
    color: "yellow",
    shape: "plus",
    effectType: "buster_change",
    effectValue: { rapidShots: 5 },
    rarity: "secret",
    compressionCode: "LKJHS",
    bugEffect: "Buster does no damage",
  },
  {
    id: 91,
    name: "ChargeSaber",
    description: "Charged shot becomes a sword slash",
    color: "blue",
    shape: "T",
    effectType: "buster_change",
    effectValue: { chargeType: "saber" },
    rarity: "rare",
    bugEffect: "Charge shot does no damage",
  },
  {
    id: 92,
    name: "SproutBuster",
    description: "Buster shots plant grass panels",
    color: "green",
    shape: "L",
    effectType: "buster_change",
    effectValue: { panel: "Grass" },
    rarity: "rare",
    bugEffect: "All panels become grass (bad for fire)",
  },

  // ============================================================================
  // SPECIAL PROGRAMS
  // ============================================================================
  {
    id: 100,
    name: "Humor",
    description: "Encounter funnier viruses",
    color: "pink",
    shape: "2x1",
    effectType: "special",
    effectValue: "humor",
    rarity: "common",
  },
  {
    id: 101,
    name: "Collect",
    description: "Increased chip drop rate",
    color: "white",
    shape: "2x2",
    effectType: "special",
    effectValue: { dropBoost: 0.2 },
    rarity: "uncommon",
  },
  {
    id: 102,
    name: "Millions",
    description: "Increased zenny drops",
    color: "yellow",
    shape: "S",
    effectType: "special",
    effectValue: { zennyBoost: 0.5 },
    rarity: "uncommon",
    bugEffect: "Lose zenny on battle end",
  },
  {
    id: 103,
    name: "BugStopper",
    description: "Prevents all NaviCust bugs",
    color: "white",
    shape: "I3",
    effectType: "special",
    effectValue: "bugstop",
    rarity: "rare",
  },
  {
    id: 104,
    name: "FirstBarrier",
    description: "Start battles with a 100HP barrier",
    color: "blue",
    shape: "2x2",
    effectType: "special",
    effectValue: { barrier: 100 },
    rarity: "rare",
    bugEffect: "Barrier hurts you instead",
  },
  {
    id: 105,
    name: "Reflect",
    description: "Chance to reflect projectiles",
    color: "pink",
    shape: "plus",
    effectType: "special",
    effectValue: { reflectChance: 0.1 },
    rarity: "secret",
    compressionCode: "PQMZX",
    bugEffect: "Attacks sometimes hit yourself",
  },
];

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get program by ID
 */
export function getProgram(id: number): NaviCustProgram | undefined {
  return NAVICUST_PROGRAMS.find(p => p.id === id);
}

/**
 * Get program by name
 */
export function getProgramByName(name: string): NaviCustProgram | undefined {
  return NAVICUST_PROGRAMS.find(p => p.name === name);
}

/**
 * Get all programs of a specific color
 */
export function getProgramsByColor(color: ProgramColor): NaviCustProgram[] {
  return NAVICUST_PROGRAMS.filter(p => p.color === color);
}

/**
 * Get all programs of a specific effect type
 */
export function getProgramsByEffect(effectType: ProgramEffectType): NaviCustProgram[] {
  return NAVICUST_PROGRAMS.filter(p => p.effectType === effectType);
}

/**
 * Get all programs of a specific rarity
 */
export function getProgramsByRarity(rarity: ProgramRarity): NaviCustProgram[] {
  return NAVICUST_PROGRAMS.filter(p => p.rarity === rarity);
}

/**
 * Get the shape pattern for a program
 */
export function getProgramShape(program: NaviCustProgram): boolean[][] {
  if (program.shape === 'custom' && program.customShape) {
    return program.customShape;
  }
  return SHAPE_PATTERNS[program.shape as Exclude<ProgramShape, 'custom'>] ?? [[true]];
}

/**
 * Get program memory size (cells it occupies)
 */
export function getProgramSize(program: NaviCustProgram): number {
  const shape = getProgramShape(program);
  let size = 0;
  for (const row of shape) {
    for (const cell of row) {
      if (cell) size++;
    }
  }
  return size;
}
