/**
 * GutsManAI - Dex's NetNavi boss battle
 * Based on MMBN1 GutsMan fight
 * 
 * GutsMan Attacks:
 * - GutsPunch: Cracks panel in front, shockwave down row
 * - GutsHammer: Cracks 3x3 area, high damage
 * - GutsMachGun: Rapid punches down the row
 * - ZArm: Reaches across to grab (Phase 2+)
 * 
 * Behavior:
 * - Phase 1 (100-50%): Basic attacks, moves slowly
 * - Phase 2 (50-25%): Faster, gains ZArm attack
 * - Phase 3 (25-0%): Super armor, very aggressive
 */

import type { Entity } from "../../ecs/Entity";
import type { World } from "../../ecs/World";
import type { BattleGrid } from "../../battle/BattleGrid";
import type { GridPosition } from "@/types/battle";
import { BaseBossAI, type BossPhaseConfig, type BossAttack } from "./BossAI";
import { registerAIBehavior } from "../EnemyAI";
import { ComponentTypes } from "../../ecs/types";
import type { AIComponent } from "../../ecs/components/AIComponent";

// ============================================================================
// GutsMan Configuration
// ============================================================================

const GUTSMAN_PHASES: BossPhaseConfig[] = [
  {
    hpThreshold: 1.0, // Phase 1: 100-50% HP
    attacks: ["gutsPunch", "gutsHammer"],
    attackInterval: 2500,
    speedMultiplier: 1.0,
    superArmor: false,
    enterDialog: "Guts! I'll crush you!",
  },
  {
    hpThreshold: 0.5, // Phase 2: 50-25% HP
    attacks: ["gutsPunch", "gutsHammer", "zArm"],
    attackInterval: 2000,
    speedMultiplier: 1.2,
    superArmor: false,
    enterDialog: "Grrr! Now I'm mad!",
  },
  {
    hpThreshold: 0.25, // Phase 3: 25-0% HP
    attacks: ["gutsPunch", "gutsHammer", "zArm", "gutsMachGun"],
    attackInterval: 1500,
    speedMultiplier: 1.5,
    superArmor: true,
    enterDialog: "GUUUUTS! Full power!",
  },
];

const GUTSMAN_ATTACKS: Map<string, BossAttack> = new Map([
  ["gutsPunch", {
    name: "gutsPunch",
    damage: 80,
    windupTime: 600,
    recoveryTime: 400,
    cooldown: 2000,
    currentCooldown: 0,
    rangeType: "whole_row",
  }],
  ["gutsHammer", {
    name: "gutsHammer",
    damage: 120,
    windupTime: 1000,
    recoveryTime: 800,
    cooldown: 4000,
    currentCooldown: 0,
    rangeType: "area",
    hitPattern: [
      { x: -1, y: -1 }, { x: 0, y: -1 }, { x: 1, y: -1 },
      { x: -1, y: 0 },  { x: 0, y: 0 },  { x: 1, y: 0 },
      { x: -1, y: 1 },  { x: 0, y: 1 },  { x: 1, y: 1 },
    ],
  }],
  ["zArm", {
    name: "zArm",
    damage: 60,
    windupTime: 400,
    recoveryTime: 600,
    cooldown: 3000,
    currentCooldown: 0,
    rangeType: "line",
  }],
  ["gutsMachGun", {
    name: "gutsMachGun",
    damage: 30, // Per hit, 5 hits
    windupTime: 300,
    recoveryTime: 1000,
    cooldown: 5000,
    currentCooldown: 0,
    rangeType: "whole_row",
  }],
]);

// ============================================================================
// GutsManAI
// ============================================================================

export class GutsManAI extends BaseBossAI {
  readonly name = "GutsMan";
  
  protected readonly phases = GUTSMAN_PHASES;
  protected readonly attacks = new Map(GUTSMAN_ATTACKS);
  protected readonly maxHP = 500;

  /** Track Z-Arm grab state */
  private isGrabbing: boolean = false;
  private grabbedEntityId: string | null = null;

  /** Mach gun hit counter */
  private machGunHits: number = 0;

  constructor() {
    super();
  }

  // ==========================================================================
  // Attack Implementation
  // ==========================================================================

  protected override executeAttack(
    entity: Entity,
    world: World,
    grid: BattleGrid,
    attack: BossAttack
  ): void {
    const pos = this.getEntityPosition(entity, grid);
    if (!pos) return;

    // Store attack name for animation system
    const ai = entity.getComponent<AIComponent>(ComponentTypes.AI);
    if (ai) {
      ai.stateData["executingAttack"] = attack.name;
    }

    switch (attack.name) {
      case "gutsPunch":
        this.executeGutsPunch(entity, world, grid, pos);
        break;
      case "gutsHammer":
        this.executeGutsHammer(entity, world, grid, pos);
        break;
      case "zArm":
        this.executeZArm(entity, world, grid, pos);
        break;
      case "gutsMachGun":
        this.executeGutsMachGun(entity, world, grid, pos);
        break;
    }
  }

  /**
   * GutsPunch - Punch forward, shockwave travels down the row
   */
  private executeGutsPunch(
    entity: Entity,
    world: World,
    grid: BattleGrid,
    pos: GridPosition
  ): void {
    // Crack the panel directly in front
    const frontPanel = grid.getPanel(pos.x - 1, pos.y);
    if (frontPanel && frontPanel.crackLevel < 2) {
      frontPanel.crackLevel = 1; // Crack it
    }

    // Shockwave hits entire row on player side
    const rowTargets = this.getRowPositions(pos.y, true);
    for (const target of rowTargets) {
      this.dealDamage(world, grid, target, 80);
    }
  }

