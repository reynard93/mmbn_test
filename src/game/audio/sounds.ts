/**
 * Sound effect and music key definitions for MMBN audio system
 */

// Sound effect keys
export const SOUNDS = {
  // Battle
  BUSTER_SHOT: 'buster_shot',
  CHARGE_SHOT: 'charge_shot',
  CHARGING: 'charging',
  HIT: 'hit',
  DAMAGE: 'damage',
  ENEMY_DELETED: 'enemy_deleted',

  // Chips
  CHIP_SELECT: 'chip_select',
  CHIP_USE: 'chip_use',
  SWORD_SLASH: 'sword_slash',
  CANNON_FIRE: 'cannon_fire',
  BOMB_EXPLODE: 'bomb_explode',
  RECOVERY: 'recovery',

  // UI
  MENU_SELECT: 'menu_select',
  MENU_CANCEL: 'menu_cancel',
  MENU_CURSOR: 'menu_cursor',

  // Battle Events
  BATTLE_START: 'battle_start',
  VICTORY: 'victory',
  DEFEAT: 'defeat',

  // Movement
  STEP: 'step',
  PANEL_CRACK: 'panel_crack',
} as const;

export type SoundKey = (typeof SOUNDS)[keyof typeof SOUNDS];

// Music track keys
export const MUSIC = {
  TITLE: 'title',
  OVERWORLD: 'overworld',
  BATTLE: 'battle',
  BOSS_BATTLE: 'boss_battle',
  VICTORY_FANFARE: 'victory_fanfare',
  DEFEAT: 'defeat',
} as const;

export type MusicKey = (typeof MUSIC)[keyof typeof MUSIC];
