/**
 * MegaMan.EXE Pixel Art Data
 * 
 * Authentic GBA-style 24x32 pixel sprites using color codes.
 * Each frame is a 2D array where each cell is a hex color or '_' for transparent.
 */

import { MMBN_PALETTE } from '../../game/sprites/PixelArtSprites';

const P = MMBN_PALETTE;
const _ = 'transparent';

// Shorthand color codes for readability
const B = P.megamanBlue;       // Blue
const C = P.megamanCyan;       // Cyan highlight
const D = P.megamanDarkBlue;   // Dark blue
const Y = P.megamanYellow;     // Yellow (emblem, charge)
const W = P.megamanWhite;      // White
const K = P.megamanBlack;      // Black (outline)
const S = P.megamanSkin;       // Skin tone
const G = P.megamanGreen;      // Green (eyes)

// ============================================================================
// MegaMan Idle Frame 1 (24x32)
// ============================================================================

export const MEGAMAN_IDLE_1: string[][] = [
  // Row 0-3: Helmet top
  [_,_,_,_,_,_,_,_,K,K,K,K,K,K,K,K,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,K,K,B,B,B,B,B,B,B,B,K,K,_,_,_,_,_,_],
  [_,_,_,_,_,K,B,B,C,C,B,B,B,B,B,B,B,B,K,_,_,_,_,_],
  [_,_,_,_,K,B,B,C,C,B,B,B,B,B,B,B,B,B,B,K,_,_,_,_],
  // Row 4-7: Helmet with gem
  [_,_,_,K,B,B,B,B,B,K,K,Y,Y,K,K,B,B,B,B,B,K,_,_,_],
  [_,_,K,B,B,B,B,B,K,Y,Y,Y,Y,Y,Y,K,B,B,B,B,B,K,_,_],
  [_,_,K,D,D,K,B,B,K,Y,W,Y,Y,W,Y,K,B,B,K,D,D,K,_,_],
  [_,K,D,D,D,D,K,B,B,K,K,K,K,K,K,B,B,K,D,D,D,D,K,_],
  // Row 8-11: Face
  [_,K,D,D,D,D,K,B,B,B,B,B,B,B,B,B,B,K,D,D,D,D,K,_],
  [_,_,K,K,K,K,B,B,S,S,S,S,S,S,S,S,B,B,K,K,K,K,_,_],
  [_,_,_,_,K,B,B,S,S,G,G,S,S,G,G,S,S,B,B,K,_,_,_,_],
  [_,_,_,_,K,B,S,S,G,W,G,S,S,G,W,G,S,S,B,K,_,_,_,_],
  // Row 12-15: Lower face and neck
  [_,_,_,_,K,B,S,S,S,G,G,S,S,G,G,S,S,S,B,K,_,_,_,_],
  [_,_,_,_,_,K,B,S,S,S,S,S,S,S,S,S,S,B,K,_,_,_,_,_],
  [_,_,_,_,_,K,B,B,S,S,S,S,S,S,S,S,B,B,K,_,_,_,_,_],
  [_,_,_,_,_,_,K,B,B,B,S,S,S,S,B,B,B,K,_,_,_,_,_,_],
  // Row 16-19: Chest/torso
  [_,_,_,_,K,K,B,B,B,B,B,B,B,B,B,B,B,B,K,K,_,_,_,_],
  [_,_,_,K,B,B,B,B,B,K,D,D,D,D,K,B,B,B,B,B,K,_,_,_],
  [_,_,K,B,B,B,B,B,K,D,K,Y,Y,K,D,K,B,B,B,B,B,K,_,_],
  [_,_,K,B,C,C,B,B,K,D,Y,Y,Y,Y,D,K,B,B,C,C,B,K,_,_],
  // Row 20-23: Arms and torso
  [_,K,B,B,B,B,B,B,K,D,K,Y,Y,K,D,K,B,B,B,B,B,B,K,_],
  [K,D,D,K,B,B,B,B,B,K,D,D,D,D,K,B,B,B,B,B,K,D,D,K],
  [K,D,Y,D,K,B,B,B,B,B,K,K,K,K,B,B,B,B,B,K,S,S,S,K],
  [K,D,D,D,K,B,B,B,B,B,B,B,B,B,B,B,B,B,B,K,S,S,S,K],
  // Row 24-27: Lower body and legs
  [_,K,K,K,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,K,K,K,_],
  [_,_,_,K,B,B,B,B,B,B,K,K,K,K,B,B,B,B,B,B,K,_,_,_],
  [_,_,_,K,B,B,B,B,K,K,_,_,_,_,K,K,B,B,B,B,K,_,_,_],
  [_,_,_,K,B,B,B,K,_,_,_,_,_,_,_,_,K,B,B,B,K,_,_,_],
  // Row 28-31: Feet
  [_,_,K,D,D,B,B,K,_,_,_,_,_,_,_,_,K,B,B,D,D,K,_,_],
  [_,_,K,D,D,D,K,_,_,_,_,_,_,_,_,_,_,K,D,D,D,K,_,_],
  [_,K,D,D,D,D,D,K,_,_,_,_,_,_,_,_,K,D,D,D,D,D,K,_],
  [_,K,K,K,K,K,K,K,_,_,_,_,_,_,_,_,K,K,K,K,K,K,K,_],
];

