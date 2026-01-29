/**
 * PlaceholderSprites - Base colors and types for Skia-drawn placeholder sprites
 *
 * MMBN-inspired color palette and shared sprite utilities.
 * These procedural sprites serve as placeholders until real pixel art is added.
 */

import React from "react";
import { Canvas, Group } from "@shopify/react-native-skia";

// ============================================================================
// MMBN Color Palette
// ============================================================================

export const COLORS = {
  // MegaMan colors
  megamanBlue: "#00A0FF",
  megamanDarkBlue: "#0060C0",
  megamanLightBlue: "#60D0FF",
  megamanYellow: "#FFD800",
  megamanGreen: "#00E060",
  megamanSkin: "#FFD0A0",
  megamanWhite: "#FFFFFF",

  // Enemy colors
  enemyRed: "#FF4040",
  enemyDarkRed: "#C02020",
  enemyYellow: "#FFE000",
  enemyOrange: "#FF8000",
  enemyGreen: "#40C040",
  enemyPurple: "#A040FF",

  // Grid colors
  gridBlue: "#4080FF",
  gridBlueDark: "#2050A0",
  gridBlueLight: "#80B0FF",
  gridRed: "#FF4040",
  gridRedDark: "#A02020",
  gridRedLight: "#FF8080",

  // Panel type colors
  panelNormal: "#6090D0",
  panelCracked: "#A08060",
  panelBroken: "#302020",
  panelGrass: "#40A040",
  panelIce: "#A0E0FF",
  panelLava: "#FF6020",
  panelPoison: "#A040C0",
  panelHoly: "#FFE080",

  // UI colors
  uiBackground: "#0a0a14",
  uiPanel: "#1a1a2e",
  uiAccent: "#00D4FF",
  uiText: "#FFFFFF",
  uiTextDim: "#808090",
} as const;

// ============================================================================
// Sprite Types
// ============================================================================

export interface SpriteProps {
  x: number;
  y: number;
  scale?: number;
}

export interface AnimatedSpriteProps extends SpriteProps {
  animation?: string;
  frame?: number;
}

// ============================================================================
// Sprite Dimensions (GBA-scaled)
// ============================================================================

// GBA was 240x160, typical character sprites were 32x32 or 48x48
export const SPRITE_SIZES = {
  character: { width: 32, height: 48 },
  enemy: { width: 32, height: 32 },
  enemyLarge: { width: 48, height: 48 },
  tile: { width: 40, height: 24 }, // Isometric-ish tiles
} as const;

// ============================================================================
// Sprite Container Component
// ============================================================================

interface SpriteContainerProps {
  x: number;
  y: number;
  width: number;
  height: number;
  scale?: number;
  children: React.ReactNode;
}

/**
 * Container for positioning sprites on the canvas
 */
export const SpriteContainer: React.FC<SpriteContainerProps> = ({
  x,
  y,
  width,
  height,
  scale = 1,
  children,
}) => {
  return (
    <Group
      transform={[
        { translateX: x },
        { translateY: y },
        { scale: scale },
      ]}
    >
      {children}
    </Group>
  );
};

// ============================================================================
// Standalone Sprite Canvas (for testing/preview)
// ============================================================================

interface SpritePreviewProps {
  width: number;
  height: number;
  backgroundColor?: string;
  children: React.ReactNode;
}

/**
 * Standalone canvas for previewing individual sprites
 */
export const SpritePreview: React.FC<SpritePreviewProps> = ({
  width,
  height,
  backgroundColor = COLORS.uiBackground,
  children,
}) => {
  return (
    <Canvas style={{ width, height, backgroundColor }}>
      {children}
    </Canvas>
  );
};

// ============================================================================
// Pixel Drawing Utilities
// ============================================================================

/**
 * Convert pixel coordinates to actual coordinates based on pixel size
 */
export const pixelToCoord = (pixel: number, pixelSize: number = 2): number => {
  return pixel * pixelSize;
};

/**
 * Create a pixel rect specification
 */
export const pixel = (
  x: number,
  y: number,
  width: number = 1,
  height: number = 1,
  pixelSize: number = 2
) => ({
  x: x * pixelSize,
  y: y * pixelSize,
  width: width * pixelSize,
  height: height * pixelSize,
});
