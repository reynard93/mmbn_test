/**
 * Rendering Module
 *
 * GPU-accelerated sprite rendering system using @shopify/react-native-skia.
 * Provides sprite atlas management, animated sprites, and battle scene rendering.
 */

// ============================================================================
// Sprite Atlas Management
// ============================================================================

export {
  SpriteAtlasManager,
  spriteAtlasManager,
  createSpriteAtlasManager,
  createGridFrameData,
} from "./SpriteAtlas";

export type {
  SpriteFrame,
  SpriteAnimation,
  SpriteSheet,
  FrameData,
  AtlasLoadResult,
} from "./SpriteAtlas";

// ============================================================================
// Sprite Rendering
// ============================================================================

export {
  SpriteRenderer,
  MemoizedSpriteRenderer,
  SimpleSprite,
} from "./SpriteRenderer";

export type {
  SpriteRendererProps,
  SimpleSpriteProp,
} from "./SpriteRenderer";

// ============================================================================
// Animated Sprites
// ============================================================================

export {
  AnimatedSprite,
  MemoizedAnimatedSprite,
  ControlledAnimatedSprite,
  useAnimatedSprite,
  useAnimationStateMachine,
} from "./AnimatedSprite";

export type {
  AnimatedSpriteProps,
  AnimatedSpriteState,
  ControlledAnimatedSpriteProps,
  AnimationState,
  AnimationStateMachineConfig,
} from "./AnimatedSprite";

// ============================================================================
// Battle Rendering
// ============================================================================

export {
  BattleRenderer,
  MemoizedBattleRenderer,
  useOptimalPanelSize,
  useGridPositionFromScreen,
} from "./BattleRenderer";

export type {
  BattleRendererProps,
  RenderLayer,
} from "./BattleRenderer";
