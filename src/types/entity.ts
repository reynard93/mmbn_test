/**
 * MMBN Entity Type Definitions
 * Based on docs/MECHANICS.md Sections 5, 6, 8.2, 11
 */

import type { Chip, ChipInstance, Element, StatusEffect } from "./chip";
import type { GridPosition } from "./battle";

// ============================================================================
// Base Entity Types
// ============================================================================

/**
 * Entity classification
 */
export type EntityType =
  | "player"     // MegaMan
  | "enemy"      // Viruses and bosses
  | "projectile" // Bullets, attacks in flight
  | "effect"     // Visual effects, traps
  | "summon";    // Summoned allies (Navi chips)

/**
 * Entity facing direction
 */
export type Direction = "left" | "right" | "up" | "down";

/**
 * Base entity interface - all entities share these properties
 */
export interface Entity {
  /** Unique entity identifier */
  id: string;
  /** Entity classification */
  type: EntityType;
  /** Current grid position */
  position: GridPosition;
  /** Facing direction */
  facing: Direction;
  /** Whether entity is active/alive */
  isActive: boolean;
  /** Current invincibility frames remaining */
  invincibilityFrames: number;
  /** Active status effects */
  statusEffects: StatusEffect[];
  /** Z-index for rendering order */
  renderOrder: number;
}

// ============================================================================
// Player (MegaMan) Types
// ============================================================================

/**
 * Buster upgrade levels
 * Based on MECHANICS.md Section 1.3
 */
export interface BusterStats {
  /** Attack power multiplier (1-5) */
  attack: number;
  /** Fire rate level (1-5) */
  rapid: number;
  /** Charge speed level (1-5) */
  charge: number;
}

/**
 * Buster charge levels
 */
export type ChargeLevel = 0 | 1 | 2 | 3;

/**
 * Buster state during battle
 */
export interface BusterState {
  /** Current charge level (0-3) */
  chargeLevel: ChargeLevel;
  /** Frames spent charging */
  chargeFrames: number;
  /** Frames until next shot allowed */
  cooldownFrames: number;
  /** Whether currently firing */
  isFiring: boolean;
}

/**
 * Style types (MMBN 2-3)
 * Based on MECHANICS.md Section 6.4
 */
export type StyleType =
  | "Normal"  // Balanced, no bonuses
  | "Heat"    // Fire +50%, Ice -50%
  | "Aqua"    // Water +50%, Elec -50%
  | "Elec"    // Electric +50%, Water -50%
  | "Wood"    // Grass +50%, Fire -50%
  | "Shield"  // Defensive bonuses
  | "Custom"  // Extra chip selection
  | "Team"    // Navi chip bonuses
  | "Ground"  // Panel manipulation
  | "Shadow"  // Evasion bonuses
  | "Bug";    // Glitch abilities

/**
 * Soul Unison types (MMBN 4-5)
 */
export type SoulType =
  | "None"
  | "ProtoSoul"
  | "GutsSoul"
  | "RollSoul"
  | "FireSoul"
  | "AquaSoul"
  | "ThunderSoul"
  | "WoodSoul"
  | "SearchSoul"
  | "NumberSoul"
  | "MetalSoul"
  | "JunkSoul"
  | "MagnetSoul"
  | "GyroSoul"
  | "NapalmSoul"
  | "TomahawkSoul"
  | "ColonelSoul"
  | "KnightSoul"
  | "ShadowSoul"
  | "ToadSoul"
  | "MediSoul"
  | "ChaosSoul";

/**
 * Player transformation state
 */
export interface TransformationState {
  /** Current style (MMBN 2-3) */
  style: StyleType;
  /** Current soul (MMBN 4-5) */
  soul: SoulType;
  /** Turns remaining for soul unison */
  soulTurnsRemaining: number;
  /** Element override from transformation */
  elementOverride: Element | null;
}

/**
 * Player equipment/abilities
 */
export interface PlayerAbilities {
  /** Can walk on holes */
  airShoes: boolean;
  /** Don't crack panels when stepping off */
  shadowShoes: boolean;
  /** Immune to panel effects */
  floatShoes: boolean;
  /** Can't be pushed/pulled */
  superArmor: boolean;
  /** Immune to status effects */
  statusGuard: boolean;
  /** Auto-recover HP on grass */
  underShirt: boolean;
  /** Survive lethal hit with 1 HP (once) */
  lastChance: boolean;
}

/**
 * Player entity (MegaMan)
 * Based on MECHANICS.md Sections 1, 6
 */
export interface Player extends Entity {
  type: "player";
  /** Current HP */
  hp: number;
  /** Maximum HP */
  maxHp: number;
  /** Buster upgrade stats */
  busterStats: BusterStats;
  /** Current buster state */
  busterState: BusterState;
  /** Transformation state */
  transformation: TransformationState;
  /** Equipped abilities */
  abilities: PlayerAbilities;
  /** Chips queued for use this turn */
  chipQueue: ChipInstance[];
  /** Index of next chip to use */
  chipQueueIndex: number;
  /** Movement input buffer */
  movementBuffer: Direction | null;
  /** Frames until movement allowed */
  movementCooldown: number;
  /** Whether player is in recovery animation */
  isRecovering: boolean;
}

// ============================================================================
// Enemy Types
// ============================================================================

/**
 * AI behavior patterns
 * Based on MECHANICS.md Section 5.2, 11
 */
export type AIPattern =
  | "aggressive"  // Attack every turn, move toward player
  | "defensive"   // Use healing/defensive, stay back
  | "evasive"     // Move away, use status effects
  | "tactical"    // Mix attacks with panel manipulation
  | "stationary"  // Don't move, attack in place
  | "patrol"      // Move in pattern, attack when in range
  | "boss";       // Multi-phase complex behavior

