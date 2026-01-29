/**
 * NaviCust Grid System
 * Manages the 5x5 (or 7x7 in later games) NaviCustomizer grid
 * where players place programs to customize MegaMan
 */

import type { 
  NaviCustProgram, 
  ProgramColor 
} from "../../data/navicust/naviCustParts";
import { 
  getProgramShape,
  NAVICUST_PROGRAMS 
} from "../../data/navicust/naviCustParts";

// ============================================================================
// Grid Types
// ============================================================================

/**
 * Grid cell state
 */
export interface GridCell {
  /** Program ID occupying this cell (null if empty) */
  programId: number | null;
  /** Command line color (null if not a command line) */
  commandLineColor: ProgramColor | null;
  /** Whether this cell is part of a buggy placement */
  isBugged: boolean;
}

/**
 * Placed program info
 */
export interface PlacedProgram {
  /** Program data */
  program: NaviCustProgram;
  /** Grid position (top-left corner) */
  x: number;
  y: number;
  /** Rotation (0, 90, 180, 270 degrees) */
  rotation: 0 | 90 | 180 | 270;
  /** Whether placement violates color rules */
  isIllegal: boolean;
}

/**
 * NaviCust configuration result
 */
export interface NaviCustResult {
  /** HP bonus */
  hpBonus: number;
  /** Attack level bonus */
  attackBonus: number;
  /** Charge level bonus */
  chargeBonus: number;
  /** Rapid level bonus */
  rapidBonus: number;
  /** Custom chip bonus */
  customBonus: number;
  /** Active abilities */
  abilities: Set<string>;
  /** Active bugs (from illegal placements) */
  bugs: Set<string>;
  /** Special effects */
  specialEffects: Map<string, unknown>;
}

// ============================================================================
// NaviCustGrid Class
// ============================================================================

/**
 * NaviCust Grid Manager
 * Handles program placement, validation, and effect calculation
 */
export class NaviCustGrid {
  /** Grid size */
  readonly width: number;
  readonly height: number;
  
  /** Grid cells */
  private grid: GridCell[][];
  
  /** Placed programs */
  private placedPrograms: Map<number, PlacedProgram>;
  
  /** Command line colors by position */
  private commandLines: Map<string, ProgramColor>;
  
  /** Whether bug stopper is active */
  private hasBugStopper: boolean = false;

  constructor(width: number = 5, height: number = 5) {
    this.width = width;
    this.height = height;
    this.placedPrograms = new Map();
    this.commandLines = new Map();
    
    // Initialize grid
    this.grid = [];
    for (let y = 0; y < height; y++) {
      const row: GridCell[] = [];
      for (let x = 0; x < width; x++) {
        row.push({
          programId: null,
          commandLineColor: null,
          isBugged: false,
        });
      }
      this.grid.push(row);
    }
    
    // Set up default command lines (center cross pattern)
    this.setupDefaultCommandLines();
  }

  /**
   * Set up default command line pattern
   * Command lines form a plus shape through the center
   */
  private setupDefaultCommandLines(): void {
    const centerX = Math.floor(this.width / 2);
    const centerY = Math.floor(this.height / 2);
    
    // Horizontal command line (Pink)
    for (let x = 0; x < this.width; x++) {
      this.setCommandLine(x, centerY, "pink");
    }
    
    // Vertical command line (Yellow/Green/Blue/Red for corners)
    for (let y = 0; y < this.height; y++) {
      if (y !== centerY) { // Don't overwrite center
        // Alternate colors for variety
        const color: ProgramColor = y < centerY ? "yellow" : "blue";
        this.setCommandLine(centerX, y, color);
      }
    }
    
    // Corner colors
    if (this.width >= 5 && this.height >= 5) {
      this.setCommandLine(0, 0, "green");
      this.setCommandLine(this.width - 1, 0, "red");
      this.setCommandLine(0, this.height - 1, "red");
      this.setCommandLine(this.width - 1, this.height - 1, "green");
    }
  }

  /**
   * Set a command line color at a position
   */
  setCommandLine(x: number, y: number, color: ProgramColor): void {
    if (this.isValidPosition(x, y)) {
      this.commandLines.set(`${x},${y}`, color);
      const row = this.grid[y];
      const cell = row?.[x];
      if (cell) {
        cell.commandLineColor = color;
      }
    }
  }

