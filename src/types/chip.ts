/**
 * MMBN Chip System Type Definitions
 * Based on docs/MECHANICS.md Section 2 & 8.1
 */

// ============================================================================
// Core Chip Types
// ============================================================================

/**
 * Chip classification by rarity/power tier
 * - Standard: Basic attacks, utility (most common)
 * - Mega: Powerful attacks, limited uses
 * - Giga: Extremely powerful, rare drops
 * - Dark: Powerful but damage MegaMan (MMBN 5+)
 * - Navi: Summon ally Navis (MMBN 3+)
 */
export type ChipType = "Standard" | "Mega" | "Giga" | "Dark" | "Navi";

/**
 * Elemental affinity for damage calculation
 * Weakness chain: Fire > Wood > Elec > Aqua > Fire
 * Null has no weaknesses or strengths
 */
export type Element = "Fire" | "Aqua" | "Elec" | "Wood" | "Null";

/**
 * Chip rarity affects drop rates and folder limits
 */
export type ChipRarity = "Common" | "Uncommon" | "Rare" | "VeryRare";

/**
 * Chip codes (A-Z, *) determine Program Advance eligibility
 * Same code chips can be selected together
 * '*' is wildcard, matches any code
 */
export type ChipCode =
  | "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I" | "J"
  | "K" | "L" | "M" | "N" | "O" | "P" | "Q" | "R" | "S" | "T"
  | "U" | "V" | "W" | "X" | "Y" | "Z" | "*";

// ============================================================================
// Attack Effect Types
// ============================================================================

/**
 * Status effects that can be applied by chips
 */
export type StatusEffectType =
  | "Paralyze"   // Cannot move or attack
  | "Freeze"    // Frozen in place, extra damage from breaking attacks
  | "Stun"      // Brief inability to act
  | "Blind"     // Reduced accuracy
  | "Confuse"   // Reversed controls
  | "Poison"    // Damage over time
  | "Slow"      // Reduced movement speed
  | "Invisible" // Cannot be targeted
  | "Barrier"   // Blocks one hit
  | "Aura"      // Blocks hits below threshold
  | "SuperArmor"; // Cannot be flinched

/**
 * Status effect with duration
 */
export interface StatusEffect {
  /** Type of status effect */
  type: StatusEffectType;
  /** Duration in turns (0 = instant, -1 = until removed) */
  duration: number;
  /** For Aura: damage threshold to break */
  threshold?: number;
}

/**
 * Panel types that can be created/changed by chips
 */
export type PanelType =
  | "Normal"   // No effect
  | "Cracked"  // Breaks when stepped off
  | "Hole"     // Impassable (without AirShoes)
  | "Grass"    // Recovers 10 HP/turn
  | "Ice"      // Slippery movement
  | "Lava"     // Deals 10 damage/turn
  | "Holy"     // Reflects projectiles
  | "Swamp"    // Slows movement, deals damage
  | "Metal"    // Reflects electrical attacks
  | "Sand"     // Reduces accuracy
  | "Water"    // Conducts electricity (+50% Elec damage)
  | "Magnet"   // Pulls/pushes entities
  | "Arrow"    // Directional movement
  | "Crater";  // Permanent hole

/**
 * Attack range patterns
 */
export type AttackRange =
  | "single"   // Single panel
  | "line"     // Straight line (horizontal)
  | "column"   // Vertical line
  | "area"     // Rectangle area
  | "cross"    // + shape
  | "spread"   // Fan pattern
  | "all"      // All enemy panels
  | "self";    // Affects user only

/**
 * Attack effect type classification
 */
export type AttackEffectType =
  | "damage"       // Direct damage
  | "panel_change" // Changes panel type
  | "status"       // Applies status effect
  | "heal"         // Restores HP
  | "summon"       // Summons entity
  | "steal"        // Steals panel ownership
  | "push"         // Knockback effect
  | "pull"         // Pull toward user
  | "teleport"     // Move to target location
  | "counter"      // Activates on hit
  | "trap";        // Placed on panel, triggers on step

/**
 * Defines the effect of a chip when used
 */
