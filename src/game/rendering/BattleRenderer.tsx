/**
 * BattleRenderer - Main battle scene renderer using Skia Canvas
 *
 * Renders the complete battle scene including:
 * - Background layer
 * - Grid panels (6x3 colored tiles)
 * - Entities (players, enemies) with sprites
 * - Effects layer (attacks, explosions)
 * - UI overlay layer
 */

import React, { useMemo, useCallback } from "react";
import {
  Canvas,
  Rect,
  Group,
  RoundedRect,
  LinearGradient,
  vec,
  Text,
} from "@shopify/react-native-skia";
import type { SkFont } from "@shopify/react-native-skia";
import type { BattleGrid } from "../battle/BattleGrid";
import type { World } from "../ecs/World";
import type { Entity } from "../ecs/Entity";
import { ComponentTypes } from "../ecs/types";
import type { PositionComponent } from "../ecs/components/PositionComponent";
import type { SpriteComponent } from "../ecs/components/SpriteComponent";
import type { HealthComponent } from "../ecs/components/HealthComponent";
import { SpriteRenderer } from "./SpriteRenderer";
import type { SpriteAtlasManager } from "./SpriteAtlas";
import type { Panel, PanelOwner } from "@/types/battle";
import type { PanelType } from "@/types/chip";

// ============================================================================
// Types
// ============================================================================

export interface BattleRendererProps {
  /** Battle grid data */
  grid: BattleGrid;
  /** ECS World containing entities */
  world: World;
  /** Canvas width in pixels */
  width: number;
  /** Canvas height in pixels */
  height: number;
  /** Sprite atlas manager */
  atlasManager: SpriteAtlasManager;
  /** Optional background color */
  backgroundColor?: string;
  /** Grid offset X (for centering) */
  gridOffsetX?: number;
  /** Grid offset Y (for centering) */
  gridOffsetY?: number;
  /** Panel size in pixels */
  panelSize?: number;
  /** Whether to show debug info */
  debug?: boolean;
  /** Font for debug text */
  debugFont?: SkFont | null;
}

export interface RenderLayer {
  zIndex: number;
  render: () => React.ReactNode;
}

// ============================================================================
// Constants
// ============================================================================

/** Default panel size in pixels */
const DEFAULT_PANEL_SIZE = 40;

/** Grid dimensions */
const GRID_COLS = 6;
const GRID_ROWS = 3;

/** Panel colors by type */
const PANEL_COLORS: Record<PanelType, string> = {
  Normal: "#4a90d9",
  Cracked: "#8b7355",
  Hole: "#1a1a2e",
  Ice: "#87ceeb",
  Grass: "#228b22",
  Lava: "#ff4500",
  Holy: "#ffd700",
  Swamp: "#556b2f",
  Metal: "#708090",
  Sand: "#c2b280",
  Water: "#1e90ff",
  Magnet: "#9932cc",
  Arrow: "#4a90d9",
  Crater: "#0a0a14",
};

/** Panel colors by owner (tint overlay) */
const OWNER_TINTS: Record<PanelOwner, string> = {
  player: "#ff6b6b33", // Red tint for player side
  enemy: "#6b6bff33",  // Blue tint for enemy side
};

// ============================================================================
// Panel Renderer
// ============================================================================

interface PanelRendererProps {
  panel: Panel;
  x: number;
  y: number;
  size: number;
}

/**
 * Renders a single grid panel
 */
