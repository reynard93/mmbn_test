/**
 * ProtoManAI - Chaud's NetNavi boss battle (Blues.EXE)
 * Based on MMBN ProtoMan/Blues fights
 * 
 * ProtoMan Attacks:
 * - WideSword: Wide slash hitting 2 columns
 * - LongSword: Long reach slash hitting 3 columns
 * - FighterSword: Step-sword attack, moves forward then slashes
 * - DeltaRay: (Phase 3) Triple slash combo
 * - ProtoStrike: (Phase 3) Shield counter - if hit, counters with massive damage
 * 
 * Behavior:
 * - Phase 1 (100-60%): Basic sword attacks, evasive
 * - Phase 2 (60-30%): Faster, more aggressive
 * - Phase 3 (30-0%): DeltaRay combo, ProtoStrike counter
 * 
 * ProtoMan is known for being extremely fast and evasive
 */

import type { Entity } from "../../ecs/Entity";
import type { World } from "../../ecs/World";
import type { BattleGrid } from "../../battle/BattleGrid";
import type { GridPosition } from "@/types/battle";
import { BaseBossAI, type BossPhaseConfig, type BossAttack, type BossState } from "./BossAI";
import { registerAIBehavior } from "../EnemyAI";
import { ComponentTypes } from "../../ecs/types";
import type { AIComponent } from "../../ecs/components/AIComponent";
import type { HealthComponent } from "../../ecs/components/HealthComponent";

// ============================================================================
// ProtoMan Configuration
// ============================================================================

const PROTOMAN_PHASES: BossPhaseConfig[] = [
  {
    hpThreshold: 1.0, // Phase 1: 100-60% HP
    attacks: ["wideSword", "longSword"],
    attackInterval: 2000,
    speedMultiplier: 1.0,
    superArmor: false,
    enterDialog: "...",
  },
  {
    hpThreshold: 0.6, // Phase 2: 60-30% HP
    attacks: ["wideSword", "longSword", "fighterSword"],
    attackInterval: 1500,
    speedMultiplier: 1.5,
    superArmor: false,
    enterDialog: "Not bad... but not good enough.",
  },
  {
    hpThreshold: 0.3, // Phase 3: 30-0% HP
    attacks: ["wideSword", "longSword", "fighterSword", "deltaRay", "protoStrike"],
    attackInterval: 1200,
    speedMultiplier: 2.0,
    superArmor: false, // ProtoMan relies on evasion, not armor
    enterDialog: "Time to get serious. DeltaRay Edge!",
  },
];

const PROTOMAN_ATTACKS: Map<string, BossAttack> = new Map([
  ["wideSword", {
    name: "wideSword",
    damage: 100,
    windupTime: 300,
    recoveryTime: 300,
    cooldown: 1500,
    currentCooldown: 0,
    rangeType: "area",
    hitPattern: [
      { x: -1, y: -1 }, { x: -2, y: -1 },
      { x: -1, y: 0 },  { x: -2, y: 0 },
      { x: -1, y: 1 },  { x: -2, y: 1 },
    ],
  }],
  ["longSword", {
    name: "longSword",
    damage: 80,
    windupTime: 350,
    recoveryTime: 350,
    cooldown: 1800,
    currentCooldown: 0,
    rangeType: "line",
    hitPattern: [
      { x: -1, y: 0 }, { x: -2, y: 0 }, { x: -3, y: 0 },
    ],
  }],
  ["fighterSword", {
    name: "fighterSword",
    damage: 120,
    windupTime: 200,
    recoveryTime: 500,
    cooldown: 2500,
    currentCooldown: 0,
    rangeType: "melee",
  }],
  ["deltaRay", {
    name: "deltaRay",
    damage: 100, // Per hit, 3 hits total
    windupTime: 400,
    recoveryTime: 800,
    cooldown: 5000,
    currentCooldown: 0,
    rangeType: "multi_panel",
  }],
  ["protoStrike", {
    name: "protoStrike",
    damage: 200,
    windupTime: 0, // Instant counter
    recoveryTime: 600,
    cooldown: 6000,
    currentCooldown: 0,
    rangeType: "whole_row",
  }],
]);

