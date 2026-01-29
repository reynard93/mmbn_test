/**
 * TileMap - Tile map data structure for overworld exploration
 * 
 * Handles the grid-based world layout including walkable tiles,
 * interactable objects, and map connections for MMBN-style exploration.
 */

// ============================================================================
// Types
// ============================================================================

/**
 * Available tile types in the overworld
 */
export type TileType =
  | 'floor'     // Basic walkable floor
  | 'wall'      // Impassable barrier
  | 'water'     // Water (not walkable unless special)
  | 'grass'     // Grass (walkable, may trigger encounters)
  | 'jack_in'   // Jack-in point for cyberworld access
  | 'door'      // Door/transition point
  | 'npc'       // NPC spawn point (walkable when NPC moves)
  | 'item';     // Item pickup location

/**
 * Single tile in the map
 */
export interface Tile {
  /** Type of this tile */
  type: TileType;
  /** Whether player can walk on this tile */
  walkable: boolean;
  /** ID of interactable at this position (if any) */
  interactable?: string;
  /** Additional tile-specific data */
  metadata?: TileMetadata;
}

/**
 * Optional metadata for tiles
 */
export interface TileMetadata {
  /** Sprite/texture variant for visual variety */
  variant?: number;
  /** Whether this tile triggers random encounters */
  encounterZone?: boolean;
  /** Encounter rate multiplier (default 1.0) */
  encounterRate?: number;
  /** Custom collision shape (future use) */
  collision?: 'full' | 'half' | 'quarter';
  /** Elevation level for layered maps */
  elevation?: number;
  /** Animation frame for animated tiles */
  animationFrame?: number;
}

/**
 * Connection between maps (doors, exits, warp points)
 */
export interface MapConnection {
  /** Source X position in current map */
  fromX: number;
  /** Source Y position in current map */
  fromY: number;
  /** Target map ID to transition to */
  toMapId: string;
  /** Destination X in target map */
  toX: number;
  /** Destination Y in target map */
  toY: number;
  /** Optional: facing direction after transition */
  toFacing?: 'up' | 'down' | 'left' | 'right';
  /** Whether transition requires interaction (door) vs automatic (edge) */
  requiresInteraction?: boolean;
  /** Story flag required to use this connection */
  requiredFlag?: string;
  /** Whether connection is locked */
  locked?: boolean;
}

/**
 * Complete tile map data structure
 */
export interface TileMap {
  /** Unique map identifier */
  id: string;
  /** Display name for the map */
  name: string;
  /** Width in tiles */
  width: number;
  /** Height in tiles */
  height: number;
  /** 2D array of tiles [y][x] */
  tiles: Tile[][];
  /** Player spawn point when entering map */
  spawnPoint: { x: number; y: number };
  /** Connections to other maps */
  connections: MapConnection[];
  /** Background music track ID */
  musicId?: string;
  /** Tileset/theme identifier for rendering */
  tilesetId?: string;
  /** Whether random encounters occur in this map */
  hasEncounters?: boolean;
  /** Base encounter rate for this map */
  baseEncounterRate?: number;
}

// ============================================================================
// Default Tiles
// ============================================================================

/**
 * Default tile definitions by type
 */
export const DEFAULT_TILES: Record<TileType, Omit<Tile, 'interactable' | 'metadata'>> = {
  floor: { type: 'floor', walkable: true },
  wall: { type: 'wall', walkable: false },
  water: { type: 'water', walkable: false },
  grass: { type: 'grass', walkable: true },
  jack_in: { type: 'jack_in', walkable: true },
  door: { type: 'door', walkable: true },
  npc: { type: 'npc', walkable: false },  // NPC tiles block movement
  item: { type: 'item', walkable: true },
};

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create a new tile with defaults
 */
export function createTile(
  type: TileType,
  overrides?: Partial<Tile>
): Tile {
  return {
    ...DEFAULT_TILES[type],
    ...overrides,
  };
}

/**
 * Create a new tile map from partial data
 */
