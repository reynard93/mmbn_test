/**
 * EffectSprites - Chip effect visual sprites
 * 
 * Includes sword slashes, explosions, projectiles, and other battle effects.
 */

import React, { useMemo } from 'react';
import { Group, Rect, Circle, Path, Skia } from '@shopify/react-native-skia';
import { MMBN_PALETTE, getAnimationFrame } from './PixelArtSprites';

const P = MMBN_PALETTE;

// ============================================================================
// Sword Slash Effect
// ============================================================================

interface SwordSlashProps {
  x: number;
  y: number;
  frame: number; // 0-3
  scale?: number;
  color?: string;
}

export const SwordSlash: React.FC<SwordSlashProps> = ({
  x,
  y,
  frame,
  scale = 2,
  color = P.effectWhite,
}) => {
  const slashWidth = 48;
  const slashHeight = 32;
  
  // Different slash arc shapes for each frame
  const getSlashPath = (f: number) => {
    const path = Skia.Path.Make();
    const w = slashWidth * scale;
    const h = slashHeight * scale;
    
    switch (f) {
      case 0: // Start of slash
        path.moveTo(w * 0.2, h * 0.1);
        path.quadTo(w * 0.5, h * 0.3, w * 0.8, h * 0.5);
        path.lineTo(w * 0.7, h * 0.6);
        path.quadTo(w * 0.4, h * 0.4, w * 0.1, h * 0.2);
        path.close();
        break;
      case 1: // Mid slash
        path.moveTo(w * 0.1, h * 0.2);
        path.quadTo(w * 0.5, h * 0.4, w * 0.9, h * 0.5);
        path.lineTo(w * 0.85, h * 0.65);
        path.quadTo(w * 0.45, h * 0.55, w * 0.05, h * 0.35);
        path.close();
        break;
      case 2: // Full slash
        path.moveTo(w * 0.05, h * 0.3);
        path.quadTo(w * 0.5, h * 0.5, w * 0.95, h * 0.5);
        path.lineTo(w * 0.9, h * 0.7);
        path.quadTo(w * 0.45, h * 0.7, w * 0.0, h * 0.5);
        path.close();
        break;
      case 3: // Fade out
        path.moveTo(w * 0.1, h * 0.4);
        path.quadTo(w * 0.5, h * 0.55, w * 0.9, h * 0.55);
        path.lineTo(w * 0.85, h * 0.65);
        path.quadTo(w * 0.45, h * 0.65, w * 0.05, h * 0.5);
        path.close();
        break;
    }
    
    return path;
  };
  
  const opacity = frame === 3 ? 0.5 : 1;
  
  return (
    <Group transform={[{ translateX: x }, { translateY: y }]} opacity={opacity}>
      <Path path={getSlashPath(frame)} color={color} />
      {/* Inner glow */}
      <Path path={getSlashPath(frame)} color={P.effectCyan} style="stroke" strokeWidth={2} />
    </Group>
  );
};

// ============================================================================
// Explosion Effect
// ============================================================================

interface ExplosionProps {
  x: number;
  y: number;
  frame: number; // 0-5
  scale?: number;
}

export const Explosion: React.FC<ExplosionProps> = ({
  x,
  y,
  frame,
  scale = 2,
}) => {
  const sizes = [8, 16, 24, 32, 28, 20]; // Size per frame
  const colors = [
    P.effectWhite,
    P.effectYellow,
    P.effectOrange,
    P.effectRed,
    P.effectOrange,
    '#804000',
  ];
  
  const size = (sizes[frame] || 24) * scale;
  const color = colors[frame] || P.effectOrange;
  const opacity = frame >= 4 ? 1 - (frame - 3) * 0.3 : 1;
  
  // Jagged explosion shape using multiple rects
  const rects = useMemo(() => {
    const result: Array<{ x: number; y: number; w: number; h: number }> = [];
    const centerX = size / 2;
    const centerY = size / 2;
    
    // Core
    result.push({ x: centerX - size * 0.25, y: centerY - size * 0.25, w: size * 0.5, h: size * 0.5 });
    
    // Spikes
    if (frame >= 1) {
      result.push({ x: centerX - size * 0.1, y: 0, w: size * 0.2, h: size * 0.4 }); // Top
      result.push({ x: centerX - size * 0.1, y: size * 0.6, w: size * 0.2, h: size * 0.4 }); // Bottom
      result.push({ x: 0, y: centerY - size * 0.1, w: size * 0.4, h: size * 0.2 }); // Left
      result.push({ x: size * 0.6, y: centerY - size * 0.1, w: size * 0.4, h: size * 0.2 }); // Right
    }
    
    // Diagonal spikes
    if (frame >= 2 && frame <= 4) {
      const diagSize = size * 0.15;
      result.push({ x: size * 0.15, y: size * 0.15, w: diagSize, h: diagSize });
      result.push({ x: size * 0.7, y: size * 0.15, w: diagSize, h: diagSize });
      result.push({ x: size * 0.15, y: size * 0.7, w: diagSize, h: diagSize });
      result.push({ x: size * 0.7, y: size * 0.7, w: diagSize, h: diagSize });
    }
    
    return result;
  }, [frame, size]);
  
  return (
    <Group transform={[{ translateX: x - size / 2 }, { translateY: y - size / 2 }]} opacity={opacity}>
      {rects.map((rect, i) => (
        <Rect key={i} x={rect.x} y={rect.y} width={rect.w} height={rect.h} color={color} />
      ))}
    </Group>
  );
};

