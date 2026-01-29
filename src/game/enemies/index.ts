/**
 * Enemy System Index
 * Exports enemy AI system and behaviors
 */

export {
  BaseEnemyAI,
  registerAIBehavior,
  createAIBehavior,
  getRegisteredAIBehaviors,
} from "./EnemyAI";

export type {
  AIAction,
  MoveDirection,
  AIDecision,
  AIBehavior,
} from "./EnemyAI";

// Import behaviors to register them
export * from "./behaviors";

// Import boss behaviors to register them
export * from "./bosses";
