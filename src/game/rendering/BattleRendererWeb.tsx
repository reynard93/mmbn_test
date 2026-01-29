/**
 * BattleRendererWeb - Web-compatible battle scene renderer using React Native Views
 * 
 * Fallback renderer for web platform where Skia/CanvasKit isn't available.
 * Uses standard React Native Views and StyleSheet for rendering.
 */

import React, { useMemo } from "react";
import { View, StyleSheet, Text } from "react-native";
import type { BattleGrid as BattleGridType } from "../battle/BattleGrid";
import type { World } from "../ecs/World";
import type { Entity } from "../ecs/Entity";
import { ComponentTypes } from "../ecs/types";
import type { PositionComponent } from "../ecs/components/PositionComponent";
import type { HealthComponent } from "../ecs/components/HealthComponent";
import type { Panel, PanelOwner } from "@/types/battle";
import type { PanelType } from "@/types/chip";

// ============================================================================
// Types
// ============================================================================

export interface BattleRendererWebProps {
  grid: BattleGridType;
  world: World;
  width: number;
  height: number;
  backgroundColor?: string;
}

// ============================================================================
// Constants
// ============================================================================

const GRID_COLS = 6;
const GRID_ROWS = 3;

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

const OWNER_COLORS: Record<PanelOwner, string> = {
  player: "rgba(100, 150, 255, 0.3)",
  enemy: "rgba(255, 100, 100, 0.3)",
};

// ============================================================================
// Panel Component
// ============================================================================

interface PanelViewProps {
  panel: Panel;
  size: number;
}

const PanelView: React.FC<PanelViewProps> = ({ panel, size }) => {
  const baseColor = PANEL_COLORS[panel.type] ?? PANEL_COLORS.Normal;
  const ownerColor = OWNER_COLORS[panel.owner];
  const isHole = panel.type === "Hole";
  const depth = size * 0.2;

  return (
    <View style={[styles.panel, { width: size, height: size }]}>
      {/* 3D depth effect */}
      {!isHole && (
        <View
          style={[
            styles.panelDepth,
            {
              backgroundColor: shadeColor(baseColor, -30),
              height: depth,
              top: size - depth - 2,
            },
          ]}
        />
      )}
      
      {/* Main panel surface */}
      <View
        style={[
          styles.panelSurface,
          {
            backgroundColor: isHole ? "#0a0a14" : baseColor,
            height: size - depth,
          },
        ]}
      >
        {/* Owner tint */}
        {!isHole && (
          <View
            style={[
              styles.panelOverlay,
              { backgroundColor: ownerColor },
            ]}
          />
        )}
        
        {/* Cracked effect */}
        {panel.crackLevel === 1 && (
          <View style={styles.crackOverlay}>
            <View style={styles.crackLine1} />
            <View style={styles.crackLine2} />
          </View>
        )}
        
        {/* Panel type effects */}
        {panel.type === "Grass" && (
          <View style={styles.grassBlades}>
            <View style={[styles.grassBlade, { left: "20%" }]} />
            <View style={[styles.grassBlade, { left: "50%", height: 8 }]} />
            <View style={[styles.grassBlade, { left: "75%" }]} />
          </View>
        )}
        
        {panel.type === "Lava" && (
          <View style={styles.lavaBubbles}>
            <View style={[styles.lavaBubble, { left: "25%", top: "30%" }]} />
            <View style={[styles.lavaBubble, { left: "60%", top: "50%", width: 6, height: 6 }]} />
          </View>
        )}
        
        {panel.type === "Ice" && (
          <View style={styles.iceShine}>
            <View style={[styles.iceSparkle, { left: "15%", top: "15%" }]} />
            <View style={[styles.iceSparkle, { left: "60%", top: "40%", width: 4 }]} />
          </View>
        )}
      </View>
      
      {/* Border */}
      <View
        style={[
          styles.panelBorder,
          {
            borderColor: panel.owner === "player" ? "#4080ff" : "#ff4040",
            height: size - depth,
          },
        ]}
      />
    </View>
  );
};

// ============================================================================
// Entity Sprite Component
// ============================================================================

