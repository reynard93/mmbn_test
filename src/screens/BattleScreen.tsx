/**
 * BattleScreen - Main battle scene integrating all game systems
 * 
 * Combines:
 * - BattleRenderer (Skia canvas for grid/entities)
 * - TouchControls (virtual D-pad and buttons)
 * - BattleHUD (HP, custom gauge, chip queue)
 * - ChipSelectOverlay (chip selection modal)
 * - BattleStateMachine (game logic)
 * - TutorialBattleManager (optional tutorial mode)
 * - Boss battle support (dialogs, phases, rewards)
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
import { DialogBox } from "@/game/dialog/DialogBox";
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
import { useDialogStore, useDialogActive } from "@/store/dialogStore";
import type { BattleConfig } from "@/types/battle";
import { STARTER_FOLDER } from "@/data/mockFolder";
import { type BossRewardResult } from "@/game/battle/BossBattleConfig";
import { useBossBattleOrchestrator } from "./BattleScreen/hooks/useBossBattleOrchestrator";
import { useTutorialOrchestrator } from "./BattleScreen/hooks/useTutorialOrchestrator";
import { useBattleGameLoop } from "./BattleScreen/hooks/useBattleGameLoop";
import { BossPhaseDialog } from "./BattleScreen/BossPhaseDialog";
import { BossRewardsOverlay } from "./BattleScreen/BossRewardsOverlay";
import { TutorialPrompt } from "./BattleScreen/TutorialPrompt";
import { TutorialDialogOverlay } from "./BattleScreen/TutorialDialogOverlay";
import { LoadingState } from "./BattleScreen/LoadingState";

// ============================================================================
// Types
// ============================================================================

interface BattleScreenProps {
  /** Battle configuration (optional, uses default if not provided) */
  config?: BattleConfig;
  /** Callback when battle ends */
  onBattleEnd?: (victory: boolean) => void;
  /** Enable tutorial mode with guided prompts */
  isTutorial?: boolean;
  /** Callback when tutorial completes */
  onTutorialComplete?: () => void;
  /** Boss battle ID (triggers boss mode) */
  bossId?: string;
  /** Boss version (1, 2, 3) - affects HP and rewards */
  bossVersion?: number;
  /** Callback when boss battle ends with rewards */
  onBossBattleEnd?: (victory: boolean, rewards: BossRewardResult | null) => void;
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
  isTutorial = false,
  onTutorialComplete,
  bossId,
  bossVersion = 1,
  onBossBattleEnd,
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

  // Dialog state
  const isDialogActive = useDialogActive();
  const startDialog = useDialogStore((state) => state.startDialog);
  const updateDialog = useDialogStore((state) => state.update);

  const isBossBattle = !!bossId;
  const lastDirectionRef = useRef<string | null>(null);

  const { bossBattlePhase, phaseDialogText, bossRewards } = useBossBattleOrchestrator({
    isBossBattle,
    bossId,
    bossVersion,
    context,
    startDialog,
    onBossBattleEnd,
  });

  const {
    tutorialDialog,
    tutorialPrompt,
    dialogOpacity,
    dismissTutorialDialog,
    onPlayerMove,
    onChipSelectionConfirmed,
    onFrame: onTutorialFrame,
  } = useTutorialOrchestrator({
    isTutorial,
    onTutorialComplete,
  });

  const handleGameLoopFrame = useCallback(
    (delta: number) => {
      const currentContext = useBattleStore.getState().context;
      if (!currentContext) return;
      onTutorialFrame(currentContext, delta);
    },
    [onTutorialFrame]
  );

  const shouldPauseBattleForBossDialog =
    isBossBattle && (bossBattlePhase === "pre_battle" || bossBattlePhase === "victory");

  useBattleGameLoop({
    isRunning,
    updateBattle: update,
    updateDialog,
    shouldPauseBattle: shouldPauseBattleForBossDialog,
    onFrame: handleGameLoopFrame,
  });

  // ==========================================================================
  // Battle Lifecycle
  // ==========================================================================

  // Start battle once when ready (boss battles wait for pre-battle flow)
  const hasStartedBattleRef = useRef(false);

  useEffect(() => {
    if (hasStartedBattleRef.current) return;
    if (isBossBattle && bossBattlePhase !== "fighting") return;

    startBattle(config);
    hasStartedBattleRef.current = true;
  }, [config, startBattle, isBossBattle, bossBattlePhase]);

  useEffect(() => {
    return () => {
      if (hasStartedBattleRef.current) {
        endBattle();
        hasStartedBattleRef.current = false;
      }
    };
  }, [endBattle]);

  // Handle battle end (non-boss)
  useEffect(() => {
    if (isBossBattle) return; // Handled separately for boss battles
    
    if (context?.battleOver && onBattleEnd) {
      onBattleEnd(context.playerWon ?? false);
    }
  }, [context?.battleOver, context?.playerWon, onBattleEnd, isBossBattle]);

  // Subscribe to input for player movement
  useEffect(() => {
    const unsubscribe = inputManager.subscribe((state) => {
      // Don't allow movement during dialogs
      if (isDialogActive || (isBossBattle && bossBattlePhase !== "fighting")) {
        return;
      }

      // Only trigger movement when direction changes (not on every input update)
      if (state.direction !== lastDirectionRef.current) {
        lastDirectionRef.current = state.direction;
        if (state.direction) {
          movePlayer(state.direction);
          onPlayerMove();
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, [movePlayer, onPlayerMove, isDialogActive, isBossBattle, bossBattlePhase]);

  // ==========================================================================
  // Tutorial-wrapped handlers
  // ==========================================================================

  const handleConfirmChipSelection = useCallback(() => {
    confirmChipSelection();
    onChipSelectionConfirmed();
  }, [confirmChipSelection, onChipSelectionConfirmed]);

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

  // Don't render until context is ready (unless showing pre-battle dialog)
  if (!context && !(isBossBattle && bossBattlePhase === "pre_battle")) {
    return <LoadingState />;
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <StatusBar hidden />

      {/* Battle Canvas - Use web renderer on web, Skia on native */}
      {context && (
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
      )}

      {/* Battle HUD (HP, Custom Gauge, Chips) */}
      <BattleHUD
        hp={playerHP}
        maxHp={playerMaxHP}
        customGauge={customGauge}
        selectedChips={selectedChips}
      />

      {/* Touch Controls (D-pad and buttons) - disabled during dialogs */}
      <TouchControls 
        enabled={!showChipSelect && !isDialogActive && (!isBossBattle || bossBattlePhase === "fighting")} 
        opacity={0.7} 
      />

      {/* Chip Selection Overlay */}
      {showChipSelect && (
        <ChipSelectOverlay
          chipPool={chipPool}
          selectedIndices={selectedChipIndices}
          onSelect={selectChip}
          onDeselect={deselectChip}
          onConfirm={handleConfirmChipSelection}
          onSkip={skipChipSelection}
        />
      )}

      <BossPhaseDialog text={phaseDialogText} />

      <BossRewardsOverlay
        visible={bossBattlePhase === "rewards"}
        rewards={bossRewards}
        onContinue={() => onBattleEnd?.(true)}
      />

      {/* Dialog Box (for boss dialogs) */}
      <DialogBox />

      <TutorialPrompt
        visible={isTutorial && !tutorialDialog}
        text={tutorialPrompt}
      />

      <TutorialDialogOverlay
        dialog={tutorialDialog}
        opacity={dialogOpacity}
        onDismiss={dismissTutorialDialog}
      />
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
  canvasContainer: {
    width: SCREEN_WIDTH,
  },
});

export default BattleScreen;
