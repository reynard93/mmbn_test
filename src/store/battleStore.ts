/**
 * Battle Store - Zustand state management for battle system
 * Manages battle context, state machine, and UI state
 */

import { create } from "zustand";
import type { ChipInstance } from "@/types/chip";
import type { BattleConfig } from "@/types/battle";
import {
  createBattleContext,
  generateChipPool,
  canSelectChip,
  type BattleContext,
  type BattlePhase,
} from "@/game/battle/BattleContext";
import {
  BattleStateMachine,
  createBattleStateMachine,
} from "@/game/battle/BattleStateMachine";
import {
  createIntroPhase,
  createChipSelectPhase,
  createExecutionPhase,
  createResultPhase,
} from "@/game/battle/phases";
import { spawnEnemies, spawnPlayer, MOCK_ENEMY_CONFIGS } from "@/data/mockEnemies";
import { inputManager, type Direction } from "@/game/input/InputManager";
import { ComponentTypes } from "@/game/ecs/types";
import type { PositionComponent } from "@/game/ecs/components/PositionComponent";

// ============================================================================
// Store Interface
// ============================================================================

interface BattleStore {
  // Core State
  context: BattleContext | null;
  stateMachine: BattleStateMachine | null;
  isRunning: boolean;

  // UI State
  showChipSelect: boolean;
  selectedChipIndices: number[];

  // Actions
  startBattle: (config: BattleConfig) => void;
  endBattle: () => void;
  update: (delta: number) => void;
  movePlayer: (direction: Direction) => void;

  // Chip Selection
  selectChip: (index: number) => void;
  deselectChip: (index: number) => void;
  confirmChipSelection: () => void;
  skipChipSelection: () => void;

  // UI Actions
  setShowChipSelect: (show: boolean) => void;
  openChipSelect: () => void;
  closeChipSelect: () => void;

  // Getters (computed from context)
  getPlayerHP: () => number;
  getPlayerMaxHP: () => number;
  getCustomGauge: () => number;
  getSelectedChips: () => ChipInstance[];
  getChipPool: () => ChipInstance[];
  getCurrentPhase: () => BattlePhase | null;
}

// ============================================================================
// Store Implementation
// ============================================================================