// ============================================================================
// MegaMan Idle Frame 2 (slight breathing motion)
// ============================================================================

export const MEGAMAN_IDLE_2: string[][] = [
  // Same as idle 1 but with slight chest expansion
  [_,_,_,_,_,_,_,_,K,K,K,K,K,K,K,K,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,K,K,B,B,B,B,B,B,B,B,K,K,_,_,_,_,_,_],
  [_,_,_,_,_,K,B,B,C,C,B,B,B,B,B,B,B,B,K,_,_,_,_,_],
  [_,_,_,_,K,B,B,C,C,B,B,B,B,B,B,B,B,B,B,K,_,_,_,_],
  [_,_,_,K,B,B,B,B,B,K,K,Y,Y,K,K,B,B,B,B,B,K,_,_,_],
  [_,_,K,B,B,B,B,B,K,Y,Y,Y,Y,Y,Y,K,B,B,B,B,B,K,_,_],
  [_,_,K,D,D,K,B,B,K,Y,W,Y,Y,W,Y,K,B,B,K,D,D,K,_,_],
  [_,K,D,D,D,D,K,B,B,K,K,K,K,K,K,B,B,K,D,D,D,D,K,_],
  [_,K,D,D,D,D,K,B,B,B,B,B,B,B,B,B,B,K,D,D,D,D,K,_],
  [_,_,K,K,K,K,B,B,S,S,S,S,S,S,S,S,B,B,K,K,K,K,_,_],
  [_,_,_,_,K,B,B,S,S,G,G,S,S,G,G,S,S,B,B,K,_,_,_,_],
  [_,_,_,_,K,B,S,S,G,W,G,S,S,G,W,G,S,S,B,K,_,_,_,_],
  [_,_,_,_,K,B,S,S,S,G,G,S,S,G,G,S,S,S,B,K,_,_,_,_],
  [_,_,_,_,_,K,B,S,S,S,S,S,S,S,S,S,S,B,K,_,_,_,_,_],
  [_,_,_,_,_,K,B,B,S,S,S,S,S,S,S,S,B,B,K,_,_,_,_,_],
  [_,_,_,_,_,_,K,B,B,B,S,S,S,S,B,B,B,K,_,_,_,_,_,_],
  // Slightly expanded chest
  [_,_,_,K,K,K,B,B,B,B,B,B,B,B,B,B,B,B,K,K,K,_,_,_],
  [_,_,K,B,B,B,B,B,B,K,D,D,D,D,K,B,B,B,B,B,B,K,_,_],
  [_,K,B,B,B,B,B,B,K,D,K,Y,Y,K,D,K,B,B,B,B,B,B,K,_],
  [_,K,B,B,C,C,B,B,K,D,Y,Y,Y,Y,D,K,B,B,C,C,B,B,K,_],
  [K,B,B,B,B,B,B,B,K,D,K,Y,Y,K,D,K,B,B,B,B,B,B,B,K],
  [K,D,D,K,B,B,B,B,B,K,D,D,D,D,K,B,B,B,B,B,K,D,D,K],
  [K,D,Y,D,K,B,B,B,B,B,K,K,K,K,B,B,B,B,B,K,S,S,S,K],
  [K,D,D,D,K,B,B,B,B,B,B,B,B,B,B,B,B,B,B,K,S,S,S,K],
  [_,K,K,K,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,K,K,K,_],
  [_,_,_,K,B,B,B,B,B,B,K,K,K,K,B,B,B,B,B,B,K,_,_,_],
  [_,_,_,K,B,B,B,B,K,K,_,_,_,_,K,K,B,B,B,B,K,_,_,_],
  [_,_,_,K,B,B,B,K,_,_,_,_,_,_,_,_,K,B,B,B,K,_,_,_],
  [_,_,K,D,D,B,B,K,_,_,_,_,_,_,_,_,K,B,B,D,D,K,_,_],
  [_,_,K,D,D,D,K,_,_,_,_,_,_,_,_,_,_,K,D,D,D,K,_,_],
  [_,K,D,D,D,D,D,K,_,_,_,_,_,_,_,_,K,D,D,D,D,D,K,_],
  [_,K,K,K,K,K,K,K,_,_,_,_,_,_,_,_,K,K,K,K,K,K,K,_],
];