  /**
   * Check if position is valid
   */
  isValidPosition(x: number, y: number): boolean {
    return x >= 0 && x < this.width && y >= 0 && y < this.height;
  }

  /**
   * Get cell at position
   */
  getCell(x: number, y: number): GridCell | null {
    if (!this.isValidPosition(x, y)) return null;
    return this.grid[y]?.[x] ?? null;
  }

  /**
   * Check if a program can be placed at a position
   */
  canPlaceProgram(
    program: NaviCustProgram, 
    x: number, 
    y: number, 
    rotation: 0 | 90 | 180 | 270 = 0
  ): boolean {
    const shape = this.getRotatedShape(program, rotation);
    
    // Check each cell the program would occupy
    for (let py = 0; py < shape.length; py++) {
      const shapeRow = shape[py];
      if (!shapeRow) continue;
      
      for (let px = 0; px < shapeRow.length; px++) {
        if (shapeRow[px]) {
          const gridX = x + px;
          const gridY = y + py;
          
          // Check bounds
          if (!this.isValidPosition(gridX, gridY)) return false;
          
          // Check if cell is already occupied
          const cell = this.grid[gridY]?.[gridX];
          if (cell?.programId !== null && cell?.programId !== undefined) return false;
        }
      }
    }
    
    return true;
  }

  /**
   * Place a program on the grid
   */
  placeProgram(
    program: NaviCustProgram,
    x: number,
    y: number,
    rotation: 0 | 90 | 180 | 270 = 0
  ): boolean {
    if (!this.canPlaceProgram(program, x, y, rotation)) return false;
    
    const shape = this.getRotatedShape(program, rotation);
    
    // Check if placement is legal (touches correct command line)
    const isIllegal = !this.isLegalPlacement(program, x, y, shape);
    
    // Place the program
    for (let py = 0; py < shape.length; py++) {
      const shapeRow = shape[py];
      if (!shapeRow) continue;
      
      for (let px = 0; px < shapeRow.length; px++) {
        if (shapeRow[px]) {
          const gridX = x + px;
          const gridY = y + py;
          const cell = this.grid[gridY]?.[gridX];
          if (cell) {
            cell.programId = program.id;
            cell.isBugged = isIllegal;
          }
        }
      }
    }
    
    // Store placement
    this.placedPrograms.set(program.id, {
      program,
      x,
      y,
      rotation,
      isIllegal,
    });
    
    // Check for bug stopper
    if (program.effectType === "special" && program.effectValue === "bugstop") {
      this.hasBugStopper = true;
    }
    
    return true;
  }

  /**
   * Remove a program from the grid
   */
  removeProgram(programId: number): boolean {
    const placed = this.placedPrograms.get(programId);
    if (!placed) return false;
    
    const shape = this.getRotatedShape(placed.program, placed.rotation);
    
    // Clear cells
    for (let py = 0; py < shape.length; py++) {
      const shapeRow = shape[py];
      if (!shapeRow) continue;
      
      for (let px = 0; px < shapeRow.length; px++) {
        if (shapeRow[px]) {
          const gridX = placed.x + px;
          const gridY = placed.y + py;
          const cell = this.grid[gridY]?.[gridX];
          if (cell) {
            cell.programId = null;
            cell.isBugged = false;
          }
        }
      }
    }
    
    this.placedPrograms.delete(programId);
    
    // Re-check bug stopper
    this.hasBugStopper = false;
    for (const p of Array.from(this.placedPrograms.values())) {
      if (p.program.effectType === "special" && p.program.effectValue === "bugstop") {
        this.hasBugStopper = true;
        break;
      }
    }
    
    return true;
  }

  /**
   * Check if placement follows color rules
   */
  private isLegalPlacement(
    program: NaviCustProgram,
    x: number,
    y: number,
    shape: boolean[][]
  ): boolean {
    // White programs can be placed anywhere
    if (program.color === "white") return true;
    
    // Colored programs must touch a command line of the same color
    for (let py = 0; py < shape.length; py++) {
      const shapeRow = shape[py];
      if (!shapeRow) continue;
      
      for (let px = 0; px < shapeRow.length; px++) {
        if (shapeRow[px]) {
          const gridX = x + px;
          const gridY = y + py;
          const cell = this.getCell(gridX, gridY);
          
          if (cell?.commandLineColor === program.color) {
            return true; // Found matching command line
          }
        }
      }
    }
    
    return false; // No matching command line touched
  }