// ============================================================================
// Cannon Projectile
// ============================================================================

interface CannonProjectileProps {
  x: number;
  y: number;
  scale?: number;
}

export const CannonProjectile: React.FC<CannonProjectileProps> = ({
  x,
  y,
  scale = 2,
}) => {
  const width = 16 * scale;
  const height = 8 * scale;
  
  return (
    <Group transform={[{ translateX: x }, { translateY: y - height / 2 }]}>
      {/* Main body */}
      <Rect x={0} y={height * 0.25} width={width * 0.8} height={height * 0.5} color={P.effectYellow} />
      {/* Tip */}
      <Rect x={width * 0.8} y={height * 0.35} width={width * 0.2} height={height * 0.3} color={P.effectWhite} />
      {/* Trail */}
      <Rect x={-width * 0.3} y={height * 0.35} width={width * 0.3} height={height * 0.3} color={P.effectOrange} opacity={0.5} />
    </Group>
  );
};

// ============================================================================
// Buster Shot
// ============================================================================

interface BusterShotProps {
  x: number;
  y: number;
  chargeLevel: 0 | 1 | 2 | 3;
  scale?: number;
}

export const BusterShot: React.FC<BusterShotProps> = ({
  x,
  y,
  chargeLevel,
  scale = 2,
}) => {
  const sizes = [4, 8, 12, 16]; // Size based on charge
  const colors = [P.megamanCyan, P.effectCyan, P.effectYellow, P.effectWhite];
  
  const size = (sizes[chargeLevel] ?? 4) * scale;
  const color = colors[chargeLevel] ?? P.megamanCyan;
  
  return (
    <Group transform={[{ translateX: x - size / 2 }, { translateY: y - size / 2 }]}>
      {/* Main shot */}
      <Rect x={0} y={0} width={size} height={size} color={color} />
      {/* Glow for charged shots */}
      {chargeLevel >= 2 && (
        <Rect
          x={-size * 0.25}
          y={-size * 0.25}
          width={size * 1.5}
          height={size * 1.5}
          color={color}
          opacity={0.3}
        />
      )}
    </Group>
  );
};

// ============================================================================
// Charge Glow Effect
// ============================================================================

interface ChargeGlowProps {
  x: number;
  y: number;
  chargeLevel: 1 | 2 | 3;
  elapsedTime: number;
  scale?: number;
}

export const ChargeGlow: React.FC<ChargeGlowProps> = ({
  x,
  y,
  chargeLevel,
  elapsedTime,
  scale = 2,
}) => {
  const baseSizes = [16, 24, 32];
  const baseSize = (baseSizes[chargeLevel - 1] ?? 16) * scale;
  const colors = [P.megamanCyan, P.effectYellow, P.effectWhite];
  const color = colors[chargeLevel - 1] ?? P.megamanCyan;
  
  // Pulsing animation
  const pulse = Math.sin(elapsedTime / 100) * 0.2 + 0.8;
  const size = baseSize * pulse;
  
  // Particle positions
  const particleCount = chargeLevel * 2;
  const particles = useMemo(() => {
    return Array.from({ length: particleCount }, (_, i) => {
      const angle = (i / particleCount) * Math.PI * 2 + elapsedTime / 500;
      const distance = baseSize * 0.6;
      return {
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
      };
    });
  }, [particleCount, elapsedTime, baseSize]);
  
  return (
    <Group transform={[{ translateX: x }, { translateY: y }]}>
      {/* Central glow */}
      <Circle cx={0} cy={0} r={size / 2} color={color} opacity={0.5 * pulse} />
      <Circle cx={0} cy={0} r={size / 3} color={P.effectWhite} opacity={0.7 * pulse} />
      
      {/* Orbiting particles */}
      {particles.map((p, i) => (
        <Rect
          key={i}
          x={p.x - 2 * scale}
          y={p.y - 2 * scale}
          width={4 * scale}
          height={4 * scale}
          color={color}
        />
      ))}
    </Group>
  );
};