// ============================================================================
// ProtoManAI
// ============================================================================

export class ProtoManAI extends BaseBossAI {
  readonly name = "ProtoMan";
  
  protected readonly phases = PROTOMAN_PHASES;
  protected readonly attacks = new Map(PROTOMAN_ATTACKS);
  protected readonly maxHP = 600;

  /** Shield state for ProtoStrike counter */
  private shieldActive: boolean = false;
  private shieldTimer: number = 0;
  private readonly shieldDuration: number = 1500;

  /** DeltaRay combo state */
  private deltaRayHits: number = 0;
  private deltaRayPositions: GridPosition[] = [];

  /** FighterSword movement tracking */
  private originalPosition: GridPosition | null = null;

  /** Evasion cooldown */
  private evasionCooldown: number = 0;

  constructor() {
    super();
    this.attackCooldown = 1000;
  }

  // ==========================================================================
  // Override Update for Shield Mechanic
  // ==========================================================================

  override update(entity: Entity, world: World, grid: BattleGrid, delta: number): void {
    // Update shield timer
    if (this.shieldActive) {
      this.shieldTimer -= delta;
      if (this.shieldTimer <= 0) {
        this.shieldActive = false;
      }
    }

    // Update evasion cooldown
    if (this.evasionCooldown > 0) {
      this.evasionCooldown -= delta;
    }

    // Store shield state for rendering
    const ai = entity.getComponent<AIComponent>(ComponentTypes.AI);
    if (ai) {
      ai.stateData["shieldActive"] = this.shieldActive;
    }

    super.update(entity, world, grid, delta);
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

    const ai = entity.getComponent<AIComponent>(ComponentTypes.AI);
    if (ai) {
      ai.stateData["executingAttack"] = attack.name;
    }

    switch (attack.name) {
      case "wideSword":
        this.executeWideSword(entity, world, grid, pos);
        break;
      case "longSword":
        this.executeLongSword(entity, world, grid, pos);
        break;
      case "fighterSword":
        this.executeFighterSword(entity, world, grid, pos);
        break;
      case "deltaRay":
        this.executeDeltaRay(entity, world, grid, pos);
        break;
      case "protoStrike":
        this.executeProtoStrike(entity, world, grid, pos);
        break;
    }
  }

  /**
   * WideSword - Wide slash hitting 2x3 area in front
   */
  private executeWideSword(
    entity: Entity,
    world: World,
    grid: BattleGrid,
    pos: GridPosition
  ): void {
    const attack = this.attacks.get("wideSword");
    if (!attack?.hitPattern) return;

    for (const offset of attack.hitPattern) {
      const hitX = pos.x + offset.x;
      const hitY = pos.y + offset.y;

      if (grid.isValidPosition(hitX, hitY)) {
        this.dealDamage(world, grid, { x: hitX, y: hitY }, 100);
      }
    }
  }

  /**
   * LongSword - Long reach slash hitting 3 panels in front
   */
  private executeLongSword(
    entity: Entity,
    world: World,
    grid: BattleGrid,
    pos: GridPosition
  ): void {
    const attack = this.attacks.get("longSword");
    if (!attack?.hitPattern) return;

    for (const offset of attack.hitPattern) {
      const hitX = pos.x + offset.x;
      const hitY = pos.y + offset.y;

      if (grid.isValidPosition(hitX, hitY)) {
        this.dealDamage(world, grid, { x: hitX, y: hitY }, 80);
      }
    }
  }

