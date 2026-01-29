/**
 * OverworldRenderer - Renders the overworld using Skia Canvas
 * 
 * Handles tile-based map rendering, player sprite, NPCs, and interactables
 * with camera following and smooth animations.
 */

import React, { useMemo } from 'react';
import {
  Canvas,
  Rect,
  Group,
  RoundedRect,
  LinearGradient,
  vec,
  Circle,
} from '@shopify/react-native-skia';
import type { TileMap, TileType, Tile } from './TileMap';
import type { OverworldPlayer, FacingDirection } from './PlayerController';
import type { Interactable, InteractableRegistry, NPCInteractable } from './Interactable';

// ============================================================================
// Types
// ============================================================================

export interface OverworldRendererProps {
  /** Tile map to render */
  map: TileMap;
  /** Player state */
  player: OverworldPlayer;
  /** Interpolated player position (for smooth movement) */
  playerPosition: { x: number; y: number };
  /** Interactable registry */
  interactables: InteractableRegistry;
  /** Canvas width */
  width: number;
  /** Canvas height */
  height: number;
  /** Tile size in pixels */
  tileSize?: number;
  /** Whether camera follows player */
  cameraFollow?: boolean;
  /** Debug mode */
  debug?: boolean;
}

export interface CameraState {
  /** Camera X offset */
  x: number;
  /** Camera Y offset */
  y: number;
}

// ============================================================================
// Constants
// ============================================================================

/** Default tile size */
const DEFAULT_TILE_SIZE = 32;

/** Tile colors by type */
const TILE_COLORS: Record<TileType, string> = {
  floor: '#8b7355',      // Wooden floor
  wall: '#4a4a4a',       // Gray wall
  water: '#4a90d9',      // Blue water
  grass: '#4a8c4a',      // Green grass
  jack_in: '#ffd700',    // Gold jack-in
  door: '#8b4513',       // Brown door
  npc: '#8b7355',        // Same as floor (NPC rendered separately)
  item: '#8b7355',       // Same as floor (item rendered separately)
};

/** Player colors by direction */
const PLAYER_COLOR = '#3498db';
const PLAYER_FACING_COLOR = '#2980b9';

/** NPC color */
const NPC_COLOR = '#e74c3c';

/** Interactable indicator colors */
const INTERACTABLE_COLORS = {
  jack_in: '#ffd700',
  item: '#9b59b6',
  door: '#8b4513',
  sign: '#95a5a6',
  chest: '#f39c12',
  terminal: '#1abc9c',
};

// ============================================================================
// Camera Utilities
// ============================================================================

/**
 * Calculate camera position to follow player
 */
export function calculateCamera(
  playerX: number,
  playerY: number,
  mapWidth: number,
  mapHeight: number,
  viewWidth: number,
  viewHeight: number,
  tileSize: number
): CameraState {
  // Center camera on player
  let cameraX = playerX * tileSize - viewWidth / 2 + tileSize / 2;
  let cameraY = playerY * tileSize - viewHeight / 2 + tileSize / 2;

  // Clamp to map bounds
  const maxX = mapWidth * tileSize - viewWidth;
  const maxY = mapHeight * tileSize - viewHeight;

  cameraX = Math.max(0, Math.min(cameraX, maxX));
  cameraY = Math.max(0, Math.min(cameraY, maxY));

  return { x: -cameraX, y: -cameraY };
}

// ============================================================================
// Tile Renderer
// ============================================================================

interface TileRendererProps {
  tile: Tile;
  x: number;
  y: number;
  size: number;
}

const TileRenderer: React.FC<TileRendererProps> = ({ tile, x, y, size }) => {
  const baseColor = TILE_COLORS[tile.type];
  const isWater = tile.type === 'water';
  const isWall = tile.type === 'wall';

  return (
    <Group>
      {/* Base tile */}
      <Rect
        x={x}
        y={y}
        width={size}
        height={size}
        color={baseColor}
      />

      {/* Water animation effect */}
      {isWater && (
        <Rect
          x={x}
          y={y}
          width={size}
          height={size}
          color="#ffffff22"
        />
      )}

      {/* Wall shadow */}
      {isWall && (
        <Rect
          x={x}
          y={y + size - 4}
          width={size}
          height={4}
          color="#00000044"
        />
      )}

      {/* Tile border */}
      <Rect
        x={x}
        y={y}
        width={size}
        height={size}
        color="#00000022"
        style="stroke"
        strokeWidth={0.5}
      />
    </Group>
  );
};

