/**
 * Chip Trader System
 * Allows players to exchange chips for random new chips
 * Based on MMBN Chip Trader mechanics
 */

import type { Chip, ChipCode, ChipType } from "../types/chip";
import { ALL_CHIPS, STANDARD_CHIPS, MEGA_CHIPS } from "./chips";

// ============================================================================
// Chip Trader Types
// ============================================================================

/**
 * Chip trader tier determines the quality of chips available
 */
export type ChipTraderTier = "basic" | "standard" | "deluxe" | "legendary";

/**
 * Trade requirements
 */
export interface TradeRequirement {
  /** Number of chips required */
  chipCount: number;
  /** Specific chip types required (optional) */
  requiredTypes?: ChipType[];
  /** Minimum combined memory value (optional) */
  minMemory?: number;
  /** Zenny cost (optional) */
  zennyCost?: number;
}

/**
 * Chip trader configuration
 */
export interface ChipTraderConfig {
  /** Trader ID */
  id: string;
  /** Display name */
  name: string;
  /** Location where trader is found */
  location: string;
  /** Trader tier */
  tier: ChipTraderTier;
  /** Trade requirements */
  requirements: TradeRequirement;
  /** Possible chip pool */
  chipPool: Chip[];
  /** Weights for rarity (common, uncommon, rare, very rare) */
  rarityWeights: { Common: number; Uncommon: number; Rare: number; VeryRare: number };
  /** Dialog messages */
  dialogs: {
    greeting: string;
    success: string;
    insufficient: string;
    goodbye: string;
  };
}

/**
 * Trade result
 */
export interface TradeResult {
  /** Whether trade was successful */
  success: boolean;
  /** Chip received (if successful) */
  receivedChip?: Chip;
  /** Code received (if successful) */
  receivedCode?: ChipCode;
  /** Error message (if failed) */
  error?: string;
}

// ============================================================================
// Chip Trader Configurations
// ============================================================================

/**
 * Basic chip trader - Common chips, 3 chip trade
 */
export const BASIC_TRADER: ChipTraderConfig = {
  id: "trader_basic",
  name: "Chip Trader",
  location: "higsby_shop",
  tier: "basic",
  requirements: {
    chipCount: 3,
  },
  chipPool: STANDARD_CHIPS.filter(c => c.rarity === "Common" || c.rarity === "Uncommon"),
  rarityWeights: {
    Common: 0.7,
    Uncommon: 0.25,
    Rare: 0.05,
    VeryRare: 0,
  },
  dialogs: {
    greeting: "Welcome to the Chip Trader! Trade 3 chips for a mystery chip!",
    success: "Here's your new chip! Hope it's a good one!",
    insufficient: "You need at least 3 chips to trade!",
    goodbye: "Come back when you have more chips!",
  },
};

/**
 * Standard chip trader - Better odds, 10 chip trade
 */
export const STANDARD_TRADER: ChipTraderConfig = {
  id: "trader_standard",
  name: "Chip Trader S",
  location: "acdc_network",
  tier: "standard",
  requirements: {
    chipCount: 10,
    zennyCost: 500,
  },
  chipPool: STANDARD_CHIPS,
  rarityWeights: {
    Common: 0.4,
    Uncommon: 0.35,
    Rare: 0.2,
    VeryRare: 0.05,
  },
  dialogs: {
    greeting: "Chip Trader S here! Trade 10 chips and 500z for better odds!",
    success: "A fine trade! Enjoy your new chip!",
    insufficient: "You need 10 chips and 500 zenny!",
    goodbye: "Quality trades, quality chips!",
  },
};

/**
 * Deluxe chip trader - Rare chips, 10 chip trade + higher cost
 */
export const DELUXE_TRADER: ChipTraderConfig = {
  id: "trader_deluxe",
  name: "Chip Trader DX",
  location: "undernet",
  tier: "deluxe",
  requirements: {
    chipCount: 10,
    zennyCost: 3000,
    minMemory: 100, // Combined memory of traded chips
  },
  chipPool: [...STANDARD_CHIPS.filter(c => c.rarity === "Rare" || c.rarity === "VeryRare"), ...MEGA_CHIPS],
  rarityWeights: {
    Common: 0,
    Uncommon: 0.2,
    Rare: 0.5,
    VeryRare: 0.3,
  },
  dialogs: {
    greeting: "The DX Trader deals in POWER. 10 rare chips, 3000z, minimum 100MB total.",
    success: "An excellent trade! This chip has serious potential!",
    insufficient: "I only deal with serious traders. Get better chips!",
    goodbye: "Return when you're ready for the big leagues.",
  },
};

/**
 * Legendary chip trader - Secret trader for endgame
 */
export const LEGENDARY_TRADER: ChipTraderConfig = {
  id: "trader_legendary",
  name: "???",
  location: "secret_area",
  tier: "legendary",
  requirements: {
    chipCount: 10,
    requiredTypes: ["Mega", "Mega", "Mega"], // Need 3 Mega chips
    zennyCost: 10000,
  },
  chipPool: ALL_CHIPS.filter(c => c.rarity === "VeryRare"),
  rarityWeights: {
    Common: 0,
    Uncommon: 0,
    Rare: 0.3,
    VeryRare: 0.7,
  },
  dialogs: {
    greeting: "...",
    success: "...",
    insufficient: "...",
    goodbye: "...",
  },
};

// ============================================================================
// All Traders
// ============================================================================

export const ALL_TRADERS: ChipTraderConfig[] = [
  BASIC_TRADER,
  STANDARD_TRADER,
  DELUXE_TRADER,
  LEGENDARY_TRADER,
];

