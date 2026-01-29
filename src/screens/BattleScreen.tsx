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

import React, { useEffect, useRef, useCallback, useMemo, useState } from "react";
import {
  View,
  StyleSheet,
  Dimensions,
  StatusBar,
  Platform,
  Text,
  TouchableOpacity,
  Animated,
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
import { dialogManager } from "@/game/dialog/DialogSystem";
import type { BattleConfig } from "@/types/battle";
import type { Chip } from "@/types/chip";
import { STARTER_FOLDER } from "@/data/mockFolder";
import {
  TutorialBattleManager,
  createTutorialBattleManager,
  type TutorialStep,
} from "@/game/battle/TutorialBattleManager";
import type { Dialog } from "@/game/dialog/DialogSystem";
import {
  createBossEntity,
  getBossPreBattleDialog,
  getBossDefeatDialog,
  getBossRewards,
  getBossMusicTrack,
  getBossPhaseTransition,
  type BossRewardResult,
} from "@/game/battle/BossBattleConfig";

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

/** Boss battle phases for dialog */
type BossBattlePhase = 
  | "pre_battle"    // Showing pre-battle dialog
  | "fighting"      // Battle in progress
  | "phase_dialog"  // Showing phase transition dialog
  | "victory"       // Showing victory dialog
  | "rewards"       // Showing rewards
  | "defeat";       // Showing defeat screen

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

  // Tutorial state
  const [tutorialManager] = useState<TutorialBattleManager | null>(() =>
    isTutorial ? createTutorialBattleManager() : null
  );
  const [tutorialDialog, setTutorialDialog] = useState<Dialog | null>(null);
  const [_tutorialStep, setTutorialStep] = useState<TutorialStep>("intro");
  const [tutorialPrompt, setTutorialPrompt] = useState<string | null>(null);
  const dialogOpacity = useRef(new Animated.Value(0)).current;

  // Boss battle state
  const isBossBattle = !!bossId;
  const [bossBattlePhase, setBossBattlePhase] = useState<BossBattlePhase>("pre_battle");
  const [bossCurrentPhase, setBossCurrentPhase] = useState<number>(0);
  const [bossRewards, setBossRewards] = useState<BossRewardResult | null>(null);
  const [phaseDialogText, setPhaseDialogText] = useState<string | null>(null);
  const bossEntityCreatedRef = useRef<boolean>(false);

  // Refs for game loop
  const lastDirectionRef = useRef<string | null>(null);
  const lastTimeRef = useRef<number>(Date.now());
  const frameIdRef = useRef<number | null>(null);

  // ==========================================================================
  // Boss Battle Setup
  // ==========================================================================

  // Register boss dialogs and start pre-battle dialog
  useEffect(() => {
    if (!isBossBattle || !bossId) return;

    // Register pre-battle dialog
    const preBattleDialog = getBossPreBattleDialog(bossId);
    if (preBattleDialog) {
      dialogManager.registerDialog({
        ...preBattleDialog,
        onComplete: () => {
          // Start the actual battle after dialog
          setBossBattlePhase("fighting");
        },
      });
      // Start the dialog
      startDialog(preBattleDialog.id);
    } else {
      // No dialog, go straight to fighting
      setBossBattlePhase("fighting");
    }

    // Register defeat dialog
    const defeatDialog = getBossDefeatDialog(bossId);
    if (defeatDialog) {
      dialogManager.registerDialog(defeatDialog);
    }

    // Log boss music track for audio system
    const musicTrack = getBossMusicTrack(bossId);
    console.log(`[BossBattle] Playing music: ${musicTrack}`);

  }, [isBossBattle, bossId, startDialog]);

  // Create boss entity when battle context is ready and we're in fighting phase
  useEffect(() => {
    if (!isBossBattle || !bossId || !context || bossEntityCreatedRef.current) return;
    if (bossBattlePhase !== "fighting") return;

    // Create boss entity
    const result = createBossEntity(context.world, context.grid, bossId, bossVersion);
    if (result) {
      context.enemyIds = [result.entityId];
      bossEntityCreatedRef.current = true;
      console.log(`[BossBattle] Boss entity created: ${result.entityId} (HP: ${result.hp})`);
    }
  }, [isBossBattle, bossId, bossVersion, context, bossBattlePhase]);

  // Track boss phase transitions
  useEffect(() => {
    if (!isBossBattle || !bossId || !context) return;

    // Find boss entity and check its phase
    const bossEntityId = context.enemyIds[0];
    if (!bossEntityId) return;

    const bossEntity = context.world.getEntity(bossEntityId);
    if (!bossEntity) return;

    const aiComponent = bossEntity.getComponent("AI") as { type: string; bossPhase?: number; stateData?: Record<string, unknown> } | null;
    const currentPhase = aiComponent?.stateData?.["currentPhase"] as number ?? 0;

    // Check if phase changed
    if (currentPhase !== bossCurrentPhase && currentPhase > bossCurrentPhase) {
      setBossCurrentPhase(currentPhase);
      
      // Get phase transition info
      const phaseInfo = getBossPhaseTransition(bossId, currentPhase);
      if (phaseInfo && phaseInfo.dialog) {
        setPhaseDialogText(phaseInfo.dialog);
        setBossBattlePhase("phase_dialog");
        
        // Auto-dismiss after delay
        setTimeout(() => {
          setPhaseDialogText(null);
          setBossBattlePhase("fighting");
        }, 2000);
      }
    }
  }, [isBossBattle, bossId, context, bossCurrentPhase]);

  // Handle boss battle end
  useEffect(() => {
    if (!isBossBattle || !bossId || !context?.battleOver) return;

    const victory = context.playerWon ?? false;
    
    if (victory) {
      // Calculate rewards
      const bustingLevel: "S" | "A" | "B" | "C" | "D" = "A"; // TODO: Calculate from busting score
      const rewards = getBossRewards(bossId, bossVersion, bustingLevel);
      setBossRewards(rewards);
      
      // Show victory dialog
      const defeatDialog = getBossDefeatDialog(bossId);
      if (defeatDialog) {
        dialogManager.registerDialog({
          ...defeatDialog,
          onComplete: () => {
            setBossBattlePhase("rewards");
          },
        });
        startDialog(defeatDialog.id);
        setBossBattlePhase("victory");
      } else {
        setBossBattlePhase("rewards");
      }

      // Notify callback
      onBossBattleEnd?.(true, rewards);
    } else {
      setBossBattlePhase("defeat");
      onBossBattleEnd?.(false, null);
    }
  }, [isBossBattle, bossId, bossVersion, context?.battleOver, context?.playerWon, startDialog, onBossBattleEnd]);

  // ==========================================================================
  // Tutorial Setup
  // ==========================================================================

  useEffect(() => {
    if (tutorialManager) {
      // Set up tutorial callbacks
      tutorialManager.setOnShowDialog((dialog) => {
        setTutorialDialog(dialog);
        Animated.timing(dialogOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }).start();
      });

      tutorialManager.setOnStepChange((step) => {
        setTutorialStep(step);
        setTutorialPrompt(tutorialManager.getPromptText());
      });

      tutorialManager.setOnComplete(() => {
        onTutorialComplete?.();
      });

      // Start tutorial
      tutorialManager.start();
    }
  }, [tutorialManager, onTutorialComplete, dialogOpacity]);

  /**
   * Dismiss tutorial dialog
   */
  const dismissTutorialDialog = useCallback(() => {
    Animated.timing(dialogOpacity, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start(() => {
      setTutorialDialog(null);
      tutorialManager?.onDialogDismissed();
    });
  }, [tutorialManager, dialogOpacity]);

  // ==========================================================================
  // Game Loop
  // ==========================================================================

  const gameLoop = useCallback(() => {
    const now = Date.now();
    const delta = now - lastTimeRef.current;
    lastTimeRef.current = now;

    // Update dialog system
    updateDialog(delta);

    // Don't update battle if dialog is active (for boss pre-battle dialog)
    if (isBossBattle && (bossBattlePhase === "pre_battle" || bossBattlePhase === "victory")) {
      frameIdRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    // Update tutorial manager if active
    if (tutorialManager && !tutorialManager.getIsPaused()) {
      const ctx = useBattleStore.getState().context;
      if (ctx) {
        tutorialManager.update(ctx, delta);
        setTutorialPrompt(tutorialManager.getPromptText());
      }
    }

    // Update battle state
    update(delta);

    // Continue loop if running
    if (useBattleStore.getState().isRunning) {
      frameIdRef.current = requestAnimationFrame(gameLoop);
    }
  }, [update, tutorialManager, updateDialog, isBossBattle, bossBattlePhase]);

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

  // Start battle on mount (skip for boss battles until dialog is done)
  useEffect(() => {
    // For boss battles, wait until we're in fighting phase
    if (isBossBattle && bossBattlePhase !== "fighting") {
      return;
    }

    startBattle(config);

    return () => {
      endBattle();
    };
  }, [config, startBattle, endBattle, isBossBattle, bossBattlePhase]);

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
          // Notify tutorial manager of movement
          tutorialManager?.onPlayerMove();
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, [movePlayer, tutorialManager, isDialogActive, isBossBattle, bossBattlePhase]);

  // ==========================================================================
  // Tutorial-wrapped handlers
  // ==========================================================================

  const handleConfirmChipSelection = useCallback(() => {
    confirmChipSelection();
    tutorialManager?.onChipSelectionConfirmed();
  }, [confirmChipSelection, tutorialManager]);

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
        enabled={!showChipSelect && !isDialogActive && bossBattlePhase === "fighting"} 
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

      {/* Boss Phase Transition Dialog */}
      {phaseDialogText && (
        <View style={styles.phaseDialogContainer}>
          <View style={styles.phaseDialogBox}>
            <Text style={styles.phaseDialogText}>{phaseDialogText}</Text>
          </View>
        </View>
      )}

      {/* Boss Rewards Display */}
      {bossBattlePhase === "rewards" && bossRewards && (
        <View style={styles.rewardsOverlay}>
          <View style={styles.rewardsBox}>
            <Text style={styles.rewardsTitle}>Victory!</Text>
            <Text style={styles.rewardsText}>Zenny: {bossRewards.zenny}</Text>
            {bossRewards.chip && (
              <Text style={styles.rewardsText}>
                Got chip: {bossRewards.chip.name}!
              </Text>
            )}
            <TouchableOpacity 
              style={styles.rewardsButton}
              onPress={() => onBattleEnd?.(true)}
            >
              <Text style={styles.rewardsButtonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Dialog Box (for boss dialogs) */}
      <DialogBox />

      {/* Tutorial Prompt (shown during tutorial mode) */}
      {isTutorial && tutorialPrompt && !tutorialDialog && (
        <View style={styles.tutorialPromptContainer}>
          <Text style={styles.tutorialPromptText}>{tutorialPrompt}</Text>
        </View>
      )}

      {/* Tutorial Dialog Overlay */}
      {tutorialDialog && (
        <Animated.View
          style={[styles.tutorialDialogOverlay, { opacity: dialogOpacity }]}
        >
          <TouchableOpacity
            style={styles.tutorialDialogBackdrop}
            activeOpacity={1}
            onPress={dismissTutorialDialog}
          >
            <View style={styles.tutorialDialogBox}>
              {tutorialDialog.lines.map((line, index) => (
                <View key={index} style={styles.tutorialDialogLine}>
                  {line.speaker && (
                    <Text style={styles.tutorialDialogSpeaker}>
                      {line.speaker}
                    </Text>
                  )}
                  <Text style={styles.tutorialDialogText}>{line.text}</Text>
                </View>
              ))}
              <Text style={styles.tutorialDialogHint}>Tap to continue</Text>
            </View>
          </TouchableOpacity>
        </Animated.View>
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
  // Boss phase dialog styles
  phaseDialogContainer: {
    position: "absolute",
    top: "40%",
    left: 20,
    right: 20,
    alignItems: "center",
    zIndex: 500,
  },
  phaseDialogBox: {
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    borderWidth: 3,
    borderColor: "#ff4444",
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  phaseDialogText: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    textShadowColor: "#ff0000",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  // Boss rewards styles
  rewardsOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  rewardsBox: {
    backgroundColor: "#1a1a3e",
    borderRadius: 12,
    borderWidth: 3,
    borderColor: "#ffd700",
    padding: 24,
    minWidth: 280,
    alignItems: "center",
  },
  rewardsTitle: {
    color: "#ffd700",
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 16,
  },
  rewardsText: {
    color: "#ffffff",
    fontSize: 18,
    marginBottom: 8,
  },
  rewardsButton: {
    backgroundColor: "#4488ff",
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
    marginTop: 16,
  },
  rewardsButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "bold",
  },
  // Tutorial prompt styles
  tutorialPromptContainer: {
    position: "absolute",
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: "rgba(0, 100, 200, 0.9)",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#00ccff",
  },
  tutorialPromptText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
  // Tutorial dialog styles
  tutorialDialogOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  tutorialDialogBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  tutorialDialogBox: {
    backgroundColor: "#1a1a3e",
    borderRadius: 12,
    borderWidth: 3,
    borderColor: "#4488ff",
    padding: 20,
    maxWidth: 340,
    width: "100%",
  },
  tutorialDialogLine: {
    marginBottom: 12,
  },
  tutorialDialogSpeaker: {
    color: "#00ccff",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
  },
  tutorialDialogText: {
    color: "#ffffff",
    fontSize: 16,
    lineHeight: 22,
  },
  tutorialDialogHint: {
    color: "#888888",
    fontSize: 12,
    textAlign: "center",
    marginTop: 16,
    fontStyle: "italic",
  },
});

export default BattleScreen;
