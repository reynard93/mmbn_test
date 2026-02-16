/**
 * Mock Enemy Configurations for Testing
 * Creates simple enemy entities for battle testing
 */

import type { EntityId } from "@/game/ecs/types";
import { Entity } from "@/game/ecs/Entity";
import { createHealthComponent } from "@/game/ecs/components/HealthComponent";
import { createPositionFromGrid } from "@/game/ecs/components/PositionComponent";
import { createSpriteComponent } from "@/game/ecs/components/SpriteComponent";
import { createTeamComponent } from "@/game/ecs/components/TeamComponent";
import { createAIComponent } from "@/game/ecs/components/AIComponent";
import type { World } from "@/game/ecs/World";
import type { BattleGrid } from "@/game/battle/BattleGrid";

/**
 * Enemy configuration for spawning
 */
export interface EnemyConfig {
  /** Enemy ID */
  id: string;
  /** Display name */
  name: string;
  /** HP value */
  hp: number;
  /** Grid column (3-5 for enemy side) */
  gridX: number;
  /** Grid row (0-2) */
  gridY: number;
  /** Sprite key for rendering */
  spriteKey?: string;
  /** Registered enemy AI behavior key (e.g. "mettaur", "canodumb") */
  aiType?: string;
}

/**
 * Default enemy configurations for testing
 */
export const MOCK_ENEMY_CONFIGS: EnemyConfig[] = [
  {
    id: "enemy_mettaur_1",
    name: "Mettaur",
    hp: 40,
    gridX: 4,
    gridY: 1, // Center
    spriteKey: "mettaur",
  },
  {
    id: "enemy_mettaur_2",
    name: "Mettaur",
    hp: 40,
    gridX: 5,
    gridY: 0, // Top-right
    spriteKey: "mettaur",
  },
  {
    id: "enemy_mettaur_3",
    name: "Mettaur",
    hp: 40,
    gridX: 5,
    gridY: 2, // Bottom-right
    spriteKey: "mettaur",
  },
];

/**
 * Spawn a single enemy entity into the world
 */
export function spawnEnemy(
  world: World,
  grid: BattleGrid,
  config: EnemyConfig
): EntityId {
  const entity = new Entity(config.id as EntityId);
  const aiType = config.aiType ?? (config.spriteKey ?? config.name).toLowerCase();
  
  // Add health component
  entity.addComponent(createHealthComponent(config.hp, config.hp));
  
  // Add position component (on enemy side of grid)
  entity.addComponent(createPositionFromGrid(config.gridX, config.gridY, 40, 40));
  
  // Add sprite component for rendering
  entity.addComponent(createSpriteComponent(config.spriteKey ?? "placeholder"));

  // Add team and AI components for combat/targeting systems
  entity.addComponent(createTeamComponent("enemy"));
  entity.addComponent(
    createAIComponent("aggressive", {
      stateData: {
        aiType,
      },
    })
  );

  // Add enemy tag for convenience queries
  entity.addTag("enemy");
  
  // Add to world
  world.addEntity(entity);
  
  // Place on grid
  grid.placeEntity(config.id as EntityId, config.gridX, config.gridY);
  
  return config.id as EntityId;
}

/**
 * Spawn multiple enemies from configs
 */
export function spawnEnemies(
  world: World,
  grid: BattleGrid,
  configs: EnemyConfig[] = MOCK_ENEMY_CONFIGS
): EntityId[] {
  return configs.map((config) => spawnEnemy(world, grid, config));
}

/**
 * Create a simple battle setup with mock enemies
 */
export function createMockBattleEnemies(
  world: World,
  grid: BattleGrid,
  count: number = 3
): EntityId[] {
  const configs = MOCK_ENEMY_CONFIGS.slice(0, count);
  return spawnEnemies(world, grid, configs);
}

/**
 * Spawn the player entity into the world
 * Player starts at column 1, row 1 (center-left of player side)
 */
export function spawnPlayer(
  world: World,
  grid: BattleGrid,
  hp: number,
  maxHp: number,
  entityId: EntityId = "player" as EntityId
): EntityId {
  const entity = new Entity(entityId);
  
  // Add health component
  entity.addComponent(createHealthComponent(hp, maxHp));
  
  // Add position component (center of player side: column 1, row 1)
  entity.addComponent(createPositionFromGrid(1, 1, 40, 40));
  
  // Add sprite component for rendering (megaman sprite)
  entity.addComponent(createSpriteComponent("megaman"));

  // Add team component for targeting/friendly-fire checks
  entity.addComponent(createTeamComponent("player"));
  
  // Add player tag for easy identification
  entity.addTag("player");
  
  // Add to world
  world.addEntity(entity);
  
  // Place on grid
  grid.placeEntity(entityId, 1, 1);
  
  return entityId;
}

/**
 * Create a harder battle setup
 */
export const HARDER_ENEMY_CONFIGS: EnemyConfig[] = [
  {
    id: "enemy_canodumb",
    name: "Canodumb",
    hp: 60,
    gridX: 4,
    gridY: 0,
    spriteKey: "canodumb",
  },
  {
    id: "enemy_swordy",
    name: "Swordy",
    hp: 80,
    gridX: 3,
    gridY: 1,
    spriteKey: "swordy",
  },
  {
    id: "enemy_canodumb_2",
    name: "Canodumb",
    hp: 60,
    gridX: 4,
    gridY: 2,
    spriteKey: "canodumb",
  },
];
