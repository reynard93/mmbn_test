/**
 * Sprites Module Index
 * 
 * Exports all sprite-related components, data, and utilities.
 */

// Core sprite rendering components
export { MMBN_PALETTE, PixelRect, PixelCharacter, PixelSquare, PixelBox, PixelHealthBar, getAnimationFrame, isAnimationComplete } from './PixelArtSprites';

// New pixel-based sprite system
export {
  PixelSprite,
  AnimatedPixelSprite,
  usePixelAnimation,
  MegaManPixelSprite,
  EnemyPixelSprite,
  EffectPixelSprite,
  type PixelSpriteProps,
  type AnimatedPixelSpriteProps,
  type UseAnimationOptions,
  type MegaManPixelSpriteProps,
  type EnemyPixelSpriteProps,
  type EffectPixelSpriteProps,
} from './PixelSprite';

// Legacy Skia-based sprites (can be used alongside pixel sprites)
export { MegaManSprite, MegaManShadow } from './MegaManSprite';
export { MettaurSprite, CanodumbSprite, SwordySprite, EnemyShadow } from './EnemySprites';
export { GridTile, BattleGrid, GridCursor, type PanelType, type PanelOwner } from './GridSprites';

// Effect sprites (Skia-based)
export {
  SwordSlash,
  Explosion,
  CannonProjectile,
  BusterShot,
  ChargeGlow,
  RecoveryEffect,
  BarrierEffect,
  Shockwave,
} from './EffectSprites';

// Animation frame data
export { MEGAMAN_FRAMES, MegaManSprite as MegaManAnimatedSprite } from './MegaManAnimations';

// Pixel art data (for custom rendering)
export {
  MEGAMAN_IDLE_1,
  MEGAMAN_IDLE_2,
  MEGAMAN_BUSTER_1,
  MEGAMAN_BUSTER_2,
  MEGAMAN_HURT,
  MEGAMAN_SWORD,
  MEGAMAN_ANIMATIONS,
  type MegaManAnimationType,
} from '../../assets/sprites/megamanPixels';

export {
  METTAUR_IDLE_1,
  METTAUR_IDLE_2,
  METTAUR_HIDE,
  METTAUR_ATTACK,
  CANODUMB_IDLE,
  CANODUMB_CHARGE,
  SWORDY_IDLE_1,
  SWORDY_ATTACK,
  METTAUR_ANIMATIONS,
  CANODUMB_ANIMATIONS,
  SWORDY_ANIMATIONS,
  type MettaurAnimationType,
  type CanodumbAnimationType,
  type SwordyAnimationType,
} from '../../assets/sprites/enemyPixels';

export {
  EXPLOSION_FRAMES,
  SLASH_FRAMES,
  SHOCKWAVE_FRAMES,
  HEAL_FRAMES,
  BUSTER_SHOT,
  CHARGE_SHOT,
  CANNON_SHOT,
  BARRIER_IDLE,
  EFFECT_ANIMATIONS,
  type EffectAnimationType,
} from '../../assets/sprites/effectPixels';

// Sprite sheet data configuration
export {
  MEGAMAN_SPRITE_DATA,
  METTAUR_SPRITE_DATA,
  CANODUMB_SPRITE_DATA,
  SWORDY_SPRITE_DATA,
  EFFECT_SPRITE_DATA,
  ALL_SPRITE_DATA,
  getSpriteData,
  getAnimation,
  type FrameData,
  type AnimationData,
  type SpriteSheetData,
} from '../../assets/sprites/spriteData';

// Placeholder sprites (for debugging)
export { COLORS, SpriteContainer, SpritePreview, SPRITE_SIZES, pixelToCoord, pixel, type SpriteProps, type AnimatedSpriteProps } from './PlaceholderSprites';
