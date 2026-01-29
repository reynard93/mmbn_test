/**
 * Enemy Pixel Art Data
 * 
 * Authentic GBA-style pixel sprites for MMBN viruses.
 * Each frame is a 2D array where each cell is a hex color or '_' for transparent.
 */

import { MMBN_PALETTE } from '../../game/sprites/PixelArtSprites';

const P = MMBN_PALETTE;
const _ = 'transparent';

// ============================================================================
// METTAUR (24x24 pixels)
// The classic hardhat virus
// ============================================================================

// Mettaur color shortcuts
const MY = P.mettaurYellow;    // Yellow helmet
const MO = P.mettaurOrange;    // Orange details
const MB = P.mettaurBrown;     // Brown
const K = '#000000';           // Black outline
const W = '#FFFFFF';           // White

// Mettaur Idle Frame 1
export const METTAUR_IDLE_1: string[][] = [
  // Row 0-3: Helmet top
  [_,_,_,_,_,_,K,K,K,K,K,K,K,K,K,K,K,K,_,_,_,_,_,_],
  [_,_,_,_,K,K,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,K,_,_,_,_],
  [_,_,_,K,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,_,_,_],
  [_,_,K,MY,MY,'#FFFF80','#FFFF80',MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,_,_],
  // Row 4-7: Helmet with cross emblem
  [_,K,MY,MY,'#FFFF80',MY,MY,MY,MY,K,K,MO,MO,K,K,MY,MY,MY,MY,MY,MY,K,_,_],
  [_,K,MY,MY,MY,MY,MY,MY,K,MO,MO,MO,MO,MO,MO,K,MY,MY,MY,MY,MY,K,_,_],
  [K,MY,MY,MY,MY,MY,MY,K,MO,MO,MO,MO,MO,MO,MO,MO,K,MY,MY,MY,MY,MY,K,_],
  [K,MY,MY,MY,MY,MY,MY,K,MO,MO,K,K,K,K,MO,MO,K,MY,MY,MY,MY,MY,K,_],
  // Row 8-11: Helmet brim
  [K,MY,MY,MY,MY,MY,MY,K,MO,MO,MO,MO,MO,MO,MO,MO,K,MY,MY,MY,MY,MY,K,_],
  [K,MY,MY,MY,MY,MY,MY,MY,K,MO,MO,MO,MO,MO,MO,K,MY,MY,MY,MY,MY,MY,K,_],
  [K,K,MY,MY,MY,MY,MY,MY,MY,K,K,K,K,K,K,MY,MY,MY,MY,MY,MY,MY,K,K],
  [_,K,K,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,K,_,_],
  // Row 12-15: Face area
  [_,_,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,_,_],
  [_,_,_,K,MY,MY,MY,W,W,W,W,W,W,W,W,W,W,MY,MY,MY,K,_,_,_],
  [_,_,_,K,MY,MY,W,W,K,K,W,W,W,W,K,K,W,W,MY,MY,K,_,_,_],
  [_,_,_,K,MY,MY,W,W,K,K,W,W,W,W,K,K,W,W,MY,MY,K,_,_,_],
  // Row 16-19: Body
  [_,_,_,_,K,MY,W,W,W,W,W,W,W,W,W,W,W,W,MY,K,_,_,_,_],
  [_,_,_,_,K,MY,MY,W,W,W,W,W,W,W,W,W,W,MY,MY,K,_,_,_,_],
  [_,_,_,_,_,K,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,_,_,_,_,_],
  [_,_,_,_,_,K,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,_,_,_,_,_],
  // Row 20-23: Feet
  [_,_,_,_,K,MO,MO,MO,K,K,K,K,K,K,K,K,MO,MO,MO,K,_,_,_,_],
  [_,_,_,K,MO,MO,MO,MO,K,_,_,_,_,_,_,K,MO,MO,MO,MO,K,_,_,_],
  [_,_,_,K,MO,MO,MO,K,_,_,_,_,_,_,_,_,K,MO,MO,MO,K,_,_,_],
  [_,_,_,K,K,K,K,K,_,_,_,_,_,_,_,_,K,K,K,K,K,_,_,_],
];