// ============================================================================
// Chip Trader Functions
// ============================================================================

/**
 * Get a trader by ID
 */
export function getTrader(traderId: string): ChipTraderConfig | undefined {
  return ALL_TRADERS.find(t => t.id === traderId);
}

/**
 * Get all traders at a location
 */
export function getTradersAtLocation(location: string): ChipTraderConfig[] {
  return ALL_TRADERS.filter(t => t.location === location);
}

/**
 * Check if player can trade with a specific trader
 */
export function canTrade(
  trader: ChipTraderConfig,
  offeredChips: Chip[],
  zenny: number
): { canTrade: boolean; reason?: string } {
  const { requirements } = trader;

  // Check chip count
  if (offeredChips.length < requirements.chipCount) {
    return { 
      canTrade: false, 
      reason: `Need ${requirements.chipCount} chips, have ${offeredChips.length}` 
    };
  }

  // Check zenny
  if (requirements.zennyCost && zenny < requirements.zennyCost) {
    return { 
      canTrade: false, 
      reason: `Need ${requirements.zennyCost}z, have ${zenny}z` 
    };
  }

  // Check required types
  if (requirements.requiredTypes) {
    const typeCounts = new Map<ChipType, number>();
    for (const chip of offeredChips) {
      typeCounts.set(chip.type, (typeCounts.get(chip.type) ?? 0) + 1);
    }

    for (const reqType of requirements.requiredTypes) {
      const count = typeCounts.get(reqType) ?? 0;
      if (count < 1) {
        return { 
          canTrade: false, 
          reason: `Need more ${reqType} chips` 
        };
      }
      typeCounts.set(reqType, count - 1);
    }
  }

  // Check minimum memory
  if (requirements.minMemory) {
    const totalMemory = offeredChips.reduce((sum, c) => sum + c.memoryUsage, 0);
    if (totalMemory < requirements.minMemory) {
      return { 
        canTrade: false, 
        reason: `Need ${requirements.minMemory}MB total, have ${totalMemory}MB` 
      };
    }
  }

  return { canTrade: true };
}

/**
 * Execute a trade
 */
export function executeTrade(
  trader: ChipTraderConfig,
  offeredChips: Chip[],
  zenny: number
): TradeResult {
  // Validate trade
  const validation = canTrade(trader, offeredChips, zenny);
  if (!validation.canTrade) {
    return { success: false, error: validation.reason };
  }

  // Roll for chip
  const chip = rollForChip(trader);
  if (!chip) {
    return { success: false, error: "No chip available" };
  }

  // Roll for code
  const code = rollForCode(chip);

  return {
    success: true,
    receivedChip: chip,
    receivedCode: code,
  };
}

/**
 * Roll for a random chip from the trader's pool
 */
export function rollForChip(trader: ChipTraderConfig): Chip | null {
  const { chipPool, rarityWeights } = trader;
  if (chipPool.length === 0) return null;

  // Determine rarity
  const roll = Math.random();
  let rarity: keyof typeof rarityWeights;
  let cumulative = 0;

  if (roll < (cumulative += rarityWeights.VeryRare)) {
    rarity = "VeryRare";
  } else if (roll < (cumulative += rarityWeights.Rare)) {
    rarity = "Rare";
  } else if (roll < (cumulative += rarityWeights.Uncommon)) {
    rarity = "Uncommon";
  } else {
    rarity = "Common";
  }

  // Filter chips by rarity
  let candidates = chipPool.filter(c => c.rarity === rarity);
  
  // Fallback to any chip if no candidates
  if (candidates.length === 0) {
    candidates = chipPool;
  }

  // Random selection
  return candidates[Math.floor(Math.random() * candidates.length)] ?? null;
}

/**
 * Roll for a random code from a chip's available codes
 */
export function rollForCode(chip: Chip): ChipCode {
  const codes = chip.codes;
  return codes[Math.floor(Math.random() * codes.length)] ?? "A";
}

/**
 * Calculate what chips would be recommended to trade
 * (duplicates, low value, etc.)
 */
export function getRecommendedTrades(
  inventory: Chip[],
  maxToRecommend: number = 10
): Chip[] {
  // Count occurrences of each chip
  const chipCounts = new Map<number, { chip: Chip; count: number }>();
  
  for (const chip of inventory) {
    const existing = chipCounts.get(chip.id);
    if (existing) {
      existing.count++;
    } else {
      chipCounts.set(chip.id, { chip, count: 1 });
    }
  }

  // Get duplicates (more than 1 of same chip)
  const duplicates: Chip[] = [];
  for (const { chip, count } of chipCounts.values()) {
    // Keep at least 1 of each chip
    for (let i = 1; i < count && duplicates.length < maxToRecommend; i++) {
      duplicates.push(chip);
    }
  }

  // If not enough duplicates, add low-value chips
  if (duplicates.length < maxToRecommend) {
    const lowValueChips = inventory
      .filter(c => c.rarity === "Common" && !duplicates.includes(c))
      .slice(0, maxToRecommend - duplicates.length);
    
    duplicates.push(...lowValueChips);
  }

  return duplicates.slice(0, maxToRecommend);
}

/**
 * Get trader tier description
 */
export function getTraderTierDescription(tier: ChipTraderTier): string {
  switch (tier) {
    case "basic":
      return "Common chips, beginner-friendly trades";
    case "standard":
      return "Better odds for uncommon and rare chips";
    case "deluxe":
      return "Premium trades with MegaChip possibilities";
    case "legendary":
      return "The ultimate trader for elite NetBattlers";
    default:
      return "";
  }
}