// ============================================================================
// MegaMan Buster Shot Frame 1 (arm forward)
// ============================================================================

export const MEGAMAN_BUSTER_1: string[][] = [
  [_,_,_,_,_,_,_,_,K,K,K,K,K,K,K,K,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,K,K,B,B,B,B,B,B,B,B,K,K,_,_,_,_,_,_],
  [_,_,_,_,_,K,B,B,C,C,B,B,B,B,B,B,B,B,K,_,_,_,_,_],
  [_,_,_,_,K,B,B,C,C,B,B,B,B,B,B,B,B,B,B,K,_,_,_,_],
  [_,_,_,K,B,B,B,B,B,K,K,Y,Y,K,K,B,B,B,B,B,K,_,_,_],
  [_,_,K,B,B,B,B,B,K,Y,Y,Y,Y,Y,Y,K,B,B,B,B,B,K,_,_],
  [_,_,K,D,D,K,B,B,K,Y,W,Y,Y,W,Y,K,B,B,K,D,D,K,_,_],
  [_,K,D,D,D,D,K,B,B,K,K,K,K,K,K,B,B,K,D,D,D,D,K,_],
  [_,K,D,D,D,D,K,B,B,B,B,B,B,B,B,B,B,K,D,D,D,D,K,_],
  [_,_,K,K,K,K,B,B,S,S,S,S,S,S,S,S,B,B,K,K,K,K,_,_],
  [_,_,_,_,K,B,B,S,S,G,G,S,S,G,G,S,S,B,B,K,_,_,_,_],
  [_,_,_,_,K,B,S,S,G,W,G,S,S,G,W,G,S,S,B,K,_,_,_,_],
  [_,_,_,_,K,B,S,S,S,G,G,S,S,G,G,S,S,S,B,K,_,_,_,_],
  [_,_,_,_,_,K,B,S,S,S,S,S,S,S,S,S,S,B,K,_,_,_,_,_],
  [_,_,_,_,_,K,B,B,S,S,S,S,S,S,S,S,B,B,K,_,_,_,_,_],
  [_,_,_,_,_,_,K,B,B,B,S,S,S,S,B,B,B,K,_,_,_,_,_,_],
  [_,_,_,_,K,K,B,B,B,B,B,B,B,B,B,B,B,B,K,K,_,_,_,_],
  [_,_,_,K,B,B,B,B,B,K,D,D,D,D,K,B,B,B,B,B,K,_,_,_],
  [_,_,K,B,B,B,B,B,K,D,K,Y,Y,K,D,K,B,B,B,B,B,K,_,_],
  [_,_,K,B,C,C,B,B,K,D,Y,Y,Y,Y,D,K,B,B,C,C,B,K,_,_],
  // Extended buster arm (left side)
  [K,K,D,D,D,D,D,K,K,D,K,Y,Y,K,D,K,B,B,B,B,B,B,K,_],
  [K,D,D,Y,Y,Y,D,D,K,K,D,D,D,D,K,B,B,B,B,B,K,D,D,K],
  [K,D,Y,Y,Y,Y,Y,D,K,B,K,K,K,K,B,B,B,B,B,K,S,S,S,K],
  [K,K,D,D,D,D,D,K,B,B,B,B,B,B,B,B,B,B,B,K,S,S,S,K],
  [_,_,K,K,K,K,K,B,B,B,B,B,B,B,B,B,B,B,B,B,K,K,K,_],
  [_,_,_,K,B,B,B,B,B,B,K,K,K,K,B,B,B,B,B,B,K,_,_,_],
  [_,_,_,K,B,B,B,B,K,K,_,_,_,_,K,K,B,B,B,B,K,_,_,_],
  [_,_,_,K,B,B,B,K,_,_,_,_,_,_,_,_,K,B,B,B,K,_,_,_],
  [_,_,K,D,D,B,B,K,_,_,_,_,_,_,_,_,K,B,B,D,D,K,_,_],
  [_,_,K,D,D,D,K,_,_,_,_,_,_,_,_,_,_,K,D,D,D,K,_,_],
  [_,K,D,D,D,D,D,K,_,_,_,_,_,_,_,_,K,D,D,D,D,D,K,_],
  [_,K,K,K,K,K,K,K,_,_,_,_,_,_,_,_,K,K,K,K,K,K,K,_],
];