  /**
   * FighterSword - Step forward then slash
   */
  private executeFighterSword(
    entity: Entity,
    world: World,
    grid: BattleGrid,
    pos: GridPosition
  ): void {
    // Store original position
    this.originalPosition = { ...pos };

    // Move forward to column 3 (enemy side closest to player)
    const targetX = 3;
    if (pos.x !== targetX && !grid.getEntityAt(targetX, pos.y)) {
      grid.moveEntity(entity.id, targetX, pos.y);
    }

    // Slash the panel in front (column 2)
    const slashTargets = [
      { x: 2, y: pos.y - 1 },
      { x: 2, y: pos.y },
      { x: 2, y: pos.y + 1 },
    ];

    for (const target of slashTargets) {
      if (grid.isValidPosition(target.x, target.y)) {
        this.dealDamage(world, grid, target, 120);
      }
    }
  }

  /**
   * DeltaRay Edge - Triple slash combo hitting different positions
   */
  private executeDeltaRay(
    entity: Entity,
    world: World,
    grid: BattleGrid,
    pos: GridPosition
  ): void {
    if (this.deltaRayHits === 0) {
      // First hit - determine target positions
      this.deltaRayPositions = [];
      
      // Find player position
      const targetPos = this.target ? grid.getEntityPosition(this.target) : null;
      if (targetPos) {
        // Three slash positions forming a pattern
        this.deltaRayPositions = [
          { x: targetPos.x, y: targetPos.y },
          { x: Math.max(0, targetPos.x - 1), y: targetPos.y },
          { x: targetPos.x, y: Math.min(2, targetPos.y + 1) },
        ];
      }
    }

    // Execute current hit
    if (this.deltaRayHits < this.deltaRayPositions.length) {
      const hitPos = this.deltaRayPositions[this.deltaRayHits];
      if (!hitPos) {
        this.deltaRayHits++;
        return;
      }
      
      // Move to attack position (teleport-like speed)
      const attackX = Math.min(hitPos.x + 1, 5);
      if (!grid.getEntityAt(attackX, hitPos.y)) {
        grid.moveEntity(entity.id, attackX, hitPos.y);
      }

      // Deal damage
      this.dealDamage(world, grid, hitPos, 100);
      this.deltaRayHits++;
    }

    // Reset after all hits
    if (this.deltaRayHits >= 3) {
      this.deltaRayHits = 0;
      this.deltaRayPositions = [];
    }
  }

  /**
   * ProtoStrike - Activate shield, counter if hit
   */
  private executeProtoStrike(
    entity: Entity,
    world: World,
    grid: BattleGrid,
    pos: GridPosition
  ): void {
    // This is the counter attack that triggers when shield is broken
    // Hit the entire row with massive damage
    const rowTargets = this.getRowPositions(pos.y, true);
    for (const target of rowTargets) {
      this.dealDamage(world, grid, target, 200);
    }
  }

  // ==========================================================================
  // Shield Mechanics
  // ==========================================================================

  /**
   * Activate ProtoStrike shield stance
   */
  activateShield(): void {
    this.shieldActive = true;
    this.shieldTimer = this.shieldDuration;
  }

  /**
   * Called when ProtoMan takes damage while shield is active
   */
  onShieldHit(entity: Entity, world: World, grid: BattleGrid): void {
    if (!this.shieldActive) return;

    // Deactivate shield
    this.shieldActive = false;
    this.shieldTimer = 0;

    // Counter attack!
    const pos = this.getEntityPosition(entity, grid);
    if (pos) {
      this.executeProtoStrike(entity, world, grid, pos);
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
      case "wideSword":
        // Need to be close enough for wide sword
        return pos.x <= 4;
      
      case "longSword":
        // Same row preferred
        return pos.y === targetPos.y && pos.x <= 5;
      
      case "fighterSword":
        // Can use from anywhere, will dash forward
        return true;
      
      case "deltaRay":
        // Signature move, always usable in phase 3
        return this.currentPhase >= 2;
      
      case "protoStrike":
        // Counter stance, use when not on cooldown
        return this.currentPhase >= 2 && !this.shieldActive;
      
      default:
        return true;
    }
  }

  // ==========================================================================
  // Movement Override - ProtoMan is Evasive
  // ==========================================================================

