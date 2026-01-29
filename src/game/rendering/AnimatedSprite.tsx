/**
 * AnimatedSprite - Animated sprite component with frame control
 *
 * Animates through sprite frames at specified FPS using react-native-reanimated
 * for smooth 60fps updates on the UI thread.
 */

import React, { useEffect, useCallback, useRef } from "react";
import {
  useSharedValue,
  useDerivedValue,
  useFrameCallback,
  runOnJS,
} from "react-native-reanimated";
import type { SkImage } from "@shopify/react-native-skia";
import { SpriteRenderer } from "./SpriteRenderer";
import type { SpriteFrame, SpriteAtlasManager } from "./SpriteAtlas";

// ============================================================================
// Types
// ============================================================================

export interface AnimatedSpriteProps {
  /** Sprite atlas manager instance */
  atlasManager: SpriteAtlasManager;
  /** Atlas key to use */
  atlasKey: string;
  /** Animation name to play */
  animation: string;
  /** X position to render at */
  x: number;
  /** Y position to render at */
  y: number;
  /** Scale factor (default 1) */
  scale?: number;
  /** Frames per second (default 12) */
  fps?: number;
  /** Whether animation loops (default true) */
  loop?: boolean;
  /** Whether animation is playing (default true) */
  playing?: boolean;
  /** Flip sprite horizontally */
  flipX?: boolean;
  /** Flip sprite vertically */
  flipY?: boolean;
  /** Opacity (0-1, default 1) */
  opacity?: number;
  /** Tint color (hex string) */
  tint?: string | null;
  /** Callback when animation completes (non-looping only) */
  onAnimationEnd?: () => void;
  /** Callback when animation loops */
  onAnimationLoop?: () => void;
  /** Starting frame index (default 0) */
  startFrame?: number;
}

export interface AnimatedSpriteState {
  /** Current frame index */
  frameIndex: number;
  /** Whether animation is complete */
  isComplete: boolean;
  /** Current animation name */
  animation: string;
  /** Elapsed time in ms */
  elapsedTime: number;
}

// ============================================================================
// Hook: useAnimatedSprite
// ============================================================================

/**
 * Hook for managing animated sprite state
 * Returns current frame and control functions
 */
export function useAnimatedSprite(
  atlasManager: SpriteAtlasManager,
  atlasKey: string,
  animation: string,
  options: {
    fps?: number;
    loop?: boolean;
    playing?: boolean;
    startFrame?: number;
    onAnimationEnd?: () => void;
    onAnimationLoop?: () => void;
  } = {}
) {
  const {
    fps = 12,
    loop = true,
    playing = true,
    startFrame = 0,
    onAnimationEnd,
    onAnimationLoop,
  } = options;

  // Animation state
  const elapsedTime = useSharedValue(0);
  const currentFrameIndex = useSharedValue(startFrame);
  const isComplete = useSharedValue(false);
  const lastAnimation = useRef(animation);

  // Get animation info
  const animLength = atlasManager.getAnimationLength(atlasKey, animation);
  const animData = atlasManager.getAnimation(atlasKey, animation);
  const animFps = animData?.fps ?? fps;
  const frameDuration = 1000 / animFps;

  // Reset when animation changes
  useEffect(() => {
    if (lastAnimation.current !== animation) {
      elapsedTime.value = 0;
      currentFrameIndex.value = 0;
      isComplete.value = false;
      lastAnimation.current = animation;
    }
  }, [animation, elapsedTime, currentFrameIndex, isComplete]);

  // Callbacks for JS thread
  const handleAnimationEnd = useCallback(() => {
    onAnimationEnd?.();
  }, [onAnimationEnd]);

  const handleAnimationLoop = useCallback(() => {
    onAnimationLoop?.();
  }, [onAnimationLoop]);

  // Frame callback for animation updates
  useFrameCallback((frameInfo) => {
    "worklet";
    if (!playing || isComplete.value) return;

    const delta = frameInfo.timeSincePreviousFrame ?? 16;
    elapsedTime.value += delta;

    // Calculate current frame
    const totalFrames = animLength;
    if (totalFrames === 0) return;

    const totalDuration = totalFrames * frameDuration;
    let newFrameIndex: number;

    if (loop) {
      // Check for loop
      if (elapsedTime.value >= totalDuration) {
        elapsedTime.value = elapsedTime.value % totalDuration;
        runOnJS(handleAnimationLoop)();
      }
      newFrameIndex = Math.floor(elapsedTime.value / frameDuration) % totalFrames;
    } else {
      // Non-looping
      if (elapsedTime.value >= totalDuration) {
        newFrameIndex = totalFrames - 1;
        if (!isComplete.value) {
          isComplete.value = true;
          runOnJS(handleAnimationEnd)();
        }
      } else {
        newFrameIndex = Math.floor(elapsedTime.value / frameDuration);
      }
    }

    currentFrameIndex.value = newFrameIndex;
  }, playing);

  // Control functions
  const reset = useCallback(() => {
    elapsedTime.value = 0;
    currentFrameIndex.value = 0;
    isComplete.value = false;
  }, [elapsedTime, currentFrameIndex, isComplete]);

  const setFrame = useCallback(
    (frame: number) => {
      currentFrameIndex.value = Math.max(0, Math.min(frame, animLength - 1));
      elapsedTime.value = frame * frameDuration;
    },
    [currentFrameIndex, elapsedTime, animLength, frameDuration]
  );

  return {
    frameIndex: currentFrameIndex,
    elapsedTime,
    isComplete,
    reset,
    setFrame,
    animLength,
  };
}