// ============================================================================
// MegaMan Buster Shot Frame 2 (firing with muzzle flash)
// ============================================================================

export const MEGAMAN_BUSTER_2: string[][] = [
  [_,_,_,_,_,_,_,_,K,K,K,K,K,K,K,K,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,K,K,B,B,B,B,B,B,B,B,K,K,_,_,_,_,_,_],
  [_,_,_,_,_,K,B,B,C,C,B,B,B,B,B,B,B,B,K,_,_,_,_,_],
  [_,_,_,_,K,B,B,C,C,B,B,B,B,B,B,B,B,B,B,K,_,_,_,_],
  [_,_,_,K,B,B,B,B,B,K,K,Y,Y,K,K,B,B,B,B,B,K,_,_,_],
  [_,_,K,B,B,B,B,B,K,Y,Y,Y,Y,Y,Y,K,B,B,B,B,B,K,_,_],
  [_,_,K,D,D,K,B,B,K,Y,W,Y,Y,W,Y,K,B,B,K,D,D,K,_,_],
  [_,K,D,D,D,D,K,B,B,K,K,K,K,K,K,B,B,K,D,D,D,D,K,_],
  [_,K,D,D,D,D,K,B,B,B,B,B,B,B,B,B,B,K,D,D,D,D,K,_],
  [_,_,K,K,K,K,B,B,S,S,S,S,S,S,S,S,B,B,K,K,K,K,_,_],
  [_,_,_,_,K,B,B,S,S,G,G,S,S,G,G,S,S,B,B,K,_,_,_,_],
  [_,_,_,_,K,B,S,S,G,W,G,S,S,G,W,G,S,S,B,K,_,_,_,_],
  [_,_,_,_,K,B,S,S,S,G,G,S,S,G,G,S,S,S,B,K,_,_,_,_],
  [_,_,_,_,_,K,B,S,S,S,S,S,S,S,S,S,S,B,K,_,_,_,_,_],
  [_,_,_,_,_,K,B,B,S,S,S,S,S,S,S,S,B,B,K,_,_,_,_,_],
  [_,_,_,_,_,_,K,B,B,B,S,S,S,S,B,B,B,K,_,_,_,_,_,_],
  [_,_,_,_,K,K,B,B,B,B,B,B,B,B,B,B,B,B,K,K,_,_,_,_],
  [_,_,_,K,B,B,B,B,B,K,D,D,D,D,K,B,B,B,B,B,K,_,_,_],
  [_,_,K,B,B,B,B,B,K,D,K,Y,Y,K,D,K,B,B,B,B,B,K,_,_],
  [_,_,K,B,C,C,B,B,K,D,Y,Y,Y,Y,D,K,B,B,C,C,B,K,_,_],
  // Buster with muzzle flash (W = white flash, Y = yellow)
  [W,Y,K,D,D,D,D,K,K,D,K,Y,Y,K,D,K,B,B,B,B,B,B,K,_],
  [W,W,Y,Y,Y,Y,D,D,K,K,D,D,D,D,K,B,B,B,B,B,K,D,D,K],
  [W,Y,Y,Y,Y,Y,Y,D,K,B,K,K,K,K,B,B,B,B,B,K,S,S,S,K],
  [K,K,D,D,D,D,D,K,B,B,B,B,B,B,B,B,B,B,B,K,S,S,S,K],
  [_,_,K,K,K,K,K,B,B,B,B,B,B,B,B,B,B,B,B,B,K,K,K,_],
  [_,_,_,K,B,B,B,B,B,B,K,K,K,K,B,B,B,B,B,B,K,_,_,_],
  [_,_,_,K,B,B,B,B,K,K,_,_,_,_,K,K,B,B,B,B,K,_,_,_],
  [_,_,_,K,B,B,B,K,_,_,_,_,_,_,_,_,K,B,B,B,K,_,_,_],
  [_,_,K,D,D,B,B,K,_,_,_,_,_,_,_,_,K,B,B,D,D,K,_,_],
  [_,_,K,D,D,D,K,_,_,_,_,_,_,_,_,_,_,K,D,D,D,K,_,_],
  [_,K,D,D,D,D,D,K,_,_,_,_,_,_,_,_,K,D,D,D,D,D,K,_],
  [_,K,K,K,K,K,K,K,_,_,_,_,_,_,_,_,K,K,K,K,K,K,K,_],
];

