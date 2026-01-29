/**
 * MMBN Program Advance Database
 * 18 Program Advances based on MMBN 1-3 mechanics
 */

import type { ProgramAdvance } from "../types/chip";

export const PROGRAM_ADVANCES: ProgramAdvance[] = [
  // ============================================================================
  // ZETA (Z) PROGRAM ADVANCES - 3 Consecutive Codes
  // ============================================================================
  {
    id: "pa-z-cannon1",
    name: "Z-Cannon1",
    paType: "Zeta",
    requiredChips: ["Cannon", "Cannon", "Cannon"],
    requiredCodes: ["A", "B", "C"],
    damage: 300,
    element: "Null",
    effect: { type: "damage", range: "line", piercing: true },
    description: "Three Cannons combine into a devastating blast.",
  },
  {
    id: "pa-z-cannon2",
    name: "Z-Cannon2",
    paType: "Zeta",
    requiredChips: ["Cannon", "Cannon", "Cannon"],
    requiredCodes: ["B", "C", "D"],
    damage: 300,
    element: "Null",
    effect: { type: "damage", range: "line", piercing: true },
    description: "Three Cannons combine into a devastating blast.",
  },
  {
    id: "pa-z-cannon3",
    name: "Z-Cannon3",
    paType: "Zeta",
    requiredChips: ["Cannon", "Cannon", "Cannon"],
    requiredCodes: ["C", "D", "E"],
    damage: 300,
    element: "Null",
    effect: { type: "damage", range: "line", piercing: true },
    description: "Three Cannons combine into a devastating blast.",
  },
  {
    id: "pa-z-hicannon1",
    name: "Z-HiCannon1",
    paType: "Zeta",
    requiredChips: ["HiCannon", "HiCannon", "HiCannon"],
    requiredCodes: ["F", "G", "H"],
    damage: 400,
    element: "Null",
    effect: { type: "damage", range: "line", piercing: true },
    description: "Three HiCannons combine into a powerful blast.",
  },
  {
    id: "pa-z-hicannon2",
    name: "Z-HiCannon2",
    paType: "Zeta",
    requiredChips: ["HiCannon", "HiCannon", "HiCannon"],
    requiredCodes: ["G", "H", "I"],
    damage: 400,
    element: "Null",
    effect: { type: "damage", range: "line", piercing: true },
    description: "Three HiCannons combine into a powerful blast.",
  },
  {
    id: "pa-z-hicannon3",
    name: "Z-HiCannon3",
    paType: "Zeta",
    requiredChips: ["HiCannon", "HiCannon", "HiCannon"],
    requiredCodes: ["H", "I", "J"],
    damage: 400,
    element: "Null",
    effect: { type: "damage", range: "line", piercing: true },
    description: "Three HiCannons combine into a powerful blast.",
  },
  {
    id: "pa-z-spread",
    name: "Z-Spreader",
    paType: "Zeta",
    requiredChips: ["Spreader", "Spreader", "Spreader"],
    requiredCodes: ["L", "M", "N"],
    damage: 200,
    element: "Null",
    effect: { type: "damage", range: "all" },
    description: "Three Spreaders combine into a field-wide attack.",
  },

  // ============================================================================
  // OMEGA (O) PROGRAM ADVANCES - 5 Consecutive Codes
  // ============================================================================
  {
    id: "pa-o-cannon",
    name: "O-Cannon",
    paType: "Omega",
    requiredChips: ["Cannon", "Cannon", "Cannon", "Cannon", "Cannon"],
    requiredCodes: ["A", "B", "C", "D", "E"],
    damage: 500,
    element: "Null",
    effect: { type: "damage", range: "line", piercing: true, ignoresInvincibility: true },
    description: "Five Cannons combine into the ultimate cannon blast.",
  },
  {
    id: "pa-o-hicannon",
    name: "O-HiCannon",
    paType: "Omega",
    requiredChips: ["HiCannon", "HiCannon", "HiCannon", "HiCannon", "HiCannon"],
    requiredCodes: ["F", "G", "H", "I", "J"],
    damage: 600,
    element: "Null",
    effect: { type: "damage", range: "line", piercing: true, ignoresInvincibility: true },
    description: "Five HiCannons combine into the ultimate cannon blast.",
  },
  {
    id: "pa-o-mcannon",
    name: "O-M-Cannon",
    paType: "Omega",
    requiredChips: ["M-Cannon", "M-Cannon", "M-Cannon", "M-Cannon", "M-Cannon"],
    requiredCodes: ["K", "L", "M", "N", "O"],
    damage: 700,
    element: "Null",
    effect: { type: "damage", range: "line", piercing: true, ignoresInvincibility: true },
    description: "Five M-Cannons combine into the ultimate cannon blast.",
  },

  // ============================================================================
  // BETA (B) PROGRAM ADVANCES - One of Each Chip
  // ============================================================================
  {
    id: "pa-life-sword",
    name: "LifeSword",
    paType: "Beta",
    requiredChips: ["Sword", "WideSwrd", "LongSwrd"],
    damage: 400,
    element: "Null",
    effect: { type: "damage", range: "area", areaSize: { width: 2, height: 3 }, breaking: true },
    description: "Three swords combine into the legendary LifeSword.",
  },
  {
    id: "pa-fire-sword",
    name: "FireBlade",
    paType: "Beta",
    requiredChips: ["FireSwrd", "FireSwrd", "FireSwrd"],
    damage: 420,
    element: "Fire",
    effect: { type: "damage", range: "area", areaSize: { width: 2, height: 3 } },
    description: "Three FireSwrds combine into a blazing blade.",
  },
  {
    id: "pa-aqua-sword",
    name: "AquaBlade",
    paType: "Beta",
    requiredChips: ["AquaSwrd", "AquaSwrd", "AquaSwrd"],
    damage: 420,
    element: "Aqua",
    effect: { type: "damage", range: "area", areaSize: { width: 2, height: 3 }, statusEffect: { type: "Freeze", duration: 2 } },
    description: "Three AquaSwrds combine into a freezing blade.",
  },
  {
    id: "pa-elec-sword",
    name: "ElecBlade",
    paType: "Beta",
    requiredChips: ["ElecSwrd", "ElecSwrd", "ElecSwrd"],
    damage: 420,
    element: "Elec",
    effect: { type: "damage", range: "area", areaSize: { width: 2, height: 3 }, statusEffect: { type: "Paralyze", duration: 2 } },
    description: "Three ElecSwrds combine into a shocking blade.",
  },
  {
    id: "pa-wood-sword",
    name: "WoodBlade",
    paType: "Beta",
    requiredChips: ["WoodSwrd", "WoodSwrd", "WoodSwrd"],
    damage: 420,
    element: "Wood",
    effect: { type: "damage", range: "area", areaSize: { width: 2, height: 3 } },
    description: "Three WoodSwrds combine into a nature blade.",
  },
  {
    id: "pa-tidal-wave",
    name: "TidalWave",
    paType: "Beta",
    requiredChips: ["AquaTower", "AquaTower", "AquaTower"],
    damage: 250,
    element: "Aqua",
    effect: { type: "damage", range: "all", piercing: true },
    description: "Three AquaTowers combine into a massive tidal wave.",
  },

  // ============================================================================
  // SIGMA (S) PROGRAM ADVANCES - At Least One of Each
  // ============================================================================
  {
    id: "pa-master-sword",
    name: "MasterSword",
    paType: "Sigma",
    requiredChips: ["Sword", "Sword", "WideSwrd", "WideSwrd", "LongSwrd"],
    damage: 500,
    element: "Null",
    effect: { type: "damage", range: "all", breaking: true },
    description: "Five swords combine into the ultimate MasterSword.",
  },
];

/**
 * Helper function to check if chips form a Program Advance
 */
export function checkProgramAdvance(
  chipNames: string[],
  chipCodes: string[]
): ProgramAdvance | null {
  for (const pa of PROGRAM_ADVANCES) {
    // Check if chip names match
    if (pa.requiredChips.length !== chipNames.length) continue;
    
    const namesMatch = pa.requiredChips.every(
      (name, index) => name === chipNames[index]
    );
    if (!namesMatch) continue;

    // Check if codes match (for Zeta/Omega PAs)
    if (pa.requiredCodes) {
      const codesMatch = pa.requiredCodes.every(
        (code, index) => code === chipCodes[index]
      );
      if (!codesMatch) continue;
    }

    return pa;
  }
  return null;
}

/**
 * Get all Program Advances that can be formed with a given chip
 */
export function getProgramAdvancesForChip(chipName: string): ProgramAdvance[] {
  return PROGRAM_ADVANCES.filter((pa) => pa.requiredChips.includes(chipName));
}
