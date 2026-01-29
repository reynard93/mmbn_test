/**
 * EnemySprites - Procedural enemy sprites using Skia primitives
 *
 * Classic MMBN virus enemies drawn with pixel-art style.
 * - Mettaur: Yellow hard hat virus
 * - Canodumb: Green cannon turret
 * - Swordy: Cloaked swordsman
 */

import React from "react";
import { Group, Rect, Circle, Path, Skia } from "@shopify/react-native-skia";
import {
  COLORS,
  SpriteContainer,
  type SpriteProps,
} from "./PlaceholderSprites";

// ============================================================================
// Constants
// ============================================================================

const PIXEL = 2; // Each "pixel" is 2x2 actual pixels

// ============================================================================
// Mettaur Sprite (Yellow Hard Hat Virus)
// ============================================================================

interface MettaurSpriteProps extends SpriteProps {
  /** Whether the Mettaur is hiding under its helmet */
  hiding?: boolean;
}

export const MettaurSprite: React.FC<MettaurSpriteProps> = ({
  x,
  y,
  scale = 1,
  hiding = false,
}) => {
  return (
    <SpriteContainer x={x} y={y} width={32 * PIXEL} height={32 * PIXEL} scale={scale}>
      {/* === HELMET (always visible) === */}
      {/* Main helmet dome */}
      <Rect
        x={4 * PIXEL}
        y={0}
        width={24 * PIXEL}
        height={16 * PIXEL}
        color={COLORS.enemyYellow}
      />
      {/* Helmet top */}
      <Rect
        x={8 * PIXEL}
        y={-4 * PIXEL}
        width={16 * PIXEL}
        height={6 * PIXEL}
        color={COLORS.enemyYellow}
      />
      {/* Helmet brim */}
      <Rect
        x={2 * PIXEL}
        y={12 * PIXEL}
        width={28 * PIXEL}
        height={6 * PIXEL}
        color={COLORS.enemyYellow}
      />
      {/* Helmet cross emblem */}
      <Rect
        x={14 * PIXEL}
        y={2 * PIXEL}
        width={4 * PIXEL}
        height={10 * PIXEL}
        color={COLORS.enemyOrange}
      />
      <Rect
        x={10 * PIXEL}
        y={4 * PIXEL}
        width={12 * PIXEL}
        height={4 * PIXEL}
        color={COLORS.enemyOrange}
      />
      {/* Helmet highlight */}
      <Rect
        x={6 * PIXEL}
        y={2 * PIXEL}
        width={6 * PIXEL}
        height={4 * PIXEL}
        color="#FFFF80"
      />

      {!hiding && (
        <>
          {/* === BODY (visible when not hiding) === */}
          {/* Body */}
          <Rect
            x={8 * PIXEL}
            y={16 * PIXEL}
            width={16 * PIXEL}
            height={12 * PIXEL}
            color={COLORS.enemyYellow}
          />
          {/* Face area */}
          <Rect
            x={10 * PIXEL}
            y={18 * PIXEL}
            width={12 * PIXEL}
            height={8 * PIXEL}
            color="#FFFFFF"
          />
          {/* Eyes */}
          <Rect
            x={11 * PIXEL}
            y={20 * PIXEL}
            width={4 * PIXEL}
            height={4 * PIXEL}
            color="#000000"
          />
          <Rect
            x={17 * PIXEL}
            y={20 * PIXEL}
            width={4 * PIXEL}
            height={4 * PIXEL}
            color="#000000"
          />
          {/* Feet */}
          <Rect
            x={6 * PIXEL}
            y={26 * PIXEL}
            width={8 * PIXEL}
            height={6 * PIXEL}
            color={COLORS.enemyOrange}
          />
          <Rect
            x={18 * PIXEL}
            y={26 * PIXEL}
            width={8 * PIXEL}
            height={6 * PIXEL}
            color={COLORS.enemyOrange}
          />
        </>
      )}

      {hiding && (
        <>
          {/* Shadow under helmet when hiding */}
          <Rect
            x={6 * PIXEL}
            y={16 * PIXEL}
            width={20 * PIXEL}
            height={4 * PIXEL}
            color="#000000"
            opacity={0.4}
          />
        </>
      )}
    </SpriteContainer>
  );
};

// ============================================================================
// Canodumb Sprite (Green Cannon Turret)
// ============================================================================

interface CanodumbSpriteProps extends SpriteProps {
  /** Whether the cannon is charging */
  charging?: boolean;
}

