/**
 * GridSprites - Battle grid tile sprites using Skia primitives
 *
 * Isometric-style grid tiles for the MMBN battle system.
 * Supports different panel types and ownership (player/enemy).
 */

import React from "react";
import { Group, Rect, Path, Skia, LinearGradient, vec } from "@shopify/react-native-skia";
import { COLORS } from "./PlaceholderSprites";

// ============================================================================
// Types
// ============================================================================

export type PanelType =
  | "normal"
  | "cracked"
  | "broken"
  | "grass"
  | "ice"
  | "lava"
  | "poison"
  | "holy";

export type PanelOwner = "player" | "enemy";

interface GridTileProps {
  x: number;
  y: number;
  width: number;
  height: number;
  type: PanelType;
  owner: PanelOwner;
  highlighted?: boolean;
  crackLevel?: number; // 0-2 for cracked tiles
}

// ============================================================================
// Color Mappings
// ============================================================================

const PANEL_COLORS: Record<PanelType, { base: string; light: string; dark: string }> = {
  normal: {
    base: COLORS.panelNormal,
    light: "#80B0E0",
    dark: "#4070A0",
  },
  cracked: {
    base: COLORS.panelCracked,
    light: "#C0A080",
    dark: "#806040",
  },
  broken: {
    base: COLORS.panelBroken,
    light: "#404040",
    dark: "#101010",
  },
  grass: {
    base: COLORS.panelGrass,
    light: "#60C060",
    dark: "#208020",
  },
  ice: {
    base: COLORS.panelIce,
    light: "#C0F0FF",
    dark: "#60A0C0",
  },
  lava: {
    base: COLORS.panelLava,
    light: "#FF8040",
    dark: "#C04010",
  },
  poison: {
    base: COLORS.panelPoison,
    light: "#C060E0",
    dark: "#602080",
  },
  holy: {
    base: COLORS.panelHoly,
    light: "#FFFF C0",
    dark: "#C0A040",
  },
};

const OWNER_TINTS: Record<PanelOwner, { tint: string; border: string }> = {
  player: {
    tint: "rgba(64, 128, 255, 0.2)",
    border: COLORS.gridBlue,
  },
  enemy: {
    tint: "rgba(255, 64, 64, 0.2)",
    border: COLORS.gridRed,
  },
};

// ============================================================================
// Grid Tile Component
// ============================================================================

export const GridTile: React.FC<GridTileProps> = ({
  x,
  y,
  width,
  height,
  type,
  owner,
  highlighted = false,
  crackLevel = 0,
}) => {
  const colors = PANEL_COLORS[type];
  const ownerStyle = OWNER_TINTS[owner];

  // Isometric offset for 3D effect
  const depth = height * 0.3;

  return (
    <Group transform={[{ translateX: x }, { translateY: y }]}>
      {/* === TILE SIDE (3D depth) === */}
      {type !== "broken" && (
        <Rect
          x={0}
          y={height - depth}
          width={width}
          height={depth}
          color={colors.dark}
        />
      )}

      {/* === TILE TOP SURFACE === */}
      {type !== "broken" ? (
        <>
          {/* Main surface */}
          <Rect
            x={0}
            y={0}
            width={width}
            height={height - depth}
            color={colors.base}
          />

          {/* Surface gradient highlight */}
          <Rect
            x={2}
            y={2}
            width={width * 0.4}
            height={(height - depth) * 0.3}
            color={colors.light}
            opacity={0.5}
          />

          {/* Owner tint overlay */}
          <Rect
            x={0}
            y={0}
            width={width}
            height={height - depth}
            color={ownerStyle.tint}
          />

          {/* Border */}
          <Rect
            x={0}
            y={0}
            width={width}
            height={2}
            color={ownerStyle.border}
            opacity={0.8}
          />
          <Rect
            x={0}
            y={0}
            width={2}
            height={height - depth}
            color={ownerStyle.border}
            opacity={0.8}
          />
          <Rect
            x={width - 2}
            y={0}
            width={2}
            height={height - depth}
            color={ownerStyle.border}
            opacity={0.6}
          />
          <Rect
            x={0}
            y={height - depth - 2}
            width={width}
            height={2}
            color={ownerStyle.border}
            opacity={0.6}
          />
        </>
      ) : (
        <>
          {/* Broken tile - just a dark hole */}
          <Rect
            x={2}
            y={2}
            width={width - 4}
            height={height - 4}
            color={colors.base}
          />
          {/* Hole edge */}
          <Rect
            x={0}
            y={0}
            width={width}
            height={2}
            color="#000000"
            opacity={0.8}
          />
          <Rect
            x={0}
            y={0}
            width={2}
            height={height}
            color="#000000"
            opacity={0.8}
          />
        </>
      )}

      {/* === PANEL TYPE EFFECTS === */}
      {type === "cracked" && (
        <>
          {/* Crack lines */}
          <Rect
            x={width * 0.2}
            y={height * 0.3}
            width={width * 0.6}
            height={2}
            color="#000000"
            opacity={0.4}
          />
          <Rect
            x={width * 0.4}
            y={height * 0.2}
            width={2}
            height={height * 0.4}
            color="#000000"
            opacity={0.4}
          />
          {crackLevel >= 1 && (
            <Rect
              x={width * 0.1}
              y={height * 0.5}
              width={width * 0.3}
              height={2}
              color="#000000"
              opacity={0.5}
            />
          )}
          {crackLevel >= 2 && (
            <Rect
              x={width * 0.6}
              y={height * 0.4}
              width={width * 0.3}
              height={2}
              color="#000000"
              opacity={0.6}
            />
          )}
        </>
      )}

      {type === "grass" && (
        <>
          {/* Grass blades */}
          <Rect
            x={width * 0.2}
            y={2}
            width={3}
            height={8}
            color="#208020"
          />
          <Rect
            x={width * 0.5}
            y={4}
            width={3}
            height={6}
            color="#30A030"
          />
          <Rect
            x={width * 0.7}
            y={2}
            width={3}
            height={10}
            color="#208020"
          />
        </>
      )}

      {type === "ice" && (
        <>
          {/* Ice shine */}
          <Rect
            x={width * 0.1}
            y={height * 0.1}
            width={width * 0.2}
            height={4}
            color="#FFFFFF"
            opacity={0.8}
          />
          <Rect
            x={width * 0.6}
            y={height * 0.3}
            width={width * 0.15}
            height={3}
            color="#FFFFFF"
            opacity={0.6}
          />
        </>
      )}

      {type === "lava" && (
        <>
          {/* Lava bubbles */}
          <Rect
            x={width * 0.2}
            y={height * 0.3}
            width={6}
            height={6}
            color="#FFFF00"
            opacity={0.7}
          />
          <Rect
            x={width * 0.6}
            y={height * 0.5}
            width={4}
            height={4}
            color="#FF8000"
            opacity={0.8}
          />
        </>
      )}

      {type === "poison" && (
        <>
          {/* Poison bubbles */}
          <Rect
            x={width * 0.3}
            y={height * 0.2}
            width={5}
            height={5}
            color="#E080FF"
            opacity={0.6}
          />
          <Rect
            x={width * 0.6}
            y={height * 0.4}
            width={4}
            height={4}
            color="#C060E0"
            opacity={0.7}
          />
        </>
      )}

      {type === "holy" && (
        <>
          {/* Holy glow */}
          <Rect
            x={width * 0.1}
            y={height * 0.1}
            width={width * 0.8}
            height={(height - depth) * 0.8}
            color="#FFFFFF"
            opacity={0.3}
          />
          {/* Sparkles */}
          <Rect
            x={width * 0.2}
            y={height * 0.2}
            width={4}
            height={4}
            color="#FFFFFF"
            opacity={0.9}
          />
          <Rect
            x={width * 0.7}
            y={height * 0.4}
            width={3}
            height={3}
            color="#FFFFFF"
            opacity={0.8}
          />
        </>
      )}

      {/* === HIGHLIGHT EFFECT === */}
      {highlighted && (
        <Rect
          x={0}
          y={0}
          width={width}
          height={height - depth}
          color="#FFFFFF"
          opacity={0.3}
        />
      )}
    </Group>
  );
};

