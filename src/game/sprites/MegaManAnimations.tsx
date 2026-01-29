/**
 * MegaManAnimations - Full MegaMan.EXE sprite with all animations
 * 
 * Pixel art rendered using Skia primitives.
 * Character is ~20x24 pixels at base, rendered at 2x scale (40x48).
 */

import React, { useMemo } from 'react';
import { Group, Rect } from '@shopify/react-native-skia';
import { MMBN_PALETTE, getAnimationFrame } from './PixelArtSprites';

const P = MMBN_PALETTE;

// Color shortcuts for pixel definitions
const _ = 'transparent';  // Transparent
const B = P.megamanBlue;      // Blue armor
const C = P.megamanCyan;      // Cyan highlights
const D = P.megamanDarkBlue;  // Dark blue shadows
const Y = P.megamanYellow;    // Yellow accents
const W = P.megamanWhite;     // White
const K = P.megamanBlack;     // Black outline
const S = P.megamanSkin;      // Skin tone
const G = P.megamanGreen;     // Green visor

// ============================================================================
// MegaMan Pixel Art Frames
// ============================================================================

// Idle frame 1 (20x24 pixels)
const MEGAMAN_IDLE_1: string[][] = [
  [_,_,_,_,_,_,K,K,K,K,K,K,K,_,_,_,_,_,_,_],
  [_,_,_,_,K,K,B,B,B,B,B,B,B,K,K,_,_,_,_,_],
  [_,_,_,K,B,B,C,C,B,B,B,C,C,B,B,K,_,_,_,_],
  [_,_,K,B,B,C,C,C,C,B,C,C,C,C,B,B,K,_,_,_],
  [_,_,K,B,C,C,G,G,G,G,G,G,G,C,C,B,K,_,_,_],
  [_,_,K,B,C,G,G,K,G,G,G,K,G,G,C,B,K,_,_,_],
  [_,_,K,B,B,G,G,K,G,G,G,K,G,G,B,B,K,_,_,_],
  [_,_,_,K,B,B,S,S,S,S,S,S,S,B,B,K,_,_,_,_],
  [_,_,_,K,B,S,S,S,S,S,S,S,S,S,B,K,_,_,_,_],
  [_,_,_,_,K,S,S,S,K,K,K,S,S,S,K,_,_,_,_,_],
  [_,_,_,K,K,B,B,B,B,B,B,B,B,B,K,K,_,_,_,_],
  [_,_,K,B,B,B,C,B,B,B,B,B,C,B,B,B,K,_,_,_],
  [_,K,B,B,B,B,C,C,B,B,B,C,C,B,B,B,B,K,_,_],
  [_,K,B,B,Y,B,B,B,B,B,B,B,B,B,Y,B,B,K,_,_],
  [_,K,B,B,Y,Y,B,B,B,B,B,B,B,Y,Y,B,B,K,_,_],
  [_,_,K,B,B,Y,B,K,K,K,K,K,B,Y,B,B,K,_,_,_],
  [_,_,K,B,B,B,K,S,S,S,S,S,K,B,B,B,K,_,_,_],
  [_,_,_,K,B,K,S,S,S,S,S,S,S,K,B,K,_,_,_,_],
  [_,_,_,K,K,K,S,S,S,_,S,S,S,K,K,K,_,_,_,_],
  [_,_,K,B,B,B,K,K,K,_,K,K,K,B,B,B,K,_,_,_],
  [_,_,K,B,C,B,B,B,K,_,K,B,B,B,C,B,K,_,_,_],
  [_,_,K,B,C,C,B,B,K,_,K,B,B,C,C,B,K,_,_,_],
  [_,_,_,K,B,B,B,K,_,_,_,K,B,B,B,K,_,_,_,_],
  [_,_,_,_,K,K,K,_,_,_,_,_,K,K,K,_,_,_,_,_],
];

