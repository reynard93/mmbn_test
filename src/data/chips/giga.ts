/**
 * MMBN Giga Chips Database
 * 12 Giga chips - the most powerful chips in the game
 */

import type { Chip } from "../../types/chip";

export const GIGA_CHIPS: Chip[] = [
  // ============================================================================
  // GIGA CANNON FAMILY (201-203)
  // ============================================================================
  {
    id: 201,
    name: "GigaCannon1",
    type: "Giga",
    element: "Null",
    baseDamage: 500,
    codes: ["A", "B", "C"],
    memoryUsage: 80,
    description: "Ultimate cannon that devastates all in its path.",
    effect: { type: "damage", range: "line", piercing: true, ignoresInvincibility: true },
    rarity: "VeryRare",
    dropRate: 0.01,
  },
  {
    id: 202,
    name: "GigaCannon2",
    type: "Giga",
    element: "Null",
    baseDamage: 600,
    codes: ["D", "E", "F"],
    memoryUsage: 80,
    description: "Enhanced giga cannon with extreme power.",
    effect: { type: "damage", range: "line", piercing: true, ignoresInvincibility: true },
    rarity: "VeryRare",
    dropRate: 0.008,
  },
  {
    id: 203,
    name: "GigaCannon3",
    type: "Giga",
    element: "Null",
    baseDamage: 700,
    codes: ["G", "H", "I"],
    memoryUsage: 80,
    description: "The ultimate giga cannon - pure destruction.",
    effect: { type: "damage", range: "line", piercing: true, ignoresInvincibility: true },
    rarity: "VeryRare",
    dropRate: 0.005,
  },

  // ============================================================================
  // GIGA SWORD (204)
  // ============================================================================
  {
    id: 204,
    name: "GigaSword",
    type: "Giga",
    element: "Null",
    baseDamage: 800,
    codes: ["J", "K", "L"],
    memoryUsage: 80,
    description: "Legendary sword that cleaves through everything.",
    effect: { type: "damage", range: "all", breaking: true, ignoresInvincibility: true },
    rarity: "VeryRare",
    dropRate: 0.005,
  },

  // ============================================================================
  // ELEMENTAL GIGA CHIPS (205-208)
  // ============================================================================
  {
    id: 205,
    name: "GigaFreeze",
    type: "Giga",
    element: "Aqua",
    baseDamage: 750,
    codes: ["M", "N", "O"],
    memoryUsage: 80,
    description: "Absolute zero attack that freezes all enemies.",
    effect: { type: "damage", range: "all", statusEffect: { type: "Freeze", duration: 3 } },
    rarity: "VeryRare",
    dropRate: 0.005,
  },
  {
    id: 206,
    name: "GigaFlame",
    type: "Giga",
    element: "Fire",
    baseDamage: 750,
    codes: ["P", "Q", "R"],
    memoryUsage: 80,
    description: "Inferno that engulfs the entire battlefield.",
    effect: { type: "damage", range: "all", panelType: "Lava" },
    rarity: "VeryRare",
    dropRate: 0.005,
  },
  {
    id: 207,
    name: "GigaThunder",
    type: "Giga",
    element: "Elec",
    baseDamage: 750,
    codes: ["S", "T", "U"],
    memoryUsage: 80,
    description: "Divine lightning strikes all enemies.",
    effect: { type: "damage", range: "all", statusEffect: { type: "Paralyze", duration: 2 } },
    rarity: "VeryRare",
    dropRate: 0.005,
  },
  {
    id: 208,
    name: "GigaForest",
    type: "Giga",
    element: "Wood",
    baseDamage: 750,
    codes: ["V", "W", "X"],
    memoryUsage: 80,
    description: "Ancient forest spirits attack all enemies.",
    effect: { type: "damage", range: "all", panelType: "Grass" },
    rarity: "VeryRare",
    dropRate: 0.005,
  },

  // ============================================================================
  // LEGENDARY GIGA CHIPS (209-212)
  // ============================================================================
  {
    id: 209,
    name: "Alpha",
    type: "Giga",
    element: "Null",
    baseDamage: 900,
    codes: ["A"],
    memoryUsage: 80,
    description: "Summons the Alpha virus for total annihilation.",
    effect: { type: "summon", range: "all", multiHit: 5, ignoresInvincibility: true },
    rarity: "VeryRare",
    dropRate: 0.002,
  },
  {
    id: 210,
    name: "Omega",
    type: "Giga",
    element: "Null",
    baseDamage: 1000,
    codes: ["O"],
    memoryUsage: 80,
    description: "The ultimate attack - Omega destruction.",
    effect: { type: "damage", range: "all", breaking: true, ignoresInvincibility: true },
    rarity: "VeryRare",
    dropRate: 0.001,
  },
  {
    id: 211,
    name: "BassGS",
    type: "Giga",
    element: "Null",
    baseDamage: 850,
    codes: ["B"],
    memoryUsage: 80,
    description: "Summons Bass for devastating assault.",
    effect: { type: "summon", range: "all", multiHit: 3 },
    rarity: "VeryRare",
    dropRate: 0.002,
  },
  {
    id: 212,
    name: "LifeVirus",
    type: "Giga",
    element: "Null",
    baseDamage: 950,
    codes: ["L"],
    memoryUsage: 80,
    description: "Summons the Life Virus for ultimate destruction.",
    effect: { type: "summon", range: "all", multiHit: 4, ignoresInvincibility: true },
    rarity: "VeryRare",
    dropRate: 0.001,
  },
];