// ============================================================================
// AnimatedSprite Component
// ============================================================================

/**
 * Animated sprite component
 *
 * Usage:
 * ```tsx
 * <Canvas style={{ flex: 1 }}>
 *   <AnimatedSprite
 *     atlasManager={spriteAtlasManager}
 *     atlasKey="megaman"
 *     animation="idle"
 *     x={100}
 *     y={100}
 *     fps={12}
 *     loop={true}
 *     onAnimationEnd={() => console.log('Animation complete!')}
 *   />
 * </Canvas>
 * ```
 */
export const AnimatedSprite: React.FC<AnimatedSpriteProps> = ({
  atlasManager,
  atlasKey,
  animation,
  x,
  y,
  scale = 1,
  fps = 12,
  loop = true,
  playing = true,
  flipX = false,
  flipY = false,
  opacity = 1,
  tint = null,
  onAnimationEnd,
  onAnimationLoop,
  startFrame = 0,
}) => {
  // Use the animation hook
  const { frameIndex } = useAnimatedSprite(atlasManager, atlasKey, animation, {
    fps,
    loop,
    playing,
    startFrame,
    onAnimationEnd,
    onAnimationLoop,
  });

  // Get image and current frame
  const image = atlasManager.getImage(atlasKey);

  // Derive current frame from shared value
  const currentFrame = useDerivedValue(() => {
    return atlasManager.getFrame(atlasKey, animation, frameIndex.value);
  }, [atlasKey, animation]);

  // Don't render if no image or frame
  if (!image) {
    return null;
  }

  // Get frame for rendering (need to read from derived value)
  const frame = currentFrame.value;
  if (!frame) {
    return null;
  }

  return (
    <SpriteRenderer
      image={image}
      frame={frame}
      x={x}
      y={y}
      scale={scale}
      flipX={flipX}
      flipY={flipY}
      opacity={opacity}
      tint={tint}
    />
  );
};

// ============================================================================
// Controlled Animated Sprite
// ============================================================================

export interface ControlledAnimatedSpriteProps {
  /** Skia image (sprite atlas) */
  image: SkImage | null;
  /** Current frame to render */
  frame: SpriteFrame | null;
  /** X position */
  x: number;
  /** Y position */
  y: number;
  /** Scale factor */
  scale?: number;
  /** Flip horizontally */
  flipX?: boolean;
  /** Flip vertically */
  flipY?: boolean;
  /** Opacity (0-1) */
  opacity?: number;
  /** Tint color */
  tint?: string | null;
}

/**
 * Controlled animated sprite - frame is managed externally
 * Use this when you need custom animation logic
 */
export const ControlledAnimatedSprite: React.FC<ControlledAnimatedSpriteProps> = ({
  image,
  frame,
  x,
  y,
  scale = 1,
  flipX = false,
  flipY = false,
  opacity = 1,
  tint = null,
}) => {
  if (!image || !frame) {
    return null;
  }

  return (
    <SpriteRenderer
      image={image}
      frame={frame}
      x={x}
      y={y}
      scale={scale}
      flipX={flipX}
      flipY={flipY}
      opacity={opacity}
      tint={tint}
    />
  );
};

// ============================================================================
// Animation State Machine
// ============================================================================

export interface AnimationState {
  name: string;
  loop: boolean;
  fps?: number;
  nextState?: string; // State to transition to when complete
}

export interface AnimationStateMachineConfig {
  states: Record<string, AnimationState>;
  initialState: string;
}

/**
 * Hook for managing animation state machine
 */
export function useAnimationStateMachine(config: AnimationStateMachineConfig) {
  const currentState = useSharedValue(config.initialState);
  const stateRef = useRef(config.initialState);

  const setState = useCallback(
    (stateName: string) => {
      if (config.states[stateName]) {
        currentState.value = stateName;
        stateRef.current = stateName;
      }
    },
    [config.states, currentState]
  );

  const handleAnimationEnd = useCallback(() => {
    const state = config.states[stateRef.current];
    if (state?.nextState && config.states[state.nextState]) {
      setState(state.nextState);
    }
  }, [config.states, setState]);

  const getStateConfig = useCallback(
    (stateName: string): AnimationState | null => {
      return config.states[stateName] ?? null;
    },
    [config.states]
  );

  return {
    currentState: stateRef.current,
    currentStateValue: currentState,
    setState,
    handleAnimationEnd,
    getStateConfig,
  };
}

// ============================================================================
// Memoized Version
// ============================================================================

/**
 * Memoized animated sprite for performance
 */
export const MemoizedAnimatedSprite = React.memo(AnimatedSprite, (prev, next) => {
  return (
    prev.atlasManager === next.atlasManager &&
    prev.atlasKey === next.atlasKey &&
    prev.animation === next.animation &&
    prev.x === next.x &&
    prev.y === next.y &&
    prev.scale === next.scale &&
    prev.fps === next.fps &&
    prev.loop === next.loop &&
    prev.playing === next.playing &&
    prev.flipX === next.flipX &&
    prev.flipY === next.flipY &&
    prev.opacity === next.opacity &&
    prev.tint === next.tint &&
    prev.startFrame === next.startFrame
  );
});
