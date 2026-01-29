/**
 * PixelSprite - Unified pixel art sprite renderer
 * 
 * Renders sprites from 2D pixel arrays using Skia.
 * Supports animation, flipping, and scaling.
 */

import React, { useMemo } from 'react';
import { Group, Rect } from '@shopify/react-native-skia';

// ============================================================================
// Types
// ============================================================================

export interface PixelSpriteProps {
  /** Screen X position */
  x: number;
  /** Screen Y position */
  y: number;
  /** 2D array of color strings (or 'transparent'/'_' for empty) */
  pixels: string[][];
  /** Scale factor (default 2 = each pixel is 2x2 screen pixels) */
  scale?: number;
  /** Flip horizontally */
  flipX?: boolean;
  /** Flip vertically */
  flipY?: boolean;
  /** Opacity 0-1 */
  opacity?: number;
  /** Flash color overlay (for damage effects) */
  flashColor?: string;
  /** Flash intensity 0-1 */
  flashIntensity?: number;
}

// ============================================================================
// Component
// ============================================================================

export const PixelSprite: React.FC<PixelSpriteProps> = ({
  x,
  y,
  pixels,
  scale = 2,
  flipX = false,
  flipY = false,
  opacity = 1,
  flashColor,
  flashIntensity = 0,
}) => {
  // Pre-compute pixel rectangles
  const rects = useMemo(() => {
    const result: Array<{
      px: number;
      py: number;
      color: string;
    }> = [];

    const height = pixels.length;
    const width = pixels[0]?.length ?? 0;

    for (let row = 0; row < height; row++) {
      const actualRow = flipY ? height - 1 - row : row;
      for (let col = 0; col < width; col++) {
        const actualCol = flipX ? width - 1 - col : col;
        const color = pixels[actualRow]?.[actualCol];
        
        // Skip transparent pixels
        if (color && color !== 'transparent' && color !== '_' && color !== ' ') {
          result.push({
            px: col,
            py: row,
            color,
          });
        }
      }
    }

    return result;
  }, [pixels, flipX, flipY]);

  // If flash effect, we need to blend colors
  const processedRects = useMemo(() => {
    if (!flashColor || flashIntensity <= 0) {
      return rects;
    }

    return rects.map((rect) => ({
      ...rect,
      // Simple flash: replace color if intensity is high
      color: flashIntensity > 0.5 ? flashColor : rect.color,
    }));
  }, [rects, flashColor, flashIntensity]);

  return (
    <Group transform={[{ translateX: x }, { translateY: y }]} opacity={opacity}>
      {processedRects.map((rect, i) => (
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
// Animated Sprite Component
// ============================================================================

export interface AnimatedPixelSpriteProps extends Omit<PixelSpriteProps, 'pixels'> {
  /** Array of animation frames (pixel arrays) */
  frames: string[][][];
  /** Current frame index */
  frameIndex: number;
}

export const AnimatedPixelSprite: React.FC<AnimatedPixelSpriteProps> = ({
  frames,
  frameIndex,
  ...props
}) => {
  const currentFrame = frames[frameIndex % frames.length];
  
  if (!currentFrame) {
    return null;
  }

  return <PixelSprite {...props} pixels={currentFrame} />;
};

// ============================================================================
// Animation Hook
// ============================================================================

import { useState, useEffect, useRef } from 'react';

export interface UseAnimationOptions {
  /** Total number of frames */
  frameCount: number;
  /** Duration per frame in ms */
  frameDuration: number;
  /** Whether to loop */
  loop?: boolean;
  /** Whether animation is playing */
  playing?: boolean;
  /** Callback when animation completes (non-looping only) */
  onComplete?: () => void;
}

export function usePixelAnimation({
  frameCount,
  frameDuration,
  loop = true,
  playing = true,
  onComplete,
}: UseAnimationOptions): number {
  const [frameIndex, setFrameIndex] = useState(0);
  const lastTimeRef = useRef(0);
  const completedRef = useRef(false);

  useEffect(() => {
    if (!playing || frameCount <= 1) {
      return;
    }

    completedRef.current = false;
    let animationId: number;

    const animate = (time: number) => {
      if (lastTimeRef.current === 0) {
        lastTimeRef.current = time;
      }

      const elapsed = time - lastTimeRef.current;

      if (elapsed >= frameDuration) {
        lastTimeRef.current = time;
        
        setFrameIndex((prev) => {
          const next = prev + 1;
          
          if (next >= frameCount) {
            if (loop) {
              return 0;
            } else {
              if (!completedRef.current) {
                completedRef.current = true;
                onComplete?.();
              }
              return frameCount - 1;
            }
          }
          
          return next;
        });
      }

      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [frameCount, frameDuration, loop, playing, onComplete]);

  // Reset when playing state changes
  useEffect(() => {
    if (playing) {
      setFrameIndex(0);
      lastTimeRef.current = 0;
      completedRef.current = false;
    }
  }, [playing]);

  return frameIndex;
}

// ============================================================================
// Convenience Components
// ============================================================================

import {
  MEGAMAN_ANIMATIONS,
  type MegaManAnimationType,
} from '../../assets/sprites/megamanPixels';

import {
  METTAUR_ANIMATIONS,
  CANODUMB_ANIMATIONS,
  SWORDY_ANIMATIONS,
  type MettaurAnimationType,
  type CanodumbAnimationType,
  type SwordyAnimationType,
} from '../../assets/sprites/enemyPixels';

import {
  EFFECT_ANIMATIONS,
  type EffectAnimationType,
} from '../../assets/sprites/effectPixels';

// Animation timing config
const ANIMATION_TIMING: Record<string, number> = {
  // MegaMan
  idle: 400,
  buster: 100,
  hurt: 200,
  sword: 80,
  // Enemies
  attack: 120,
  hide: 1000,
  charge: 150,
  // Effects
  explosion: 60,
  slash: 50,
  shockwave: 80,
  heal: 150,
};

export interface MegaManPixelSpriteProps {
  x: number;
  y: number;
  animation: MegaManAnimationType;
  scale?: number;
  flipX?: boolean;
  playing?: boolean;
  flashColor?: string;
  flashIntensity?: number;
  onAnimationComplete?: () => void;
}

export const MegaManPixelSprite: React.FC<MegaManPixelSpriteProps> = ({
  x,
  y,
  animation,
  scale = 2,
  flipX = false,
  playing = true,
  flashColor,
  flashIntensity,
  onAnimationComplete,
}) => {
  const frames = MEGAMAN_ANIMATIONS[animation];
  const frameIndex = usePixelAnimation({
    frameCount: frames.length,
    frameDuration: ANIMATION_TIMING[animation] || 150,
    loop: animation === 'idle',
    playing,
    onComplete: onAnimationComplete,
  });

  return (
    <AnimatedPixelSprite
      x={x}
      y={y}
      frames={[...frames] as string[][][]}
      frameIndex={frameIndex}
      scale={scale}
      flipX={flipX}
      flashColor={flashColor}
      flashIntensity={flashIntensity}
    />
  );
};

export interface EnemyPixelSpriteProps {
  x: number;
  y: number;
  enemyType: 'mettaur' | 'canodumb' | 'swordy';
  animation: string;
  scale?: number;
  flipX?: boolean;
  playing?: boolean;
  flashColor?: string;
  flashIntensity?: number;
  onAnimationComplete?: () => void;
}

export const EnemyPixelSprite: React.FC<EnemyPixelSpriteProps> = ({
  x,
  y,
  enemyType,
  animation,
  scale = 2,
  flipX = false,
  playing = true,
  flashColor,
  flashIntensity,
  onAnimationComplete,
}) => {
  const getFrames = (): string[][][] => {
    if (enemyType === 'mettaur') {
      const anim = (METTAUR_ANIMATIONS as Record<string, readonly string[][][]>)[animation];
      return [...(anim || METTAUR_ANIMATIONS.idle)];
    } else if (enemyType === 'canodumb') {
      const anim = (CANODUMB_ANIMATIONS as Record<string, readonly string[][][]>)[animation];
      return [...(anim || CANODUMB_ANIMATIONS.idle)];
    } else {
      const anim = (SWORDY_ANIMATIONS as Record<string, readonly string[][][]>)[animation];
      return [...(anim || SWORDY_ANIMATIONS.idle)];
    }
  };

  const frames = getFrames();
  
  const frameIndex = usePixelAnimation({
    frameCount: frames.length,
    frameDuration: ANIMATION_TIMING[animation] || 200,
    loop: animation === 'idle',
    playing,
    onComplete: onAnimationComplete,
  });

  return (
    <AnimatedPixelSprite
      x={x}
      y={y}
      frames={frames}
      frameIndex={frameIndex}
      scale={scale}
      flipX={flipX}
      flashColor={flashColor}
      flashIntensity={flashIntensity}
    />
  );
};

export interface EffectPixelSpriteProps {
  x: number;
  y: number;
  effect: EffectAnimationType;
  scale?: number;
  flipX?: boolean;
  playing?: boolean;
  loop?: boolean;
  onComplete?: () => void;
}

export const EffectPixelSprite: React.FC<EffectPixelSpriteProps> = ({
  x,
  y,
  effect,
  scale = 2,
  flipX = false,
  playing = true,
  loop = false,
  onComplete,
}) => {
  const effectFrames = EFFECT_ANIMATIONS[effect];
  const frames = [...effectFrames] as string[][][];
  
  const frameIndex = usePixelAnimation({
    frameCount: frames.length,
    frameDuration: ANIMATION_TIMING[effect] || 60,
    loop,
    playing,
    onComplete,
  });

  return (
    <AnimatedPixelSprite
      x={x}
      y={y}
      frames={frames}
      frameIndex={frameIndex}
      scale={scale}
      flipX={flipX}
    />
  );
};

export default PixelSprite;
