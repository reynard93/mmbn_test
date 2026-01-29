/**
 * Sprite Sheet Frame Data Configurations
 * 
 * Defines animation frames and timing for all game sprites.
 * These configurations work with both Skia-drawn sprites and future PNG sprite sheets.
 */

// ============================================================================
// Types
// ============================================================================

export interface FrameData {
  /** Frame index in sprite sheet (left to right, top to bottom) */
  index: number;
  /** Frame position X in sheet (pixels) */
  x: number;
  /** Frame position Y in sheet (pixels) */
  y: number;
  /** Frame width */
  width: number;
  /** Frame height */
  height: number;
  /** Duration in milliseconds */
  duration: number;
  /** Render offset X (for centering) */
  offsetX?: number;
  /** Render offset Y */
  offsetY?: number;
}

export interface AnimationData {
  /** Animation name */
  name: string;
  /** Frames in this animation */
  frames: FrameData[];
  /** Whether animation loops */
  loop: boolean;
  /** Total duration in ms */
  totalDuration: number;
}

export interface SpriteSheetData {
  /** Unique key for this sprite sheet */
  key: string;
  /** Path to PNG file (for future use) */
  imagePath: string;
  /** Sprite dimensions */
  frameWidth: number;
  frameHeight: number;
  /** All animations */
  animations: Record<string, AnimationData>;
}

// ============================================================================
// Helper Functions
// ============================================================================

function createFrames(
  count: number,
  width: number,
  height: number,
  duration: number,
  startX: number = 0,
  startY: number = 0
): FrameData[] {
  return Array.from({ length: count }, (_, i) => ({
    index: i,
    x: startX + i * width,
    y: startY,
    width,
    height,
    duration,
  }));
}

function createAnimation(
  name: string,
  frames: FrameData[],
  loop: boolean = true
): AnimationData {
  return {
    name,
    frames,
    loop,
    totalDuration: frames.reduce((sum, f) => sum + f.duration, 0),
  };
}

// ============================================================================
// MegaMan.EXE Sprite Data (40x48 pixels)
// ============================================================================

const MEGAMAN_WIDTH = 40;
const MEGAMAN_HEIGHT = 48;
const FRAME_DURATION = 150; // 150ms per frame

export const MEGAMAN_SPRITE_DATA: SpriteSheetData = {
  key: 'megaman',
  imagePath: 'sprites/megaman.png',
  frameWidth: MEGAMAN_WIDTH,
  frameHeight: MEGAMAN_HEIGHT,
  animations: {
    idle: createAnimation('idle', createFrames(2, MEGAMAN_WIDTH, MEGAMAN_HEIGHT, 500), true),
    
    walk_down: createAnimation('walk_down', createFrames(4, MEGAMAN_WIDTH, MEGAMAN_HEIGHT, FRAME_DURATION, 0, MEGAMAN_HEIGHT), true),
    walk_up: createAnimation('walk_up', createFrames(4, MEGAMAN_WIDTH, MEGAMAN_HEIGHT, FRAME_DURATION, 0, MEGAMAN_HEIGHT * 2), true),
    walk_left: createAnimation('walk_left', createFrames(4, MEGAMAN_WIDTH, MEGAMAN_HEIGHT, FRAME_DURATION, 0, MEGAMAN_HEIGHT * 3), true),
    walk_right: createAnimation('walk_right', createFrames(4, MEGAMAN_WIDTH, MEGAMAN_HEIGHT, FRAME_DURATION, 0, MEGAMAN_HEIGHT * 4), true),
    
    buster_shot: createAnimation('buster_shot', createFrames(3, MEGAMAN_WIDTH, MEGAMAN_HEIGHT, 100, 0, MEGAMAN_HEIGHT * 5), false),
    charge_shot: createAnimation('charge_shot', createFrames(4, MEGAMAN_WIDTH, MEGAMAN_HEIGHT, 120, 0, MEGAMAN_HEIGHT * 6), false),
    
    sword_slash: createAnimation('sword_slash', createFrames(3, 56, MEGAMAN_HEIGHT, 80, 0, MEGAMAN_HEIGHT * 7), false),
    
    hurt: createAnimation('hurt', createFrames(2, MEGAMAN_WIDTH, MEGAMAN_HEIGHT, 200, 0, MEGAMAN_HEIGHT * 8), false),
    death: createAnimation('death', createFrames(4, MEGAMAN_WIDTH, MEGAMAN_HEIGHT, 300, 0, MEGAMAN_HEIGHT * 9), false),
    
    // Battle stance (facing right toward enemies)
    battle_idle: createAnimation('battle_idle', createFrames(2, MEGAMAN_WIDTH, MEGAMAN_HEIGHT, 400, 0, MEGAMAN_HEIGHT * 10), true),
    battle_move: createAnimation('battle_move', createFrames(2, MEGAMAN_WIDTH, MEGAMAN_HEIGHT, 100, 0, MEGAMAN_HEIGHT * 11), false),
  },
};

