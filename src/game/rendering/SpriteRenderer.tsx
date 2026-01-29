/**
 * SpriteRenderer - Skia-based sprite rendering component
 *
 * Renders a single frame from a sprite atlas using @shopify/react-native-skia.
 * Supports flipping, opacity, tinting, and transformations.
 */

import React, { useMemo } from "react";
import {
  Image,
  Group,
  rect,
  ColorMatrix,
  Paint,
} from "@shopify/react-native-skia";
import type { SkImage, SkRect, Transforms3d } from "@shopify/react-native-skia";
import type { SpriteFrame } from "./SpriteAtlas";

// ============================================================================
// Types
// ============================================================================

export interface SpriteRendererProps {
  /** Skia image (sprite atlas) */
  image: SkImage | null;
  /** Frame to render from the atlas */
  frame: SpriteFrame;
  /** X position to render at */
  x: number;
  /** Y position to render at */
  y: number;
  /** Scale factor (default 1) */
  scale?: number;
  /** Flip sprite horizontally */
  flipX?: boolean;
  /** Flip sprite vertically */
  flipY?: boolean;
  /** Opacity (0-1, default 1) */
  opacity?: number;
  /** Tint color (hex string, e.g., "#ff0000") */
  tint?: string | null;
  /** Rotation in radians */
  rotation?: number;
  /** Whether to use anchor point for positioning */
  useAnchor?: boolean;
}

// ============================================================================
// Color Matrix Helpers
// ============================================================================

/**
 * Create a color matrix for tinting
 * Multiplies RGB by tint color while preserving alpha
 */
function createTintMatrix(hexColor: string): number[] {
  // Parse hex color
  const hex = hexColor.replace("#", "");
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  // Color matrix that multiplies RGB by tint
  // [R, 0, 0, 0, 0]
  // [0, G, 0, 0, 0]
  // [0, 0, B, 0, 0]
  // [0, 0, 0, 1, 0]
  return [
    r, 0, 0, 0, 0,
    0, g, 0, 0, 0,
    0, 0, b, 0, 0,
    0, 0, 0, 1, 0,
  ];
}

/**
 * Create a color matrix for opacity
 */
function createOpacityMatrix(opacity: number): number[] {
  return [
    1, 0, 0, 0, 0,
    0, 1, 0, 0, 0,
    0, 0, 1, 0, 0,
    0, 0, 0, opacity, 0,
  ];
}

// ============================================================================
// Transform Helpers
// ============================================================================

/**
 * Build transform array for sprite rendering
 * Each transform object must have exactly one property
 */
function buildSpriteTransform(
  x: number,
  y: number,
  width: number,
  height: number,
  flipX: boolean,
  flipY: boolean,
  rotation: number
): Transforms3d {
  const transforms: Transforms3d = [];

  // Move to position
  transforms.push({ translateX: x });
  transforms.push({ translateY: y });

  // Apply rotation around center if needed
  if (rotation !== 0) {
    transforms.push({ translateX: width / 2 });
    transforms.push({ translateY: height / 2 });
    transforms.push({ rotate: rotation });
    transforms.push({ translateX: -width / 2 });
    transforms.push({ translateY: -height / 2 });
  }

  // Apply flip transforms
  if (flipX || flipY) {
    transforms.push({ translateX: width / 2 });
    transforms.push({ translateY: height / 2 });
    if (flipX) {
      transforms.push({ scaleX: -1 });
    }
    if (flipY) {
      transforms.push({ scaleY: -1 });
    }
    transforms.push({ translateX: -width / 2 });
    transforms.push({ translateY: -height / 2 });
  }

  return transforms;
}

// ============================================================================
// SpriteRenderer Component
// ============================================================================

/**
 * Renders a single sprite frame from an atlas
 *
 * Usage:
 * ```tsx
 * <Canvas style={{ flex: 1 }}>
 *   <SpriteRenderer
 *     image={atlasImage}
 *     frame={{ x: 0, y: 0, width: 32, height: 32 }}
 *     x={100}
 *     y={100}
 *     flipX={true}
 *     opacity={0.8}
 *   />
 * </Canvas>
 * ```
 */