// ============================================================================
// Map Layer Renderer
// ============================================================================

interface MapLayerProps {
  map: TileMap;
  camera: CameraState;
  tileSize: number;
  viewWidth: number;
  viewHeight: number;
}

const MapLayerRenderer: React.FC<MapLayerProps> = ({
  map,
  camera,
  tileSize,
  viewWidth,
  viewHeight,
}) => {
  // Calculate visible tile range for culling
  const startCol = Math.max(0, Math.floor(-camera.x / tileSize));
  const startRow = Math.max(0, Math.floor(-camera.y / tileSize));
  const endCol = Math.min(map.width, Math.ceil((-camera.x + viewWidth) / tileSize) + 1);
  const endRow = Math.min(map.height, Math.ceil((-camera.y + viewHeight) / tileSize) + 1);

  const visibleTiles = useMemo(() => {
    const tiles: Array<{ tile: Tile; x: number; y: number; col: number; row: number }> = [];
    
    for (let row = startRow; row < endRow; row++) {
      const mapRow = map.tiles[row];
      if (!mapRow) continue;
      
      for (let col = startCol; col < endCol; col++) {
        const tile = mapRow[col];
        if (tile) {
          tiles.push({
            tile,
            x: col * tileSize + camera.x,
            y: row * tileSize + camera.y,
            col,
            row,
          });
        }
      }
    }
    
    return tiles;
  }, [map.tiles, startCol, startRow, endCol, endRow, tileSize, camera.x, camera.y]);

  return (
    <Group>
      {visibleTiles.map(({ tile, x, y, col, row }) => (
        <TileRenderer
          key={`tile-${row}-${col}`}
          tile={tile}
          x={x}
          y={y}
          size={tileSize}
        />
      ))}
    </Group>
  );
};

// ============================================================================
// Player Renderer
// ============================================================================

interface PlayerRendererProps {
  player: OverworldPlayer;
  position: { x: number; y: number };
  camera: CameraState;
  tileSize: number;
}

const PlayerRenderer: React.FC<PlayerRendererProps> = ({
  player,
  position,
  camera,
  tileSize,
}) => {
  const pixelX = position.x * tileSize + camera.x;
  const pixelY = position.y * tileSize + camera.y;
  const centerX = pixelX + tileSize / 2;
  const centerY = pixelY + tileSize / 2;
  const radius = tileSize * 0.35;

  // Calculate facing indicator position
  const facingOffset = tileSize * 0.25;
  const facingOffsets: Record<FacingDirection, { dx: number; dy: number }> = {
    up: { dx: 0, dy: -facingOffset },
    down: { dx: 0, dy: facingOffset },
    left: { dx: -facingOffset, dy: 0 },
    right: { dx: facingOffset, dy: 0 },
  };

  const facingPos = facingOffsets[player.facing];

  return (
    <Group>
      {/* Player body */}
      <Circle
        cx={centerX}
        cy={centerY}
        r={radius}
        color={PLAYER_COLOR}
      />
      
      {/* Player outline */}
      <Circle
        cx={centerX}
        cy={centerY}
        r={radius}
        color="#ffffff44"
        style="stroke"
        strokeWidth={2}
      />

      {/* Facing indicator */}
      <Circle
        cx={centerX + facingPos.dx}
        cy={centerY + facingPos.dy}
        r={radius * 0.3}
        color={PLAYER_FACING_COLOR}
      />

      {/* Walking animation indicator */}
      {player.isMoving && (
        <Circle
          cx={centerX}
          cy={centerY + radius + 4}
          r={3}
          color="#ffffff88"
        />
      )}
    </Group>
  );
};

// ============================================================================
// NPC Renderer
// ============================================================================

interface NPCRendererProps {
  npc: NPCInteractable;
  camera: CameraState;
  tileSize: number;
}

