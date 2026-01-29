/**
 * Real World Map Data
 * 
 * MMBN-style overworld maps for the real world locations.
 * Each map follows the original game's room-based exploration style.
 */

import { TileMap, createTile, TileType } from '../../game/overworld/TileMap';

// ============================================================================
// Helper function to create maps from ASCII templates
// ============================================================================

function parseAsciiMap(
  id: string,
  name: string,
  ascii: string,
  options?: Partial<Omit<TileMap, 'id' | 'name' | 'width' | 'height' | 'tiles'>>
): TileMap {
  const charToTile: Record<string, TileType> = {
    '.': 'floor',
    '#': 'wall',
    '~': 'water',
    '"': 'grass',
    'J': 'jack_in',
    'D': 'door',
    'N': 'npc',
    'I': 'item',
  };

  const lines = ascii.trim().split('\n').map(line => line.trim());
  const height = lines.length;
  const width = Math.max(...lines.map(l => l.length));

  const tiles = lines.map(line => {
    const row = [];
    for (let x = 0; x < width; x++) {
      const char = line[x] || '.';
      const tileType = charToTile[char] || 'floor';
      row.push(createTile(tileType));
    }
    return row;
  });

  return {
    id,
    name,
    width,
    height,
    tiles,
    spawnPoint: options?.spawnPoint ?? { x: 1, y: 1 },
    connections: options?.connections ?? [],
    musicId: options?.musicId,
    tilesetId: options?.tilesetId,
    hasEncounters: options?.hasEncounters ?? false,
    baseEncounterRate: options?.baseEncounterRate ?? 0.1,
  };
}

// ============================================================================
// LAN'S ROOM
// A cozy bedroom with computer desk, bed, and storage
// ============================================================================

export const LANS_ROOM: TileMap = parseAsciiMap(
  'lans_room',
  "Lan's Room",
  `
##########
#........#
#.J......#
#........#
#....N...#
#........#
#........#
#...DD...#
##########
  `,
  {
    spawnPoint: { x: 5, y: 6 },
    musicId: 'overworld',
    tilesetId: 'home_interior',
    connections: [
      {
        fromX: 4, fromY: 7,
        toMapId: 'lans_house_1f',
        toX: 5, toY: 1,
        requiresInteraction: true,
      },
      {
        fromX: 5, fromY: 7,
        toMapId: 'lans_house_1f',
        toX: 6, toY: 1,
        requiresInteraction: true,
      },
    ],
  }
);

// ============================================================================
// LAN'S HOUSE - 1ST FLOOR
// Living room and kitchen area
// ============================================================================

export const LANS_HOUSE_1F: TileMap = parseAsciiMap(
  'lans_house_1f',
  "Lan's House 1F",
  `
############
#..........#
#..N.......#
#..........#
#..........#
#....J.....#
#..........#
#......N...#
#..........#
#...DD.....#
############
  `,
  {
    spawnPoint: { x: 5, y: 2 },
    musicId: 'overworld',
    tilesetId: 'home_interior',
    connections: [
      // Stairs to Lan's room
      {
        fromX: 4, fromY: 1,
        toMapId: 'lans_room',
        toX: 4, toY: 6,
        requiresInteraction: true,
      },
      {
        fromX: 5, fromY: 1,
        toMapId: 'lans_room',
        toX: 5, toY: 6,
        requiresInteraction: true,
      },
      // Front door to ACDC Town
      {
        fromX: 4, fromY: 9,
        toMapId: 'acdc_town',
        toX: 8, toY: 3,
        requiresInteraction: true,
      },
      {
        fromX: 5, fromY: 9,
        toMapId: 'acdc_town',
        toX: 9, toY: 3,
        requiresInteraction: true,
      },
    ],
  }
);

// ============================================================================
// ACDC TOWN
// Main outdoor hub area
// ============================================================================