export function createTileMap(data: Partial<TileMap> & Pick<TileMap, 'id' | 'width' | 'height'>): TileMap {
  const { width, height } = data;
  
  // Initialize tiles array if not provided
  const tiles = data.tiles ?? Array.from({ length: height }, () =>
    Array.from({ length: width }, () => createTile('floor'))
  );

  return {
    id: data.id,
    name: data.name ?? data.id,
    width,
    height,
    tiles,
    spawnPoint: data.spawnPoint ?? { x: 1, y: 1 },
    connections: data.connections ?? [],
    musicId: data.musicId,
    tilesetId: data.tilesetId,
    hasEncounters: data.hasEncounters ?? false,
    baseEncounterRate: data.baseEncounterRate ?? 0.1,
  };
}

/**
 * Create an empty map filled with a single tile type
 */
export function createEmptyMap(
  id: string,
  width: number,
  height: number,
  fillType: TileType = 'floor'
): TileMap {
  return createTileMap({
    id,
    width,
    height,
    tiles: Array.from({ length: height }, () =>
      Array.from({ length: width }, () => createTile(fillType))
    ),
  });
}

// ============================================================================
// Query Functions
// ============================================================================

/**
 * Get tile at specified position
 * @returns Tile or null if out of bounds
 */
export function getTile(map: TileMap, x: number, y: number): Tile | null {
  if (!isInBounds(map, x, y)) {
    return null;
  }
  const row = map.tiles[y];
  if (!row) return null;
  return row[x] ?? null;
}

/**
 * Check if a position is within map bounds
 */
export function isInBounds(map: TileMap, x: number, y: number): boolean {
  return x >= 0 && x < map.width && y >= 0 && y < map.height;
}

/**
 * Check if player can walk to a position
 */
export function isWalkable(map: TileMap, x: number, y: number): boolean {
  const tile = getTile(map, x, y);
  return tile !== null && tile.walkable;
}

/**
 * Get tile at position with default fallback
 */
export function getTileOrDefault(map: TileMap, x: number, y: number, defaultTile: Tile): Tile {
  return getTile(map, x, y) ?? defaultTile;
}

/**
 * Check if position has an interactable
 */
export function hasInteractable(map: TileMap, x: number, y: number): boolean {
  const tile = getTile(map, x, y);
  return tile !== null && tile.interactable !== undefined;
}

/**
 * Get interactable ID at position
 */
export function getInteractableId(map: TileMap, x: number, y: number): string | null {
  const tile = getTile(map, x, y);
  return tile?.interactable ?? null;
}

/**
 * Find all tiles of a specific type
 */
export function findTilesOfType(map: TileMap, type: TileType): Array<{ x: number; y: number; tile: Tile }> {
  const results: Array<{ x: number; y: number; tile: Tile }> = [];
  
  for (let y = 0; y < map.height; y++) {
    const row = map.tiles[y];
    if (!row) continue;
    for (let x = 0; x < map.width; x++) {
      const tile = row[x];
      if (tile && tile.type === type) {
        results.push({ x, y, tile });
      }
    }
  }
  
  return results;
}

/**
 * Get connection at position (if any)
 */
export function getConnection(map: TileMap, x: number, y: number): MapConnection | null {
  return map.connections.find(conn => conn.fromX === x && conn.fromY === y) ?? null;
}

/**
 * Get all connections that don't require interaction (auto-transitions)
 */
export function getAutoConnections(map: TileMap): MapConnection[] {
  return map.connections.filter(conn => !conn.requiresInteraction);
}

// ============================================================================
// Mutation Functions
// ============================================================================

/**
 * Set a tile at position (creates new map reference)
 */
export function setTile(map: TileMap, x: number, y: number, tile: Tile): TileMap {
  if (!isInBounds(map, x, y)) {
    return map;
  }
  
  const newTiles = map.tiles.map((row, rowY) =>
    rowY === y
      ? row.map((t, colX) => (colX === x ? tile : t))
      : row
  );
  
  return { ...map, tiles: newTiles };
}

/**
 * Set multiple tiles at once (more efficient for bulk updates)
 */
