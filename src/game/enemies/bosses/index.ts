/**
 * Boss Enemy System Index
 * Exports boss AI behaviors and types
 */

// Base boss AI class
export { BaseBossAI } from "./BossAI";
export type { 
  BossPhaseConfig, 
  BossAttack, 
  BossState 
} from "./BossAI";

// Individual boss AIs
export { GutsManAI } from "./GutsManAI";
export { ProtoManAI } from "./ProtoManAI";