// Idle frame 2 (slight breathing animation)
const MEGAMAN_IDLE_2: string[][] = MEGAMAN_IDLE_1.map((row, i) => {
  // Shift body down by 1 pixel for frames 10-17
  if (i >= 10 && i <= 17) {
    return [...row]; // Same for now, can add subtle movement
  }
  return [...row];
});

// Battle stance (facing right)
const MEGAMAN_BATTLE_IDLE: string[][] = [
  [_,_,_,_,_,K,K,K,K,K,K,K,_,_,_,_,_,_,_,_],
  [_,_,_,_,K,B,B,B,B,B,B,B,K,K,_,_,_,_,_,_],
  [_,_,_,K,B,C,C,B,B,B,C,C,B,B,K,_,_,_,_,_],
  [_,_,K,B,C,C,C,C,B,C,C,C,C,B,B,K,_,_,_,_],
  [_,_,K,B,C,G,G,G,G,G,G,G,C,C,B,K,_,_,_,_],
  [_,_,K,B,G,G,K,G,G,G,K,G,G,C,B,K,_,_,_,_],
  [_,_,K,B,G,G,K,G,G,G,K,G,G,B,B,K,_,_,_,_],
  [_,_,_,K,B,S,S,S,S,S,S,S,B,B,K,_,_,_,_,_],
  [_,_,_,K,S,S,S,S,S,S,S,S,S,B,K,_,_,_,_,_],
  [_,_,_,_,K,S,S,K,K,K,S,S,S,K,_,_,_,_,_,_],
  [_,_,_,K,K,B,B,B,B,B,B,B,B,K,K,_,_,_,_,_],
  [_,_,K,B,B,C,B,B,B,B,B,C,B,B,B,K,_,_,_,_],
  [_,K,B,B,B,C,C,B,B,B,C,C,B,B,B,B,K,_,_,_],
  [_,K,B,Y,B,B,B,B,B,B,B,B,B,Y,B,B,K,K,K,K],
  [_,K,B,Y,Y,B,B,B,B,B,B,B,Y,Y,B,B,K,C,C,K],
  [_,_,K,B,Y,B,K,K,K,K,K,B,Y,B,B,B,K,C,C,K],
  [_,_,K,B,B,K,S,S,S,S,S,K,B,B,B,K,K,C,K,_],
  [_,_,_,K,K,S,S,S,S,S,S,S,K,B,K,_,K,K,_,_],
  [_,_,_,K,K,S,S,S,_,S,S,S,K,K,K,_,_,_,_,_],
  [_,_,K,B,B,K,K,K,_,K,K,K,B,B,B,K,_,_,_,_],
  [_,_,K,B,C,B,B,K,_,K,B,B,B,C,B,K,_,_,_,_],
  [_,_,K,B,C,C,B,K,_,K,B,B,C,C,B,K,_,_,_,_],
  [_,_,_,K,B,B,K,_,_,_,K,B,B,B,K,_,_,_,_,_],
  [_,_,_,_,K,K,_,_,_,_,_,K,K,K,_,_,_,_,_,_],
];