// ============================================================================
// MegaMan Hurt Frame
// ============================================================================

const R = '#FF4040'; // Red flash for hurt

export const MEGAMAN_HURT: string[][] = [
  [_,_,_,_,_,_,_,_,K,K,K,K,K,K,K,K,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,K,K,R,R,R,R,R,R,R,R,K,K,_,_,_,_,_,_],
  [_,_,_,_,_,K,R,R,W,W,R,R,R,R,R,R,R,R,K,_,_,_,_,_],
  [_,_,_,_,K,R,R,W,W,R,R,R,R,R,R,R,R,R,R,K,_,_,_,_],
  [_,_,_,K,R,R,R,R,R,K,K,Y,Y,K,K,R,R,R,R,R,K,_,_,_],
  [_,_,K,R,R,R,R,R,K,Y,Y,Y,Y,Y,Y,K,R,R,R,R,R,K,_,_],
  [_,_,K,D,D,K,R,R,K,Y,W,Y,Y,W,Y,K,R,R,K,D,D,K,_,_],
  [_,K,D,D,D,D,K,R,R,K,K,K,K,K,K,R,R,K,D,D,D,D,K,_],
  [_,K,D,D,D,D,K,R,R,R,R,R,R,R,R,R,R,K,D,D,D,D,K,_],
  [_,_,K,K,K,K,R,R,S,S,S,S,S,S,S,S,R,R,K,K,K,K,_,_],
  [_,_,_,_,K,R,R,S,S,K,K,S,S,K,K,S,S,R,R,K,_,_,_,_],
  [_,_,_,_,K,R,S,S,K,K,K,S,S,K,K,K,S,S,R,K,_,_,_,_],
  [_,_,_,_,K,R,S,S,S,K,K,S,S,K,K,S,S,S,R,K,_,_,_,_],
  [_,_,_,_,_,K,R,S,S,S,S,S,S,S,S,S,S,R,K,_,_,_,_,_],
  [_,_,_,_,_,K,R,R,S,S,S,S,S,S,S,S,R,R,K,_,_,_,_,_],
  [_,_,_,_,_,_,K,R,R,R,S,S,S,S,R,R,R,K,_,_,_,_,_,_],
  [_,_,_,_,K,K,R,R,R,R,R,R,R,R,R,R,R,R,K,K,_,_,_,_],
  [_,_,_,K,R,R,R,R,R,K,D,D,D,D,K,R,R,R,R,R,K,_,_,_],
  [_,_,K,R,R,R,R,R,K,D,K,Y,Y,K,D,K,R,R,R,R,R,K,_,_],
  [_,_,K,R,W,W,R,R,K,D,Y,Y,Y,Y,D,K,R,R,W,W,R,K,_,_],
  [_,K,R,R,R,R,R,R,K,D,K,Y,Y,K,D,K,R,R,R,R,R,R,K,_],
  [K,D,D,K,R,R,R,R,R,K,D,D,D,D,K,R,R,R,R,R,K,D,D,K],
  [K,D,Y,D,K,R,R,R,R,R,K,K,K,K,R,R,R,R,R,K,S,S,S,K],
  [K,D,D,D,K,R,R,R,R,R,R,R,R,R,R,R,R,R,R,K,S,S,S,K],
  [_,K,K,K,R,R,R,R,R,R,R,R,R,R,R,R,R,R,R,R,K,K,K,_],
  [_,_,_,K,R,R,R,R,R,R,K,K,K,K,R,R,R,R,R,R,K,_,_,_],
  [_,_,_,K,R,R,R,R,K,K,_,_,_,_,K,K,R,R,R,R,K,_,_,_],
  [_,_,_,K,R,R,R,K,_,_,_,_,_,_,_,_,K,R,R,R,K,_,_,_],
  [_,_,K,D,D,R,R,K,_,_,_,_,_,_,_,_,K,R,R,D,D,K,_,_],
  [_,_,K,D,D,D,K,_,_,_,_,_,_,_,_,_,_,K,D,D,D,K,_,_],
  [_,K,D,D,D,D,D,K,_,_,_,_,_,_,_,_,K,D,D,D,D,D,K,_],
  [_,K,K,K,K,K,K,K,_,_,_,_,_,_,_,_,K,K,K,K,K,K,K,_],
];

