/**
 * MMBN Chip Database - Main Export
 * Total: 128 unique chips (74 Standard + 30 Mega + 12 Giga + 12 Navi)
 */

import type { Chip, ChipType } from "../../types/chip";
import { STANDARD_CHIPS } from "./standard";
import { MEGA_CHIPS } from "./mega";
import { GIGA_CHIPS } from "./giga";
import { NAVI_CHIPS } from "./navi";

// Re-export individual chip arrays
export { STANDARD_CHIPS } from "./standard";
export { MEGA_CHIPS } from "./mega";
export { GIGA_CHIPS } from "./giga";
export { NAVI_CHIPS } from "./navi";

/**
 * Complete chip database - all chips combined
 */
export const ALL_CHIPS: Chip[] = [
  ...STANDARD_CHIPS,
  ...MEGA_CHIPS,
  ...GIGA_CHIPS,
  ...NAVI_CHIPS,
];

/**
 * Chip lookup by ID
 */
export const CHIP_BY_ID: Map<number, Chip> = new Map(
  ALL_CHIPS.map((chip) => [chip.id, chip])
);

/**
 * Chip lookup by name
 */
export const CHIP_BY_NAME: Map<string, Chip> = new Map(
  ALL_CHIPS.map((chip) => [chip.name, chip])
);

/**
 * Get chip by ID
 */
export function getChipById(id: number): Chip | undefined {
  return CHIP_BY_ID.get(id);
}

/**
 * Get chip by name
 */
export function getChipByName(name: string): Chip | undefined {
  return CHIP_BY_NAME.get(name);
}

/**
 * Get all chips of a specific type
 */
export function getChipsByType(type: ChipType): Chip[] {
  return ALL_CHIPS.filter((chip) => chip.type === type);
}

/**
 * Get all chips of a specific element
 */
export function getChipsByElement(element: Chip["element"]): Chip[] {
  return ALL_CHIPS.filter((chip) => chip.element === element);
}

/**
 * Get all chips with a specific code
 */
export function getChipsByCode(code: Chip["codes"][number]): Chip[] {
  return ALL_CHIPS.filter((chip) => chip.codes.includes(code));
}

/**
 * Get all chips within a memory range
 */
export function getChipsByMemory(minMB: number, maxMB: number): Chip[] {
  return ALL_CHIPS.filter(
    (chip) => chip.memoryUsage >= minMB && chip.memoryUsage <= maxMB
  );
}

/**
 * Get all chips by rarity
 */
export function getChipsByRarity(rarity: Chip["rarity"]): Chip[] {
  return ALL_CHIPS.filter((chip) => chip.rarity === rarity);
}

/**
 * Search chips by name (partial match)
 */
export function searchChips(query: string): Chip[] {
  const lowerQuery = query.toLowerCase();
  return ALL_CHIPS.filter((chip) =>
    chip.name.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Database statistics
 */
export const CHIP_DATABASE_STATS = {
  total: ALL_CHIPS.length,
  standard: STANDARD_CHIPS.length,
  mega: MEGA_CHIPS.length,
  giga: GIGA_CHIPS.length,
  navi: NAVI_CHIPS.length,
  byElement: {
    Null: ALL_CHIPS.filter((c) => c.element === "Null").length,
    Fire: ALL_CHIPS.filter((c) => c.element === "Fire").length,
    Aqua: ALL_CHIPS.filter((c) => c.element === "Aqua").length,
    Elec: ALL_CHIPS.filter((c) => c.element === "Elec").length,
    Wood: ALL_CHIPS.filter((c) => c.element === "Wood").length,
  },
  byRarity: {
    Common: ALL_CHIPS.filter((c) => c.rarity === "Common").length,
    Uncommon: ALL_CHIPS.filter((c) => c.rarity === "Uncommon").length,
    Rare: ALL_CHIPS.filter((c) => c.rarity === "Rare").length,
    VeryRare: ALL_CHIPS.filter((c) => c.rarity === "VeryRare").length,
  },
} as const;