/**
 * Boss phase configuration
 */
export interface BossPhase {
  /** HP threshold to enter this phase (percentage) */
  hpThreshold: number;
  /** AI pattern for this phase */
  pattern: AIPattern;
  /** Available attacks in this phase */
  attacks: string[];
  /** Attack frequency (frames between attacks) */
  attackInterval: number;
  /** Movement speed multiplier */
  speedMultiplier: number;
  /** Special abilities unlocked */
  abilities?: string[];
}

/**
 * Enemy attack definition
 */
export interface EnemyAttack {
  /** Attack identifier */
  id: string;
  /** Display name */
  name: string;
  /** Base damage */
  damage: number;
  /** Element type */
  element: Element;
  /** Frames to wind up before attack */
  windupFrames: number;
  /** Frames of recovery after attack */
  recoveryFrames: number;
  /** Attack range/pattern */
  range: "melee" | "ranged" | "area" | "line";
  /** Cooldown between uses (frames) */
  cooldown: number;
  /** Current cooldown remaining */
  currentCooldown: number;
}

/**
 * Enemy entity (Viruses and Bosses)
 * Based on MECHANICS.md Sections 5, 8.2
 */
export interface Enemy extends Entity {
  type: "enemy";
  /** Enemy type identifier (e.g., "Mettaur", "FireMan") */
  enemyId: string;
  /** Display name */
  name: string;
  /** Current HP */
  hp: number;
  /** Maximum HP */
  maxHp: number;
  /** Elemental affinity */
  element: Element;
  /** AI behavior pattern */
  aiPattern: AIPattern;
  /** Available attacks */
  attacks: EnemyAttack[];
  /** Frames until next action */
  actionCooldown: number;
  /** Whether this is a boss enemy */
  isBoss: boolean;
  /** Boss phases (if isBoss) */
  phases?: BossPhase[];
  /** Current boss phase index */
  currentPhase?: number;
  /** Chip drops on defeat */
  chipDrops: Array<{
    chip: Chip;
    bustingLevel: "S" | "A" | "B" | "C" | "D" | "any";
    dropRate: number;
  }>;
  /** Zenny reward on defeat */
  zennyReward: number;
  /** Whether enemy is currently in attack animation */
  isAttacking: boolean;
  /** Current attack being executed */
  currentAttack?: EnemyAttack;
  /** Target position for current attack */
  attackTarget?: GridPosition;
}

// ============================================================================
// Projectile Types
// ============================================================================

/**
 * Projectile movement pattern
 */
export type ProjectilePattern =
  | "straight"   // Move in straight line
  | "homing"     // Track target
  | "arc"        // Parabolic arc
  | "wave"       // Sine wave pattern
  | "spread"     // Fan out from origin
  | "boomerang"; // Return to origin

/**
 * Projectile entity
 */
export interface Projectile extends Entity {
  type: "projectile";
  /** Entity that fired this projectile */
  ownerId: string;
  /** Damage on hit */
  damage: number;
  /** Element type */
  element: Element;
  /** Movement pattern */
  pattern: ProjectilePattern;
  /** Movement speed (panels per frame) */
  speed: number;
  /** Movement direction */
  direction: Direction;
  /** Whether projectile pierces through targets */
  piercing: boolean;
  /** Remaining hits before despawn (for piercing) */
  hitsRemaining: number;
  /** Frames until despawn */
  lifetime: number;
  /** Target position (for homing) */
  targetPosition?: GridPosition;
  /** Status effect to apply on hit */
  statusEffect?: StatusEffect;
}

// ============================================================================
// Effect Types
// ============================================================================

/**
 * Effect entity (visual effects, traps, etc.)
 */
export interface Effect extends Entity {
  type: "effect";
  /** Effect identifier */
  effectId: string;
  /** Entity that created this effect */
  ownerId: string;
  /** Frames until effect ends */
  duration: number;
  /** Whether effect damages entities */
  damaging: boolean;
  /** Damage per frame (if damaging) */
  damagePerFrame?: number;
  /** Element (if damaging) */
  element?: Element;
  /** Whether effect triggers on entity entering */
  isTrap: boolean;
  /** Trap trigger damage */
  trapDamage?: number;
}

// ============================================================================
// Summon Types
// ============================================================================

/**
 * Summoned ally entity (from Navi chips)
 */
export interface Summon extends Entity {
  type: "summon";
  /** Navi identifier */
  naviId: string;
  /** Display name */
  name: string;
  /** Entity that summoned this ally */
  ownerId: string;
  /** Attack to perform */
  attack: EnemyAttack;
  /** Frames until attack executes */
  attackDelay: number;
  /** Frames until despawn after attack */
  despawnDelay: number;
}

// ============================================================================
// Entity Collections
// ============================================================================

/**
 * Union type of all entity types
 */
export type AnyEntity = Player | Enemy | Projectile | Effect | Summon;

/**
 * Entity lookup map
 */
export type EntityMap = Map<string, AnyEntity>;

/**
 * Type guard functions
 */
export function isPlayer(entity: Entity): entity is Player {
  return entity.type === "player";
}

export function isEnemy(entity: Entity): entity is Enemy {
  return entity.type === "enemy";
}

export function isProjectile(entity: Entity): entity is Projectile {
  return entity.type === "projectile";
}

export function isEffect(entity: Entity): entity is Effect {
  return entity.type === "effect";
}

export function isSummon(entity: Entity): entity is Summon {
  return entity.type === "summon";
}
