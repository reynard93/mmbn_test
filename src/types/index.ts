/**
 * MMBN Type Definitions - Main Export
 *
 * This module exports all type definitions for the MMBN game.
 * Import from this file for convenient access to all types.
 *
 * @example
 * import { Chip, BattleContext, Player, GameState } from './types';
 */

// ============================================================================
// Chip System Types
// ============================================================================
export type {
  // Core types
  ChipType,
  Element,
  ChipRarity,
  ChipCode,
  // Status effects
  StatusEffectType,
  StatusEffect,
  // Attack effects
  PanelType,
  AttackRange,
  AttackEffectType,
  AttackEffect,
  // Chip definitions
  Chip,
  ChipInstance,
  // Folder types
  FolderRules,
  Folder,
  ChipFolderCollection,
  // Program Advances
  PAType,
  ProgramAdvance,
} from "./chip";

export { MMBN1_FOLDER_RULES } from "./chip";

// ============================================================================
// Battle System Types
// ============================================================================
export type {
  // Grid types
  PanelOwner,
  CrackLevel,
  GridPosition,
  Panel,
  BattleGrid,
  // Battle state
  BattlePhase,
  BustingLevel,
  BustingScore,
  // Chip selection
  ChipPool,
  ChipSelectionRules,
  // Battle context
  BattleContext,
  // Events
  BattleEventType,
  BattleEvent,
  DamageEvent,
  PanelChangeEvent,
  // Configuration
  BattleConfig,
  BattleResult,
  CustomGaugeConfig,
} from "./battle";

export {
  GRID_WIDTH,
  GRID_HEIGHT,
  PLAYER_COLUMNS,
  ENEMY_COLUMNS,
  DEFAULT_CUSTOM_GAUGE,
} from "./battle";

// ============================================================================
// Entity Types
// ============================================================================
export type {
  // Base entity
  EntityType,
  Direction,
  Entity,
  // Player types
  BusterStats,
  ChargeLevel,
  BusterState,
  StyleType,
  SoulType,
  TransformationState,
  PlayerAbilities,
  Player,
  // Enemy types
  AIPattern,
  BossPhase,
  EnemyAttack,
  Enemy,
  // Projectile types
  ProjectilePattern,
  Projectile,
  // Effect types
  Effect,
  // Summon types
  Summon,
  // Collections
  AnyEntity,
  EntityMap,
} from "./entity";

export {
  isPlayer,
  isEnemy,
  isProjectile,
  isEffect,
  isSummon,
} from "./entity";

// ============================================================================
// Game State Types
// ============================================================================
export type {
  // State machine
  GameState,
  OverworldState,
  MenuState,
  // Overworld
  WorldType,
  AreaId,
  OverworldPosition,
  JackInPoint,
  NPC,
  ShopItem,
  // Progression
  PlayerProgression,
  ChipLibrary,
  StoryProgress,
  // Save data
  SaveData,
  GameSettings,
  ControlConfig,
  // Game context
  GameContext,
  DialogueState,
  EncounterData,
  // Events
  GameEventType,
  GameEvent,
} from "./game";

export {
  HP_MEMORY_VALUE,
  STARTING_HP,
  MAX_HP_CAP,
  ENCOUNTER_CHECK_INTERVAL,
  BASE_ENCOUNTER_CHANCE,
} from "./game";