const NPCRenderer: React.FC<NPCRendererProps> = ({
  npc,
  camera,
  tileSize,
}) => {
  const pixelX = npc.position.x * tileSize + camera.x;
  const pixelY = npc.position.y * tileSize + camera.y;
  const centerX = pixelX + tileSize / 2;
  const centerY = pixelY + tileSize / 2;
  const radius = tileSize * 0.35;

  return (
    <Group>
      {/* NPC body */}
      <Circle
        cx={centerX}
        cy={centerY}
        r={radius}
        color={NPC_COLOR}
      />
      
      {/* NPC outline */}
      <Circle
        cx={centerX}
        cy={centerY}
        r={radius}
        color="#ffffff44"
        style="stroke"
        strokeWidth={2}
      />

      {/* Shop/trader indicator */}
      {(npc.isShop || npc.isTrader) && (
        <Circle
          cx={centerX + radius * 0.7}
          cy={centerY - radius * 0.7}
          r={4}
          color="#ffd700"
        />
      )}
    </Group>
  );
};

// ============================================================================
// Interactable Indicator Renderer
// ============================================================================

interface InteractableIndicatorProps {
  interactable: Interactable;
  camera: CameraState;
  tileSize: number;
}

const InteractableIndicator: React.FC<InteractableIndicatorProps> = ({
  interactable,
  camera,
  tileSize,
}) => {
  // Skip NPCs (rendered separately)
  if (interactable.type === 'npc') {
    return null;
  }

  const pixelX = interactable.position.x * tileSize + camera.x;
  const pixelY = interactable.position.y * tileSize + camera.y;
  const centerX = pixelX + tileSize / 2;
  const centerY = pixelY + tileSize / 2;

  const color = INTERACTABLE_COLORS[interactable.type as keyof typeof INTERACTABLE_COLORS] ?? '#ffffff';

  // Different shapes for different types
  switch (interactable.type) {
    case 'jack_in':
      // Star/sparkle for jack-in
      return (
        <Group>
          <Circle cx={centerX} cy={centerY} r={6} color={color} />
          <Circle cx={centerX} cy={centerY} r={10} color={`${color}44`} />
        </Group>
      );

    case 'item':
      // Diamond for items
      return (
        <Group>
          <RoundedRect
            x={centerX - 6}
            y={centerY - 6}
            width={12}
            height={12}
            r={2}
            color={color}
            transform={[{ rotate: Math.PI / 4 }]}
            origin={{ x: centerX, y: centerY }}
          />
        </Group>
      );

    case 'chest':
      // Rectangle for chests
      return (
        <Group>
          <RoundedRect
            x={centerX - 8}
            y={centerY - 5}
            width={16}
            height={10}
            r={2}
            color={color}
          />
          <Rect
            x={centerX - 2}
            y={centerY - 3}
            width={4}
            height={4}
            color="#8b4513"
          />
        </Group>
      );

    case 'sign':
    case 'terminal':
      // Rectangle with post
      return (
        <Group>
          <RoundedRect
            x={centerX - 6}
            y={centerY - 8}
            width={12}
            height={10}
            r={2}
            color={color}
          />
          <Rect
            x={centerX - 1}
            y={centerY + 2}
            width={2}
            height={6}
            color="#5d4e37"
          />
        </Group>
      );

    default:
      // Circle for others
      return (
        <Circle cx={centerX} cy={centerY} r={4} color={color} />
      );
  }
};

// ============================================================================
// Interactables Layer
// ============================================================================

interface InteractablesLayerProps {
  interactables: InteractableRegistry;
  camera: CameraState;
  tileSize: number;
}

const InteractablesLayer: React.FC<InteractablesLayerProps> = ({
  interactables,
  camera,
  tileSize,
}) => {
  const allInteractables = interactables.getActive();
  const npcs = interactables.getNPCs().filter(npc => npc.active !== false);

  return (
    <Group>
      {/* Non-NPC interactables */}
      {allInteractables
        .filter(i => i.type !== 'npc')
        .map(interactable => (
          <InteractableIndicator
            key={interactable.id}
            interactable={interactable}
            camera={camera}
            tileSize={tileSize}
          />
        ))}

      {/* NPCs (rendered after for proper z-order) */}
      {npcs.map(npc => (
        <NPCRenderer
          key={npc.id}
          npc={npc}
          camera={camera}
          tileSize={tileSize}
        />
      ))}
    </Group>
  );
};

