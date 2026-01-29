/**
 * Cyber World Map Data
 * 
 * MMBN-style cyberworld/internet maps.
 * These are the areas MegaMan explores when jacked in.
 */

import { TileMap, createTile, TileType, Tile } from '../../game/overworld/TileMap';

// ============================================================================
// Helper function to create cyber maps
// ============================================================================

function parseCyberMap(
  id: string,
  name: string,
  ascii: string,
  options?: Partial<Omit<TileMap, 'id' | 'name' | 'width' | 'height' | 'tiles'>>
): TileMap {
  const charToTile: Record<string, TileType | [TileType, Partial<Tile>]> = {
    '.': 'floor',
    '#': 'wall',
    '~': 'water',  // Void/pit in cyber world
    'P': ['floor', { metadata: { encounterZone: true, encounterRate: 1.5 } }],  // Patrol zone
    'J': 'jack_in',  // Jack-out point
    'D': 'door',     // Portal/warp
    'N': 'npc',      // Program NPC
    'I': 'item',     // Mystery data
    'B': ['floor', { metadata: { encounterZone: true, encounterRate: 2.0 } }],  // Boss area
  };

  const lines = ascii.trim().split('\n').map(line => line.trim());
  const height = lines.length;
  const width = Math.max(...lines.map(l => l.length));

  const tiles = lines.map(line => {
    const row: Tile[] = [];
    for (let x = 0; x < width; x++) {
      const char = line[x] || '~';
      const mapping = charToTile[char];
      
      if (Array.isArray(mapping)) {
        row.push({ ...createTile(mapping[0]), ...mapping[1] });
      } else {
        row.push(createTile(mapping || 'wall'));
      }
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
    musicId: options?.musicId ?? 'battle',
    tilesetId: options?.tilesetId ?? 'cyber_blue',
    hasEncounters: options?.hasEncounters ?? true,
    baseEncounterRate: options?.baseEncounterRate ?? 0.15,
  };
}

// ============================================================================
// LAN'S PC HOMEPAGE
// Starting cyberworld area - safe zone
// ============================================================================

export const LANS_PC_HP: TileMap = parseCyberMap(
  'lans_pc_hp',
  "Lan's PC Homepage",
  `
~~~~~~~~~~~~~~~
~~~...........~~~
~~.............~~
~...............~
~.......J.......~
~...............~
~.....N.........~
~...............~
~~.............~~
~~~....DD....~~~
~~~~~~~~~~~~~~~
  `,
  {
    spawnPoint: { x: 8, y: 5 },
    musicId: 'overworld',
    tilesetId: 'cyber_home',
    hasEncounters: false,  // Homepage is safe
    connections: [
      // Exit to ACDC Area 1
      {
        fromX: 6, fromY: 9,
        toMapId: 'acdc_area_1',
        toX: 5, toY: 1,
        requiresInteraction: true,
      },
      {
        fromX: 7, fromY: 9,
        toMapId: 'acdc_area_1',
        toX: 6, toY: 1,
        requiresInteraction: true,
      },
    ],
  }
);

// ============================================================================
// ACDC AREA 1
// First network area with virus encounters
// ============================================================================

export const ACDC_AREA_1: TileMap = parseCyberMap(
  'acdc_area_1',
  'ACDC Area 1',
  `
~~~~~~~~~~~~~~~~~~~
~~....DD....~~....~~
~..PPPPPP..~~.I...~
~.PP....PP.~~~....~
~.P......P.....PP.~
~.P..I...PPPPPPP..~
~.P......P........~
~.PP....PP...N....~
~..PPPPPP.........~
~~........PP......~~
~~~....DD....PPP~~~
~~~~~~~~~~~~~~~~~~~
  `,
  {
    spawnPoint: { x: 5, y: 2 },
    musicId: 'battle',
    tilesetId: 'cyber_blue',
    hasEncounters: true,
    baseEncounterRate: 0.12,
    connections: [
      // Back to Lan's PC Homepage
      {
        fromX: 5, fromY: 1,
        toMapId: 'lans_pc_hp',
        toX: 6, toY: 8,
        requiresInteraction: true,
      },
      {
        fromX: 6, fromY: 1,
        toMapId: 'lans_pc_hp',
        toX: 7, toY: 8,
        requiresInteraction: true,
      },
      // To ACDC Area 2
      {
        fromX: 5, fromY: 10,
        toMapId: 'acdc_area_2',
        toX: 5, toY: 1,
        requiresInteraction: true,
      },
      {
        fromX: 6, fromY: 10,
        toMapId: 'acdc_area_2',
        toX: 6, toY: 1,
        requiresInteraction: true,
      },
    ],
  }
);

// ============================================================================
// ACDC AREA 2
// More challenging area with more encounters
// ============================================================================

export const ACDC_AREA_2: TileMap = parseCyberMap(
  'acdc_area_2',
  'ACDC Area 2',
  `
~~~~~~~~~~~~~~~~~~~~~
~~~....DD....~~~~~~~~
~~..PPPPPPPP........~~
~..PP......PP...I...~
~.PP..I.....PP......~
~.P..........PP.....~
~.P....N......PP....~
~.P...........PP....~
~.PP..........P.....~
~..PP........PP.I...~
~~..PPPPPPPPPP......~~
~~~.......DD........~~
~~~~~~~~~~~~~~~~~~~~~
  `,
  {
    spawnPoint: { x: 5, y: 2 },
    musicId: 'battle',
    tilesetId: 'cyber_blue',
    hasEncounters: true,
    baseEncounterRate: 0.18,
    connections: [
      // Back to ACDC Area 1
      {
        fromX: 5, fromY: 1,
        toMapId: 'acdc_area_1',
        toX: 5, toY: 9,
        requiresInteraction: true,
      },
      {
        fromX: 6, fromY: 1,
        toMapId: 'acdc_area_1',
        toX: 6, toY: 9,
        requiresInteraction: true,
      },
      // To ACDC Area 3 (Boss Area)
      {
        fromX: 8, fromY: 11,
        toMapId: 'acdc_area_3',
        toX: 5, toY: 1,
        requiresInteraction: true,
      },
      {
        fromX: 9, fromY: 11,
        toMapId: 'acdc_area_3',
        toX: 6, toY: 1,
        requiresInteraction: true,
      },
    ],
  }
);

// ============================================================================
// ACDC AREA 3 (BOSS AREA)
// End area with boss encounter
// ============================================================================

export const ACDC_AREA_3: TileMap = parseCyberMap(
  'acdc_area_3',
  'ACDC Area 3',
  `
~~~~~~~~~~~~~~~
~~~....DD....~~~
~~..........~~
~....BBBB....~
~...BBBBBB...~
~..BBBBBBBB..~
~...BB..BB...~
~....B..B....~
~....B..B....~
~.....NN.....~
~............~
~~..........~~
~~~....DD....~~~
~~~~~~~~~~~~~~~
  `,
  {
    spawnPoint: { x: 6, y: 2 },
    musicId: 'boss_battle',
    tilesetId: 'cyber_red',
    hasEncounters: true,
    baseEncounterRate: 0.25,
    connections: [
      // Back to ACDC Area 2
      {
        fromX: 6, fromY: 1,
        toMapId: 'acdc_area_2',
        toX: 8, toY: 10,
        requiresInteraction: true,
      },
      {
        fromX: 7, fromY: 1,
        toMapId: 'acdc_area_2',
        toX: 9, toY: 10,
        requiresInteraction: true,
      },
      // Warp out after boss (locked until boss defeated)
      {
        fromX: 6, fromY: 12,
        toMapId: 'lans_pc_hp',
        toX: 8, toY: 5,
        requiresInteraction: true,
        requiredFlag: 'boss_1_defeated',
        locked: true,
      },
    ],
  }
);

// ============================================================================
// SCHOOL NETWORK
// School computer network area
// ============================================================================

export const SCHOOL_NET: TileMap = parseCyberMap(
  'school_net',
  'School Network',
  `
~~~~~~~~~~~~~~~~~~~
~~......J.........~~
~.................~
~....PPPPPPP......~
~...PP.....PP.....~
~...P..I....P..N..~
~...P.......P.....~
~...PP.....PP.....~
~....PPPPPPP......~
~.................~
~~....DD..........~~
~~~~~~~~~~~~~~~~~~~
  `,
  {
    spawnPoint: { x: 8, y: 2 },
    musicId: 'battle',
    tilesetId: 'cyber_green',
    hasEncounters: true,
    baseEncounterRate: 0.15,
    connections: [
      // Exit to deeper network
      {
        fromX: 5, fromY: 10,
        toMapId: 'acdc_area_1',
        toX: 14, toY: 2,
        requiresInteraction: true,
      },
    ],
  }
);

// ============================================================================
// All Cyber World Maps
// ============================================================================

export const CYBER_WORLD_MAPS: TileMap[] = [
  LANS_PC_HP,
  ACDC_AREA_1,
  ACDC_AREA_2,
  ACDC_AREA_3,
  SCHOOL_NET,
];

export const CYBER_WORLD_MAP_LOOKUP: Record<string, TileMap> = {
  lans_pc_hp: LANS_PC_HP,
  acdc_area_1: ACDC_AREA_1,
  acdc_area_2: ACDC_AREA_2,
  acdc_area_3: ACDC_AREA_3,
  school_net: SCHOOL_NET,
};
