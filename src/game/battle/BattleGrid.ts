/**
 * BattleGrid - 6x3 battle grid data structure and management
 * Based on MECHANICS.md Section 1.1, 1.4, 8.3
 */

import type { Panel, PanelOwner, GridPosition } from "@/types/battle";
import type { PanelType } from "@/types/chip";
import type { EntityId } from "../ecs/types";
import { GRID_WIDTH, GRID_HEIGHT, PLAYER_COLUMNS, ENEMY_COLUMNS } from "@/types/battle";

/**
 * Default panel regeneration time in milliseconds
 * Holes regenerate after ~3 turns (approximately 5 seconds at 60fps)
 */
const PANEL_REGENERATION_TIME = 5000;

/**
 * Creates a default panel at the given position
 */
function createDefaultPanel(x: number, y: number): Panel {
  const owner: PanelOwner = x < 3 ? "player" : "enemy";
  return {
    x,
    y,
    type: "Normal",
    owner,
    crackLevel: 0,
    regenerationTimer: 0,
    occupantId: undefined,
    arrowDirection: undefined,
    magnetDirection: undefined,
  };
}

/**
 * BattleGrid manages the 6x3 battle field
 * 
 * Grid layout:
 * - Columns 0-2: Player side (initially owned by player)
 * - Columns 3-5: Enemy side (initially owned by enemy)
 * - Rows 0-2: Top to bottom
 * 
 * Indexed as panels[y][x] for row-major access
 */
export class BattleGrid {
  private readonly panels: Panel[][];
  private readonly entityPositions: Map<EntityId, GridPosition>;

  constructor(initialGrid?: Panel[][]) {
    this.entityPositions = new Map();

    if (initialGrid) {
      this.panels = initialGrid;
    } else {
      // Initialize 6x3 grid with default panels
      this.panels = Array.from({ length: GRID_HEIGHT }, (_, y) =>
        Array.from({ length: GRID_WIDTH }, (_, x) => createDefaultPanel(x, y))
      );
    }
  }

  // ============================================================================
  // Panel Access
  // ============================================================================

  /**
   * Get panel at specific coordinates
   * @returns Panel or null if out of bounds
   */
  getPanel(x: number, y: number): Panel | null {
    if (!this.isValidPosition(x, y)) {
      return null;
    }
    const row = this.panels[y];
    if (!row) return null;
    return row[x] ?? null;
  }

  /**
   * Get panel at grid position object
   */
  getPanelAt(gridPos: GridPosition): Panel | null {
    return this.getPanel(gridPos.x, gridPos.y);
  }

  /**
   * Check if position is within grid bounds
   */
  isValidPosition(x: number, y: number): boolean {
    return x >= 0 && x < GRID_WIDTH && y >= 0 && y < GRID_HEIGHT;
  }

  /**
   * Get the entire grid (read-only access)
   */
  getAllPanels(): readonly Panel[][] {
    return this.panels;
  }

  // ============================================================================
  // Panel Modification
  // ============================================================================

  /**
   * Set panel type at position
   */
  setPanelType(x: number, y: number, type: PanelType): void {
    const panel = this.getPanel(x, y);
    if (panel) {
      panel.type = type;
      // Reset crack level when type changes (unless it's a crack/hole type)
      if (type !== "Cracked" && type !== "Hole") {
        panel.crackLevel = 0;
      }
    }
  }

  /**
   * Crack a panel (Normal -> Cracked -> Hole)
   */
  crackPanel(x: number, y: number): void {
    const panel = this.getPanel(x, y);
    if (!panel) return;

    if (panel.crackLevel === 0) {
      panel.crackLevel = 1;
      panel.type = "Cracked";
    } else if (panel.crackLevel === 1) {
      this.breakPanel(x, y);
    }
  }

  /**
   * Break a panel (becomes Hole)
   */
  breakPanel(x: number, y: number): void {
    const panel = this.getPanel(x, y);
    if (!panel) return;

    panel.crackLevel = 2;
    panel.type = "Hole";
    panel.regenerationTimer = PANEL_REGENERATION_TIME;
  }

  /**
   * Repair a panel (Hole -> Normal)
   */
  repairPanel(x: number, y: number): void {
    const panel = this.getPanel(x, y);
    if (!panel) return;

    panel.crackLevel = 0;
    panel.type = "Normal";
    panel.regenerationTimer = 0;
  }

