# Mega Man Battle Network (MMBN 1-6) - Core Mechanics Documentation

**Research Date**: January 28, 2026  
**Scope**: MMBN 1-6 (GBA series)  
**Status**: Complete mechanics reference for game architecture

---

## 1. BATTLE SYSTEM

### 1.1 Grid Layout & Movement

**Field Structure**:
- **6x3 grid** (6 columns, 3 rows)
- **Left half (3x3)**: Player's red panels (MegaMan's area)
- **Right half (3x3)**: Enemy's blue panels
- **No shared panels**: Each side has exclusive territory

**Movement Mechanics**:
- MegaMan can move freely within red panels (up/down/left/right)
- Movement is **real-time** (not turn-based for positioning)
- One panel per movement input
- Enemies confined to blue panels (except during attacks)
- **Invincibility frames**: Brief period after taking damage (varies by game)

### 1.2 Combat Flow

**Turn Structure** (Hybrid Real-Time/Turn-Based):
1. **Chip Selection Phase** (Turn-based):
   - Player selects chips from random pool of 5
   - Can select 1 chip per turn (or multiple if same name/code)
   - Chips execute when turn ends
   - Enemy AI selects attacks simultaneously

2. **Execution Phase** (Real-time):
   - MegaMan moves freely
   - Buster fires continuously (hold button)
   - Chips activate in sequence
   - Enemies attack with patterns

3. **Turn End**:
   - Chips resolve
   - New chip pool generated
   - Next turn begins

### 1.3 Buster Attack System

**Mega Buster** (MegaMan's default weapon):

**Charge Levels**:
- **Level 0** (Tap): 1 damage per shot, rapid fire
- **Level 1** (Hold ~1 sec): 10 damage per shot
- **Level 2** (Hold ~2 sec): 20 damage per shot
- **Level 3** (Hold ~3 sec): 40 damage per shot (max)

**Firing Mechanics**:
- **Distance-based fire rate**: Closer = faster shots
- **Charge shot**: Hold attack button to charge
- **Rapid fire**: Tap repeatedly for continuous shots
- **Knockback**: Charged shots push enemies back 1 panel

**Buster Upgrades** (MMBN 1-3):
- **Attack**: Increases damage (Formula: Level × 1)
- **Rapid**: Increases fire rate
- **Charge**: Reduces charge time