// Mettaur Idle Frame 2 (slight bounce)
export const METTAUR_IDLE_2: string[][] = [
  [_,_,_,_,_,_,_,K,K,K,K,K,K,K,K,K,K,K,_,_,_,_,_,_],
  [_,_,_,_,_,K,K,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,K,_,_,_,_],
  [_,_,_,_,K,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,_,_,_,_],
  [_,_,_,K,MY,MY,'#FFFF80','#FFFF80',MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,_,_,_],
  [_,_,K,MY,MY,'#FFFF80',MY,MY,MY,K,K,MO,MO,K,K,MY,MY,MY,MY,MY,MY,K,_,_],
  [_,_,K,MY,MY,MY,MY,MY,K,MO,MO,MO,MO,MO,MO,K,MY,MY,MY,MY,MY,K,_,_],
  [_,K,MY,MY,MY,MY,MY,K,MO,MO,MO,MO,MO,MO,MO,MO,K,MY,MY,MY,MY,MY,K,_],
  [_,K,MY,MY,MY,MY,MY,K,MO,MO,K,K,K,K,MO,MO,K,MY,MY,MY,MY,MY,K,_],
  [_,K,MY,MY,MY,MY,MY,K,MO,MO,MO,MO,MO,MO,MO,MO,K,MY,MY,MY,MY,MY,K,_],
  [_,K,MY,MY,MY,MY,MY,MY,K,MO,MO,MO,MO,MO,MO,K,MY,MY,MY,MY,MY,MY,K,_],
  [_,K,K,MY,MY,MY,MY,MY,MY,K,K,K,K,K,K,MY,MY,MY,MY,MY,MY,MY,K,K],
  [_,_,K,K,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,K,_,_],
  [_,_,_,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,_,_],
  [_,_,_,_,K,MY,MY,W,W,W,W,W,W,W,W,W,W,MY,MY,K,_,_,_,_],
  [_,_,_,_,K,MY,W,W,K,K,W,W,W,W,K,K,W,W,MY,K,_,_,_,_],
  [_,_,_,_,K,MY,W,W,K,K,W,W,W,W,K,K,W,W,MY,K,_,_,_,_],
  [_,_,_,_,_,K,W,W,W,W,W,W,W,W,W,W,W,W,K,_,_,_,_,_],
  [_,_,_,_,_,K,MY,W,W,W,W,W,W,W,W,W,W,MY,K,_,_,_,_,_],
  [_,_,_,_,_,_,K,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,_,_,_,_,_,_],
  [_,_,_,_,_,_,K,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,_,_,_,_,_,_],
  [_,_,_,_,_,K,MO,MO,MO,K,K,K,K,K,K,MO,MO,MO,K,_,_,_,_,_],
  [_,_,_,_,K,MO,MO,MO,MO,K,_,_,_,_,K,MO,MO,MO,MO,K,_,_,_,_],
  [_,_,_,_,K,MO,MO,MO,K,_,_,_,_,_,_,K,MO,MO,MO,K,_,_,_,_],
  [_,_,_,_,K,K,K,K,K,_,_,_,_,_,_,K,K,K,K,K,_,_,_,_],
];

