/**
 * Boss Data Index
 * Exports boss configurations, triggers, and helper functions
 */

export {
  BOSS_DATA,
  BOSS_TRIGGERS,
  getBossData,
  getBossTriggers,
  getTriggersAtLocation,
  canTriggerActivate,
  calculateBossHP,
  rollBossReward,
  calculateZennyReward,
  getAllBossIds,
  getAvailableBosses,
} from "./bossData";

export type {
  BossData,
  BossChipReward,
  BossTrigger,
} from "./bossData";