interface EntitySpriteProps {
  entity: Entity;
  panelSize: number;
  gridOffsetX: number;
  gridOffsetY: number;
}

const EntitySprite: React.FC<EntitySpriteProps> = ({
  entity,
  panelSize,
  gridOffsetX,
  gridOffsetY,
}) => {
  const position = entity.getComponent<PositionComponent>(ComponentTypes.POSITION);
  const health = entity.getComponent<HealthComponent>(ComponentTypes.HEALTH);

  if (!position) return null;

  const x = gridOffsetX + position.gridX * panelSize;
  const y = gridOffsetY + position.gridY * panelSize;
  
  // Determine if this is an enemy (on right side of grid)
  const isEnemy = position.gridX >= 3;
  const spriteSize = panelSize * 0.7;
  const spriteOffset = (panelSize - spriteSize) / 2;

  return (
    <View
      style={[
        styles.entityContainer,
        {
          left: x + spriteOffset,
          top: y + spriteOffset - 8,
          width: spriteSize,
          height: spriteSize,
        },
      ]}
    >
      {/* Simple sprite placeholder */}
      {isEnemy ? (
        <View style={styles.enemySprite}>
          {/* Mettaur-like sprite */}
          <View style={styles.mettaurHelmet} />
          <View style={styles.mettaurBody}>
            <View style={styles.mettaurEye} />
            <View style={[styles.mettaurEye, { right: 4 }]} />
          </View>
        </View>
      ) : (
        <View style={styles.playerSprite}>
          {/* MegaMan-like sprite */}
          <View style={styles.megamanHead} />
          <View style={styles.megamanBody} />
          <View style={styles.megamanArm} />
        </View>
      )}
      
      {/* Health bar */}
      {health && (
        <View style={styles.healthBarContainer}>
          <View style={styles.healthBarBg}>
            <View
              style={[
                styles.healthBarFill,
                {
                  width: `${(health.current / health.max) * 100}%`,
                  backgroundColor: health.current > health.max * 0.5
                    ? "#22c55e"
                    : health.current > health.max * 0.25
                    ? "#eab308"
                    : "#ef4444",
                },
              ]}
            />
          </View>
        </View>
      )}
    </View>
  );
};

// ============================================================================
// Grid Component
// ============================================================================

interface GridViewProps {
  grid: BattleGridType;
  panelSize: number;
  offsetX: number;
  offsetY: number;
}

const GridView: React.FC<GridViewProps> = ({ grid, panelSize, offsetX, offsetY }) => {
  const panels = grid.getAllPanels();

  return (
    <View style={[styles.gridContainer, { left: offsetX, top: offsetY }]}>
      {panels.map((row, rowIndex) => (
        <View key={`row-${rowIndex}`} style={styles.gridRow}>
          {row.map((panel, colIndex) => (
            <PanelView
              key={`panel-${rowIndex}-${colIndex}`}
              panel={panel}
              size={panelSize}
            />
          ))}
        </View>
      ))}
    </View>
  );
};

// ============================================================================
// Main BattleRendererWeb Component
// ============================================================================

export const BattleRendererWeb: React.FC<BattleRendererWebProps> = ({
  grid,
  world,
  width,
  height,
  backgroundColor = "#1a1a2e",
}) => {
  // Calculate optimal panel size
  const { panelSize, offsetX, offsetY } = useMemo(() => {
    const availableWidth = width - 40;
    const availableHeight = height - 40;
    const maxPanelWidth = Math.floor(availableWidth / GRID_COLS);
    const maxPanelHeight = Math.floor(availableHeight / GRID_ROWS);
    const size = Math.min(maxPanelWidth, maxPanelHeight, 60);
    const gridWidth = GRID_COLS * size;
    const gridHeight = GRID_ROWS * size;
    return {
      panelSize: size,
      offsetX: (width - gridWidth) / 2,
      offsetY: (height - gridHeight) / 2,
    };
  }, [width, height]);

  // Get entities with position
  const entities = world.getEntitiesWith(ComponentTypes.POSITION);

  return (
    <View style={[styles.container, { width, height, backgroundColor }]}>
      {/* Background gradient effect */}
      <View style={styles.backgroundGradient} />
      
      {/* Battle Grid */}
      <GridView
        grid={grid}
        panelSize={panelSize}
        offsetX={offsetX}
        offsetY={offsetY}
      />
      
      {/* Entities */}
      {entities.map((entity) => (
        <EntitySprite
          key={entity.id}
          entity={entity}
          panelSize={panelSize}
          gridOffsetX={offsetX}
          gridOffsetY={offsetY}
        />
      ))}
    </View>
  );
};