// Mettaur Hiding (only helmet visible)
export const METTAUR_HIDE: string[][] = [
  [_,_,_,_,_,_,K,K,K,K,K,K,K,K,K,K,K,K,_,_,_,_,_,_],
  [_,_,_,_,K,K,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,K,_,_,_,_],
  [_,_,_,K,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,_,_,_],
  [_,_,K,MY,MY,'#FFFF80','#FFFF80',MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,_,_],
  [_,K,MY,MY,'#FFFF80',MY,MY,MY,MY,K,K,MO,MO,K,K,MY,MY,MY,MY,MY,MY,K,_,_],
  [_,K,MY,MY,MY,MY,MY,MY,K,MO,MO,MO,MO,MO,MO,K,MY,MY,MY,MY,MY,K,_,_],
  [K,MY,MY,MY,MY,MY,MY,K,MO,MO,MO,MO,MO,MO,MO,MO,K,MY,MY,MY,MY,MY,K,_],
  [K,MY,MY,MY,MY,MY,MY,K,MO,MO,K,K,K,K,MO,MO,K,MY,MY,MY,MY,MY,K,_],
  [K,MY,MY,MY,MY,MY,MY,K,MO,MO,MO,MO,MO,MO,MO,MO,K,MY,MY,MY,MY,MY,K,_],
  [K,MY,MY,MY,MY,MY,MY,MY,K,MO,MO,MO,MO,MO,MO,K,MY,MY,MY,MY,MY,MY,K,_],
  [K,K,MY,MY,MY,MY,MY,MY,MY,K,K,K,K,K,K,MY,MY,MY,MY,MY,MY,MY,K,K],
  [_,K,K,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,K,_,_],
  [_,_,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,_,_],
  // Shadow under helmet
  [_,_,_,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,_,_,_],
  [_,_,_,_,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
];

// Mettaur Attack (shockwave wind-up)
export const METTAUR_ATTACK: string[][] = [
  [_,_,_,_,_,_,K,K,K,K,K,K,K,K,K,K,K,K,_,_,_,_,_,_],
  [_,_,_,_,K,K,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,K,_,_,_,_],
  [_,_,_,K,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,_,_,_],
  [_,_,K,MY,MY,'#FFFF80','#FFFF80',MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,_,_],
  [_,K,MY,MY,'#FFFF80',MY,MY,MY,MY,K,K,MO,MO,K,K,MY,MY,MY,MY,MY,MY,K,_,_],
  [_,K,MY,MY,MY,MY,MY,MY,K,MO,MO,MO,MO,MO,MO,K,MY,MY,MY,MY,MY,K,_,_],
  [K,MY,MY,MY,MY,MY,MY,K,MO,MO,MO,MO,MO,MO,MO,MO,K,MY,MY,MY,MY,MY,K,_],
  [K,MY,MY,MY,MY,MY,MY,K,MO,MO,K,K,K,K,MO,MO,K,MY,MY,MY,MY,MY,K,_],
  [K,MY,MY,MY,MY,MY,MY,K,MO,MO,MO,MO,MO,MO,MO,MO,K,MY,MY,MY,MY,MY,K,_],
  [K,MY,MY,MY,MY,MY,MY,MY,K,MO,MO,MO,MO,MO,MO,K,MY,MY,MY,MY,MY,MY,K,_],
  [K,K,MY,MY,MY,MY,MY,MY,MY,K,K,K,K,K,K,MY,MY,MY,MY,MY,MY,MY,K,K],
  [_,K,K,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,K,_,_],
  [_,_,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,_,_],
  [_,_,_,K,MY,MY,MY,W,W,W,W,W,W,W,W,W,W,MY,MY,MY,K,_,_,_],
  // Angry eyes (closed slits)
  [_,_,_,K,MY,MY,W,W,K,K,K,K,K,K,K,K,W,W,MY,MY,K,_,_,_],
  [_,_,_,K,MY,MY,W,W,W,W,W,W,W,W,W,W,W,W,MY,MY,K,_,_,_],
  [_,_,_,_,K,MY,W,W,W,W,W,W,W,W,W,W,W,W,MY,K,_,_,_,_],
  [_,_,_,_,K,MY,MY,W,W,W,W,W,W,W,W,W,W,MY,MY,K,_,_,_,_],
  [_,_,_,_,_,K,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,_,_,_,_,_],
  [_,_,_,_,_,K,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,MY,K,_,_,_,_,_],
  // Wider stance for attack
  [_,_,_,K,MO,MO,MO,MO,K,K,K,K,K,K,K,K,MO,MO,MO,MO,K,_,_,_],
  [_,_,K,MO,MO,MO,MO,MO,K,_,_,_,_,_,_,K,MO,MO,MO,MO,MO,K,_,_],
  [_,_,K,MO,MO,MO,MO,K,_,_,_,_,_,_,_,_,K,MO,MO,MO,MO,K,_,_],
  [_,_,K,K,K,K,K,K,_,_,_,_,_,_,_,_,K,K,K,K,K,K,_,_],
];

// ============================================================================
// CANODUMB (24x28 pixels)
// Green cannon turret virus
// ============================================================================

const CG = P.canodumbGreen;       // Main green
const CD = P.canodumbDarkGreen;   // Dark green
const GY = P.canodumbGray;        // Gray cannon
const R = '#FF0000';              // Red eye

// Canodumb Idle
export const CANODUMB_IDLE: string[][] = [
  // Row 0-3: Empty top
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  // Row 4-7: Cannon barrel
  [_,_,_,_,_,_,K,K,K,K,K,K,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,K,K,GY,GY,GY,GY,GY,GY,K,K,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,K,GY,GY,GY,GY,GY,GY,GY,GY,GY,GY,K,_,_,_,_,_,_,_,_,_],
  [_,_,K,K,GY,GY,GY,GY,GY,GY,GY,GY,GY,GY,K,K,_,_,_,_,_,_,_,_],
  // Row 8-11: Cannon + body junction
  [_,K,K,'#404040','#404040','#404040',GY,GY,GY,GY,GY,GY,GY,GY,K,K,K,K,_,_,_,_,_,_],
  [_,K,'#202020','#404040','#404040','#404040',GY,GY,GY,GY,GY,K,K,CG,CG,CG,CG,K,_,_,_,_,_,_],
  [_,K,K,'#404040','#404040','#404040',GY,GY,GY,GY,K,CG,CG,CG,CG,CG,CG,CG,K,_,_,_,_,_],
  [_,_,K,K,K,K,GY,GY,GY,K,CG,CG,'#80FF80',CG,CG,CG,CG,CG,CG,K,_,_,_,_],
  // Row 12-15: Main body with eye
  [_,_,_,_,_,K,K,K,K,K,CG,CG,CG,CG,CG,K,K,K,CG,CG,K,_,_,_],
  [_,_,_,_,_,_,_,_,K,CG,CG,CG,CG,CG,K,K,R,R,K,CG,CG,K,_,_],
  [_,_,_,_,_,_,_,_,K,CG,CG,CG,CG,CG,K,R,'#FF8080',R,K,CG,CG,K,_,_],
  [_,_,_,_,_,_,_,_,K,CG,CG,CG,CG,CG,K,K,R,R,K,CG,CG,K,_,_],
  // Row 16-19: Body bottom
  [_,_,_,_,_,_,_,_,K,CG,CG,CG,CG,CG,CG,K,K,K,CG,CG,K,_,_,_],
  [_,_,_,_,_,_,_,_,_,K,CG,CG,CG,CG,CG,CG,CG,CG,CG,K,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,K,CG,CG,CG,CG,CG,CG,CG,CG,CG,K,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,K,CG,CG,CG,CG,CG,CG,CG,CG,CG,K,_,_,_,_],
  // Row 20-23: Base
  [_,_,_,_,_,_,_,K,K,CG,CG,CG,CG,CG,CG,CG,CG,CG,CG,K,K,_,_,_],
  [_,_,_,_,_,_,K,CG,CG,CG,CG,CG,CG,CG,CG,CG,CG,CG,CG,CG,CG,K,_,_],
  [_,_,_,_,_,K,CG,CG,CD,CD,CG,CG,CG,CG,CG,CG,CD,CD,CG,CG,CG,CG,K,_],
  [_,_,_,_,_,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,_],
  // Row 24-27: Base detail
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
];

// Canodumb Charging (glowing)
const Y = '#FFFF00';  // Yellow charge glow
export const CANODUMB_CHARGE: string[][] = [
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,Y,Y,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,Y,Y,Y,Y,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,Y,Y,Y,Y,K,K,K,K,K,K,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,Y,Y,K,K,GY,GY,GY,GY,GY,GY,K,K,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,K,GY,GY,GY,GY,GY,GY,GY,GY,GY,GY,K,_,_,_,_,_,_,_,_,_],
  [_,_,K,K,GY,GY,GY,GY,GY,GY,GY,GY,GY,GY,K,K,_,_,_,_,_,_,_,_],
  [_,K,K,'#404040','#404040','#404040',GY,GY,GY,GY,GY,GY,GY,GY,K,K,K,K,_,_,_,_,_,_],
  [_,K,'#202020','#404040','#404040','#404040',GY,GY,GY,GY,GY,K,K,CG,CG,CG,CG,K,_,_,_,_,_,_],
  [_,K,K,'#404040','#404040','#404040',GY,GY,GY,GY,K,CG,CG,CG,CG,CG,CG,CG,K,_,_,_,_,_],
  [_,_,K,K,K,K,GY,GY,GY,K,CG,CG,'#80FF80',CG,CG,CG,CG,CG,CG,K,_,_,_,_],
  [_,_,_,_,_,K,K,K,K,K,CG,CG,CG,CG,CG,K,K,K,CG,CG,K,_,_,_],
  // Glowing red eye
  [_,_,_,_,_,_,_,_,K,CG,CG,CG,CG,CG,K,R,R,R,K,CG,CG,K,_,_],
  [_,_,_,_,_,_,_,_,K,CG,CG,CG,CG,CG,K,R,W,R,K,CG,CG,K,_,_],
  [_,_,_,_,_,_,_,_,K,CG,CG,CG,CG,CG,K,R,R,R,K,CG,CG,K,_,_],
  [_,_,_,_,_,_,_,_,K,CG,CG,CG,CG,CG,CG,K,K,K,CG,CG,K,_,_,_],
  [_,_,_,_,_,_,_,_,_,K,CG,CG,CG,CG,CG,CG,CG,CG,CG,K,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,K,CG,CG,CG,CG,CG,CG,CG,CG,CG,K,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,K,CG,CG,CG,CG,CG,CG,CG,CG,CG,K,_,_,_,_],
  [_,_,_,_,_,_,_,K,K,CG,CG,CG,CG,CG,CG,CG,CG,CG,CG,K,K,_,_,_],
  [_,_,_,_,_,_,K,CG,CG,CG,CG,CG,CG,CG,CG,CG,CG,CG,CG,CG,CG,K,_,_],
  [_,_,_,_,_,K,CG,CG,CD,CD,CG,CG,CG,CG,CG,CG,CD,CD,CG,CG,CG,CG,K,_],
  [_,_,_,_,_,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,K,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
];

// ============================================================================
// SWORDY (24x32 pixels)
// Red cloaked swordsman virus
// ============================================================================

const SR = P.swordyRed;          // Red cloak
const SD = P.swordyBlack;        // Dark shadow
const SV = '#C0C0C0';            // Silver sword
const SG = '#FFD800';            // Gold guard

// Swordy Idle
export const SWORDY_IDLE_1: string[][] = [
  // Row 0-3: Hood top
  [_,_,_,_,_,_,_,_,K,K,K,K,K,K,K,K,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,K,K,SR,SR,SR,SR,SR,SR,SR,SR,K,K,_,_,_,_,_,_],
  [_,_,_,_,_,K,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,K,_,_,_,_,_],
  [_,_,_,_,K,SR,SR,'#FF6060',SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,K,_,_,_,_],
  // Row 4-7: Hood with shadow face
  [_,_,_,K,SR,SR,'#FF6060',SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,K,_,_,_],
  [_,_,_,K,SR,SR,SR,SR,SR,K,K,K,K,K,K,SR,SR,SR,SR,SR,K,_,_,_],
  [_,_,_,K,SR,SR,SR,SR,K,SD,SD,SD,SD,SD,SD,K,SR,SR,SR,SR,K,_,_,_],
  [_,_,K,SR,SR,SR,SR,K,SD,SD,Y,Y,Y,Y,SD,SD,K,SR,SR,SR,SR,K,_,_],
  // Row 8-11: Eyes glowing
  [_,_,K,SR,SR,SR,SR,K,SD,Y,Y,SD,SD,Y,Y,SD,K,SR,SR,SR,SR,K,_,_],
  [_,_,K,SR,SR,SR,SR,K,SD,SD,SD,SD,SD,SD,SD,SD,K,SR,SR,SR,SR,K,_,_],
  [_,_,K,SR,SR,SR,SR,SR,K,SD,SD,SD,SD,SD,SD,K,SR,SR,SR,SR,SR,K,_,_],
  [_,_,K,SR,SR,SR,SR,SR,SR,K,K,K,K,K,K,SR,SR,SR,SR,SR,SR,K,_,_],
  // Row 12-15: Cloak body
  [_,K,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,K,_],
  [_,K,SR,SR,SR,'#A00020','#A00020',SR,SR,SR,SR,SR,SR,SR,SR,'#A00020','#A00020',SR,SR,SR,SR,SR,K,_],
  [_,K,SR,SR,'#A00020','#A00020','#A00020','#A00020',SR,SR,SR,SR,SR,SR,'#A00020','#A00020','#A00020','#A00020',SR,SR,SR,SR,K,_],
  [K,SR,SR,SR,'#A00020','#A00020','#A00020','#A00020','#A00020',SR,SR,SR,SR,'#A00020','#A00020','#A00020','#A00020','#A00020',SR,SR,SR,SR,SR,K],
  // Row 16-19: Lower cloak
  [K,SR,SR,SR,SR,'#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020',SR,SR,SR,SR,SR,K],
  [K,SR,SR,SR,SR,SR,'#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020',SR,SR,SR,SR,SR,SR,K],
  [_,K,SR,SR,SR,SR,SR,SR,'#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020',SR,SR,SR,SR,SR,SR,K,_],
  [_,K,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,K,_],
  // Row 20-23: Cloak bottom tatters
  [_,_,K,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,K,_,_],
  [_,_,K,K,SR,SR,SR,SR,SR,SR,K,K,K,K,SR,SR,SR,SR,SR,SR,K,K,_,_],
  [_,_,_,K,K,SR,SR,SR,K,K,_,_,_,_,K,K,SR,SR,SR,K,K,_,_,_],
  [_,_,_,_,K,K,SR,K,K,_,_,_,_,_,_,K,K,SR,K,K,_,_,_,_],
  // Row 24-27: Feet
  [_,_,_,_,K,SD,SD,SD,K,_,_,_,_,_,_,K,SD,SD,SD,K,_,_,_,_],
  [_,_,_,_,K,SD,SD,SD,K,_,_,_,_,_,_,K,SD,SD,SD,K,_,_,_,_],
  [_,_,_,K,SD,SD,SD,SD,SD,K,_,_,_,_,K,SD,SD,SD,SD,SD,K,_,_,_],
  [_,_,_,K,K,K,K,K,K,K,_,_,_,_,K,K,K,K,K,K,K,_,_,_],
  // Row 28-31: Sword at side
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,K,SG,SG,K,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,K,SV,SV,K,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,K,SV,SV,K,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,K,K,K,K,_],
];

