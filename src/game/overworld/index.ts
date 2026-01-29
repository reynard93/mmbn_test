/**
 * Overworld System - Tile-based exploration for MMBN-style gameplay
 *
 * Components:
 * - TileMap: Grid-based map data structure
 * - Interactable: NPCs, items, jack-in points
 * - PlayerController: Movement and interaction logic
 * - OverworldRenderer: Skia-based rendering
 */

// TileMap
export {
  type TileType,
  type Tile,
  type TileMetadata,
  type MapConnection,
  type TileMap,
  DEFAULT_TILES,
  createTile,
  createTileMap,
  createEmptyMap,
  getTile,
  isInBounds,
  isWalkable,
  getTileOrDefault,
  hasInteractable,
  getInteractableId,
  findTilesOfType,
  getConnection,
  getAutoConnections,
  setTile,
  setTiles,
  addInteractable,
  removeInteractable,
  addConnection,
  removeConnection,
  manhattanDistance,
  getAdjacentPositions,
  getWalkableAdjacent,
  isAtEdge,
  getEdgeDirection,
  serializeTileMap,
  deserializeTileMap,
  mapToAscii,
} from './TileMap';

// Interactable
export {
  type InteractableType,
  type Interactable,
  type FacingDirection as InteractableFacingDirection,
  type NPCMovementPattern,
  type NPCInteractable,
  type ShopItem,
  type JackInInteractable,
  type ItemCategory,
  type ItemInteractable,
  type DoorInteractable,
  type SignInteractable,
  type InteractionResult,
  createNPC,
  createJackInPoint,
  createItemPickup,
  createDoor,
  createSign,
  InteractableRegistry,
  canInteract,
  getInteractionResult,
} from './Interactable';

// PlayerController
export {
  type FacingDirection,
  type OverworldPlayer,
  type PlayerAnimationState,
  type MoveResult,
  type PlayerInteractionResult,
  MOVEMENT_SPEED,
  TILE_MOVE_TIME_MS,
  DIRECTION_VECTORS,
  createOverworldPlayer,
  PlayerController,
  playerController,
  getPixelPosition,
  getGridPosition,
} from './PlayerController';

// Renderer
export {
  type OverworldRendererProps,
  type CameraState,
  calculateCamera,
  OverworldRenderer,
  MemoizedOverworldRenderer,
  useOptimalTileSize,
  useVisibleBounds,
} from './OverworldRenderer';
