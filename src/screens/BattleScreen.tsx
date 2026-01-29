/**
 * BattleScreen - Main battle scene integrating all game systems
 * 
 * Combines:
 * - BattleRenderer (Skia canvas for grid/entities)
 * - TouchControls (virtual D-pad and buttons)
 * - BattleHUD (HP, custom gauge, chip queue)
 * - ChipSelectOverlay (chip selection modal)
 * - BattleStateMachine (game logic)
 */

import React, { useEffect, useRef, useCallback, useMemo } from "react";
import {
  View,
  StyleSheet,
  Dimensions,
  StatusBar,
  Platform,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BattleRenderer, spriteAtlasManager } from "@/game/rendering";
import { BattleRendererWeb } from "@/game/rendering/BattleRendererWeb";
import { TouchControls, inputManager } from "@/game/input";
import { BattleHUD } from "./BattleScreen/BattleHUD";
import { ChipSelectOverlay } from "./BattleScreen/ChipSelectOverlay";
import {
  useBattleStore,
  usePlayerHP,
  usePlayerMaxHP,
  useCustomGauge,
  useSelectedChips,
  useChipPool,
  useShowChipSelect,
  useIsRunning,
} from "@/store/battleStore";
import type { BattleConfig } from "@/types/battle";
import type { ChipInstance } from "@/types/chip";
import { STARTER_FOLDER } from "@/data/mockFolder";

// ============================================================================
// Types
// ============================================================================

interface BattleScreenProps {
  /** Battle configuration (optional, uses default if not provided) */
  config?: BattleConfig;
  /** Callback when battle ends */
  onBattleEnd?: (victory: boolean) => void;
}

// ============================================================================
// Constants
// ============================================================================

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Default battle config for testing
const DEFAULT_BATTLE_CONFIG: BattleConfig = {
  playerHP: 100,
  playerMaxHP: 100,
  folder: STARTER_FOLDER,
  enemies: [],
};

// ============================================================================
// Main BattleScreen Component
// ============================================================================

export const BattleScreen: React.FC<BattleScreenProps> = ({
  config = DEFAULT_BATTLE_CONFIG,
  onBattleEnd,
}) => {
  // Store state
  const context = useBattleStore((state) => state.context);
  const isRunning = useIsRunning();
  const showChipSelect = useShowChipSelect();
  const selectedChipIndices = useBattleStore((state) => state.selectedChipIndices);

  // Optimized selectors
  const playerHP = usePlayerHP();
  const playerMaxHP = usePlayerMaxHP();
  const customGauge = useCustomGauge();
  const selectedChips = useSelectedChips();
  const chipPool = useChipPool();

  // Store actions
  const startBattle = useBattleStore((state) => state.startBattle);
  const endBattle = useBattleStore((state) => state.endBattle);
  const update = useBattleStore((state) => state.update);
  const selectChip = useBattleStore((state) => state.selectChip);
  const deselectChip = useBattleStore((state) => state.deselectChip);
  const confirmChipSelection = useBattleStore((state) => state.confirmChipSelection);
  const skipChipSelection = useBattleStore((state) => state.skipChipSelection);
  const movePlayer = useBattleStore((state) => state.movePlayer);

  // Refs for game loop
  const lastDirectionRef = useRef<string | null>(null);
  const lastTimeRef = useRef<number>(Date.now());
  const frameIdRef = useRef<number | null>(null);

  // ==========================================================================
  // Game Loop
  // ==========================================================================

  const gameLoop = useCallback(() => {
    const now = Date.now();
    const delta = now - lastTimeRef.current;
    lastTimeRef.current = now;

    // Update battle state
    update(delta);

    // Continue loop if running
    if (useBattleStore.getState().isRunning) {
      frameIdRef.current = requestAnimationFrame(gameLoop);
    }
  }, [update]);

  // Start/stop game loop based on isRunning
  useEffect(() => {
    if (isRunning) {
      lastTimeRef.current = Date.now();
      frameIdRef.current = requestAnimationFrame(gameLoop);
    }

    return () => {
      if (frameIdRef.current !== null) {
        cancelAnimationFrame(frameIdRef.current);
        frameIdRef.current = null;
      }
    };
  }, [isRunning, gameLoop]);

  // ==========================================================================
  // Battle Lifecycle
  // ==========================================================================

  // Start battle on mount
  useEffect(() => {
    startBattle(config);

    return () => {
      endBattle();
    };
  }, [config, startBattle, endBattle]);

  // Handle battle end
  useEffect(() => {
    if (context?.battleOver && onBattleEnd) {
      onBattleEnd(context.playerWon ?? false);
    }
  }, [context?.battleOver, context?.playerWon, onBattleEnd]);

  // Subscribe to input for player movement
  useEffect(() => {
    const unsubscribe = inputManager.subscribe((state) => {
      // Only trigger movement when direction changes (not on every input update)
      if (state.direction !== lastDirectionRef.current) {
        lastDirectionRef.current = state.direction;
        if (state.direction) {
          movePlayer(state.direction);
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, [movePlayer]);

  // ==========================================================================
  // Render Dimensions
  // ==========================================================================

  const canvasHeight = useMemo(() => {
    // Canvas takes 60% of screen height
    return SCREEN_HEIGHT * 0.6;
  }, []);

  // ==========================================================================
  // Render
  // ==========================================================================

  // Don't render until context is ready
  if (!context) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          {/* Loading state - could add a loading indicator */}
        </View>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <StatusBar hidden />

      {/* Battle Canvas - Use web renderer on web, Skia on native */}
      <View style={[styles.canvasContainer, { height: canvasHeight }]}>
        {Platform.OS === "web" ? (
          <BattleRendererWeb
            grid={context.grid}
            world={context.world}
            width={SCREEN_WIDTH}
            height={canvasHeight}
            backgroundColor="#1a1a2e"
          />
        ) : (
          <BattleRenderer
            grid={context.grid}
            world={context.world}
            width={SCREEN_WIDTH}
            height={canvasHeight}
            atlasManager={spriteAtlasManager}
            backgroundColor="#1a1a2e"
          />
        )}
      </View>

      {/* Battle HUD (HP, Custom Gauge, Chips) */}
      <BattleHUD
        hp={playerHP}
        maxHp={playerMaxHP}
        customGauge={customGauge}
        selectedChips={selectedChips}
      />

      {/* Touch Controls (D-pad and buttons) */}
      <TouchControls enabled={!showChipSelect} opacity={0.7} />

      {/* Chip Selection Overlay */}
      {showChipSelect && (
        <ChipSelectOverlay
          chipPool={chipPool}
          selectedIndices={selectedChipIndices}
          onSelect={selectChip}
          onDeselect={deselectChip}
          onConfirm={confirmChipSelection}
          onSkip={skipChipSelection}
        />
      )}
    </GestureHandlerRootView>
  );
};

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a14",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  canvasContainer: {
    width: SCREEN_WIDTH,
  },
});

export default BattleScreen;