const PanelRenderer: React.FC<PanelRendererProps> = ({
  panel,
  x,
  y,
  size,
}) => {
  const baseColor = PANEL_COLORS[panel.type] ?? PANEL_COLORS.Normal;
  const ownerTint = OWNER_TINTS[panel.owner];
  const borderRadius = 4;
  const padding = 2;

  // Cracked panels have a darker appearance
  const isCracked = panel.crackLevel === 1;
  const isHole = panel.type === "Hole";

  return (
    <Group>
      {/* Panel base */}
      <RoundedRect
        x={x + padding}
        y={y + padding}
        width={size - padding * 2}
        height={size - padding * 2}
        r={borderRadius}
        color={isHole ? "#0a0a14" : baseColor}
      />

      {/* Owner tint overlay */}
      {!isHole && (
        <RoundedRect
          x={x + padding}
          y={y + padding}
          width={size - padding * 2}
          height={size - padding * 2}
          r={borderRadius}
          color={ownerTint}
        />
      )}

      {/* Cracked overlay */}
      {isCracked && (
        <RoundedRect
          x={x + padding}
          y={y + padding}
          width={size - padding * 2}
          height={size - padding * 2}
          r={borderRadius}
          color="#00000044"
        />
      )}

      {/* Panel border */}
      <RoundedRect
        x={x + padding}
        y={y + padding}
        width={size - padding * 2}
        height={size - padding * 2}
        r={borderRadius}
        color="#ffffff22"
        style="stroke"
        strokeWidth={1}
      />
    </Group>
  );
};

// ============================================================================
// Grid Renderer
// ============================================================================

interface GridRendererProps {
  grid: BattleGrid;
  offsetX: number;
  offsetY: number;
  panelSize: number;
}

/**
 * Renders the complete 6x3 battle grid
 */
const GridRenderer: React.FC<GridRendererProps> = ({
  grid,
  offsetX,
  offsetY,
  panelSize,
}) => {
  const panels = grid.getAllPanels();

  return (
    <Group>
      {panels.map((row, rowIndex) =>
        row.map((panel, colIndex) => (
            <PanelRenderer
              key={`panel-${rowIndex}-${colIndex}`}
              panel={panel}
              x={offsetX + colIndex * panelSize}
              y={offsetY + rowIndex * panelSize}
              size={panelSize}
            />
        ))
      )}
    </Group>
  );
};

// ============================================================================
// Entity Renderer
// ============================================================================

interface EntityRendererProps {
  entity: Entity;
  atlasManager: SpriteAtlasManager;
  gridOffsetX: number;
  gridOffsetY: number;
  panelSize: number;
}

/**
 * Renders a single entity with its sprite
 */
const EntityRenderer: React.FC<EntityRendererProps> = ({
  entity,
  atlasManager,
  gridOffsetX,
  gridOffsetY,
  panelSize,
}) => {
  // Get required components
  const position = entity.getComponent<PositionComponent>(ComponentTypes.POSITION);
  const sprite = entity.getComponent<SpriteComponent>(ComponentTypes.SPRITE);

  if (!position || !sprite) {
    return null;
  }

  // Calculate pixel position from grid position
  const pixelX = gridOffsetX + position.gridX * panelSize + panelSize / 2;
  const pixelY = gridOffsetY + position.gridY * panelSize + panelSize / 2;

  // Get sprite image and frame
  const image = atlasManager.getImage(sprite.spriteKey);
  const frame = atlasManager.getFrame(sprite.spriteKey, sprite.animation, sprite.frameIndex);

  if (!image || !frame) {
    // Render placeholder if sprite not loaded
    return (
      <Rect
        x={pixelX - 16}
        y={pixelY - 16}
        width={32}
        height={32}
        color="#ff00ff88"
      />
    );
  }

  return (
    <SpriteRenderer
      image={image}
      frame={frame}
      x={pixelX}
      y={pixelY}
      flipX={sprite.flipX}
      flipY={sprite.flipY}
      opacity={sprite.opacity}
      tint={sprite.tint}
    />
  );
};

// ============================================================================
// Entities Layer
// ============================================================================

interface EntitiesLayerProps {
  world: World;
  atlasManager: SpriteAtlasManager;
  gridOffsetX: number;
  gridOffsetY: number;
  panelSize: number;
}

/**
 * Renders all entities sorted by z-index
 */