  /**
   * GutsHammer - Jump and slam, cracking 3x3 area
   */
  private executeGutsHammer(
    entity: Entity,
    world: World,
    grid: BattleGrid,
    pos: GridPosition
  ): void {
    const attack = this.attacks.get("gutsHammer");
    if (!attack?.hitPattern) return;

    // Find player position for targeting
    const targetPos = this.target ? grid.getEntityPosition(this.target) : null;
    const centerX = targetPos?.x ?? 1;
    const centerY = targetPos?.y ?? 1;

    // Hit all panels in pattern around target
    for (const offset of attack.hitPattern) {
      const hitX = centerX + offset.x;
      const hitY = centerY + offset.y;

      if (grid.isValidPosition(hitX, hitY)) {
        // Crack panel
        const panel = grid.getPanel(hitX, hitY);
        if (panel && panel.crackLevel < 2) {
          panel.crackLevel = 1;
        }

        // Deal damage
        this.dealDamage(world, grid, { x: hitX, y: hitY }, 120);
      }
    }
  }

  /**
   * Z-Arm - Reach across and grab player, pull toward enemy side
   */
  private executeZArm(
    entity: Entity,
    world: World,
    grid: BattleGrid,
    pos: GridPosition
  ): void {
    // Z-Arm reaches in the same row
    const rowTargets = this.getRowPositions(pos.y, true);
    
    for (const target of rowTargets) {
      const hitEntityId = grid.getEntityAt(target.x, target.y);
      if (hitEntityId) {
        // Deal initial grab damage
        this.dealDamage(world, grid, target, 60);

        // Try to pull entity one panel toward enemy side
        const newX = Math.min(target.x + 1, 2); // Keep on player side
        if (newX !== target.x && !grid.getEntityAt(newX, target.y)) {
          grid.moveEntity(hitEntityId, newX, target.y);
        }
        break; // Only grab one target
      }
    }
  }

  /**
   * GutsMachGun - Rapid punches down the row (5 hits)
   */
  private executeGutsMachGun(
    entity: Entity,
    world: World,
    grid: BattleGrid,
    pos: GridPosition
  ): void {
    // Each call is one hit of the mach gun
    this.machGunHits++;
    
    const rowTargets = this.getRowPositions(pos.y, true);
    for (const target of rowTargets) {
      // Lower damage per hit, but rapid
      this.dealDamage(world, grid, target, 30);
    }

    // Reset counter after 5 hits
    if (this.machGunHits >= 5) {
      this.machGunHits = 0;
    }
  }

  // ==========================================================================
  // Attack Validation
  // ==========================================================================

  protected override canUseAttack(
    entity: Entity,
    world: World,
    grid: BattleGrid,
    attack: BossAttack
  ): boolean {
    const pos = this.getEntityPosition(entity, grid);
    if (!pos || !this.target) return false;

    const targetPos = grid.getEntityPosition(this.target);
    if (!targetPos) return false;

    switch (attack.name) {
      case "gutsPunch":
      case "zArm":
      case "gutsMachGun":
        // These attacks work best when in same row
        return pos.y === targetPos.y;
      
      case "gutsHammer":
        // Hammer can hit anywhere
        return true;
      
      default:
        return true;
    }
  }

  // ==========================================================================
  // Movement Override
  // ==========================================================================

  protected override shouldMove(entity: Entity, world: World, grid: BattleGrid): boolean {
    const pos = this.getEntityPosition(entity, grid);
    if (!pos || !this.target) return false;

    const targetPos = grid.getEntityPosition(this.target);
    if (!targetPos) return false;

    // GutsMan prefers to be in the same row as the player
    if (pos.y !== targetPos.y) {
      return true;
    }

    // Small chance to move even when aligned
    return Math.random() < 0.2;
  }

  protected override selectMoveDirection(
    entity: Entity,
    world: World,
    grid: BattleGrid
  ): import("../EnemyAI").MoveDirection | null {
    const pos = this.getEntityPosition(entity, grid);
    if (!pos || !this.target) return null;

    const targetPos = grid.getEntityPosition(this.target);
    if (!targetPos) return null;

    // Prioritize row alignment
    if (pos.y < targetPos.y && pos.y < 2) return "down";
    if (pos.y > targetPos.y && pos.y > 0) return "up";

    // Random horizontal movement
    const directions: import("../EnemyAI").MoveDirection[] = [];
    if (pos.x > 3) directions.push("left");
    if (pos.x < 5) directions.push("right");

    if (directions.length === 0) return null;
    return directions[Math.floor(Math.random() * directions.length)] ?? null;
  }

  // ==========================================================================
  // Phase Transitions
  // ==========================================================================

  protected override onPhaseEnter(phaseIndex: number): void {
    // Could trigger dialog, special effects, etc.
    const phase = this.phases[phaseIndex];
    console.log(`GutsMan entering phase ${phaseIndex + 1}: ${phase?.enterDialog ?? ''}`);
  }

  /**
   * Get current GutsMan state for rendering
   */
  getGutsManState(): {
    bossState: string;
    phase: number;
    currentAttack: string | null;
    isGrabbing: boolean;
  } {
    return {
      bossState: this.bossState,
      phase: this.currentPhase,
      currentAttack: this.currentAttack?.name ?? null,
      isGrabbing: this.isGrabbing,
    };
  }
}

// Register the AI behavior
registerAIBehavior("gutsman", GutsManAI);
registerAIBehavior("gutsman.exe", GutsManAI);