export const SpriteRenderer: React.FC<SpriteRendererProps> = ({
  image,
  frame,
  x,
  y,
  scale = 1,
  flipX = false,
  flipY = false,
  opacity = 1,
  tint = null,
  rotation = 0,
  useAnchor = true,
}) => {
  // Don't render if no image
  if (!image) {
    return null;
  }

  // Calculate source rectangle (portion of atlas to render)
  const srcRect: SkRect = useMemo(
    () => rect(frame.x, frame.y, frame.width, frame.height),
    [frame.x, frame.y, frame.width, frame.height]
  );

  // Calculate destination size
  const destWidth = frame.width * scale;
  const destHeight = frame.height * scale;

  // Calculate anchor offset
  const anchorX = useAnchor ? (frame.anchorX ?? 0.5) : 0;
  const anchorY = useAnchor ? (frame.anchorY ?? 0.5) : 0;
  const anchorOffsetX = destWidth * anchorX;
  const anchorOffsetY = destHeight * anchorY;

  // Calculate final position (accounting for anchor)
  const finalX = x - anchorOffsetX;
  const finalY = y - anchorOffsetY;

  // Calculate transform for flipping and rotation
  const transform = useMemo(
    () => buildSpriteTransform(finalX, finalY, destWidth, destHeight, flipX, flipY, rotation),
    [finalX, finalY, destWidth, destHeight, flipX, flipY, rotation]
  );

  // Determine if we need color effects
  const needsColorEffect = opacity < 1 || tint !== null;

  // Render with or without color effects
  if (needsColorEffect) {
    return (
      <Group transform={transform}>
        <Group>
          <Paint>
            {tint && <ColorMatrix matrix={createTintMatrix(tint)} />}
            {opacity < 1 && <ColorMatrix matrix={createOpacityMatrix(opacity)} />}
          </Paint>
          <Image
            image={image}
            rect={srcRect}
            x={0}
            y={0}
            width={destWidth}
            height={destHeight}
            fit="fill"
          />
        </Group>
      </Group>
    );
  }

  // Simple render without effects
  return (
    <Group transform={transform}>
      <Image
        image={image}
        rect={srcRect}
        x={0}
        y={0}
        width={destWidth}
        height={destHeight}
        fit="fill"
      />
    </Group>
  );
};

// ============================================================================
// Memoized Version
// ============================================================================

/**
 * Memoized sprite renderer for performance
 * Only re-renders when props actually change
 */
export const MemoizedSpriteRenderer = React.memo(SpriteRenderer, (prev, next) => {
  return (
    prev.image === next.image &&
    prev.frame.x === next.frame.x &&
    prev.frame.y === next.frame.y &&
    prev.frame.width === next.frame.width &&
    prev.frame.height === next.frame.height &&
    prev.x === next.x &&
    prev.y === next.y &&
    prev.scale === next.scale &&
    prev.flipX === next.flipX &&
    prev.flipY === next.flipY &&
    prev.opacity === next.opacity &&
    prev.tint === next.tint &&
    prev.rotation === next.rotation &&
    prev.useAnchor === next.useAnchor
  );
});

// ============================================================================
// Simple Sprite (No Atlas)
// ============================================================================

export interface SimpleSpriteProp {
  /** Skia image to render */
  image: SkImage | null;
  /** X position */
  x: number;
  /** Y position */
  y: number;
  /** Width (defaults to image width) */
  width?: number;
  /** Height (defaults to image height) */
  height?: number;
  /** Scale factor */
  scale?: number;
  /** Opacity (0-1) */
  opacity?: number;
  /** Flip horizontally */
  flipX?: boolean;
  /** Flip vertically */
  flipY?: boolean;
}

/**
 * Simple sprite renderer for full images (not from atlas)
 */
export const SimpleSprite: React.FC<SimpleSpriteProp> = ({
  image,
  x,
  y,
  width,
  height,
  scale = 1,
  opacity = 1,
  flipX = false,
  flipY = false,
}) => {
  if (!image) return null;

  const imgWidth = width ?? image.width();
  const imgHeight = height ?? image.height();
  const destWidth = imgWidth * scale;
  const destHeight = imgHeight * scale;

  const transform = useMemo(
    () => buildSpriteTransform(x, y, destWidth, destHeight, flipX, flipY, 0),
    [x, y, destWidth, destHeight, flipX, flipY]
  );

  if (opacity < 1) {
    return (
      <Group transform={transform}>
        <Group>
          <Paint>
            <ColorMatrix matrix={createOpacityMatrix(opacity)} />
          </Paint>
          <Image
            image={image}
            x={0}
            y={0}
            width={destWidth}
            height={destHeight}
            fit="fill"
          />
        </Group>
      </Group>
    );
  }

  return (
    <Group transform={transform}>
      <Image
        image={image}
        x={0}
        y={0}
        width={destWidth}
        height={destHeight}
        fit="fill"
      />
    </Group>
  );
};