  /**
   * Set panel ownership
   */
  setPanelOwner(x: number, y: number, owner: PanelOwner): void {
    const panel = this.getPanel(x, y);
    if (panel) {
      panel.owner = owner;
    }
  }

  /**
   * Set arrow direction for Arrow panels
   */
  setArrowDirection(x: number, y: number, direction: "up" | "down" | "left" | "right"): void {
    const panel = this.getPanel(x, y);
    if (panel && panel.type === "Arrow") {
      panel.arrowDirection = direction;
    }
  }

  /**
   * Set magnet direction for Magnet panels
   */
  setMagnetDirection(x: number, y: number, direction: "pull" | "push"): void {
    const panel = this.getPanel(x, y);
    if (panel && panel.type === "Magnet") {
      panel.magnetDirection = direction;
    }
  }

  // ============================================================================
  // Entity Placement
  // ============================================================================

  /**
   * Place an entity on the grid
   * @returns true if placement successful, false if position invalid or occupied
   */
  placeEntity(entityId: EntityId, x: number, y: number): boolean {
    const panel = this.getPanel(x, y);
    if (!panel) return false;

    // Check if panel is already occupied
    if (panel.occupantId !== undefined) {
      return false;
    }

    // Check if panel is passable (not a hole)
    if (panel.type === "Hole") {
      return false;
    }

    // Remove entity from previous position if any
    this.removeEntity(entityId);

    // Place entity
    panel.occupantId = entityId;
    this.entityPositions.set(entityId, { x, y });
    return true;
  }

  /**
   * Remove an entity from the grid
   */
  removeEntity(entityId: EntityId): void {
    const pos = this.entityPositions.get(entityId);
    if (pos) {
      const panel = this.getPanel(pos.x, pos.y);
      if (panel && panel.occupantId === entityId) {
        panel.occupantId = undefined;
      }
      this.entityPositions.delete(entityId);
    }
  }

  /**
   * Get entity at position
   */
  getEntityAt(x: number, y: number): EntityId | null {
    const panel = this.getPanel(x, y);
    return panel?.occupantId ?? null;
  }

  /**
   * Get position of an entity
   */
  getEntityPosition(entityId: EntityId): GridPosition | null {
    return this.entityPositions.get(entityId) ?? null;
  }

  /**
   * Move entity to new position (internal use)
   * Does not validate movement rules - use GridMovement for that
   */
  moveEntity(entityId: EntityId, newX: number, newY: number): boolean {
    const currentPos = this.entityPositions.get(entityId);
    if (!currentPos) return false;

    const targetPanel = this.getPanel(newX, newY);
    if (!targetPanel || targetPanel.occupantId !== undefined) return false;

    // Clear old position
    const oldPanel = this.getPanel(currentPos.x, currentPos.y);
    if (oldPanel) {
      oldPanel.occupantId = undefined;
    }

    // Set new position
    targetPanel.occupantId = entityId;
    this.entityPositions.set(entityId, { x: newX, y: newY });
    return true;
  }

  // ============================================================================
  // Queries
  // ============================================================================

  /**
   * Get all panels on player side (columns 0-2)
   */
  getPlayerSidePanels(): Panel[] {
    const panels: Panel[] = [];
    for (let y = 0; y < GRID_HEIGHT; y++) {
      for (const x of PLAYER_COLUMNS) {
        const panel = this.getPanel(x, y);
        if (panel) panels.push(panel);
      }
    }
    return panels;
  }

  /**
   * Get all panels on enemy side (columns 3-5)
   */
  getEnemySidePanels(): Panel[] {
    const panels: Panel[] = [];
    for (let y = 0; y < GRID_HEIGHT; y++) {
      for (const x of ENEMY_COLUMNS) {
        const panel = this.getPanel(x, y);
        if (panel) panels.push(panel);
      }
    }
    return panels;
  }

  /**
   * Get all panels owned by a specific side
   */
  getPanelsByOwner(owner: PanelOwner): Panel[] {
    const panels: Panel[] = [];
    for (let y = 0; y < GRID_HEIGHT; y++) {
      for (let x = 0; x < GRID_WIDTH; x++) {
        const panel = this.getPanel(x, y);
        if (panel && panel.owner === owner) {
          panels.push(panel);
        }
      }
    }
    return panels;
  }