export const CanodumbSprite: React.FC<CanodumbSpriteProps> = ({
  x,
  y,
  scale = 1,
  charging = false,
}) => {
  return (
    <SpriteContainer x={x} y={y} width={32 * PIXEL} height={32 * PIXEL} scale={scale}>
      {/* === BASE === */}
      {/* Base platform */}
      <Rect
        x={4 * PIXEL}
        y={24 * PIXEL}
        width={24 * PIXEL}
        height={8 * PIXEL}
        color={COLORS.enemyGreen}
      />
      {/* Base detail */}
      <Rect
        x={6 * PIXEL}
        y={26 * PIXEL}
        width={20 * PIXEL}
        height={4 * PIXEL}
        color="#208020"
      />

      {/* === TURRET BODY === */}
      {/* Main body */}
      <Rect
        x={8 * PIXEL}
        y={12 * PIXEL}
        width={16 * PIXEL}
        height={14 * PIXEL}
        color={COLORS.enemyGreen}
      />
      {/* Body highlight */}
      <Rect
        x={8 * PIXEL}
        y={12 * PIXEL}
        width={4 * PIXEL}
        height={4 * PIXEL}
        color="#60E060"
      />

      {/* === CANNON === */}
      {/* Cannon barrel */}
      <Rect
        x={0}
        y={14 * PIXEL}
        width={12 * PIXEL}
        height={8 * PIXEL}
        color="#404040"
      />
      {/* Cannon opening */}
      <Rect
        x={-2 * PIXEL}
        y={15 * PIXEL}
        width={4 * PIXEL}
        height={6 * PIXEL}
        color="#202020"
      />
      {/* Cannon ring */}
      <Rect
        x={8 * PIXEL}
        y={13 * PIXEL}
        width={4 * PIXEL}
        height={10 * PIXEL}
        color="#606060"
      />

      {/* === EYE === */}
      {/* Eye socket */}
      <Rect
        x={18 * PIXEL}
        y={14 * PIXEL}
        width={8 * PIXEL}
        height={8 * PIXEL}
        color="#202020"
      />
      {/* Eye */}
      <Rect
        x={20 * PIXEL}
        y={16 * PIXEL}
        width={4 * PIXEL}
        height={4 * PIXEL}
        color={charging ? COLORS.enemyRed : "#FF8080"}
      />

      {/* === CHARGING EFFECT === */}
      {charging && (
        <>
          {/* Charge glow at barrel */}
          <Circle
            cx={-2 * PIXEL}
            cy={18 * PIXEL}
            r={4 * PIXEL}
            color={COLORS.enemyYellow}
            opacity={0.8}
          />
          <Circle
            cx={-2 * PIXEL}
            cy={18 * PIXEL}
            r={6 * PIXEL}
            color={COLORS.enemyYellow}
            opacity={0.4}
          />
          {/* Eye glow */}
          <Circle
            cx={22 * PIXEL}
            cy={18 * PIXEL}
            r={6 * PIXEL}
            color={COLORS.enemyRed}
            opacity={0.3}
          />
        </>
      )}
    </SpriteContainer>
  );
};

// ============================================================================
// Swordy Sprite (Cloaked Swordsman)
// ============================================================================

interface SwordySpriteProps extends SpriteProps {
  /** Sword position for animation */
  swordRaised?: boolean;
}