// ============================================================================
// Mettaur Sprite Data (32x32 pixels)
// ============================================================================

const METTAUR_SIZE = 32;

export const METTAUR_SPRITE_DATA: SpriteSheetData = {
  key: 'mettaur',
  imagePath: 'sprites/mettaur.png',
  frameWidth: METTAUR_SIZE,
  frameHeight: METTAUR_SIZE,
  animations: {
    idle: createAnimation('idle', createFrames(2, METTAUR_SIZE, METTAUR_SIZE, 300), true),
    hide: createAnimation('hide', createFrames(1, METTAUR_SIZE, METTAUR_SIZE, 1000, 0, METTAUR_SIZE), true),
    peek: createAnimation('peek', createFrames(2, METTAUR_SIZE, METTAUR_SIZE, 150, 0, METTAUR_SIZE * 2), false),
    attack: createAnimation('attack', createFrames(3, METTAUR_SIZE, METTAUR_SIZE, 120, 0, METTAUR_SIZE * 3), false),
    hurt: createAnimation('hurt', createFrames(2, METTAUR_SIZE, METTAUR_SIZE, 150, 0, METTAUR_SIZE * 4), false),
    death: createAnimation('death', createFrames(4, METTAUR_SIZE, METTAUR_SIZE, 100, 0, METTAUR_SIZE * 5), false),
  },
};

// ============================================================================
// Canodumb Sprite Data (32x40 pixels)
// ============================================================================

const CANODUMB_WIDTH = 32;
const CANODUMB_HEIGHT = 40;

export const CANODUMB_SPRITE_DATA: SpriteSheetData = {
  key: 'canodumb',
  imagePath: 'sprites/canodumb.png',
  frameWidth: CANODUMB_WIDTH,
  frameHeight: CANODUMB_HEIGHT,
  animations: {
    idle: createAnimation('idle', createFrames(1, CANODUMB_WIDTH, CANODUMB_HEIGHT, 1000), true),
    charge: createAnimation('charge', createFrames(3, CANODUMB_WIDTH, CANODUMB_HEIGHT, 200, 0, CANODUMB_HEIGHT), false),
    fire: createAnimation('fire', createFrames(2, CANODUMB_WIDTH, CANODUMB_HEIGHT, 100, 0, CANODUMB_HEIGHT * 2), false),
    hurt: createAnimation('hurt', createFrames(2, CANODUMB_WIDTH, CANODUMB_HEIGHT, 150, 0, CANODUMB_HEIGHT * 3), false),
    death: createAnimation('death', createFrames(4, CANODUMB_WIDTH, CANODUMB_HEIGHT, 100, 0, CANODUMB_HEIGHT * 4), false),
  },
};

// ============================================================================
// Swordy Sprite Data (36x44 pixels)
// ============================================================================

const SWORDY_WIDTH = 36;
const SWORDY_HEIGHT = 44;