export interface AttackEffect {
  /** Primary effect type */
  type: AttackEffectType;
  /** Attack range pattern */
  range: AttackRange;
  /** For area attacks: dimensions */
  areaSize?: {
    width: number;
    height: number;
  };
  /** Status effect to apply (if type is "status" or secondary effect) */
  statusEffect?: StatusEffect;
  /** Panel type to create (if type is "panel_change") */
  panelType?: PanelType;
  /** Knockback distance in panels */
  knockback?: number;
  /** Whether attack pierces through enemies */
  piercing?: boolean;
  /** Whether attack can hit multiple times */
  multiHit?: number;
  /** Delay before effect activates (in frames, 60fps) */
  delay?: number;
  /** Whether this is a breaking attack (extra damage to frozen/barriers) */
  breaking?: boolean;
  /** Whether attack ignores invincibility frames */
  ignoresInvincibility?: boolean;
}

// ============================================================================
// Chip Definition
// ============================================================================

/**
 * Complete chip definition
 * Based on MECHANICS.md Section 8.1
 */
export interface Chip {
  /** Unique chip ID (001-305+) */
  id: number;
  /** Display name (e.g., "Cannon", "Sword") */
  name: string;
  /** Chip classification tier */
  type: ChipType;
  /** Elemental affinity */
  element: Element;
  /** Base damage value (0 for utility chips) */
  baseDamage: number;
  /** Available codes for this chip (e.g., ["A", "B", "C", "*"]) */
  codes: ChipCode[];
  /** Memory usage in MB (6-80) */
  memoryUsage: number;
  /** In-game description text */
  description: string;
  /** Effect when chip is used */
  effect: AttackEffect;
  /** Drop rarity tier */
  rarity: ChipRarity;
  /** Base drop rate (0.0-1.0) */
  dropRate: number;
}

/**
 * A chip instance in a folder (chip + selected code)
 */
export interface ChipInstance {
  /** Reference to chip definition */
  chip: Chip;
  /** Selected code for this instance */
  code: ChipCode;
}

// ============================================================================
// Chip Folder Types
// ============================================================================

/**
 * Folder validation rules vary by game version
 */
export interface FolderRules {
  /** Maximum chips in folder */
  maxChips: number;
  /** Maximum copies of same chip */
  maxCopiesPerChip: number;
  /** Maximum total memory (MB) */
  maxMemory: number;
  /** Maximum Mega chips allowed */
  maxMegaChips: number;
  /** Maximum Giga chips allowed */
  maxGigaChips: number;
}

/**
 * Default folder rules for MMBN 1
 */
export const MMBN1_FOLDER_RULES: FolderRules = {
  maxChips: 30,
  maxCopiesPerChip: 10,
  maxMemory: 1000, // Effectively unlimited in MMBN1
  maxMegaChips: 5,
  maxGigaChips: 1,
};

/**
 * A chip folder containing up to 30 chips
 */
export interface Folder {
  /** Unique folder identifier */
  id: string;
  /** User-defined folder name */
  name: string;
  /** Chips in this folder (max 30) */
  chips: ChipInstance[];
  /** Calculated total memory usage */
  totalMemory: number;
  /** Rules this folder must follow */
  rules: FolderRules;
}

/**
 * Player's collection of folders
 */
export interface ChipFolderCollection {
  /** Primary folder (always available) */
  folder1: Folder;
  /** Second folder (MMBN 2+) */
  folder2?: Folder;
  /** Third folder (MMBN 2+) */
  folder3?: Folder;
  /** Currently equipped folder */
  activeFolderId: string;
}

// ============================================================================
// Program Advance Types
// ============================================================================

/**
 * Program Advance classification
 */
export type PAType =
  | "Zeta"   // 3 chips in consecutive alphabetic order (ABC, BCD)
  | "Omega"  // 5 chips in alphabetic order (ABCDE)
  | "Beta"   // One of each chip in specific set
  | "Sigma"; // At least one of each chip (up to 5 total)

/**
 * Program Advance definition
 */
export interface ProgramAdvance {
  /** PA identifier */
  id: string;
  /** Display name */
  name: string;
  /** PA classification */
  paType: PAType;
  /** Required chip names in order */
  requiredChips: string[];
  /** Required codes (for Zeta/Omega) */
  requiredCodes?: ChipCode[];
  /** Resulting damage */
  damage: number;
  /** Element of the PA */
  element: Element;
  /** Effect when PA activates */
  effect: AttackEffect;
  /** Description of the PA */
  description: string;
}