// ============================================================================
// Background Layer
// ============================================================================

interface BackgroundLayerProps {
  width: number;
  height: number;
}

const BackgroundLayer: React.FC<BackgroundLayerProps> = ({ width, height }) => {
  return (
    <Rect x={0} y={0} width={width} height={height}>
      <LinearGradient
        start={vec(0, 0)}
        end={vec(0, height)}
        colors={['#1a1a2e', '#0a0a14']}
      />
    </Rect>
  );
};

// ============================================================================
// Debug Overlay
// ============================================================================

interface DebugOverlayProps {
  player: OverworldPlayer;
  camera: CameraState;
  map: TileMap;
}

const DebugOverlay: React.FC<DebugOverlayProps> = ({
  player,
  camera,
  map: _map,
}) => {
  return (
    <Group>
      {/* Debug info background */}
      <Rect x={4} y={4} width={140} height={80} color="#000000aa" />
      
      {/* Grid position indicator */}
      <Rect
        x={player.x * 32 + camera.x}
        y={player.y * 32 + camera.y}
        width={32}
        height={32}
        color="#ff000044"
        style="stroke"
        strokeWidth={2}
      />
    </Group>
  );
};

// ============================================================================
// Main Component
// ============================================================================

/**
 * Main overworld renderer component
 */
export const OverworldRenderer: React.FC<OverworldRendererProps> = ({
  map,
  player,
  playerPosition,
  interactables,
  width,
  height,
  tileSize = DEFAULT_TILE_SIZE,
  cameraFollow = true,
  debug = false,
}) => {
  // Calculate camera position
  const camera = useMemo(() => {
    if (!cameraFollow) {
      return { x: 0, y: 0 };
    }
    return calculateCamera(
      playerPosition.x,
      playerPosition.y,
      map.width,
      map.height,
      width,
      height,
      tileSize
    );
  }, [cameraFollow, playerPosition.x, playerPosition.y, map.width, map.height, width, height, tileSize]);

  return (
    <Canvas style={{ width, height }}>
      {/* Background */}
      <BackgroundLayer width={width} height={height} />

      {/* Map tiles */}
      <MapLayerRenderer
        map={map}
        camera={camera}
        tileSize={tileSize}
        viewWidth={width}
        viewHeight={height}
      />

      {/* Interactables (items, signs, etc.) */}
      <InteractablesLayer
        interactables={interactables}
        camera={camera}
        tileSize={tileSize}
      />

      {/* Player */}
      <PlayerRenderer
        player={player}
        position={playerPosition}
        camera={camera}
        tileSize={tileSize}
      />

      {/* Debug overlay */}
      {debug && (
        <DebugOverlay
          player={player}
          camera={camera}
          map={map}
        />
      )}
    </Canvas>
  );
};

/**
 * Memoized version for performance
 */
export const MemoizedOverworldRenderer = React.memo(OverworldRenderer);

// ============================================================================
// Hooks
// ============================================================================

/**
 * Hook to calculate optimal tile size based on screen dimensions
 */
export function useOptimalTileSize(
  screenWidth: number,
  screenHeight: number,
  targetTilesVisible: number = 12
): number {
  return useMemo(() => {
    const minDimension = Math.min(screenWidth, screenHeight);
    return Math.floor(minDimension / targetTilesVisible);
  }, [screenWidth, screenHeight, targetTilesVisible]);
}

/**
 * Hook to get visible map bounds
 */
export function useVisibleBounds(
  camera: CameraState,
  viewWidth: number,
  viewHeight: number,
  tileSize: number
): { startX: number; startY: number; endX: number; endY: number } {
  return useMemo(() => ({
    startX: Math.floor(-camera.x / tileSize),
    startY: Math.floor(-camera.y / tileSize),
    endX: Math.ceil((-camera.x + viewWidth) / tileSize),
    endY: Math.ceil((-camera.y + viewHeight) / tileSize),
  }), [camera.x, camera.y, viewWidth, viewHeight, tileSize]);
}
