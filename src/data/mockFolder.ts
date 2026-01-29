/**
 * Mock Chip Folder for Testing
 * Creates a starter folder with 30 balanced chips
 */

import type { ChipInstance, ChipCode } from "../types/chip";
import { STANDARD_CHIPS } from "./chips/standard";
import { MEGA_CHIPS } from "./chips/mega";

/**
 * Helper to create a ChipInstance from a chip name and code
 */
function createChipInstance(chipName: string, code: ChipCode): ChipInstance | null {
  const chip = STANDARD_CHIPS.find((c) => c.name === chipName) 
    ?? MEGA_CHIPS.find((c) => c.name === chipName);
  
  if (!chip) {
    console.warn(`Chip not found: ${chipName}`);
    return null;
  }
  
  // Verify the code is valid for this chip
  if (!chip.codes.includes(code) && code !== "*") {
    console.warn(`Invalid code ${code} for chip ${chipName}, using first available`);
    return { chip, code: chip.codes[0] ?? "A" };
  }
  
  return { chip, code };
}

/**
 * Starter folder with a balanced mix of chips
 * - Attack chips (Cannons, Swords)
 * - Recovery chips
 * - Defense chips
 * - Utility chips
 */
export const STARTER_FOLDER: ChipInstance[] = [
  // Cannon family (6 chips) - code A
  createChipInstance("Cannon", "A"),
  createChipInstance("Cannon", "A"),
  createChipInstance("Cannon", "A"),
  createChipInstance("HiCannon", "H"),
  createChipInstance("HiCannon", "H"),
  createChipInstance("M-Cannon", "M"),
  
  // Sword family (6 chips) - various codes
  createChipInstance("Sword", "S"),
  createChipInstance("Sword", "S"),
  createChipInstance("Sword", "S"),
  createChipInstance("WideSwrd", "L"),
  createChipInstance("WideSwrd", "L"),
  createChipInstance("LongSwrd", "S"),
  
  // Shot family (4 chips)
  createChipInstance("Shotgun", "K"),
  createChipInstance("Shotgun", "K"),
  createChipInstance("CrossGun", "A"),
  createChipInstance("Spreader", "M"),
  
  // Recovery (4 chips)
  createChipInstance("Recov10", "A"),
  createChipInstance("Recov10", "L"),
  createChipInstance("Recov30", "M"),
  createChipInstance("Recov50", "A"),
  
  // Defense (3 chips)
  createChipInstance("Barrier", "W"),
  createChipInstance("Invis", "S"),
  createChipInstance("Reflect", "Y"),
  
  // Bombs (3 chips)
  createChipInstance("MiniBomb", "A"),
  createChipInstance("MiniBomb", "B"),
  createChipInstance("LilBomb", "G"),
  
  // Panel control (2 chips)
  createChipInstance("AreaGrab", "S"),
  createChipInstance("PanelGrab", "L"),
  
  // Utility (2 chips)
  createChipInstance("Atk+10", "*"),
  createChipInstance("Atk+10", "*"),
].filter((chip): chip is ChipInstance => chip !== null);

/**
 * Advanced folder with more powerful chips
 */
export const ADVANCED_FOLDER: ChipInstance[] = [
  // Powerful swords
  createChipInstance("FireSwrd", "V"),
  createChipInstance("AquaSwrd", "A"),
  createChipInstance("ElecSwrd", "F"),
  createChipInstance("WoodSwrd", "K"),
  createChipInstance("HeroSwrd", "S"),
  createChipInstance("StepSwrd", "P"),
  
  // Tower attacks
  createChipInstance("AquaTower", "F"),
  createChipInstance("FireTower", "A"),
  createChipInstance("WoodTower", "K"),
  createChipInstance("ElecTower", "P"),
  
  // Strong cannons
  createChipInstance("M-Cannon", "K"),
  createChipInstance("M-Cannon", "M"),
  createChipInstance("HiCannon", "F"),
  createChipInstance("HiCannon", "G"),
  
  // Waves
  createChipInstance("Wave", "A"),
  createChipInstance("Wave", "B"),
  createChipInstance("RedWave", "D"),
  createChipInstance("Quake", "J"),
  
  // Recovery
  createChipInstance("Recov80", "Y"),
  createChipInstance("Recov120", "A"),
  createChipInstance("Recov150", "D"),
  
  // Defense
  createChipInstance("Barrier100", "A"),
  createChipInstance("Shadow", "V"),
  createChipInstance("AntiDmg", "A"),
  
  // Utility
  createChipInstance("FullCust", "*"),
  createChipInstance("AreaGrab", "*"),
  createChipInstance("Atk+20", "*"),
  createChipInstance("Atk+30", "*"),
  
  // Summons
  createChipInstance("Ratton2", "G"),
  createChipInstance("Fishy2", "P"),
].filter((chip): chip is ChipInstance => chip !== null);

/**
 * Get a random selection of chips from a folder
 */
export function getRandomChips(folder: ChipInstance[], count: number): ChipInstance[] {
  const shuffled = [...folder].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

/**
 * Default export - the starter folder
 */
export default STARTER_FOLDER;
