/**
 * Boss Pixel Art Data
 * 
 * Authentic GBA-style pixel sprites for MMBN boss Navis.
 * Each frame is a 2D array where each cell is a hex color or '_' for transparent.
 * Bosses are larger than regular enemies (32x32 pixels)
 */

import { MMBN_PALETTE } from '../../game/sprites/PixelArtSprites';

const P = MMBN_PALETTE;
const _ = 'transparent';

// ============================================================================
// GUTSMAN (32x32 pixels)
// Dex's NetNavi - Large muscular Navi with huge fists
// ============================================================================

// GutsMan colors
const GY = '#FFD800';    // Yellow body
const GO = '#FF8C00';    // Orange details
const GR = '#FF4400';    // Red accents
const GB = '#804000';    // Brown
const GK = '#000000';    // Black outline
const GW = '#FFFFFF';    // White
const GG = '#808080';    // Gray

// GutsMan Idle Frame 1
export const GUTSMAN_IDLE_1: string[][] = [
  // Row 0-3: Empty top / helmet top
  [_,_,_,_,_,_,_,_,_,_,_,_,GK,GK,GK,GK,GK,GK,GK,GK,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,GK,GK,GY,GY,GY,GY,GY,GY,GY,GY,GK,GK,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,GK,GY,GY,GY,GY,GY,GY,GY,GY,GY,GY,GY,GY,GK,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,GK,GY,GY,GY,'#FFFF80',GY,GY,GY,GY,GY,GY,'#FFFF80',GY,GY,GY,GK,_,_,_,_,_,_,_,_],
  // Row 4-7: Helmet with emblem
  [_,_,_,_,_,_,_,GK,GY,GY,GY,GY,GY,GY,GR,GR,GR,GR,GY,GY,GY,GY,GY,GY,GK,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,GK,GY,GY,GY,GY,GY,GR,GR,GR,GR,GR,GR,GR,GR,GY,GY,GY,GY,GY,GK,_,_,_,_,_,_],
  [_,_,_,_,_,_,GK,GY,GY,GY,GY,GK,GR,GR,GK,GK,GK,GK,GR,GR,GK,GY,GY,GY,GY,GK,_,_,_,_,_,_],
  [_,_,_,_,_,GK,GY,GY,GY,GY,GK,GK,GR,GR,GR,GR,GR,GR,GR,GR,GK,GK,GY,GY,GY,GY,GK,_,_,_,_,_],
  // Row 8-11: Face
  [_,_,_,_,_,GK,GY,GY,GY,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,GY,GY,GY,GK,_,_,_,_,_],
  [_,_,_,_,_,GK,GY,GY,GK,GG,GG,GG,GG,GG,GG,GG,GG,GG,GG,GG,GG,GG,GG,GK,GY,GY,GK,_,_,_,_,_],
  [_,_,_,_,_,GK,GY,GY,GK,GG,GK,GK,GG,GG,GG,GG,GG,GG,GG,GK,GK,GG,GG,GK,GY,GY,GK,_,_,_,_,_],
  [_,_,_,_,_,GK,GY,GY,GK,GG,GK,GW,GK,GG,GG,GG,GG,GG,GK,GW,GK,GG,GG,GK,GY,GY,GK,_,_,_,_,_],
  // Row 12-15: Lower face and neck
  [_,_,_,_,_,GK,GY,GY,GK,GG,GK,GK,GG,GG,GG,GG,GG,GG,GG,GK,GK,GG,GG,GK,GY,GY,GK,_,_,_,_,_],
  [_,_,_,_,_,_,GK,GY,GK,GG,GG,GG,GG,GG,GK,GK,GK,GK,GG,GG,GG,GG,GG,GK,GY,GK,_,_,_,_,_,_],
  [_,_,_,_,_,_,GK,GY,GK,GG,GG,GG,GG,GK,GG,GG,GG,GG,GK,GG,GG,GG,GG,GK,GY,GK,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,GK,GK,GG,GG,GG,GG,GK,GK,GK,GK,GK,GK,GG,GG,GG,GG,GK,GK,_,_,_,_,_,_,_],
  // Row 16-19: Shoulders and upper body
  [_,_,_,GK,GK,GK,GK,GK,GY,GY,GY,GY,GK,GK,GK,GK,GK,GK,GK,GY,GY,GY,GY,GK,GK,GK,GK,GK,_,_,_,_],
  [_,_,GK,GY,GY,GY,GY,GY,GY,GY,GY,GK,GR,GR,GR,GR,GR,GR,GK,GY,GY,GY,GY,GY,GY,GY,GY,GY,GK,_,_,_],
  [_,GK,GY,GY,GY,GY,GY,GY,GY,GY,GK,GR,GR,GR,GR,GR,GR,GR,GR,GK,GY,GY,GY,GY,GY,GY,GY,GY,GY,GK,_,_],
  [GK,GY,GY,GY,GY,GY,GY,GY,GY,GK,GR,GR,GR,GR,GR,GR,GR,GR,GR,GR,GK,GY,GY,GY,GY,GY,GY,GY,GY,GY,GK,_],
  // Row 20-23: Arms (huge fists)
  [GK,GY,GY,GY,GY,GK,GK,GK,GK,GK,GR,GR,GR,GR,GR,GR,GR,GR,GR,GR,GK,GK,GK,GK,GK,GY,GY,GY,GY,GY,GK,_],
  [GK,GY,GY,GY,GK,GO,GO,GO,GO,GK,GR,GR,GR,GR,GR,GR,GR,GR,GR,GR,GK,GO,GO,GO,GO,GK,GY,GY,GY,GY,GK,_],
  [GK,GY,GY,GK,GO,GO,GO,GO,GO,GO,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,GO,GO,GO,GO,GO,GO,GK,GY,GY,GY,GK,_],
  [_,GK,GK,GO,GO,GO,GO,GO,GO,GO,GO,GO,GK,GY,GY,GY,GY,GK,GO,GO,GO,GO,GO,GO,GO,GO,GO,GK,GK,GK,_,_],
  // Row 24-27: Giant fists
  [_,GK,GO,GO,GO,GO,GO,GO,GO,GO,GO,GO,GK,GY,GY,GY,GY,GK,GO,GO,GO,GO,GO,GO,GO,GO,GO,GO,GK,_,_,_],
  [_,GK,GO,GO,GO,GO,GO,GO,GO,GO,GO,GK,GK,GY,GY,GY,GY,GK,GK,GO,GO,GO,GO,GO,GO,GO,GO,GO,GK,_,_,_],
  [_,_,GK,GO,GO,GO,GO,GO,GO,GO,GK,_,GK,GY,GY,GY,GY,GK,_,GK,GO,GO,GO,GO,GO,GO,GO,GK,_,_,_,_],
  [_,_,_,GK,GK,GO,GO,GO,GO,GK,_,_,_,GK,GY,GY,GK,_,_,_,GK,GO,GO,GO,GO,GK,GK,_,_,_,_,_],
  // Row 28-31: Legs
  [_,_,_,_,_,GK,GK,GK,GK,_,_,_,_,GK,GY,GY,GK,_,_,_,_,GK,GK,GK,GK,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,GK,GY,GY,GY,GY,GK,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,GK,GY,GY,GY,GY,GY,GY,GK,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,GK,GK,GK,GK,GK,GK,GK,GK,_,_,_,_,_,_,_,_,_,_,_,_,_],
];