// Buster shot frame (arm extended)
const MEGAMAN_BUSTER: string[][] = [
  [_,_,_,_,_,K,K,K,K,K,K,K,_,_,_,_,_,_,_,_],
  [_,_,_,_,K,B,B,B,B,B,B,B,K,K,_,_,_,_,_,_],
  [_,_,_,K,B,C,C,B,B,B,C,C,B,B,K,_,_,_,_,_],
  [_,_,K,B,C,C,C,C,B,C,C,C,C,B,B,K,_,_,_,_],
  [_,_,K,B,C,G,G,G,G,G,G,G,C,C,B,K,_,_,_,_],
  [_,_,K,B,G,G,K,G,G,G,K,G,G,C,B,K,_,_,_,_],
  [_,_,K,B,G,G,K,G,G,G,K,G,G,B,B,K,_,_,_,_],
  [_,_,_,K,B,S,S,S,S,S,S,S,B,B,K,_,_,_,_,_],
  [_,_,_,K,S,S,S,S,S,S,S,S,S,B,K,_,_,_,_,_],
  [_,_,_,_,K,S,S,K,K,K,S,S,S,K,_,_,_,_,_,_],
  [_,_,_,K,K,B,B,B,B,B,B,B,B,K,K,K,K,K,K,K],
  [_,_,K,B,B,C,B,B,B,B,B,C,B,B,B,C,C,C,C,K],
  [_,K,B,B,B,C,C,B,B,B,C,C,B,B,B,C,Y,Y,C,K],
  [_,K,B,Y,B,B,B,B,B,B,B,B,B,Y,B,K,C,C,C,K],
  [_,K,B,Y,Y,B,B,B,B,B,B,B,Y,Y,B,K,K,K,K,_],
  [_,_,K,B,Y,B,K,K,K,K,K,B,Y,B,B,K,_,_,_,_],
  [_,_,K,B,B,K,S,S,S,S,S,K,B,B,B,K,_,_,_,_],
  [_,_,_,K,K,S,S,S,S,S,S,S,K,B,K,_,_,_,_,_],
  [_,_,_,K,K,S,S,S,_,S,S,S,K,K,K,_,_,_,_,_],
  [_,_,K,B,B,K,K,K,_,K,K,K,B,B,B,K,_,_,_,_],
  [_,_,K,B,C,B,B,K,_,K,B,B,B,C,B,K,_,_,_,_],
  [_,_,K,B,C,C,B,K,_,K,B,B,C,C,B,K,_,_,_,_],
  [_,_,_,K,B,B,K,_,_,_,K,B,B,B,K,_,_,_,_,_],
  [_,_,_,_,K,K,_,_,_,_,_,K,K,K,_,_,_,_,_,_],
];

// Hurt frame
const MEGAMAN_HURT: string[][] = MEGAMAN_IDLE_1.map(row => [...row]);

// ============================================================================
// Animation Sets
// ============================================================================

export const MEGAMAN_FRAMES = {
  idle: [MEGAMAN_IDLE_1, MEGAMAN_IDLE_2],
  battle_idle: [MEGAMAN_BATTLE_IDLE],
  buster: [MEGAMAN_BUSTER],
  hurt: [MEGAMAN_HURT],
};

// ============================================================================
// MegaMan Component
// ============================================================================

interface MegaManSpriteProps {
  x: number;
  y: number;
  animation: 'idle' | 'battle_idle' | 'buster' | 'hurt';
  elapsedTime: number;
  scale?: number;
  flipX?: boolean;
  opacity?: number;
}

export const MegaManSprite: React.FC<MegaManSpriteProps> = ({
  x,
  y,
  animation,
  elapsedTime,
  scale = 2,
  flipX = false,
  opacity = 1,
}) => {
  const frames = MEGAMAN_FRAMES[animation] || MEGAMAN_FRAMES.idle;
  const frameDurations: Record<string, number> = {
    idle: 500,
    battle_idle: 400,
    buster: 100,
    hurt: 200,
  };
  
  const frameIndex = getAnimationFrame(
    frames.length,
    frameDurations[animation] || 400,
    elapsedTime,
    animation === 'idle' || animation === 'battle_idle'
  );
  
  const currentFrame = frames[frameIndex] ?? frames[0] ?? [];
  
  const rects = useMemo(() => {
    const result: Array<{ px: number; py: number; color: string }> = [];
    if (!currentFrame || currentFrame.length === 0) return result;
    
    const height = currentFrame.length;
    const width = currentFrame[0]?.length ?? 0;
    
    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        const actualCol = flipX ? width - 1 - col : col;
        const color = currentFrame[row]?.[actualCol];
        if (color && color !== 'transparent') {
          result.push({ px: col, py: row, color });
        }
      }
    }
    
    return result;
  }, [currentFrame, flipX]);
  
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

export default MegaManSprite;