const EntitiesLayer: React.FC<EntitiesLayerProps> = ({
  world,
  atlasManager,
  gridOffsetX,
  gridOffsetY,
  panelSize,
}) => {
  // Get all entities with position and sprite components
  const entities = world.getEntitiesWith(ComponentTypes.POSITION, ComponentTypes.SPRITE);

  // Sort by z-index (from sprite component)
  const sortedEntities = useMemo(() => {
    return [...entities].sort((a, b) => {
      const spriteA = a.getComponent<SpriteComponent>(ComponentTypes.SPRITE);
      const spriteB = b.getComponent<SpriteComponent>(ComponentTypes.SPRITE);
      return (spriteA?.zIndex ?? 0) - (spriteB?.zIndex ?? 0);
    });
  }, [entities]);

  return (
    <Group>
      {sortedEntities.map((entity) => (
        <EntityRenderer
          key={entity.id}
          entity={entity}
          atlasManager={atlasManager}
          gridOffsetX={gridOffsetX}
          gridOffsetY={gridOffsetY}
          panelSize={panelSize}
        />
      ))}
    </Group>
  );
};

// ============================================================================
// Health Bar Renderer
// ============================================================================

interface HealthBarProps {
  entity: Entity;
  gridOffsetX: number;
  gridOffsetY: number;
  panelSize: number;
}

/**
 * Renders a health bar above an entity
 */
const HealthBarRenderer: React.FC<HealthBarProps> = ({
  entity,
  gridOffsetX,
  gridOffsetY,
  panelSize,
}) => {
  const position = entity.getComponent<PositionComponent>(ComponentTypes.POSITION);
  const health = entity.getComponent<HealthComponent>(ComponentTypes.HEALTH);

  if (!position || !health) {
    return null;
  }

  const barWidth = 32;
  const barHeight = 4;
  const pixelX = gridOffsetX + position.gridX * panelSize + panelSize / 2 - barWidth / 2;
  const pixelY = gridOffsetY + position.gridY * panelSize - 8;

  const healthPercent = Math.max(0, Math.min(1, health.current / health.max));
  const fillWidth = barWidth * healthPercent;

  // Color based on health percentage
  const healthColor = healthPercent > 0.5 ? "#22c55e" : healthPercent > 0.25 ? "#eab308" : "#ef4444";

  return (
    <Group>
      {/* Background */}
      <Rect
        x={pixelX}
        y={pixelY}
        width={barWidth}
        height={barHeight}
        color="#1a1a2e"
      />
      {/* Fill */}
      <Rect
        x={pixelX}
        y={pixelY}
        width={fillWidth}
        height={barHeight}
        color={healthColor}
      />
      {/* Border */}
      <Rect
        x={pixelX}
        y={pixelY}
        width={barWidth}
        height={barHeight}
        color="#ffffff44"
        style="stroke"
        strokeWidth={1}
      />
    </Group>
  );
};

// ============================================================================
// Health Bars Layer
// ============================================================================

interface HealthBarsLayerProps {
  world: World;
  gridOffsetX: number;
  gridOffsetY: number;
  panelSize: number;
}

/**
 * Renders health bars for all entities with health
 */