  /**
   * Get empty (unoccupied and passable) panels on a side
   */
  getEmptyPanels(side: "player" | "enemy"): Panel[] {
    const sidePanels = side === "player" ? this.getPlayerSidePanels() : this.getEnemySidePanels();
    return sidePanels.filter(
      (panel) => panel.occupantId === undefined && panel.type !== "Hole"
    );
  }

  /**
   * Get all panels of a specific type
   */
  getPanelsByType(type: PanelType): Panel[] {
    const panels: Panel[] = [];
    for (let y = 0; y < GRID_HEIGHT; y++) {
      for (let x = 0; x < GRID_WIDTH; x++) {
        const panel = this.getPanel(x, y);
        if (panel && panel.type === type) {
          panels.push(panel);
        }
      }
    }
    return panels;
  }

  /**
   * Get panels in a row
   */
  getRow(y: number): Panel[] {
    if (y < 0 || y >= GRID_HEIGHT) return [];
    const row = this.panels[y];
    return row ? [...row] : [];
  }

  /**
   * Get panels in a column
   */
  getColumn(x: number): Panel[] {
    if (x < 0 || x >= GRID_WIDTH) return [];
    const result: Panel[] = [];
    for (let y = 0; y < GRID_HEIGHT; y++) {
      const panel = this.getPanel(x, y);
      if (panel) result.push(panel);
    }
    return result;
  }

  // ============================================================================
  // Area Grab
  // ============================================================================

  /**
   * Area Grab - steal the frontmost enemy column
   * Player side expands right, enemy side shrinks
   */
  areaGrab(side: "player" | "enemy"): void {
    if (side === "player") {
      // Find the leftmost enemy-owned column
      for (let x = 0; x < GRID_WIDTH; x++) {
        const column = this.getColumn(x);
        if (column.some((panel) => panel.owner === "enemy")) {
          // Convert this column to player ownership
          for (let y = 0; y < GRID_HEIGHT; y++) {
            const panel = this.getPanel(x, y);
            if (panel && panel.owner === "enemy") {
              panel.owner = "player";
            }
          }
          return;
        }
      }
    } else {
      // Find the rightmost player-owned column
      for (let x = GRID_WIDTH - 1; x >= 0; x--) {
        const column = this.getColumn(x);
        if (column.some((panel) => panel.owner === "player")) {
          // Convert this column to enemy ownership
          for (let y = 0; y < GRID_HEIGHT; y++) {
            const panel = this.getPanel(x, y);
            if (panel && panel.owner === "player") {
              panel.owner = "enemy";
            }
          }
          return;
        }
      }
    }
  }

  // ============================================================================
  // Update
  // ============================================================================

  /**
   * Update grid state (regenerate broken panels)
   * @param delta Time elapsed in milliseconds
   */
  update(delta: number): void {
    for (let y = 0; y < GRID_HEIGHT; y++) {
      for (let x = 0; x < GRID_WIDTH; x++) {
        const panel = this.getPanel(x, y);
        if (!panel) continue;

        // Regenerate holes over time
        if (panel.type === "Hole" && panel.regenerationTimer > 0) {
          panel.regenerationTimer -= delta;
          if (panel.regenerationTimer <= 0) {
            this.repairPanel(x, y);
          }
        }
      }
    }
  }

  // ============================================================================
  // Serialization
  // ============================================================================

  /**
   * Convert grid to serializable format
   */
  toJSON(): Panel[][] {
    return this.panels.map((row) =>
      row.map((panel) => ({ ...panel }))
    );
  }

  /**
   * Create grid from serialized data
   */
  static fromJSON(data: Panel[][]): BattleGrid {
    return new BattleGrid(data);
  }

  /**
   * Create a copy of the grid
   */
  clone(): BattleGrid {
    const clonedPanels = this.panels.map((row) =>
      row.map((panel) => ({ ...panel }))
    );
    const grid = new BattleGrid(clonedPanels);
    // Copy entity positions
    for (const [entityId, pos] of this.entityPositions) {
      grid.entityPositions.set(entityId, { ...pos });
    }
    return grid;
  }
}
