import { useCallback, useEffect, useRef } from "react";
import { useBattleStore } from "@/store/battleStore";

interface UseBattleGameLoopParams {
  isRunning: boolean;
  updateBattle: (delta: number) => void;
  updateDialog: (delta: number) => void;
  shouldPauseBattle: boolean;
  onFrame?: (delta: number) => void;
}

/**
 * requestAnimationFrame loop for battle screen updates.
 */
export function useBattleGameLoop({
  isRunning,
  updateBattle,
  updateDialog,
  shouldPauseBattle,
  onFrame,
}: UseBattleGameLoopParams): void {
  const lastTimeRef = useRef<number>(Date.now());
  const frameIdRef = useRef<number | null>(null);

  const gameLoop = useCallback(() => {
    const now = Date.now();
    const delta = now - lastTimeRef.current;
    lastTimeRef.current = now;

    // Dialog should keep updating even when battle simulation is paused.
    updateDialog(delta);

    if (shouldPauseBattle) {
      frameIdRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    onFrame?.(delta);
    updateBattle(delta);

    if (useBattleStore.getState().isRunning) {
      frameIdRef.current = requestAnimationFrame(gameLoop);
    }
  }, [onFrame, shouldPauseBattle, updateBattle, updateDialog]);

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
}