// GutsMan Punch Frame
export const GUTSMAN_PUNCH: string[][] = [
  // Simplified punch animation - arm extended
  [_,_,_,_,_,_,_,_,_,_,_,_,GK,GK,GK,GK,GK,GK,GK,GK,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,GK,GK,GY,GY,GY,GY,GY,GY,GY,GY,GK,GK,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,GK,GY,GY,GY,GY,GY,GY,GY,GY,GY,GY,GY,GY,GK,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,GK,GY,GY,GY,'#FFFF80',GY,GY,GY,GY,GY,GY,'#FFFF80',GY,GY,GY,GK,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,GK,GY,GY,GY,GY,GY,GY,GR,GR,GR,GR,GY,GY,GY,GY,GY,GY,GK,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,GK,GY,GY,GY,GY,GY,GR,GR,GR,GR,GR,GR,GR,GR,GY,GY,GY,GY,GY,GK,_,_,_,_,_,_],
  [_,_,_,_,_,_,GK,GY,GY,GY,GY,GK,GR,GR,GK,GK,GK,GK,GR,GR,GK,GY,GY,GY,GY,GK,_,_,_,_,_,_],
  [_,_,_,_,_,GK,GY,GY,GY,GY,GK,GK,GR,GR,GR,GR,GR,GR,GR,GR,GK,GK,GY,GY,GY,GY,GK,_,_,_,_,_],
  [_,_,_,_,_,GK,GY,GY,GY,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,GY,GY,GY,GK,_,_,_,_,_],
  [_,_,_,_,_,GK,GY,GY,GK,GG,GG,GG,GG,GG,GG,GG,GG,GG,GG,GG,GG,GG,GG,GK,GY,GY,GK,_,_,_,_,_],
  [_,_,_,_,_,GK,GY,GY,GK,GG,GK,GK,GG,GG,GG,GG,GG,GG,GG,GK,GK,GG,GG,GK,GY,GY,GK,_,_,_,_,_],
  [_,_,_,_,_,GK,GY,GY,GK,GG,GK,GW,GK,GG,GG,GG,GG,GG,GK,GW,GK,GG,GG,GK,GY,GY,GK,_,_,_,_,_],
  [_,_,_,_,_,GK,GY,GY,GK,GG,GK,GK,GG,GG,GG,GG,GG,GG,GG,GK,GK,GG,GG,GK,GY,GY,GK,_,_,_,_,_],
  [_,_,_,_,_,_,GK,GY,GK,GG,GG,GG,GG,GG,GK,GK,GK,GK,GG,GG,GG,GG,GG,GK,GY,GK,_,_,_,_,_,_],
  [_,_,_,_,_,_,GK,GY,GK,GG,GG,GG,GG,GK,GG,GG,GG,GG,GK,GG,GG,GG,GG,GK,GY,GK,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,GK,GK,GG,GG,GG,GG,GK,GK,GK,GK,GK,GK,GG,GG,GG,GG,GK,GK,_,_,_,_,_,_,_],
  // Extended punching arm to the left
  [GK,GK,GK,GK,GK,GK,GK,GK,GY,GY,GY,GY,GK,GK,GK,GK,GK,GK,GK,GY,GY,GY,GY,GK,GK,GK,GK,GK,_,_,_,_],
  [GO,GO,GO,GO,GO,GO,GK,GY,GY,GY,GY,GK,GR,GR,GR,GR,GR,GR,GK,GY,GY,GY,GY,GY,GY,GY,GY,GY,GK,_,_,_],
  [GO,GO,GO,GO,GO,GO,GO,GK,GY,GY,GK,GR,GR,GR,GR,GR,GR,GR,GR,GK,GY,GY,GY,GY,GY,GY,GY,GY,GY,GK,_,_],
  [GO,GO,GO,GO,GO,GO,GO,GO,GK,GK,GR,GR,GR,GR,GR,GR,GR,GR,GR,GR,GK,GY,GY,GY,GY,GY,GY,GY,GY,GY,GK,_],
  [GO,GO,GO,GO,GO,GO,GO,GO,GK,GK,GR,GR,GR,GR,GR,GR,GR,GR,GR,GR,GK,GK,GK,GK,GK,GY,GY,GY,GY,GY,GK,_],
  [GO,GO,GO,GO,GO,GO,GO,GK,_,GK,GR,GR,GR,GR,GR,GR,GR,GR,GR,GR,GK,GO,GO,GO,GO,GK,GY,GY,GY,GY,GK,_],
  [GK,GO,GO,GO,GO,GO,GK,_,_,_,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,GO,GO,GO,GO,GO,GO,GK,GY,GY,GY,GK,_],
  [_,GK,GK,GK,GK,GK,_,_,_,_,_,_,GK,GY,GY,GY,GY,GK,GO,GO,GO,GO,GO,GO,GO,GO,GO,GK,GK,GK,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,GK,GY,GY,GY,GY,GK,GO,GO,GO,GO,GO,GO,GO,GO,GO,GK,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,GK,GK,GY,GY,GY,GY,GK,GK,GO,GO,GO,GO,GO,GO,GO,GO,GK,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,GK,GY,GY,GY,GY,GK,_,GK,GO,GO,GO,GO,GO,GO,GK,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,GK,GY,GY,GK,_,_,_,GK,GO,GO,GO,GO,GK,GK,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,GK,GY,GY,GK,_,_,_,_,GK,GK,GK,GK,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,GK,GY,GY,GY,GY,GK,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,GK,GY,GY,GY,GY,GY,GY,GK,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,GK,GK,GK,GK,GK,GK,GK,GK,_,_,_,_,_,_,_,_,_,_,_,_,_],
];