const HealthBarsLayer: React.FC<HealthBarsLayerProps> = ({
  world,
  gridOffsetX,
  gridOffsetY,
  panelSize,
}) => {
  const entities = world.getEntitiesWith(ComponentTypes.POSITION, ComponentTypes.HEALTH);

  return (
    <Group>
      {entities.map((entity) => (
        <HealthBarRenderer
          key={`health-${entity.id}`}
          entity={entity}
          gridOffsetX={gridOffsetX}
          gridOffsetY={gridOffsetY}
          panelSize={panelSize}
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
  color?: string;
}

/**
 * Renders the battle background
 */
const BackgroundLayer: React.FC<BackgroundLayerProps> = ({
  width,
  height,
  color = "#1a1a2e",
}) => {
  return (
    <Group>
      <Rect x={0} y={0} width={width} height={height}>
        <LinearGradient
          start={vec(0, 0)}
          end={vec(0, height)}
          colors={[color, "#0a0a14"]}
        />
      </Rect>
    </Group>
  );
};

// ============================================================================
// BattleRenderer Component
// ============================================================================

/**
 * Main battle scene renderer
 *
 * Renders the complete battle scene with layered rendering:
 * 1. Background
 * 2. Grid panels
 * 3. Entities (sorted by z-index)
 * 4. Effects
 * 5. UI (health bars, etc.)
 *
 * Usage:
 * ```tsx
 * <BattleRenderer
 *   grid={battleGrid}
 *   world={ecsWorld}
 *   width={screenWidth}
 *   height={screenHeight}
 *   atlasManager={spriteAtlasManager}
 * />
 * ```
 */
export const BattleRenderer: React.FC<BattleRendererProps> = ({
  grid,
  world,
  width,
  height,
  atlasManager,
  backgroundColor = "#1a1a2e",
  gridOffsetX,
  gridOffsetY,
  panelSize = DEFAULT_PANEL_SIZE,
  debug = false,
  debugFont = null,
}) => {
  // Calculate grid offset to center it
  const gridWidth = GRID_COLS * panelSize;
  const gridHeight = GRID_ROWS * panelSize;

  const calculatedOffsetX = gridOffsetX ?? (width - gridWidth) / 2;
  const calculatedOffsetY = gridOffsetY ?? (height - gridHeight) / 2;

  return (
    <Canvas style={{ width, height }}>
      {/* Layer 1: Background */}
      <BackgroundLayer
        width={width}
        height={height}
        color={backgroundColor}
      />

      {/* Layer 2: Grid */}
      <GridRenderer
        grid={grid}
        offsetX={calculatedOffsetX}
        offsetY={calculatedOffsetY}
        panelSize={panelSize}
      />

      {/* Layer 3: Entities */}
      <EntitiesLayer
        world={world}
        atlasManager={atlasManager}
        gridOffsetX={calculatedOffsetX}
        gridOffsetY={calculatedOffsetY}
        panelSize={panelSize}
      />

      {/* Layer 4: Effects (placeholder for future) */}
      {/* <EffectsLayer ... /> */}

      {/* Layer 5: UI (health bars) */}
      <HealthBarsLayer
        world={world}
        gridOffsetX={calculatedOffsetX}
        gridOffsetY={calculatedOffsetY}
        panelSize={panelSize}
      />

      {/* Debug overlay */}
      {debug && debugFont && (
        <Group>
          <Text
            x={10}
            y={20}
            text={`Entities: ${world.getEntityCount()}`}
            font={debugFont}
            color="#ffffff"
          />
          <Text
            x={10}
            y={40}
            text={`Grid: ${GRID_COLS}x${GRID_ROWS}`}
            font={debugFont}
            color="#ffffff"
          />
        </Group>
      )}
    </Canvas>
  );
};

// ============================================================================
// Memoized Version
// ============================================================================

/**
 * Memoized battle renderer for performance
 */
export const MemoizedBattleRenderer = React.memo(BattleRenderer);

// ============================================================================
// Hooks
// ============================================================================

/**
 * Hook to calculate optimal panel size based on screen dimensions
 */
export function useOptimalPanelSize(
  screenWidth: number,
  screenHeight: number,
  padding: number = 20
): { panelSize: number; offsetX: number; offsetY: number } {
  return useMemo(() => {
    const availableWidth = screenWidth - padding * 2;
    const availableHeight = screenHeight - padding * 2;

    // Calculate max panel size that fits
    const maxPanelWidth = Math.floor(availableWidth / GRID_COLS);
    const maxPanelHeight = Math.floor(availableHeight / GRID_ROWS);
    const panelSize = Math.min(maxPanelWidth, maxPanelHeight);

    // Calculate centered offset
    const gridWidth = GRID_COLS * panelSize;
    const gridHeight = GRID_ROWS * panelSize;
    const offsetX = (screenWidth - gridWidth) / 2;
    const offsetY = (screenHeight - gridHeight) / 2;

    return { panelSize, offsetX, offsetY };
  }, [screenWidth, screenHeight, padding]);
}

/**
 * Hook to get grid position from screen coordinates
 */
export function useGridPositionFromScreen(
  offsetX: number,
  offsetY: number,
  panelSize: number
) {
  return useCallback(
    (screenX: number, screenY: number): { x: number; y: number } | null => {
      const gridX = Math.floor((screenX - offsetX) / panelSize);
      const gridY = Math.floor((screenY - offsetY) / panelSize);

      if (gridX >= 0 && gridX < GRID_COLS && gridY >= 0 && gridY < GRID_ROWS) {
        return { x: gridX, y: gridY };
      }
      return null;
    },
    [offsetX, offsetY, panelSize]
  );
}
