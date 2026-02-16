import { useEffect, useRef, useState } from "react";
import { dialogManager } from "@/game/dialog/DialogSystem";
import type { BattleContext } from "@/game/battle/BattleContext";
import {
  createBossEntity,
  getBossDefeatDialog,
  getBossPhaseTransition,
  getBossPreBattleDialog,
  getBossRewards,
  type BossRewardResult,
} from "@/game/battle/BossBattleConfig";
import { ComponentTypes } from "@/game/ecs/types";
import type { AIComponent } from "@/game/ecs/components/AIComponent";
import type { BossBattlePhase } from "../types";

interface UseBossBattleOrchestratorParams {
  isBossBattle: boolean;
  bossId?: string;
  bossVersion: number;
  context: BattleContext | null;
  startDialog: (dialogId: string) => void;
  onBossBattleEnd?: (victory: boolean, rewards: BossRewardResult | null) => void;
}

interface UseBossBattleOrchestratorResult {
  bossBattlePhase: BossBattlePhase;
  phaseDialogText: string | null;
  bossRewards: BossRewardResult | null;
}

/**
 * Orchestrates boss battle flow: pre-battle dialog, entity spawn,
 * phase transitions, and end rewards/callbacks.
 */
export function useBossBattleOrchestrator({
  isBossBattle,
  bossId,
  bossVersion,
  context,
  startDialog,
  onBossBattleEnd,
}: UseBossBattleOrchestratorParams): UseBossBattleOrchestratorResult {
  const [bossBattlePhase, setBossBattlePhase] = useState<BossBattlePhase>(
    isBossBattle ? "pre_battle" : "fighting"
  );
  const [bossCurrentPhase, setBossCurrentPhase] = useState(0);
  const [bossRewards, setBossRewards] = useState<BossRewardResult | null>(null);
  const [phaseDialogText, setPhaseDialogText] = useState<string | null>(null);

  const bossEntityCreatedRef = useRef(false);
  const endHandledRef = useRef(false);
  const phaseDialogTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reset local boss state when boss context changes
  useEffect(() => {
    if (!isBossBattle) {
      setBossBattlePhase("fighting");
      setBossCurrentPhase(0);
      setBossRewards(null);
      setPhaseDialogText(null);
      bossEntityCreatedRef.current = false;
      endHandledRef.current = false;
      return;
    }

    setBossBattlePhase("pre_battle");
    setBossCurrentPhase(0);
    setBossRewards(null);
    setPhaseDialogText(null);
    bossEntityCreatedRef.current = false;
    endHandledRef.current = false;
  }, [isBossBattle, bossId, bossVersion]);

  // Ensure pending timeout is cleaned up on unmount
  useEffect(() => {
    return () => {
      if (phaseDialogTimeoutRef.current) {
        clearTimeout(phaseDialogTimeoutRef.current);
        phaseDialogTimeoutRef.current = null;
      }
    };
  }, []);

  // Register boss dialogs and start pre-battle dialog
  useEffect(() => {
    if (!isBossBattle || !bossId) return;

    const preBattleDialog = getBossPreBattleDialog(bossId);
    if (preBattleDialog) {
      dialogManager.registerDialog({
        ...preBattleDialog,
        onComplete: () => {
          setBossBattlePhase("fighting");
        },
      });
      startDialog(preBattleDialog.id);
    } else {
      setBossBattlePhase("fighting");
    }

    const defeatDialog = getBossDefeatDialog(bossId);
    if (defeatDialog) {
      dialogManager.registerDialog(defeatDialog);
    }
  }, [isBossBattle, bossId, startDialog]);

  // Create boss entity once battle context is ready
  useEffect(() => {
    if (!isBossBattle || !bossId || !context || bossEntityCreatedRef.current) return;
    if (bossBattlePhase !== "fighting") return;

    const result = createBossEntity(context.world, context.grid, bossId, bossVersion);
    if (result) {
      context.enemyIds = [result.entityId];
      bossEntityCreatedRef.current = true;
    }
  }, [isBossBattle, bossId, bossVersion, context, bossBattlePhase]);

  // Track boss AI phase transitions and show short phase dialog overlays
  useEffect(() => {
    if (!isBossBattle || !bossId || !context) return;

    const bossEntityId = context.enemyIds[0];
    if (!bossEntityId) return;

    const bossEntity = context.world.getEntity(bossEntityId);
    if (!bossEntity) return;

    const aiComponent = bossEntity.getComponent<AIComponent>(ComponentTypes.AI);
    const rawPhase = aiComponent?.stateData["currentPhase"];
    const currentPhase = typeof rawPhase === "number" ? rawPhase : 0;

    if (currentPhase <= bossCurrentPhase) return;

    setBossCurrentPhase(currentPhase);

    const phaseInfo = getBossPhaseTransition(bossId, currentPhase);
    if (!phaseInfo?.dialog) return;

    setPhaseDialogText(phaseInfo.dialog);
    setBossBattlePhase("phase_dialog");

    if (phaseDialogTimeoutRef.current) {
      clearTimeout(phaseDialogTimeoutRef.current);
    }

    phaseDialogTimeoutRef.current = setTimeout(() => {
      setPhaseDialogText(null);
      setBossBattlePhase("fighting");
      phaseDialogTimeoutRef.current = null;
    }, 2000);
  }, [isBossBattle, bossId, context, bossCurrentPhase]);

  // Handle boss battle result flow once
  useEffect(() => {
    if (!isBossBattle || !bossId || !context?.battleOver || endHandledRef.current) return;

    endHandledRef.current = true;
    const victory = context.playerWon ?? false;

    if (victory) {
      // TODO: wire actual busting level from battle score
      const bustingLevel: "S" | "A" | "B" | "C" | "D" = "A";
      const rewards = getBossRewards(bossId, bossVersion, bustingLevel);
      setBossRewards(rewards);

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

      onBossBattleEnd?.(true, rewards);
      return;
    }

    setBossBattlePhase("defeat");
    onBossBattleEnd?.(false, null);
  }, [
    isBossBattle,
    bossId,
    bossVersion,
    context?.battleOver,
    context?.playerWon,
    startDialog,
    onBossBattleEnd,
  ]);

  return {
    bossBattlePhase,
    phaseDialogText,
    bossRewards,
  };
}