// ============================================================================
// MegaMan Sword Slash Frame (wider sprite for sword)
// ============================================================================

export const MEGAMAN_SWORD: string[][] = [
  // 32x32 frame to accommodate sword swing
  [_,_,_,_,_,_,_,_,_,_,_,_,K,K,K,K,K,K,K,K,_,_,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,K,K,B,B,B,B,B,B,B,B,K,K,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,K,B,B,C,C,B,B,B,B,B,B,B,B,K,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,K,B,B,C,C,B,B,B,B,B,B,B,B,B,B,K,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,K,B,B,B,B,B,K,K,Y,Y,K,K,B,B,B,B,B,K,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,K,B,B,B,B,B,K,Y,Y,Y,Y,Y,Y,K,B,B,B,B,B,K,_,_,_,_,_,_],
  [_,_,_,_,_,_,K,D,D,K,B,B,K,Y,W,Y,Y,W,Y,K,B,B,K,D,D,K,_,_,_,_,_,_],
  [_,_,_,_,_,K,D,D,D,D,K,B,B,K,K,K,K,K,K,B,B,K,D,D,D,D,K,_,_,_,_,_],
  [_,_,_,_,_,K,D,D,D,D,K,B,B,B,B,B,B,B,B,B,B,K,D,D,D,D,K,_,_,_,_,_],
  [_,_,_,_,_,_,K,K,K,K,B,B,S,S,S,S,S,S,S,S,B,B,K,K,K,K,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,K,B,B,S,S,G,G,S,S,G,G,S,S,B,B,K,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,K,B,S,S,G,W,G,S,S,G,W,G,S,S,B,K,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,K,B,S,S,S,G,G,S,S,G,G,S,S,S,B,K,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,K,B,S,S,S,S,S,S,S,S,S,S,B,K,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,K,B,B,S,S,S,S,S,S,S,S,B,B,K,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,K,B,B,B,S,S,S,S,B,B,B,K,_,_,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,K,K,B,B,B,B,B,B,B,B,B,B,B,B,K,K,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,K,B,B,B,B,B,K,D,D,D,D,K,B,B,B,B,B,K,_,_,_,_,_,_,_],
  // Sword swing arc (silver sword with white edge)
  [_,_,_,_,W,W,K,B,B,B,B,B,K,D,K,Y,Y,K,D,K,B,B,B,B,B,K,_,_,_,_,_,_],
  [_,_,W,W,W,'#C0C0C0','#C0C0C0',K,B,B,B,K,D,Y,Y,Y,Y,D,K,B,B,C,C,B,K,_,_,_,_,_,_,_],
  [W,W,'#C0C0C0','#C0C0C0','#C0C0C0','#C0C0C0',K,K,K,B,B,K,D,K,Y,Y,K,D,K,B,B,B,B,B,B,K,_,_,_,_,_,_],
  [_,W,'#C0C0C0','#C0C0C0','#C0C0C0',K,K,D,D,K,K,K,D,D,D,D,K,B,B,B,B,B,K,D,D,K,_,_,_,_,_,_],
  [_,_,W,'#C0C0C0',K,K,D,Y,D,K,B,B,K,K,K,K,B,B,B,B,B,K,S,S,S,K,_,_,_,_,_,_],
  [_,_,_,K,K,D,D,D,K,B,B,B,B,B,B,B,B,B,B,B,B,K,S,S,S,K,_,_,_,_,_,_],
  [_,_,_,_,_,K,K,K,B,B,B,B,B,B,B,B,B,B,B,B,B,B,K,K,K,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,K,B,B,B,B,B,B,K,K,K,K,B,B,B,B,B,B,K,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,K,B,B,B,B,K,K,_,_,_,_,K,K,B,B,B,B,K,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,K,B,B,B,K,_,_,_,_,_,_,_,_,K,B,B,B,K,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,K,D,D,B,B,K,_,_,_,_,_,_,_,_,K,B,B,D,D,K,_,_,_,_,_,_],
  [_,_,_,_,_,_,K,D,D,D,K,_,_,_,_,_,_,_,_,_,_,K,D,D,D,K,_,_,_,_,_,_],
  [_,_,_,_,_,K,D,D,D,D,D,K,_,_,_,_,_,_,_,_,K,D,D,D,D,D,K,_,_,_,_,_],
  [_,_,_,_,_,K,K,K,K,K,K,K,_,_,_,_,_,_,_,_,K,K,K,K,K,K,K,_,_,_,_,_],
];

// ============================================================================
// Animation Frame Collections
// ============================================================================

export const MEGAMAN_ANIMATIONS = {
  idle: [MEGAMAN_IDLE_1, MEGAMAN_IDLE_2],
  buster: [MEGAMAN_BUSTER_1, MEGAMAN_BUSTER_2],
  hurt: [MEGAMAN_HURT],
  sword: [MEGAMAN_SWORD],
} as const;

export type MegaManAnimationType = keyof typeof MEGAMAN_ANIMATIONS;