// GutsMan Hammer (jumping)
export const GUTSMAN_HAMMER: string[][] = [
  // Raised up position for hammer attack
  [_,_,_,_,_,_,_,_,_,_,GK,GO,GO,GO,GO,GO,GO,GO,GO,GO,GO,GK,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,GK,GO,GO,GO,GO,GO,GO,GO,GO,GO,GO,GO,GO,GK,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,GK,GO,GO,GO,GO,GO,GO,GO,GO,GO,GO,GO,GO,GO,GO,GK,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,GK,GO,GO,GO,GO,GO,GO,GO,GO,GO,GO,GO,GO,GO,GO,GK,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,GK,GO,GO,GO,GO,GO,GO,GO,GO,GO,GO,GO,GO,GK,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,GK,GK,GK,GK,GK,GK,GK,GK,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,GK,GK,GY,GY,GY,GY,GY,GY,GY,GY,GK,GK,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,GK,GY,GY,GY,GY,GY,GY,GY,GY,GY,GY,GY,GY,GK,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,GK,GY,GY,GY,'#FFFF80',GY,GY,GY,GY,GY,GY,'#FFFF80',GY,GY,GY,GK,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,GK,GY,GY,GY,GY,GY,GY,GR,GR,GR,GR,GY,GY,GY,GY,GY,GY,GK,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,GK,GY,GY,GY,GY,GY,GR,GR,GR,GR,GR,GR,GR,GR,GY,GY,GY,GY,GY,GK,_,_,_,_,_,_],
  [_,_,_,_,_,_,GK,GY,GY,GY,GY,GK,GR,GR,GK,GK,GK,GK,GR,GR,GK,GY,GY,GY,GY,GK,_,_,_,_,_,_],
  [_,_,_,_,_,GK,GY,GY,GY,GY,GK,GK,GR,GR,GR,GR,GR,GR,GR,GR,GK,GK,GY,GY,GY,GY,GK,_,_,_,_,_],
  [_,_,_,_,_,GK,GY,GY,GY,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,GK,GY,GY,GY,GK,_,_,_,_,_],
  [_,_,_,_,_,GK,GY,GY,GK,GG,GG,GG,GG,GG,GG,GG,GG,GG,GG,GG,GG,GG,GG,GK,GY,GY,GK,_,_,_,_,_],
  [_,_,_,_,_,GK,GY,GY,GK,GG,GK,GK,GG,GG,GG,GG,GG,GG,GG,GK,GK,GG,GG,GK,GY,GY,GK,_,_,_,_,_],
  [_,_,_,_,_,GK,GY,GY,GK,GG,GK,GW,GK,GG,GG,GG,GG,GG,GK,GW,GK,GG,GG,GK,GY,GY,GK,_,_,_,_,_],
  [_,_,_,_,_,GK,GY,GY,GK,GG,GK,GK,GG,GG,GK,GK,GK,GK,GG,GK,GK,GG,GG,GK,GY,GY,GK,_,_,_,_,_],
  [_,_,_,_,_,_,GK,GY,GK,GG,GG,GG,GG,GK,GK,GK,GK,GK,GK,GG,GG,GG,GG,GK,GY,GK,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,GK,GK,GK,GK,GK,GK,GK,GY,GY,GY,GY,GK,GK,GK,GK,GK,GK,GK,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,GK,GY,GY,GY,GY,GK,GY,GY,GY,GY,GK,GY,GY,GY,GY,GK,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,GK,GY,GY,GY,GY,GK,GK,GK,GK,GK,GK,GY,GY,GY,GY,GK,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,GK,GY,GY,GY,GK,GR,GR,GR,GR,GK,GY,GY,GY,GK,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,GK,GY,GY,GK,GR,GR,GR,GR,GK,GY,GY,GK,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,GK,GK,GK,GR,GR,GR,GR,GK,GK,GK,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,GK,GK,GK,GK,GK,GK,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
];

// ============================================================================
// PROTOMAN (32x32 pixels)
// Chaud's NetNavi - Sleek design with visor and sword
// ============================================================================

// ProtoMan colors
const PR = '#E00000';    // Red body
const PD = '#800000';    // Dark red
const PW = '#FFFFFF';    // White
const PK = '#000000';    // Black
const PG = '#808080';    // Gray
const PY = '#FFD800';    // Yellow visor
const PS = '#C0C0FF';    // Silver sword

// ProtoMan Idle Frame
export const PROTOMAN_IDLE_1: string[][] = [
  // Row 0-3: Helmet top with fins
  [_,_,_,_,_,_,_,_,_,_,_,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,PK,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,PK,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,PK,PR,PR,'#FF4040',PR,PR,PR,PR,PR,PR,PR,'#FF4040',PR,PR,PR,PK,_,_,_,_,_,_,_,_],
  // Row 4-7: Helmet with visor
  [_,_,_,_,_,_,_,PK,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,PK,PR,PR,PR,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PR,PR,PR,PK,_,_,_,_,_,_],
  [_,_,_,_,_,PK,PR,PR,PR,PK,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PK,PR,PR,PR,PK,_,_,_,_,_],
  [_,_,_,_,_,PK,PR,PR,PK,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PK,PR,PR,PK,_,_,_,_,_],
  // Row 8-11: Face (mostly covered by visor)
  [_,_,_,_,_,PK,PR,PR,PK,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PK,PR,PR,PK,_,_,_,_,_],
  [_,_,_,_,_,PK,PR,PR,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PR,PR,PK,_,_,_,_,_],
  [_,_,_,_,_,_,PK,PR,PR,PK,PG,PG,PG,PG,PG,PG,PG,PG,PG,PG,PG,PG,PK,PR,PR,PK,_,_,_,_,_,_],
  [_,_,_,_,_,_,PK,PR,PR,PK,PG,PG,PG,PG,PG,PG,PG,PG,PG,PG,PG,PG,PK,PR,PR,PK,_,_,_,_,_,_],
  // Row 12-15: Neck and shoulders
  [_,_,_,_,_,_,_,PK,PR,PR,PK,PG,PG,PK,PK,PK,PK,PG,PG,PK,PR,PR,PK,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,PK,PR,PR,PK,PK,PK,PR,PR,PK,PK,PK,PR,PR,PK,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,PK,PK,PK,PK,PK,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PK,PK,PK,PK,PK,_,_,_,_,_,_,_],
  [_,_,_,_,PK,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_,_],
  // Row 16-19: Chest with emblem
  [_,_,_,PK,PR,PR,PR,PR,PR,PR,PR,PK,PK,PW,PW,PW,PW,PK,PK,PR,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_],
  [_,_,_,PK,PR,PR,PR,PR,PR,PR,PK,PW,PW,PW,PW,PW,PW,PW,PW,PK,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_],
  [_,_,PK,PR,PR,PR,PR,PR,PR,PK,PW,PW,PK,PK,PK,PK,PK,PK,PW,PW,PK,PR,PR,PR,PR,PR,PR,PK,_,_,_,_],
  [_,_,PK,PR,PR,PR,PR,PR,PR,PK,PW,PW,PK,PR,PR,PR,PR,PK,PW,PW,PK,PR,PR,PR,PR,PR,PR,PK,_,_,_,_],
  // Row 20-23: Arms
  [_,PK,PR,PR,PR,PR,PR,PR,PK,PK,PW,PW,PK,PR,PR,PR,PR,PK,PW,PW,PK,PK,PR,PR,PR,PR,PR,PR,PK,_,_,_],
  [_,PK,PR,PR,PR,PR,PR,PK,PG,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PG,PK,PR,PR,PR,PR,PR,PK,_,_,_],
  [_,PK,PR,PR,PR,PR,PK,PG,PG,PG,PK,_,_,_,_,_,_,_,_,PK,PG,PG,PG,PK,PR,PR,PR,PR,PK,_,_,_],
  [_,_,PK,PR,PR,PK,PG,PG,PG,PG,PK,_,_,_,_,_,_,_,_,PK,PG,PG,PG,PG,PK,PR,PR,PK,_,_,_,_],
  // Row 24-27: Hands and sword hint
  [_,_,_,PK,PK,PG,PG,PG,PG,PK,_,_,_,_,_,_,_,_,_,_,PK,PG,PG,PG,PG,PK,PK,_,_,_,_,_],
  [_,_,_,_,PK,PG,PG,PG,PK,_,_,_,_,_,_,_,_,_,_,_,_,PK,PG,PG,PG,PK,_,_,_,_,_,_],
  [_,_,_,_,PK,PK,PK,PK,_,_,_,_,_,_,_,_,_,_,_,_,_,_,PK,PK,PK,PK,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  // Row 28-31: Legs
  [_,_,_,_,_,_,_,_,_,_,_,PK,PR,PR,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,PK,PR,PR,PR,PK,PK,PK,PK,PR,PR,PR,PK,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,PK,PR,PR,PR,PK,_,_,_,_,PK,PR,PR,PR,PK,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,PK,PK,PK,PK,_,_,_,_,_,_,PK,PK,PK,PK,_,_,_,_,_,_,_,_,_],
];

// ProtoMan Sword Slash
export const PROTOMAN_SLASH: string[][] = [
  // Slashing pose with sword extended
  [_,_,_,_,_,_,_,_,_,_,_,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,PK,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,PK,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,PK,PR,PR,'#FF4040',PR,PR,PR,PR,PR,PR,PR,'#FF4040',PR,PR,PR,PK,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,PK,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,PK,PR,PR,PR,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PR,PR,PR,PK,_,_,_,_,_,_],
  [_,_,_,_,_,PK,PR,PR,PR,PK,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PK,PR,PR,PR,PK,_,_,_,_,_],
  [_,_,_,_,_,PK,PR,PR,PK,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PK,PR,PR,PK,_,_,_,_,_],
  [_,_,_,_,_,PK,PR,PR,PK,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PK,PR,PR,PK,_,_,_,_,_],
  [_,_,_,_,_,PK,PR,PR,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PR,PR,PK,_,_,_,_,_],
  [_,_,_,_,_,_,PK,PR,PR,PK,PG,PG,PG,PG,PG,PG,PG,PG,PG,PG,PG,PG,PK,PR,PR,PK,_,_,_,_,_,_],
  [_,_,_,_,_,_,PK,PR,PR,PK,PG,PG,PG,PG,PG,PG,PG,PG,PG,PG,PG,PG,PK,PR,PR,PK,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,PK,PR,PR,PK,PG,PG,PK,PK,PK,PK,PG,PG,PK,PR,PR,PK,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,PK,PR,PR,PK,PK,PK,PR,PR,PK,PK,PK,PR,PR,PK,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,PK,PK,PK,PK,PK,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PK,PK,PK,PK,PK,_,_,_,_,_,_,_],
  // Extended sword arm to the left
  [PS,PS,PS,PS,PS,PK,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_,_],
  [PS,PS,PS,PS,PS,PS,PK,PR,PR,PR,PR,PK,PK,PW,PW,PW,PW,PK,PK,PR,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_],
  [PW,PS,PS,PS,PS,PS,PS,PK,PR,PR,PK,PW,PW,PW,PW,PW,PW,PW,PW,PK,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_],
  [_,PW,PS,PS,PS,PS,PS,PK,PR,PK,PW,PW,PK,PK,PK,PK,PK,PK,PW,PW,PK,PR,PR,PR,PR,PR,PR,PK,_,_,_,_],
  [_,_,PW,PS,PS,PS,PK,PK,PK,PK,PW,PW,PK,PR,PR,PR,PR,PK,PW,PW,PK,PR,PR,PR,PR,PR,PR,PK,_,_,_,_],
  [_,_,_,PW,PS,PK,PG,PG,PK,PK,PW,PW,PK,PR,PR,PR,PR,PK,PW,PW,PK,PK,PR,PR,PR,PR,PR,PR,PK,_,_,_],
  [_,_,_,_,PK,PG,PG,PG,PG,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PG,PK,PR,PR,PR,PR,PR,PK,_,_,_],
  [_,_,_,_,_,PK,PG,PG,PG,PG,PK,_,_,_,_,_,_,_,_,PK,PG,PG,PG,PK,PR,PR,PR,PR,PK,_,_,_],
  [_,_,_,_,_,_,PK,PK,PG,PG,PK,_,_,_,_,_,_,_,_,PK,PG,PG,PG,PG,PK,PR,PR,PK,_,_,_,_],
  [_,_,_,_,_,_,_,_,PK,PK,_,_,_,_,_,_,_,_,_,_,PK,PG,PG,PG,PG,PK,PK,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,PK,PG,PG,PG,PK,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,PK,PK,PK,PK,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,PK,PR,PR,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,PK,PR,PR,PR,PK,PK,PK,PK,PR,PR,PR,PK,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,PK,PR,PR,PR,PK,_,_,_,_,PK,PR,PR,PR,PK,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,PK,PK,PK,PK,_,_,_,_,_,_,PK,PK,PK,PK,_,_,_,_,_,_,_,_,_],
];

// ProtoMan Shield Stance
export const PROTOMAN_SHIELD: string[][] = [
  // Shield up defensive pose
  [_,_,_,_,_,_,_,_,_,_,_,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,PK,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,PK,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,PK,PR,PR,'#FF4040',PR,PR,PR,PR,PR,PR,PR,'#FF4040',PR,PR,PR,PK,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,PK,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,PK,PR,PR,PR,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PR,PR,PR,PK,_,_,_,_,_,_],
  [_,_,_,_,_,PK,PR,PR,PR,PK,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PK,PR,PR,PR,PK,_,_,_,_,_],
  [_,_,_,_,_,PK,PR,PR,PK,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PK,PR,PR,PK,_,_,_,_,_],
  [_,_,_,_,_,PK,PR,PR,PK,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PY,PK,PR,PR,PK,_,_,_,_,_],
  [_,_,_,_,_,PK,PR,PR,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PR,PR,PK,_,_,_,_,_],
  [_,_,_,_,_,_,PK,PR,PR,PK,PG,PG,PG,PG,PG,PG,PG,PG,PG,PG,PG,PG,PK,PR,PR,PK,_,_,_,_,_,_],
  [_,_,_,_,_,_,PK,PR,PR,PK,PG,PG,PG,PG,PG,PG,PG,PG,PG,PG,PG,PG,PK,PR,PR,PK,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,PK,PR,PR,PK,PG,PG,PK,PK,PK,PK,PG,PG,PK,PR,PR,PK,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,PK,PR,PR,PK,PK,PK,PR,PR,PK,PK,PK,PR,PR,PK,_,_,_,_,_,_,_,_,_,_],
  // Shield in front
  [_,_,_,_,PK,PK,PK,PK,PK,PK,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PK,PK,PK,PK,PK,_,_,_,_,_,_,_],
  [_,_,_,PK,PG,PG,PG,PG,PK,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PR,PK,PR,PR,PR,PK,_,_,_,_,_,_],
  [_,_,PK,PG,PG,PG,PG,PG,PG,PK,PR,PK,PK,PW,PW,PW,PW,PK,PK,PR,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_],
  [_,PK,PG,PG,PG,PG,PG,PG,PG,PG,PK,PW,PW,PW,PW,PW,PW,PW,PW,PK,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_],
  [_,PK,PG,PG,PG,PG,PG,PG,PG,PG,PK,PW,PK,PK,PK,PK,PK,PK,PW,PK,PK,PR,PR,PR,PR,PR,PR,PK,_,_,_,_],
  [_,PK,PG,PG,PG,PG,PG,PG,PG,PG,PK,PW,PK,PR,PR,PR,PR,PK,PW,PK,PR,PR,PR,PR,PR,PR,PR,PK,_,_,_,_],
  [_,PK,PG,PG,PG,PG,PG,PG,PG,PK,PK,PW,PK,PR,PR,PR,PR,PK,PW,PK,PK,PR,PR,PR,PR,PR,PR,PK,_,_,_,_],
  [_,_,PK,PG,PG,PG,PG,PG,PK,_,PK,PK,PK,PK,PK,PK,PK,PK,PK,PK,PG,PK,PR,PR,PR,PR,PR,PK,_,_,_,_],
  [_,_,_,PK,PG,PG,PG,PK,_,_,_,_,_,_,_,_,_,_,_,PK,PG,PG,PG,PK,PR,PR,PR,PR,PK,_,_,_],
  [_,_,_,_,PK,PK,PK,_,_,_,_,_,_,_,_,_,_,_,_,PK,PG,PG,PG,PG,PK,PR,PR,PK,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,PK,PG,PG,PG,PG,PK,PK,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,PK,PG,PG,PG,PK,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,PK,PK,PK,PK,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,PK,PR,PR,PR,PR,PR,PR,PR,PR,PK,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,PK,PR,PR,PR,PK,PK,PK,PK,PR,PR,PR,PK,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,PK,PR,PR,PR,PK,_,_,_,_,PK,PR,PR,PR,PK,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,PK,PK,PK,PK,_,_,_,_,_,_,PK,PK,PK,PK,_,_,_,_,_,_,_,_,_],
];

// ============================================================================
// Animation Collections
// ============================================================================

export const GUTSMAN_ANIMATIONS = {
  idle: [GUTSMAN_IDLE_1],
  punch: [GUTSMAN_PUNCH],
  hammer: [GUTSMAN_HAMMER],
} as const;

export const PROTOMAN_ANIMATIONS = {
  idle: [PROTOMAN_IDLE_1],
  slash: [PROTOMAN_SLASH],
  shield: [PROTOMAN_SHIELD],
} as const;

export type GutsManAnimationType = keyof typeof GUTSMAN_ANIMATIONS;
export type ProtoManAnimationType = keyof typeof PROTOMAN_ANIMATIONS;