// Swordy Attack (sword raised)
export const SWORDY_ATTACK: string[][] = [
  // Sword raised above head
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,K,W,W,K,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,K,SV,SV,K,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,K,SV,SV,K,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,K,SV,SV,K,_,_,_,_],
  [_,_,_,_,_,_,_,_,K,K,K,K,K,K,K,K,K,SV,SV,K,_,_,_,_],
  [_,_,_,_,_,_,K,K,SR,SR,SR,SR,SR,SR,SR,SR,K,SG,SG,K,_,_,_,_],
  [_,_,_,_,_,K,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,K,K,K,_,_,_,_],
  [_,_,_,_,K,SR,SR,'#FF6060',SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,K,_,_,_,_],
  [_,_,_,K,SR,SR,'#FF6060',SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,K,_,_,_],
  [_,_,_,K,SR,SR,SR,SR,SR,K,K,K,K,K,K,SR,SR,SR,SR,SR,K,_,_,_],
  [_,_,_,K,SR,SR,SR,SR,K,SD,SD,SD,SD,SD,SD,K,SR,SR,SR,SR,K,_,_,_],
  [_,_,K,SR,SR,SR,SR,K,SD,SD,Y,Y,Y,Y,SD,SD,K,SR,SR,SR,SR,K,_,_],
  [_,_,K,SR,SR,SR,SR,K,SD,Y,Y,SD,SD,Y,Y,SD,K,SR,SR,SR,SR,K,_,_],
  [_,_,K,SR,SR,SR,SR,K,SD,SD,SD,SD,SD,SD,SD,SD,K,SR,SR,SR,SR,K,_,_],
  [_,_,K,SR,SR,SR,SR,SR,K,SD,SD,SD,SD,SD,SD,K,SR,SR,SR,SR,SR,K,_,_],
  [_,_,K,SR,SR,SR,SR,SR,SR,K,K,K,K,K,K,SR,SR,SR,SR,SR,SR,K,_,_],
  [_,K,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,K,_],
  [_,K,SR,SR,SR,'#A00020','#A00020',SR,SR,SR,SR,SR,SR,SR,SR,'#A00020','#A00020',SR,SR,SR,SR,SR,K,_],
  [_,K,SR,SR,'#A00020','#A00020','#A00020','#A00020',SR,SR,SR,SR,SR,SR,'#A00020','#A00020','#A00020','#A00020',SR,SR,SR,SR,K,_],
  [K,SR,SR,SR,'#A00020','#A00020','#A00020','#A00020','#A00020',SR,SR,SR,SR,'#A00020','#A00020','#A00020','#A00020','#A00020',SR,SR,SR,SR,SR,K],
  [K,SR,SR,SR,SR,'#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020',SR,SR,SR,SR,SR,K],
  [_,K,SR,SR,SR,SR,SR,SR,'#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020','#A00020',SR,SR,SR,SR,SR,SR,K,_],
  [_,_,K,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,SR,K,_,_],
  [_,_,K,K,SR,SR,SR,SR,SR,SR,K,K,K,K,SR,SR,SR,SR,SR,SR,K,K,_,_],
  [_,_,_,K,K,SR,SR,SR,K,K,_,_,_,_,K,K,SR,SR,SR,K,K,_,_,_],
  [_,_,_,_,K,K,SR,K,K,_,_,_,_,_,_,K,K,SR,K,K,_,_,_,_],
  [_,_,_,_,K,SD,SD,SD,K,_,_,_,_,_,_,K,SD,SD,SD,K,_,_,_,_],
  [_,_,_,_,K,SD,SD,SD,K,_,_,_,_,_,_,K,SD,SD,SD,K,_,_,_,_],
  [_,_,_,K,SD,SD,SD,SD,SD,K,_,_,_,_,K,SD,SD,SD,SD,SD,K,_,_,_],
  [_,_,_,K,K,K,K,K,K,K,_,_,_,_,K,K,K,K,K,K,K,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
];

// ============================================================================
// Animation Collections
// ============================================================================

export const METTAUR_ANIMATIONS = {
  idle: [METTAUR_IDLE_1, METTAUR_IDLE_2],
  hide: [METTAUR_HIDE],
  attack: [METTAUR_ATTACK],
} as const;

export const CANODUMB_ANIMATIONS = {
  idle: [CANODUMB_IDLE],
  charge: [CANODUMB_CHARGE],
} as const;

export const SWORDY_ANIMATIONS = {
  idle: [SWORDY_IDLE_1],
  attack: [SWORDY_ATTACK],
} as const;

export type MettaurAnimationType = keyof typeof METTAUR_ANIMATIONS;
export type CanodumbAnimationType = keyof typeof CANODUMB_ANIMATIONS;
export type SwordyAnimationType = keyof typeof SWORDY_ANIMATIONS;