// ============================================================================
// Recovery Effect
// ============================================================================

interface RecoveryEffectProps {
  x: number;
  y: number;
  frame: number; // 0-3
  scale?: number;
}

export const RecoveryEffect: React.FC<RecoveryEffectProps> = ({
  x,
  y,
  frame,
  scale = 2,
}) => {
  const height = 48 * scale;
  const width = 32 * scale;
  
  // Rising sparkles
  const sparkleCount = 6;
  const sparkles = useMemo(() => {
    return Array.from({ length: sparkleCount }, (_, i) => {
      const progress = (frame / 4 + i / sparkleCount) % 1;
      return {
        x: (Math.sin(i * 1.5) * 0.3 + 0.5) * width,
        y: height * (1 - progress),
        opacity: 1 - progress,
        size: (3 + Math.sin(i) * 2) * scale,
      };
    });
  }, [frame, width, height, scale]);
  
  return (
    <Group transform={[{ translateX: x - width / 2 }, { translateY: y - height }]}>
      {/* Green healing aura */}
      <Rect
        x={width * 0.2}
        y={height * 0.2}
        width={width * 0.6}
        height={height * 0.8}
        color={P.hpGreen}
        opacity={0.2 + frame * 0.1}
      />
      
      {/* Sparkles */}
      {sparkles.map((s, i) => (
        <Rect
          key={i}
          x={s.x}
          y={s.y}
          width={s.size}
          height={s.size}
          color={P.effectWhite}
          opacity={s.opacity}
        />
      ))}
    </Group>
  );
};

// ============================================================================
// Barrier Effect
// ============================================================================

interface BarrierEffectProps {
  x: number;
  y: number;
  active: boolean;
  elapsedTime: number;
  scale?: number;
}

export const BarrierEffect: React.FC<BarrierEffectProps> = ({
  x,
  y,
  active,
  elapsedTime,
  scale = 2,
}) => {
  if (!active) return null;
  
  const size = 48 * scale;
  const pulse = Math.sin(elapsedTime / 200) * 0.1 + 0.9;
  
  return (
    <Group transform={[{ translateX: x - size / 2 }, { translateY: y - size / 2 }]}>
      {/* Outer ring */}
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={size / 2 * pulse}
        color={P.effectCyan}
        style="stroke"
        strokeWidth={3 * scale}
        opacity={0.7}
      />
      {/* Inner glow */}
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={size / 3 * pulse}
        color={P.effectCyan}
        opacity={0.3}
      />
    </Group>
  );
};

// ============================================================================
// Shockwave Effect (Mettaur attack)
// ============================================================================

interface ShockwaveProps {
  x: number;
  y: number;
  frame: number;
  direction: 'left' | 'right';
  scale?: number;
}

export const Shockwave: React.FC<ShockwaveProps> = ({
  x,
  y,
  frame,
  direction,
  scale = 2,
}) => {
  const width = 32 * scale;
  const height = 24 * scale;
  
  // Wave peaks
  const peaks = [0.3, 0.6, 0.9].map((p, i) => ({
    x: direction === 'right' ? p * width : (1 - p) * width,
    height: (1 - Math.abs(p - 0.5) * 2) * height * 0.8,
    offset: ((frame + i) % 3) * 4 * scale,
  }));
  
  return (
    <Group transform={[{ translateX: x }, { translateY: y - height / 2 }]}>
      {/* Ground crack */}
      <Rect x={0} y={height * 0.8} width={width} height={height * 0.2} color="#804000" />
      
      {/* Wave peaks */}
      {peaks.map((peak, i) => (
        <Rect
          key={i}
          x={peak.x - 4 * scale}
          y={height - peak.height - peak.offset}
          width={8 * scale}
          height={peak.height}
          color={P.effectYellow}
        />
      ))}
    </Group>
  );
};

// ============================================================================
// Export
// ============================================================================

export default {
  SwordSlash,
  Explosion,
  CannonProjectile,
  BusterShot,
  ChargeGlow,
  RecoveryEffect,
  BarrierEffect,
  Shockwave,
};