export const SWORDY_SPRITE_DATA: SpriteSheetData = {
  key: 'swordy',
  imagePath: 'sprites/swordy.png',
  frameWidth: SWORDY_WIDTH,
  frameHeight: SWORDY_HEIGHT,
  animations: {
    idle: createAnimation('idle', createFrames(2, SWORDY_WIDTH, SWORDY_HEIGHT, 400), true),
    teleport_in: createAnimation('teleport_in', createFrames(3, SWORDY_WIDTH, SWORDY_HEIGHT, 80, 0, SWORDY_HEIGHT), false),
    slash: createAnimation('slash', createFrames(3, 48, SWORDY_HEIGHT, 80, 0, SWORDY_HEIGHT * 2), false),
    teleport_out: createAnimation('teleport_out', createFrames(3, SWORDY_WIDTH, SWORDY_HEIGHT, 80, 0, SWORDY_HEIGHT * 3), false),
    hurt: createAnimation('hurt', createFrames(2, SWORDY_WIDTH, SWORDY_HEIGHT, 150, 0, SWORDY_HEIGHT * 4), false),
    death: createAnimation('death', createFrames(4, SWORDY_WIDTH, SWORDY_HEIGHT, 100, 0, SWORDY_HEIGHT * 5), false),
  },
};

// ============================================================================
// Effect Sprites
// ============================================================================

export const EFFECT_SPRITE_DATA: Record<string, SpriteSheetData> = {
  sword_slash: {
    key: 'effect_sword',
    imagePath: 'sprites/effects/sword.png',
    frameWidth: 48,
    frameHeight: 48,
    animations: {
      slash: createAnimation('slash', createFrames(4, 48, 48, 50), false),
    },
  },
  
  cannon_blast: {
    key: 'effect_cannon',
    imagePath: 'sprites/effects/cannon.png',
    frameWidth: 24,
    frameHeight: 16,
    animations: {
      fire: createAnimation('fire', createFrames(3, 24, 16, 50), false),
      impact: createAnimation('impact', createFrames(4, 32, 32, 40), false),
    },
  },
  
  explosion: {
    key: 'effect_explosion',
    imagePath: 'sprites/effects/explosion.png',
    frameWidth: 48,
    frameHeight: 48,
    animations: {
      explode: createAnimation('explode', createFrames(6, 48, 48, 60), false),
    },
  },
  
  recovery: {
    key: 'effect_recovery',
    imagePath: 'sprites/effects/recovery.png',
    frameWidth: 32,
    frameHeight: 48,
    animations: {
      heal: createAnimation('heal', createFrames(4, 32, 48, 150), false),
    },
  },
  
  barrier: {
    key: 'effect_barrier',
    imagePath: 'sprites/effects/barrier.png',
    frameWidth: 48,
    frameHeight: 56,
    animations: {
      activate: createAnimation('activate', createFrames(3, 48, 56, 100), false),
      idle: createAnimation('idle', createFrames(2, 48, 56, 200), true),
      break: createAnimation('break', createFrames(4, 48, 56, 80), false),
    },
  },
  
  charge_glow: {
    key: 'effect_charge',
    imagePath: 'sprites/effects/charge.png',
    frameWidth: 32,
    frameHeight: 32,
    animations: {
      charge_1: createAnimation('charge_1', createFrames(4, 32, 32, 100), true),
      charge_2: createAnimation('charge_2', createFrames(4, 32, 32, 80, 0, 32), true),
      charge_3: createAnimation('charge_3', createFrames(4, 32, 32, 60, 0, 64), true),
    },
  },
  
  shockwave: {
    key: 'effect_shockwave',
    imagePath: 'sprites/effects/shockwave.png',
    frameWidth: 32,
    frameHeight: 24,
    animations: {
      travel: createAnimation('travel', createFrames(3, 32, 24, 80), true),
    },
  },
};

// ============================================================================
// All Sprite Data Export
// ============================================================================

export const ALL_SPRITE_DATA: Record<string, SpriteSheetData> = {
  megaman: MEGAMAN_SPRITE_DATA,
  mettaur: METTAUR_SPRITE_DATA,
  canodumb: CANODUMB_SPRITE_DATA,
  swordy: SWORDY_SPRITE_DATA,
  ...EFFECT_SPRITE_DATA,
};

export function getSpriteData(key: string): SpriteSheetData | undefined {
  return ALL_SPRITE_DATA[key];
}

export function getAnimation(spriteKey: string, animationName: string): AnimationData | undefined {
  const sprite = ALL_SPRITE_DATA[spriteKey];
  return sprite?.animations[animationName];
}