  /**
   * Rotate a program shape
   */
  private getRotatedShape(program: NaviCustProgram, rotation: 0 | 90 | 180 | 270): boolean[][] {
    let shape = getProgramShape(program);
    
    // Apply rotation
    for (let i = 0; i < rotation / 90; i++) {
      shape = this.rotateShape90(shape);
    }
    
    return shape;
  }

  /**
   * Rotate shape 90 degrees clockwise
   */
  private rotateShape90(shape: boolean[][]): boolean[][] {
    const rows = shape.length;
    const cols = shape[0]?.length ?? 0;
    const rotated: boolean[][] = [];
    
    for (let x = 0; x < cols; x++) {
      const newRow: boolean[] = [];
      for (let y = rows - 1; y >= 0; y--) {
        newRow.push(shape[y]?.[x] ?? false);
      }
      rotated.push(newRow);
    }
    
    return rotated;
  }

  /**
   * Calculate all active effects from placed programs
   */
  calculateEffects(): NaviCustResult {
    const result: NaviCustResult = {
      hpBonus: 0,
      attackBonus: 0,
      chargeBonus: 0,
      rapidBonus: 0,
      customBonus: 0,
      abilities: new Set(),
      bugs: new Set(),
      specialEffects: new Map(),
    };
    
    for (const placed of Array.from(this.placedPrograms.values())) {
      const { program, isIllegal } = placed;
      
      // Add bug if illegal placement and no bug stopper
      if (isIllegal && !this.hasBugStopper && program.bugEffect) {
        result.bugs.add(program.bugEffect);
      }
      
      // Apply effect based on type
      switch (program.effectType) {
        case "hp_boost":
          result.hpBonus += program.effectValue as number;
          break;
          
        case "attack_boost":
          result.attackBonus += program.effectValue as number;
          break;
          
        case "charge_boost":
          result.chargeBonus += program.effectValue as number;
          break;
          
        case "rapid_boost":
          result.rapidBonus += program.effectValue as number;
          break;
          
        case "custom_boost":
          result.customBonus += program.effectValue as number;
          break;
          
        case "movement":
        case "defense":
        case "status_immunity":
          result.abilities.add(program.effectValue as string);
          break;
          
        case "element_boost":
        case "buster_change":
        case "special":
          if (typeof program.effectValue === 'object') {
            result.specialEffects.set(program.name, program.effectValue);
          } else {
            result.abilities.add(program.effectValue as string);
          }
          break;
      }
    }
    
    return result;
  }

  /**
   * Get all placed programs
   */
  getPlacedPrograms(): PlacedProgram[] {
    return Array.from(this.placedPrograms.values());
  }

  /**
   * Clear the entire grid
   */
  clear(): void {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const cell = this.grid[y]?.[x];
        if (cell) {
          cell.programId = null;
          cell.isBugged = false;
        }
      }
    }
    this.placedPrograms.clear();
    this.hasBugStopper = false;
  }

  /**
   * Export grid state for saving
   */
  exportState(): { programs: Array<{ id: number; x: number; y: number; rotation: 0 | 90 | 180 | 270 }> } {
    const programs: Array<{ id: number; x: number; y: number; rotation: 0 | 90 | 180 | 270 }> = [];
    
    for (const placed of Array.from(this.placedPrograms.values())) {
      programs.push({
        id: placed.program.id,
        x: placed.x,
        y: placed.y,
        rotation: placed.rotation,
      });
    }
    
    return { programs };
  }

  /**
   * Import grid state from save
   */
  importState(state: { programs: Array<{ id: number; x: number; y: number; rotation: 0 | 90 | 180 | 270 }> }): void {
    this.clear();
    
    for (const p of state.programs) {
      const program = NAVICUST_PROGRAMS.find(prog => prog.id === p.id);
      if (program) {
        this.placeProgram(program, p.x, p.y, p.rotation);
      }
    }
  }

  /**
   * Get visual representation of grid (for debugging/display)
   */
  toAscii(): string {
    let result = '';
    
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const cell = this.grid[y]?.[x];
        if (!cell) {
          result += '?';
        } else if (cell.programId !== null) {
          result += cell.isBugged ? 'X' : '#';
        } else if (cell.commandLineColor) {
          result += (cell.commandLineColor[0] ?? '.').toUpperCase();
        } else {
          result += '.';
        }
      }
      result += '\n';
    }
    
    return result;
  }
}