export const ACDC_TOWN: TileMap = parseAsciiMap(
  'acdc_town',
  'ACDC Town',
  `
###################
#"""""""""""""""""#
#"...........N.."""#
#"..DD.........."#
#".............."#
#".....N........"#
#".............."#
#"..N....DD....."#
#".............."#
#"...DD........"#
#"............."#
#"""""""""""""""""#
###################
  `,
  {
    spawnPoint: { x: 8, y: 4 },
    musicId: 'overworld',
    tilesetId: 'town_exterior',
    hasEncounters: false,
    connections: [
      // Lan's House entrance
      {
        fromX: 4, fromY: 3,
        toMapId: 'lans_house_1f',
        toX: 4, toY: 8,
        requiresInteraction: true,
      },
      {
        fromX: 5, fromY: 3,
        toMapId: 'lans_house_1f',
        toX: 5, toY: 8,
        requiresInteraction: true,
      },
      // School entrance
      {
        fromX: 9, fromY: 7,
        toMapId: 'school_entrance',
        toX: 5, toY: 8,
        requiresInteraction: true,
      },
      {
        fromX: 10, fromY: 7,
        toMapId: 'school_entrance',
        toX: 6, toY: 8,
        requiresInteraction: true,
      },
      // Dex's House
      {
        fromX: 4, fromY: 9,
        toMapId: 'dex_house',
        toX: 5, toY: 6,
        requiresInteraction: true,
      },
      {
        fromX: 5, fromY: 9,
        toMapId: 'dex_house',
        toX: 6, toY: 6,
        requiresInteraction: true,
      },
    ],
  }
);

// ============================================================================
// SCHOOL ENTRANCE
// Main lobby of ACDC Elementary
// ============================================================================

export const SCHOOL_ENTRANCE: TileMap = parseAsciiMap(
  'school_entrance',
  'ACDC School Entrance',
  `
################
#..............#
#..N...........#
#..............#
#..............#
#.....J........#
#..............#
#.....N........#
#.....DD.......#
################
  `,
  {
    spawnPoint: { x: 6, y: 7 },
    musicId: 'overworld',
    tilesetId: 'school_interior',
    connections: [
      // Exit to ACDC Town
      {
        fromX: 6, fromY: 8,
        toMapId: 'acdc_town',
        toX: 9, toY: 8,
        requiresInteraction: true,
      },
      {
        fromX: 7, fromY: 8,
        toMapId: 'acdc_town',
        toX: 10, toY: 8,
        requiresInteraction: true,
      },
    ],
  }
);

// ============================================================================
// DEX'S HOUSE
// Dex's home with his own computer setup
// ============================================================================

export const DEX_HOUSE: TileMap = parseAsciiMap(
  'dex_house',
  "Dex's House",
  `
##########
#........#
#.J......#
#........#
#....N...#
#........#
#...DD...#
##########
  `,
  {
    spawnPoint: { x: 5, y: 5 },
    musicId: 'overworld',
    tilesetId: 'home_interior',
    connections: [
      // Exit to ACDC Town
      {
        fromX: 4, fromY: 6,
        toMapId: 'acdc_town',
        toX: 4, toY: 10,
        requiresInteraction: true,
      },
      {
        fromX: 5, fromY: 6,
        toMapId: 'acdc_town',
        toX: 5, toY: 10,
        requiresInteraction: true,
      },
    ],
  }
);

// ============================================================================
// All Real World Maps
// ============================================================================

export const REAL_WORLD_MAPS: TileMap[] = [
  LANS_ROOM,
  LANS_HOUSE_1F,
  ACDC_TOWN,
  SCHOOL_ENTRANCE,
  DEX_HOUSE,
];

export const REAL_WORLD_MAP_LOOKUP: Record<string, TileMap> = {
  lans_room: LANS_ROOM,
  lans_house_1f: LANS_HOUSE_1F,
  acdc_town: ACDC_TOWN,
  school_entrance: SCHOOL_ENTRANCE,
  dex_house: DEX_HOUSE,
};
