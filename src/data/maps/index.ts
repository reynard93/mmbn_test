/**
 * Maps Module Index
 * 
 * Exports all map data for the game.
 */

// Real world maps
export {
  LANS_ROOM,
  LANS_HOUSE_1F,
  ACDC_TOWN,
  SCHOOL_ENTRANCE,
  DEX_HOUSE,
  REAL_WORLD_MAPS,
  REAL_WORLD_MAP_LOOKUP,
} from './realWorld';

// Cyber world maps
export {
  LANS_PC_HP,
  ACDC_AREA_1,
  ACDC_AREA_2,
  ACDC_AREA_3,
  SCHOOL_NET,
  CYBER_WORLD_MAPS,
  CYBER_WORLD_MAP_LOOKUP,
} from './cyberWorld';

// All maps combined
import { REAL_WORLD_MAPS, REAL_WORLD_MAP_LOOKUP } from './realWorld';
import { CYBER_WORLD_MAPS, CYBER_WORLD_MAP_LOOKUP } from './cyberWorld';
import type { TileMap } from '../../game/overworld/TileMap';

export const ALL_MAPS: TileMap[] = [
  ...REAL_WORLD_MAPS,
  ...CYBER_WORLD_MAPS,
];

export const ALL_MAPS_LOOKUP: Record<string, TileMap> = {
  ...REAL_WORLD_MAP_LOOKUP,
  ...CYBER_WORLD_MAP_LOOKUP,
};

/**
 * Get a map by ID
 */
export function getMap(id: string): TileMap | undefined {
  return ALL_MAPS_LOOKUP[id];
}

/**
 * Check if a map exists
 */
export function hasMap(id: string): boolean {
  return id in ALL_MAPS_LOOKUP;
}

/**
 * Get all map IDs
 */
export function getMapIds(): string[] {
  return Object.keys(ALL_MAPS_LOOKUP);
}

/**
 * Check if map is in cyber world
 */
export function isCyberWorld(mapId: string): boolean {
  return mapId in CYBER_WORLD_MAP_LOOKUP;
}

/**
 * Check if map is in real world
 */
export function isRealWorld(mapId: string): boolean {
  return mapId in REAL_WORLD_MAP_LOOKUP;
}