// ============================================================================
// Helper Functions
// ============================================================================

function shadeColor(color: string, percent: number): string {
  const num = parseInt(color.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) + amt;
  const G = ((num >> 8) & 0x00ff) + amt;
  const B = (num & 0x0000ff) + amt;
  return `#${(
    0x1000000 +
    (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
    (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
    (B < 255 ? (B < 1 ? 0 : B) : 255)
  )
    .toString(16)
    .slice(1)}`;
}

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  container: {
    position: "relative",
    overflow: "hidden",
  },
  backgroundGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#0a0a14",
    opacity: 0.5,
  },
  gridContainer: {
    position: "absolute",
  },
  gridRow: {
    flexDirection: "row",
  },
  panel: {
    position: "relative",
    margin: 1,
  },
  panelDepth: {
    position: "absolute",
    left: 0,
    right: 0,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
  },
  panelSurface: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    borderRadius: 4,
    overflow: "hidden",
  },
  panelOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  panelBorder: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    borderWidth: 1,
    borderRadius: 4,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  crackOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  crackLine1: {
    position: "absolute",
    left: "20%",
    top: "30%",
    width: "60%",
    height: 2,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    transform: [{ rotate: "-15deg" }],
  },
  crackLine2: {
    position: "absolute",
    left: "40%",
    top: "20%",
    width: 2,
    height: "40%",
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  grassBlades: {
    ...StyleSheet.absoluteFillObject,
  },
  grassBlade: {
    position: "absolute",
    top: 2,
    width: 3,
    height: 10,
    backgroundColor: "#208020",
  },
  lavaBubbles: {
    ...StyleSheet.absoluteFillObject,
  },
  lavaBubble: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FFFF00",
    opacity: 0.7,
  },
  iceShine: {
    ...StyleSheet.absoluteFillObject,
  },
  iceSparkle: {
    position: "absolute",
    width: 6,
    height: 3,
    backgroundColor: "#FFFFFF",
    opacity: 0.8,
  },
  entityContainer: {
    position: "absolute",
    alignItems: "center",
  },
  enemySprite: {
    width: "100%",
    height: "100%",
    alignItems: "center",
  },
  mettaurHelmet: {
    width: "90%",
    height: "50%",
    backgroundColor: "#FFE000",
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderWidth: 2,
    borderColor: "#FF8000",
    borderBottomWidth: 0,
  },
  mettaurBody: {
    width: "70%",
    height: "35%",
    backgroundColor: "#FFE000",
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },
  mettaurEye: {
    width: 6,
    height: 6,
    backgroundColor: "#000",
    borderRadius: 3,
  },
  playerSprite: {
    width: "100%",
    height: "100%",
    alignItems: "center",
  },
  megamanHead: {
    width: "60%",
    height: "35%",
    backgroundColor: "#00A0FF",
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderWidth: 2,
    borderColor: "#0060C0",
    borderBottomWidth: 0,
  },
  megamanBody: {
    width: "50%",
    height: "40%",
    backgroundColor: "#00A0FF",
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    borderWidth: 2,
    borderColor: "#0060C0",
    borderTopWidth: 0,
  },
  megamanArm: {
    position: "absolute",
    right: 0,
    top: "35%",
    width: "30%",
    height: "25%",
    backgroundColor: "#00A0FF",
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#0060C0",
  },
  healthBarContainer: {
    position: "absolute",
    bottom: -10,
    width: "100%",
    alignItems: "center",
  },
  healthBarBg: {
    width: "80%",
    height: 4,
    backgroundColor: "#1a1a2e",
    borderRadius: 2,
    overflow: "hidden",
  },
  healthBarFill: {
    height: "100%",
    borderRadius: 2,
  },
});

export default BattleRendererWeb;