export function setTiles(
  map: TileMap,
  updates: Array<{ x: number; y: number; tile: Tile }>
): TileMap {
  const newTiles = map.tiles.map(row => [...row]);
  
  for (const { x, y, tile } of updates) {
    if (isInBounds(map, x, y)) {
      const row = newTiles[y];
      if (row) {
        row[x] = tile;
      }
    }
  }
  
  return { ...map, tiles: newTiles };
}

/**
 * Add an interactable to a tile
 */
export function addInteractable(
  map: TileMap,
  x: number,
  y: number,
  interactableId: string
): TileMap {
  const tile = getTile(map, x, y);
  if (!tile) return map;
  
  return setTile(map, x, y, { ...tile, interactable: interactableId });
}

/**
 * Remove interactable from a tile
 */
export function removeInteractable(map: TileMap, x: number, y: number): TileMap {
  const tile = getTile(map, x, y);
  if (!tile || !tile.interactable) return map;
  
  const { interactable: _, ...tileWithoutInteractable } = tile;
  return setTile(map, x, y, tileWithoutInteractable as Tile);
}

/**
 * Add a connection to the map
 */
export function addConnection(map: TileMap, connection: MapConnection): TileMap {
  return {
    ...map,
    connections: [...map.connections, connection],
  };
}

/**
 * Remove a connection from the map
 */
export function removeConnection(map: TileMap, fromX: number, fromY: number): TileMap {
  return {
    ...map,
    connections: map.connections.filter(
      conn => !(conn.fromX === fromX && conn.fromY === fromY)
    ),
  };
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Calculate Manhattan distance between two points
 */
export function manhattanDistance(x1: number, y1: number, x2: number, y2: number): number {
  return Math.abs(x2 - x1) + Math.abs(y2 - y1);
}

/**
 * Get adjacent tile positions
 */
export function getAdjacentPositions(
  x: number,
  y: number
): Array<{ x: number; y: number; direction: 'up' | 'down' | 'left' | 'right' }> {
  return [
    { x, y: y - 1, direction: 'up' },
    { x, y: y + 1, direction: 'down' },
    { x: x - 1, y, direction: 'left' },
    { x: x + 1, y, direction: 'right' },
  ];
}

/**
 * Get walkable adjacent positions
 */
export function getWalkableAdjacent(
  map: TileMap,
  x: number,
  y: number
): Array<{ x: number; y: number; direction: 'up' | 'down' | 'left' | 'right' }> {
  return getAdjacentPositions(x, y).filter(pos => isWalkable(map, pos.x, pos.y));
}

/**
 * Check if position is at map edge
 */
export function isAtEdge(map: TileMap, x: number, y: number): boolean {
  return x === 0 || x === map.width - 1 || y === 0 || y === map.height - 1;
}

/**
 * Get edge direction (if at edge)
 */
export function getEdgeDirection(
  map: TileMap,
  x: number,
  y: number
): 'up' | 'down' | 'left' | 'right' | null {
  if (y === 0) return 'up';
  if (y === map.height - 1) return 'down';
  if (x === 0) return 'left';
  if (x === map.width - 1) return 'right';
  return null;
}

// ============================================================================
// Serialization
// ============================================================================

/**
 * Serialize tile map to JSON-compatible format
 */
export function serializeTileMap(map: TileMap): string {
  return JSON.stringify(map);
}

/**
 * Deserialize tile map from JSON string
 */
export function deserializeTileMap(json: string): TileMap {
  const data = JSON.parse(json) as TileMap;
  // Ensure all required fields are present
  return createTileMap(data);
}

// ============================================================================
// Debug Helpers
// ============================================================================

/**
 * Generate ASCII representation of map for debugging
 */
export function mapToAscii(map: TileMap): string {
  const charMap: Record<TileType, string> = {
    floor: '.',
    wall: '#',
    water: '~',
    grass: '"',
    jack_in: 'J',
    door: 'D',
    npc: 'N',
    item: 'I',
  };
  
  return map.tiles
    .map(row => row.map(tile => charMap[tile.type]).join(''))
    .join('\n');
}