// ============================================================================
// Full Battle Grid Component
// ============================================================================

interface BattleGridProps {
  x: number;
  y: number;
  tileWidth: number;
  tileHeight: number;
  rows?: number;
  cols?: number;
  /** Grid state: 2D array of panel types */
  panels?: PanelType[][];
  /** Player position for highlighting */
  playerPos?: { row: number; col: number };
}

export const BattleGrid: React.FC<BattleGridProps> = ({
  x,
  y,
  tileWidth,
  tileHeight,
  rows = 3,
  cols = 6,
  panels,
  playerPos,
}) => {
  // Default panel layout if not provided
  const defaultPanels: PanelType[][] = Array(rows)
    .fill(null)
    .map(() => Array(cols).fill("normal"));

  const gridPanels = panels || defaultPanels;

  return (
    <Group transform={[{ translateX: x }, { translateY: y }]}>
      {gridPanels.map((row, rowIndex) =>
        row.map((panelType, colIndex) => {
          const tileX = colIndex * tileWidth;
          const tileY = rowIndex * tileHeight;
          const owner: PanelOwner = colIndex < 3 ? "player" : "enemy";
          const isHighlighted =
            playerPos?.row === rowIndex && playerPos?.col === colIndex;

          return (
            <GridTile
              key={`${rowIndex}-${colIndex}`}
              x={tileX}
              y={tileY}
              width={tileWidth}
              height={tileHeight}
              type={panelType}
              owner={owner}
              highlighted={isHighlighted}
            />
          );
        })
      )}
    </Group>
  );
};

// ============================================================================
// Grid Cursor (for selection)
// ============================================================================

interface GridCursorProps {
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
}

export const GridCursor: React.FC<GridCursorProps> = ({
  x,
  y,
  width,
  height,
  color = COLORS.megamanYellow,
}) => {
  return (
    <Group transform={[{ translateX: x }, { translateY: y }]}>
      {/* Animated cursor border */}
      <Rect x={0} y={0} width={width} height={4} color={color} />
      <Rect x={0} y={height - 4} width={width} height={4} color={color} />
      <Rect x={0} y={0} width={4} height={height} color={color} />
      <Rect x={width - 4} y={0} width={4} height={height} color={color} />

      {/* Corner accents */}
      <Rect x={0} y={0} width={8} height={8} color={color} />
      <Rect x={width - 8} y={0} width={8} height={8} color={color} />
      <Rect x={0} y={height - 8} width={8} height={8} color={color} />
      <Rect x={width - 8} y={height - 8} width={8} height={8} color={color} />
    </Group>
  );
};

export default {
  GridTile,
  BattleGrid,
  GridCursor,
};