export const useBattleStore = create<BattleStore>((set, get) => ({
  // Initial State
  context: null,
  stateMachine: null,
  isRunning: false,
  showChipSelect: false,
  selectedChipIndices: [],

  // ==========================================================================
  // Battle Lifecycle
  // ==========================================================================

  startBattle: (config: BattleConfig) => {
    // Create battle context
    const context = createBattleContext(config);

    // Spawn player into the world
    const playerId = spawnPlayer(
      context.world,
      context.grid,
      context.playerHP,
      context.playerMaxHP,
      context.playerEntityId
    );
    console.debug(`Spawned player: ${playerId}`);

    // Spawn mock enemies into the world
    const enemyIds = spawnEnemies(context.world, context.grid, MOCK_ENEMY_CONFIGS);
    context.enemyIds = enemyIds;
    
    console.debug(`Spawned ${enemyIds.length} enemies:`, enemyIds);
    console.debug(`World entity count: ${context.world.getEntityCount()}`);

    // Generate initial chip pool
    context.chipPool = generateChipPool(context);

    // Create state machine
    const stateMachine = createBattleStateMachine(context);

    // Register phase handlers
    stateMachine.registerPhases({
      intro: createIntroPhase(),
      chip_select: createChipSelectPhase(),
      execution: createExecutionPhase(),
      result: createResultPhase(),
    });

    // Initialize state machine
    stateMachine.initialize();

    set({
      context,
      stateMachine,
      isRunning: true,
      showChipSelect: false,
      selectedChipIndices: [],
    });
  },

  endBattle: () => {
    set({
      context: null,
      stateMachine: null,
      isRunning: false,
      showChipSelect: false,
      selectedChipIndices: [],
    });
  },

  update: (delta: number) => {
    const { stateMachine, context, isRunning } = get();

    if (!stateMachine || !context || !isRunning) {
      return;
    }

    // Update state machine
    stateMachine.update(delta);

    // Check for phase transitions that affect UI
    const currentPhase = stateMachine.getCurrentPhase();

    // Auto-open chip select when entering chip_select phase
    if (currentPhase === "chip_select" && !get().showChipSelect) {
      set({ showChipSelect: true });
    }

    // Auto-close chip select when leaving chip_select phase
    if (currentPhase !== "chip_select" && get().showChipSelect) {
      set({ showChipSelect: false, selectedChipIndices: [] });
    }

    // Check for battle end
    if (context.battleOver) {
      set({ isRunning: false });
    }

    // Force re-render by updating context reference
    set({ context: { ...context } });
  },

  // ==========================================================================
  // Player Movement
  // ==========================================================================

  movePlayer: (direction: Direction) => {
    const { context, stateMachine } = get();

    // Only allow movement during execution phase
    if (!context || !stateMachine) return;
    const phase = stateMachine.getCurrentPhase();
    if (phase !== "execution") {
      console.debug(`movePlayer blocked: phase is ${phase}, not execution`);
      return;
    }
    if (!direction) return;
    console.debug(`movePlayer called: direction=${direction}`);

    const playerEntity = context.world.getEntity(context.playerEntityId);
    if (!playerEntity) return;

    const position = playerEntity.getComponent<PositionComponent>(ComponentTypes.POSITION);
    if (!position) return;

    // Calculate new position based on direction
    let newX = position.gridX;
    let newY = position.gridY;

    switch (direction) {
      case "up":
        newY = Math.max(0, newY - 1);
        break;
      case "down":
        newY = Math.min(2, newY + 1);
        break;
      case "left":
        newX = Math.max(0, newX - 1);
        break;
      case "right":
        // Player can only move within their side (columns 0-2)
        newX = Math.min(2, newX + 1);
        break;
    }

    // Don't move if position didn't change
    if (newX === position.gridX && newY === position.gridY) return;

    // Try to move on grid
    const moved = context.grid.moveEntity(context.playerEntityId, newX, newY);
    
    if (moved) {
      // Update entity's position component
      position.gridX = newX;
      position.gridY = newY;
      position.x = newX * 40; // Update pixel position (40px per grid cell)
      position.y = newY * 40;
      
      console.debug(`Player moved to grid (${newX}, ${newY})`);
      
      // Trigger re-render
      set({ context: { ...context } });
    } else {
      console.debug(`Player move failed: target (${newX}, ${newY}) blocked or same position`);
    }
  },

  // ==========================================================================
  // Chip Selection
  // ==========================================================================

  selectChip: (index: number) => {
    const { context, selectedChipIndices } = get();

    if (!context || index < 0 || index >= context.chipPool.length) {
      return;
    }

    // Already selected?
    if (selectedChipIndices.includes(index)) {
      return;
    }

    // Max 5 chips
    if (selectedChipIndices.length >= 5) {
      return;
    }

    const chip = context.chipPool[index];
    if (!chip) {
      return;
    }

    // Get currently selected chips
    const currentSelection = selectedChipIndices
      .map((i) => context.chipPool[i])
      .filter((c): c is ChipInstance => c !== undefined);

    // Check if chip can be selected
    if (!canSelectChip(chip, currentSelection)) {
      return;
    }

    set({ selectedChipIndices: [...selectedChipIndices, index] });
  },

  deselectChip: (index: number) => {
    const { selectedChipIndices } = get();
    set({
      selectedChipIndices: selectedChipIndices.filter((i) => i !== index),
    });
  },

  confirmChipSelection: () => {
    const { context, stateMachine, selectedChipIndices } = get();

    if (!context || !stateMachine) {
      return;
    }

    // Move selected chips to context
    const selectedChips = selectedChipIndices
      .map((i) => context.chipPool[i])
      .filter((c): c is ChipInstance => c !== undefined);

    context.selectedChips = selectedChips;

    // Remove selected chips from pool (they're used)
    context.chipPool = context.chipPool.filter(
      (_, i) => !selectedChipIndices.includes(i)
    );

    // Transition to execution phase
    stateMachine.transitionTo("execution");

    set({
      showChipSelect: false,
      selectedChipIndices: [],
      context: { ...context },
    });
  },

  skipChipSelection: () => {
    const { context, stateMachine } = get();

    if (!context || !stateMachine) {
      return;
    }

    // No chips selected
    context.selectedChips = [];

    // Transition to execution phase
    stateMachine.transitionTo("execution");

    set({
      showChipSelect: false,
      selectedChipIndices: [],
      context: { ...context },
    });
  },

  // ==========================================================================
  // UI Actions
  // ==========================================================================

  setShowChipSelect: (show: boolean) => {
    set({ showChipSelect: show });
  },

  openChipSelect: () => {
    const { context } = get();

    if (!context) {
      return;
    }

    // Only allow opening if custom gauge is full
    if (context.customGauge < 100) {
      return;
    }

    set({ showChipSelect: true });
  },

  closeChipSelect: () => {
    set({ showChipSelect: false, selectedChipIndices: [] });
  },

  // ==========================================================================
  // Getters
  // ==========================================================================

  getPlayerHP: () => {
    const { context } = get();
    return context?.playerHP ?? 0;
  },

  getPlayerMaxHP: () => {
    const { context } = get();
    return context?.playerMaxHP ?? 0;
  },

  getCustomGauge: () => {
    const { context } = get();
    return context?.customGauge ?? 0;
  },

  getSelectedChips: () => {
    const { context } = get();
    return context?.selectedChips ?? [];
  },

  getChipPool: () => {
    const { context } = get();
    return context?.chipPool ?? [];
  },

  getCurrentPhase: () => {
    const { stateMachine } = get();
    return stateMachine?.getCurrentPhase() ?? null;
  },
}));

// ============================================================================
// Selector Hooks (for optimized re-renders)
// ============================================================================

export const usePlayerHP = () => useBattleStore((state) => state.context?.playerHP ?? 0);
export const usePlayerMaxHP = () => useBattleStore((state) => state.context?.playerMaxHP ?? 0);
export const useCustomGauge = () => useBattleStore((state) => state.context?.customGauge ?? 0);
export const useSelectedChips = () => useBattleStore((state) => state.context?.selectedChips ?? []);
export const useChipPool = () => useBattleStore((state) => state.context?.chipPool ?? []);
export const useShowChipSelect = () => useBattleStore((state) => state.showChipSelect);
export const useIsRunning = () => useBattleStore((state) => state.isRunning);
export const useBattlePhase = () => useBattleStore((state) => state.stateMachine?.getCurrentPhase() ?? null);
