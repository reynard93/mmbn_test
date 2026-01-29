/**
 * MegaManSprite - Procedural MegaMan.EXE sprite using Skia primitives
 *
 * A pixel-art style character drawn with Skia Rect/Path primitives.
 * Dimensions: ~32x48 pixels (scaled by pixelSize)
 */

import React from "react";
import { Group, Rect, Circle, Path, Skia } from "@shopify/react-native-skia";
import {
  COLORS,
  SpriteContainer,
  type AnimatedSpriteProps,
} from "./PlaceholderSprites";

// ============================================================================
// Types
// ============================================================================

interface MegaManSpriteProps extends AnimatedSpriteProps {
  /** Current animation state */
  animation?: "idle" | "walk" | "attack" | "hurt" | "buster";
  /** Whether facing left (default faces right) */
  facingLeft?: boolean;
}

// ============================================================================
// Constants
// ============================================================================

const PIXEL = 2; // Each "pixel" is 2x2 actual pixels

// ============================================================================
// MegaMan Sprite Component
// ============================================================================

export const MegaManSprite: React.FC<MegaManSpriteProps> = ({
  x,
  y,
  scale = 1,
  animation = "idle",
  facingLeft = false,
}) => {
  // Flip transform for facing direction
  const flipX = facingLeft ? -1 : 1;
  const offsetX = facingLeft ? 32 * PIXEL : 0;

  return (
    <SpriteContainer x={x} y={y} width={32 * PIXEL} height={48 * PIXEL} scale={scale}>
      <Group transform={[{ translateX: offsetX }, { scaleX: flipX }]}>
        {/* === HELMET === */}
        {/* Main helmet dome */}
        <Rect
          x={8 * PIXEL}
          y={0}
          width={16 * PIXEL}
          height={12 * PIXEL}
          color={COLORS.megamanBlue}
        />
        {/* Helmet top curve */}
        <Rect
          x={10 * PIXEL}
          y={-2 * PIXEL}
          width={12 * PIXEL}
          height={4 * PIXEL}
          color={COLORS.megamanBlue}
        />
        {/* Helmet ear pieces */}
        <Rect
          x={4 * PIXEL}
          y={4 * PIXEL}
          width={6 * PIXEL}
          height={8 * PIXEL}
          color={COLORS.megamanBlue}
        />
        <Rect
          x={22 * PIXEL}
          y={4 * PIXEL}
          width={6 * PIXEL}
          height={8 * PIXEL}
          color={COLORS.megamanBlue}
        />
        {/* Helmet gem (forehead) */}
        <Rect
          x={13 * PIXEL}
          y={2 * PIXEL}
          width={6 * PIXEL}
          height={4 * PIXEL}
          color={COLORS.megamanYellow}
        />
        {/* Helmet highlight */}
        <Rect
          x={10 * PIXEL}
          y={0}
          width={4 * PIXEL}
          height={2 * PIXEL}
          color={COLORS.megamanLightBlue}
        />

        {/* === FACE === */}
        {/* Face base */}
        <Rect
          x={10 * PIXEL}
          y={8 * PIXEL}
          width={12 * PIXEL}
          height={10 * PIXEL}
          color={COLORS.megamanSkin}
        />
        {/* Eyes */}
        <Rect
          x={12 * PIXEL}
          y={10 * PIXEL}
          width={3 * PIXEL}
          height={4 * PIXEL}
          color={COLORS.megamanGreen}
        />
        <Rect
          x={17 * PIXEL}
          y={10 * PIXEL}
          width={3 * PIXEL}
          height={4 * PIXEL}
          color={COLORS.megamanGreen}
        />
        {/* Eye highlights */}
        <Rect
          x={12 * PIXEL}
          y={10 * PIXEL}
          width={2 * PIXEL}
          height={2 * PIXEL}
          color={COLORS.megamanWhite}
        />
        <Rect
          x={17 * PIXEL}
          y={10 * PIXEL}
          width={2 * PIXEL}
          height={2 * PIXEL}
          color={COLORS.megamanWhite}
        />

        {/* === BODY === */}
        {/* Torso */}
        <Rect
          x={8 * PIXEL}
          y={18 * PIXEL}
          width={16 * PIXEL}
          height={14 * PIXEL}
          color={COLORS.megamanBlue}
        />
        {/* Chest emblem */}
        <Rect
          x={12 * PIXEL}
          y={20 * PIXEL}
          width={8 * PIXEL}
          height={6 * PIXEL}
          color={COLORS.megamanDarkBlue}
        />
        <Rect
          x={14 * PIXEL}
          y={21 * PIXEL}
          width={4 * PIXEL}
          height={4 * PIXEL}
          color={COLORS.megamanYellow}
        />
        {/* Body highlight */}
        <Rect
          x={8 * PIXEL}
          y={18 * PIXEL}
          width={4 * PIXEL}
          height={2 * PIXEL}
          color={COLORS.megamanLightBlue}
        />

        {/* === ARMS === */}
        {/* Left arm (buster arm) */}
        <Rect
          x={0}
          y={20 * PIXEL}
          width={8 * PIXEL}
          height={10 * PIXEL}
          color={COLORS.megamanBlue}
        />
        {/* Buster cannon */}
        <Rect
          x={-2 * PIXEL}
          y={22 * PIXEL}
          width={6 * PIXEL}
          height={6 * PIXEL}
          color={COLORS.megamanDarkBlue}
        />
        {/* Buster opening */}
        <Rect
          x={-4 * PIXEL}
          y={23 * PIXEL}
          width={4 * PIXEL}
          height={4 * PIXEL}
          color={COLORS.megamanYellow}
        />

        {/* Right arm */}
        <Rect
          x={24 * PIXEL}
          y={20 * PIXEL}
          width={8 * PIXEL}
          height={10 * PIXEL}
          color={COLORS.megamanBlue}
        />
        {/* Right hand */}
        <Rect
          x={26 * PIXEL}
          y={28 * PIXEL}
          width={4 * PIXEL}
          height={4 * PIXEL}
          color={COLORS.megamanSkin}
        />

        {/* === LEGS === */}
        {/* Left leg */}
        <Rect
          x={8 * PIXEL}
          y={32 * PIXEL}
          width={7 * PIXEL}
          height={12 * PIXEL}
          color={COLORS.megamanBlue}
        />
        {/* Left boot */}
        <Rect
          x={6 * PIXEL}
          y={40 * PIXEL}
          width={10 * PIXEL}
          height={6 * PIXEL}
          color={COLORS.megamanDarkBlue}
        />

        {/* Right leg */}
        <Rect
          x={17 * PIXEL}
          y={32 * PIXEL}
          width={7 * PIXEL}
          height={12 * PIXEL}
          color={COLORS.megamanBlue}
        />
        {/* Right boot */}
        <Rect
          x={16 * PIXEL}
          y={40 * PIXEL}
          width={10 * PIXEL}
          height={6 * PIXEL}
          color={COLORS.megamanDarkBlue}
        />

        {/* === ANIMATION EFFECTS === */}
        {animation === "buster" && (
          <>
            {/* Buster charge glow */}
            <Circle
              cx={-4 * PIXEL}
              cy={25 * PIXEL}
              r={4 * PIXEL}
              color={COLORS.megamanYellow}
              opacity={0.8}
            />
            <Circle
              cx={-4 * PIXEL}
              cy={25 * PIXEL}
              r={6 * PIXEL}
              color={COLORS.megamanYellow}
              opacity={0.4}
            />
          </>
        )}

        {animation === "hurt" && (
          <>
            {/* Damage flash overlay */}
            <Rect
              x={0}
              y={0}
              width={32 * PIXEL}
              height={48 * PIXEL}
              color={COLORS.enemyRed}
              opacity={0.3}
            />
          </>
        )}
      </Group>
    </SpriteContainer>
  );
};

// ============================================================================
// MegaMan Shadow (for ground effect)
// ============================================================================

interface MegaManShadowProps {
  x: number;
  y: number;
  scale?: number;
}

export const MegaManShadow: React.FC<MegaManShadowProps> = ({
  x,
  y,
  scale = 1,
}) => {
  return (
    <Group transform={[{ translateX: x }, { translateY: y }, { scale }]}>
      {/* Elliptical shadow */}
      <Rect
        x={4 * PIXEL}
        y={0}
        width={24 * PIXEL}
        height={6 * PIXEL}
        color="#000000"
        opacity={0.3}
      />
    </Group>
  );
};

export default MegaManSprite;
