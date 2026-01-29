/**
 * PixelArtSprites - Skia-based pixel art rendering components
 * 
 * Creates authentic GBA-style pixel art using Skia primitives.
 * Each "pixel" is a small Rect rendered at the target scale.
 */

import React, { useMemo } from 'react';
import { Rect, Group, Paint, Color } from '@shopify/react-native-skia';

// ============================================================================
// MMBN Color Palette
// ============================================================================

export const MMBN_PALETTE = {
  // MegaMan colors
  megamanBlue: '#0080FF',
  megamanCyan: '#00D8FF',
  megamanDarkBlue: '#0040A0',
  megamanYellow: '#FFD800',
  megamanWhite: '#FFFFFF',
  megamanBlack: '#000040',
  megamanSkin: '#FFD0A0',
  megamanGreen: '#00FF80', // For eyes/visor
  
  // Enemy colors
  mettaurYellow: '#FFE000',
  mettaurOrange: '#FF8000',
  mettaurBrown: '#804000',
  
  canodumbGreen: '#00C000',
  canodumbDarkGreen: '#006000',
  canodumbGray: '#808080',
  
  swordyPurple: '#8000FF',
  swordyRed: '#FF0040',
  swordyBlack: '#200020',
  
  // Effect colors
  effectYellow: '#FFFF00',
  effectOrange: '#FF8000',
  effectRed: '#FF0000',
  effectWhite: '#FFFFFF',
  effectCyan: '#00FFFF',
  effectPink: '#FF80FF',
  
  // UI colors
  hpGreen: '#00FF00',
  hpYellow: '#FFFF00',
  hpRed: '#FF0000',
  
  // Transparent
  transparent: '#00000000',
} as const;

// Shorthand
const P = MMBN_PALETTE;

// ============================================================================
// Pixel Art Components
// ============================================================================

interface PixelRectProps {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  pixelSize?: number;
}

/**
 * Render a single "pixel" as a rectangle
 */
export const PixelRect: React.FC<PixelRectProps> = ({
  x,
  y,
  width,
  height,
  color,
  pixelSize = 1,
}) => {
  if (color === P.transparent || color === 'transparent') return null;
  
  return (
    <Rect
      x={x * pixelSize}
      y={y * pixelSize}
      width={width * pixelSize}
      height={height * pixelSize}
      color={color}
    />
  );
};

interface PixelCharacterProps {
  x: number;
  y: number;
  /** 2D array of color codes (rows of pixels) */
  pixels: string[][];
  scale?: number;
  flipX?: boolean;
  flipY?: boolean;
  opacity?: number;
}

/**
 * Render a character from a 2D pixel array
 */
export const PixelCharacter: React.FC<PixelCharacterProps> = ({
  x,
  y,
  pixels,
  scale = 2,
  flipX = false,
  flipY = false,
  opacity = 1,
}) => {
  const rects = useMemo(() => {
    const result: Array<{ px: number; py: number; color: string }> = [];
    
    const height = pixels.length;
    const width = pixels[0]?.length ?? 0;
    
    for (let row = 0; row < height; row++) {
      const actualRow = flipY ? height - 1 - row : row;
      for (let col = 0; col < width; col++) {
        const actualCol = flipX ? width - 1 - col : col;
        const color = pixels[actualRow]?.[actualCol];
        if (color && color !== '_' && color !== ' ') {
          result.push({ px: col, py: row, color });
        }
      }
    }
    
    return result;
  }, [pixels, flipX, flipY]);
  
  return (
    <Group transform={[{ translateX: x }, { translateY: y }]} opacity={opacity}>
      {rects.map((rect, i) => (
        <Rect
          key={i}
          x={rect.px * scale}
          y={rect.py * scale}
          width={scale}
          height={scale}
          color={rect.color}
        />
      ))}
    </Group>
  );
};

// ============================================================================
// Pre-defined Pixel Art Shapes
// ============================================================================

/**
 * Simple square (for projectiles, particles)
 */
export const PixelSquare: React.FC<{
  x: number;
  y: number;
  size: number;
  color: string;
  scale?: number;
}> = ({ x, y, size, color, scale = 2 }) => (
  <Rect
    x={x}
    y={y}
    width={size * scale}
    height={size * scale}
    color={color}
  />
);

/**
 * Outlined rectangle (for UI elements)
 */
export const PixelBox: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  fillColor: string;
  borderColor: string;
  borderWidth?: number;
  scale?: number;
}> = ({ x, y, width, height, fillColor, borderColor, borderWidth = 1, scale = 2 }) => {
  const scaledBorder = borderWidth * scale;
  
  return (
    <Group>
      {/* Border */}
      <Rect
        x={x}
        y={y}
        width={width * scale}
        height={height * scale}
        color={borderColor}
      />
      {/* Fill */}
      <Rect
        x={x + scaledBorder}
        y={y + scaledBorder}
        width={(width - borderWidth * 2) * scale}
        height={(height - borderWidth * 2) * scale}
        color={fillColor}
      />
    </Group>
  );
};

/**
 * Health bar
 */
export const PixelHealthBar: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  current: number;
  max: number;
  scale?: number;
}> = ({ x, y, width, height, current, max, scale = 2 }) => {
  const percentage = Math.max(0, Math.min(1, current / max));
  const fillWidth = Math.floor(width * percentage);
  
  // Color based on health
  let fillColor = P.hpGreen;
  if (percentage < 0.25) fillColor = P.hpRed;
  else if (percentage < 0.5) fillColor = P.hpYellow;
  
  return (
    <Group>
      {/* Background */}
      <Rect
        x={x}
        y={y}
        width={width * scale}
        height={height * scale}
        color="#202020"
      />
      {/* Border */}
      <Rect x={x} y={y} width={width * scale} height={scale} color="#FFFFFF" />
      <Rect x={x} y={y + (height - 1) * scale} width={width * scale} height={scale} color="#FFFFFF" />
      <Rect x={x} y={y} width={scale} height={height * scale} color="#FFFFFF" />
      <Rect x={x + (width - 1) * scale} y={y} width={scale} height={height * scale} color="#FFFFFF" />
      {/* Fill */}
      {fillWidth > 0 && (
        <Rect
          x={x + scale}
          y={y + scale}
          width={(fillWidth - 2) * scale}
          height={(height - 2) * scale}
          color={fillColor}
        />
      )}
    </Group>
  );
};

// ============================================================================
// Animation Helper
// ============================================================================

/**
 * Get current frame index for an animation
 */
export function getAnimationFrame(
  totalFrames: number,
  frameDuration: number,
  elapsedTime: number,
  loop: boolean = true
): number {
  const totalDuration = totalFrames * frameDuration;
  
  if (loop) {
    const loopedTime = elapsedTime % totalDuration;
    return Math.floor(loopedTime / frameDuration);
  } else {
    if (elapsedTime >= totalDuration) {
      return totalFrames - 1;
    }
    return Math.floor(elapsedTime / frameDuration);
  }
}

/**
 * Check if animation has completed (for non-looping animations)
 */
export function isAnimationComplete(
  totalFrames: number,
  frameDuration: number,
  elapsedTime: number
): boolean {
  return elapsedTime >= totalFrames * frameDuration;
}

export default {
  MMBN_PALETTE,
  PixelRect,
  PixelCharacter,
  PixelSquare,
  PixelBox,
  PixelHealthBar,
  getAnimationFrame,
  isAnimationComplete,
};
