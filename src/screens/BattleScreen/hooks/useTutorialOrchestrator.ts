import { useCallback, useEffect, useRef, useState } from "react";
import { Animated } from "react-native";
import {
  createTutorialBattleManager,
  type TutorialBattleManager,
} from "@/game/battle/TutorialBattleManager";
import type { BattleContext } from "@/game/battle/BattleContext";
import type { Dialog } from "@/game/dialog/DialogSystem";

interface UseTutorialOrchestratorParams {
  isTutorial: boolean;
  onTutorialComplete?: () => void;
}

interface UseTutorialOrchestratorResult {
  tutorialDialog: Dialog | null;
  tutorialPrompt: string | null;
  dialogOpacity: Animated.Value;
  dismissTutorialDialog: () => void;
  onPlayerMove: () => void;
  onChipSelectionConfirmed: () => void;
  onFrame: (context: BattleContext, delta: number) => void;
}

/**
 * Encapsulates tutorial setup, dialog animation state, and tutorial event wiring.
 */
export function useTutorialOrchestrator({
  isTutorial,
  onTutorialComplete,
}: UseTutorialOrchestratorParams): UseTutorialOrchestratorResult {
  const [tutorialManager] = useState<TutorialBattleManager | null>(() =>
    isTutorial ? createTutorialBattleManager() : null
  );
  const [tutorialDialog, setTutorialDialog] = useState<Dialog | null>(null);
  const [tutorialPrompt, setTutorialPrompt] = useState<string | null>(null);
  const dialogOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!tutorialManager) return;

    tutorialManager.setOnShowDialog((dialog) => {
      setTutorialDialog(dialog);
      Animated.timing(dialogOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    });

    tutorialManager.setOnStepChange(() => {
      setTutorialPrompt(tutorialManager.getPromptText());
    });

    tutorialManager.setOnComplete(() => {
      onTutorialComplete?.();
    });

    tutorialManager.start();
  }, [tutorialManager, onTutorialComplete, dialogOpacity]);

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

  const onPlayerMove = useCallback(() => {
    tutorialManager?.onPlayerMove();
  }, [tutorialManager]);

  const onChipSelectionConfirmed = useCallback(() => {
    tutorialManager?.onChipSelectionConfirmed();
  }, [tutorialManager]);

  const onFrame = useCallback(
    (context: BattleContext, delta: number) => {
      if (!tutorialManager || tutorialManager.getIsPaused()) return;
      tutorialManager.update(context, delta);
      setTutorialPrompt(tutorialManager.getPromptText());
    },
    [tutorialManager]
  );

  return {
    tutorialDialog,
    tutorialPrompt,
    dialogOpacity,
    dismissTutorialDialog,
    onPlayerMove,
    onChipSelectionConfirmed,
    onFrame,
  };
}