  protected override shouldMove(entity: Entity, world: World, grid: BattleGrid): boolean {
    // ProtoMan moves frequently to evade
    if (this.evasionCooldown > 0) return false;
    
    // Higher move chance than other bosses
    const phase = this.phases[this.currentPhase];
    if (!phase) return false;
    
    const moveChance = 0.3 * phase.speedMultiplier;
    
    return Math.random() < moveChance;
  }

  protected override selectMoveDirection(
    entity: Entity,
    world: World,
    grid: BattleGrid
  ): import("../EnemyAI").MoveDirection | null {
    const pos = this.getEntityPosition(entity, grid);
    if (!pos) return null;

    // ProtoMan moves more tactically
    const directions: import("../EnemyAI").MoveDirection[] = [];
    
    // Can move to any valid enemy-side position
    if (pos.y > 0) directions.push("up");
    if (pos.y < 2) directions.push("down");
    if (pos.x > 3) directions.push("left");
    if (pos.x < 5) directions.push("right");

    if (directions.length === 0) return null;

    // Set evasion cooldown
    const phase = this.phases[this.currentPhase];
    this.evasionCooldown = 500 / (phase?.speedMultiplier ?? 1);

    return directions[Math.floor(Math.random() * directions.length)] ?? null;
  }

  // ==========================================================================
  // Recovery Override - Return to position after FighterSword
  // ==========================================================================

  protected override onBossRecovering(
    entity: Entity,
    world: World,
    grid: BattleGrid,
    delta: number
  ): void {
    // Return to original position after FighterSword
    if (this.currentAttack?.name === "fighterSword" && this.originalPosition) {
      const pos = this.getEntityPosition(entity, grid);
      if (pos && (pos.x !== this.originalPosition.x || pos.y !== this.originalPosition.y)) {
        if (!grid.getEntityAt(this.originalPosition.x, this.originalPosition.y)) {
          grid.moveEntity(entity.id, this.originalPosition.x, this.originalPosition.y);
        }
      }
      this.originalPosition = null;
    }

    super.onBossRecovering(entity, world, grid, delta);
  }

  // ==========================================================================
  // Special: ProtoStrike Selection
  // ==========================================================================

  protected override selectNextAttack(
    entity: Entity,
    world: World,
    grid: BattleGrid
  ): BossAttack | null {
    const phase = this.phases[this.currentPhase];
    
    // In phase 3, occasionally enter shield stance instead of attacking
    if (this.currentPhase >= 2 && !this.shieldActive) {
      const shieldAttack = this.attacks.get("protoStrike");
      if (shieldAttack && shieldAttack.currentCooldown <= 0 && Math.random() < 0.2) {
        // Enter shield stance
        this.activateShield();
        return null; // Don't attack, just shield
      }
    }

    return super.selectNextAttack(entity, world, grid);
  }

  // ==========================================================================
  // Phase Transitions
  // ==========================================================================

  protected override onPhaseEnter(phaseIndex: number): void {
    const phase = this.phases[phaseIndex];
    console.log(`ProtoMan entering phase ${phaseIndex + 1}: ${phase?.enterDialog ?? ''}`);
    
    // Reset delta ray on phase change
    this.deltaRayHits = 0;
    this.deltaRayPositions = [];
  }

  /**
   * Get ProtoMan state for rendering
   */
  getProtoManState(): {
    bossState: BossState;
    phase: number;
    currentAttack: string | null;
    shieldActive: boolean;
    deltaRayHit: number;
  } {
    return {
      bossState: this.bossState,
      phase: this.currentPhase,
      currentAttack: this.currentAttack?.name ?? null,
      shieldActive: this.shieldActive,
      deltaRayHit: this.deltaRayHits,
    };
  }

  /**
   * Check if shield is active (for damage system)
   */
  isShieldActive(): boolean {
    return this.shieldActive;
  }
}

// Register the AI behavior
registerAIBehavior("protoman", ProtoManAI);
registerAIBehavior("blues", ProtoManAI); // Japanese name
registerAIBehavior("protoman.exe", ProtoManAI);