export const SwordySprite: React.FC<SwordySpriteProps> = ({
  x,
  y,
  scale = 1,
  swordRaised = false,
}) => {
  return (
    <SpriteContainer x={x} y={y} width={32 * PIXEL} height={40 * PIXEL} scale={scale}>
      {/* === CLOAK === */}
      {/* Hood */}
      <Rect
        x={8 * PIXEL}
        y={0}
        width={16 * PIXEL}
        height={14 * PIXEL}
        color={COLORS.enemyRed}
      />
      {/* Hood top */}
      <Rect
        x={10 * PIXEL}
        y={-2 * PIXEL}
        width={12 * PIXEL}
        height={4 * PIXEL}
        color={COLORS.enemyRed}
      />
      {/* Hood shadow */}
      <Rect
        x={10 * PIXEL}
        y={6 * PIXEL}
        width={12 * PIXEL}
        height={6 * PIXEL}
        color={COLORS.enemyDarkRed}
      />

      {/* === FACE (in shadow) === */}
      {/* Eyes glowing in darkness */}
      <Rect
        x={12 * PIXEL}
        y={8 * PIXEL}
        width={3 * PIXEL}
        height={2 * PIXEL}
        color={COLORS.enemyYellow}
      />
      <Rect
        x={17 * PIXEL}
        y={8 * PIXEL}
        width={3 * PIXEL}
        height={2 * PIXEL}
        color={COLORS.enemyYellow}
      />

      {/* === BODY/CLOAK === */}
      {/* Main cloak body */}
      <Rect
        x={6 * PIXEL}
        y={12 * PIXEL}
        width={20 * PIXEL}
        height={22 * PIXEL}
        color={COLORS.enemyRed}
      />
      {/* Cloak inner shadow */}
      <Rect
        x={10 * PIXEL}
        y={14 * PIXEL}
        width={12 * PIXEL}
        height={18 * PIXEL}
        color={COLORS.enemyDarkRed}
      />
      {/* Cloak bottom tatter */}
      <Rect
        x={4 * PIXEL}
        y={32 * PIXEL}
        width={6 * PIXEL}
        height={4 * PIXEL}
        color={COLORS.enemyRed}
      />
      <Rect
        x={22 * PIXEL}
        y={32 * PIXEL}
        width={6 * PIXEL}
        height={4 * PIXEL}
        color={COLORS.enemyRed}
      />

      {/* === SWORD === */}
      {swordRaised ? (
        <>
          {/* Sword raised position */}
          {/* Handle */}
          <Rect
            x={26 * PIXEL}
            y={4 * PIXEL}
            width={4 * PIXEL}
            height={8 * PIXEL}
            color="#804000"
          />
          {/* Guard */}
          <Rect
            x={24 * PIXEL}
            y={2 * PIXEL}
            width={8 * PIXEL}
            height={3 * PIXEL}
            color="#FFD800"
          />
          {/* Blade */}
          <Rect
            x={26 * PIXEL}
            y={-12 * PIXEL}
            width={4 * PIXEL}
            height={16 * PIXEL}
            color="#C0C0C0"
          />
          {/* Blade edge highlight */}
          <Rect
            x={26 * PIXEL}
            y={-12 * PIXEL}
            width={2 * PIXEL}
            height={16 * PIXEL}
            color="#FFFFFF"
          />
          {/* Blade tip */}
          <Rect
            x={27 * PIXEL}
            y={-14 * PIXEL}
            width={2 * PIXEL}
            height={4 * PIXEL}
            color="#C0C0C0"
          />
        </>
      ) : (
        <>
          {/* Sword at side */}
          {/* Handle */}
          <Rect
            x={26 * PIXEL}
            y={16 * PIXEL}
            width={4 * PIXEL}
            height={8 * PIXEL}
            color="#804000"
          />
          {/* Guard */}
          <Rect
            x={24 * PIXEL}
            y={14 * PIXEL}
            width={8 * PIXEL}
            height={3 * PIXEL}
            color="#FFD800"
          />
          {/* Blade */}
          <Rect
            x={26 * PIXEL}
            y={22 * PIXEL}
            width={4 * PIXEL}
            height={16 * PIXEL}
            color="#C0C0C0"
          />
          {/* Blade edge highlight */}
          <Rect
            x={26 * PIXEL}
            y={22 * PIXEL}
            width={2 * PIXEL}
            height={16 * PIXEL}
            color="#FFFFFF"
          />
        </>
      )}

      {/* === FEET === */}
      <Rect
        x={8 * PIXEL}
        y={34 * PIXEL}
        width={6 * PIXEL}
        height={4 * PIXEL}
        color="#202020"
      />
      <Rect
        x={18 * PIXEL}
        y={34 * PIXEL}
        width={6 * PIXEL}
        height={4 * PIXEL}
        color="#202020"
      />
    </SpriteContainer>
  );
};

// ============================================================================
// Generic Enemy Shadow
// ============================================================================

interface EnemyShadowProps {
  x: number;
  y: number;
  width?: number;
  scale?: number;
}

export const EnemyShadow: React.FC<EnemyShadowProps> = ({
  x,
  y,
  width = 24,
  scale = 1,
}) => {
  return (
    <Group transform={[{ translateX: x }, { translateY: y }, { scale }]}>
      <Rect
        x={4 * PIXEL}
        y={0}
        width={width * PIXEL}
        height={4 * PIXEL}
        color="#000000"
        opacity={0.3}
      />
    </Group>
  );
};

export default {
  MettaurSprite,
  CanodumbSprite,
  SwordySprite,
  EnemyShadow,
};
