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

### 1.4 Panel System

**Panel Types & Effects**:

| Panel Type | Effect | Interaction |
|-----------|--------|-------------|
| **Normal** | No effect | Standard movement |
| **Cracked** | Breaks when stepped off (without ShadowShoes) | Becomes Hole |
| **Hole/Broken** | Impassable (without AirShoes) | Regenerates over time (~3 turns) |
| **Grass** | Recovers 10 HP/turn standing on it | Beneficial |
| **Ice** | Slippery, harder to control movement | Negative |
| **Lava** | Deals 10 damage/turn standing on it | Hazard |
| **Holy** | Reflects projectiles | Defensive |
| **Swamp/Poison** | Slows movement, deals damage | Hazard |
| **Metal** | Reflects electrical attacks | Elemental |
| **Sand** | Reduces accuracy of attacks | Negative |
| **Water** | Conducts electricity (Elec damage +50%) | Elemental |
| **Magnet** | Pulls/pushes entities | Hazard |
| **Arrow** | Directional movement | Hazard |

**Panel Manipulation**:
- Chips can change panel types (IceSeed, LavaSeed, etc.)
- Breaking attacks crack panels
- Area Grab chips swap panel colors
- Geddon series affects multiple panels

---

## 2. CHIP SYSTEM

### 2.1 Chip Classification

**By Rarity**:
- **Standard Chips**: Basic attacks, utility (most common)
- **Mega Chips**: Powerful attacks, limited uses (less common)
- **Giga Chips**: Extremely powerful, rare drops (very rare)
- **Dark Chips**: Powerful but damage MegaMan (MMBN 5+)
- **Navi Chips**: Summon ally Navis (MMBN 3+)

**By Function**:
- **Attack**: Direct damage (Cannon, Sword, etc.)
- **Utility**: Panel changes, recovery, status effects
- **Support**: Stat boosts, defensive effects
- **Recovery**: Heal HP (Recov10, Recov30, etc.)
- **Status**: Paralyze, Stun, Silence effects

### 2.2 Chip Codes (A-Z, *)

**Code System**:
- Each chip has **1-5 letter codes** (A-Z, *)
- Codes determine **Program Advance eligibility**
- Same code chips can be selected together
- Same name chips can be selected together

**Code Distribution** (MMBN 1):
- Cannon: A, B, C, D, E, *
- HiCannon: F, G, H, I, J, *
- M-Cannon: K, L, M, N, O, *
- Shotgun: K, M, N, Q, R
- Sword: S, T, U, V, W, X, Y, Z, *

### 2.3 Chip Folder Rules

**Folder Capacity**: 30 chips total

**Duplicate Limits** (varies by game):
- **MMBN 1**: 10 copies max per chip
- **MMBN 2**: 5 copies max per chip
- **MMBN 3**: 4 copies max per chip
- **MMBN 4-5**: 3 copies max per chip
- **MMBN 6**: Size-based (5 copies for ≤19 MB, 4 for 20-29 MB, 3 for ≥30 MB)

**Selection Rules**:
- Can select 1 chip per turn normally
- Can select multiple chips if:
  - Same chip name (e.g., 2× Cannon)
  - Same code (e.g., Cannon A + HiCannon A)
- Cannot select chips with different names AND different codes

**Chip Pool**:
- 5 random chips shown per turn
- Pool refreshes after turn ends
- Can skip selection (ADD option)

### 2.4 Chip Memory (MB)

**Memory Usage**:
- Each chip occupies 6-40 MB
- Folder has **limited memory** (varies by game)
- Higher damage = higher memory cost
- Mega/Giga chips use more memory

**Example Costs**:
- Cannon: 12 MB
- HiCannon: 24 MB
- M-Cannon: 36 MB
- Sword: 18 MB
- WideSwrd: 24 MB
- LongSwrd: 30 MB

---

## 3. PROGRAM ADVANCES (PAs)

### 3.1 PA Types (MMBN 1)

**Zeta (Z) PAs**:
- 3 chips in **consecutive alphabetic order**
- Examples: ABC, BCD, CDE
- Moderate power boost

**Omega (Ω) PAs**:
- 5 chips in **alphabetic order**
- Example: ABCDE
- Highest power boost

**Beta (B) PAs**:
- **One of each** chip in specific set
- Example: Sword + WideSwrd + LongSwrd
- Moderate power

**Sigma (Σ) PAs**:
- **At least one of each** chip (up to 5 total)
- Example: Sword + Sword + WideSwrd + WideSwrd + LongSwrd
- Flexible combinations

### 3.2 PA Mechanics

**Activation**:
- Chips must be selected in correct order
- Automatically triggers before turn executes
- Cannot be interrupted

**Limitations** (MMBN 5+):
- **Once per battle** (can only use same PA once)
- Prevents folder spam strategies

**Damage Scaling**:
- Base damage + chip bonuses (ColorPoint, Attack+10, etc.)
- Can boost with non-PA chips in remaining slots

### 3.3 Example PAs (MMBN 1)

| PA Name | Combo | Damage | Type |
|---------|-------|--------|------|
| Z-Cannon1 | Cannon A+B+C | 300 | Zeta |
| Z-Cannon2 | Cannon B+C+D | 300 | Zeta |
| Z-Cannon3 | Cannon C+D+E | 300 | Zeta |
| Ω-Cannon | Cannon A+B+C+D+E | 500 | Omega |
| Life Sword | Sword+WideSwrd+LongSwrd | 400 | Beta |
| Tidal Wave | HydroPump A+B+C | 250 | Zeta |

---

## 4. DAMAGE CALCULATION

### 4.1 Buster Damage Formula

```
Buster Damage = Base Damage × (1 + Attack Upgrade Level × 0.1)
```

**Example**:
- Level 0 Buster: 1 damage
- Level 1 Buster: 10 damage
- Level 2 Buster: 20 damage
- Level 3 Buster: 40 damage
- With Attack+3 upgrade: 40 × 1.3 = 52 damage

### 4.2 Chip Damage Formula

```
Chip Damage = Base Damage × Element Multiplier × Weakness Multiplier
```

**Element Multiplier**:
- **Neutral**: 1.0×
- **Weak to element**: 0.5×
- **Strong against element**: 1.5×

**Weakness Multiplier**:
- **Normal hit**: 1.0×
- **Weakness hit**: 2.0×

**Example**:
- Cannon (40 base) vs Fire-weak enemy: 40 × 1.5 = 60 damage
- Aqua Sword (160 base) vs Fire enemy: 160 × 2.0 = 320 damage

### 4.3 Enemy Damage to Player

```
Enemy Damage = Base Damage × Defense Reduction × Armor Multiplier
```

**Defense Reduction**:
- Each Defense upgrade reduces damage by 10%
- Formula: Damage × (1 - Defense Level × 0.1)

**Armor Multiplier**:
- Armor chips reduce damage by 20-50%

---

## 5. ENEMY & VIRUS SYSTEM

### 5.1 Virus Types

**Common Viruses** (MMBN 1):
- **Canodumb**: Cannon-based attacks, 20-40 HP
- **Metool**: Defensive, hides in shell, 10-30 HP
- **Bunny**: Fast, evasive, 15-25 HP
- **Sparky**: Electric attacks, 20-35 HP
- **Fishy**: Water-based, 25-40 HP
- **Spikey**: Spike attacks, 30-50 HP

**Boss Navis**:
- **FireMan.EXE**: Fire attacks, 80-120 HP
- **IceMan.EXE**: Ice attacks, freeze effects, 80-120 HP
- **ElecMan.EXE**: Electric attacks, paralysis, 80-120 HP
- **StoneMan.EXE**: Heavy defense, 100-150 HP
- **BombMan.EXE**: Explosive attacks, 80-120 HP

### 5.2 Enemy AI Patterns

**Virus Behavior**:
- **Aggressive**: Attack every turn, move toward player
- **Defensive**: Use healing/defensive chips, stay back
- **Evasive**: Move away, use status effects
- **Tactical**: Mix attacks with panel manipulation

**Boss Patterns**:
- **Phase 1**: Standard attacks, moderate difficulty
- **Phase 2** (50% HP): Increased attack frequency, new moves
- **Phase 3** (25% HP): Desperate attacks, high damage

**Panel Manipulation**:
- Bosses change panel types mid-battle
- Create hazards (holes, lava, etc.)
- Force player to adapt strategy

### 5.3 Busting Level System

**Scoring Mechanism**:
- **Busting Lv. S**: 10+ points (best rewards)
- **Busting Lv. A**: 7-9 points
- **Busting Lv. B**: 4-6 points
- **Busting Lv. C**: 1-3 points
- **Busting Lv. D**: 0 points (defeat)

**Scoring Factors**:
- **Speed**: Defeat enemy quickly (+points)
- **Damage taken**: Less damage = more points
- **Chip usage**: Efficient chip use = more points
- **Buster only**: Using only buster = bonus points

**Rewards**:
- Higher Busting Lv = better chip drops
- Zenny rewards scale with level
- Rare chips only drop at Lv. S

---

## 6. PROGRESSION SYSTEM

### 6.1 MegaMan Stats

**HP (Hit Points)**:
- **Starting**: 100 HP
- **Max**: 300+ HP (with upgrades)
- **Increase**: +20 HP per HP Memory collected
- **Recovery**: Recov chips, Grass panels, healing items

**Upgrades**:
- **HP Memory**: +20 HP each
- **Power UPs**: +1 Attack damage each
- **Armor**: +1 Defense each
- **Collected throughout game**: ~30-50 total

### 6.2 Zenny (Currency)

**Earning**:
- Virus busting: 50-500 Zenny per battle
- Busting Lv. S: 2× multiplier
- Boss defeats: 1000+ Zenny
- Mystery Data: 100-1000 Zenny

**Spending**:
- Chip purchases: 100-5000 Zenny each
- Folder customization: 500-2000 Zenny
- Healing items: 50-500 Zenny
- Navi upgrades: 1000-10000 Zenny

### 6.3 Chip Library

**Completion**:
- **Total chips**: 176-200+ per game (varies by version)
- **Navi chips**: 40-50 (summon allies)
- **Mega chips**: 80-100
- **Giga chips**: 10-20
- **Standard chips**: 50-80

**Rewards**:
- Library completion unlocks secret chips
- Colored stars (Blue, Orange, Purple) for 100% completion
- Bonus chips in New Game+

### 6.4 Style Changes (MMBN 2-3)

**Style System**:
- **Heat Style**: Fire attacks +50%, Ice attacks -50%
- **Aqua Style**: Water attacks +50%, Elec attacks -50%
- **Elec Style**: Electric attacks +50%, Water attacks -50%
- **Wood Style**: Grass attacks +50%, Fire attacks -50%
- **Normal Style**: Balanced, no bonuses/penalties

**Activation**:
- Use 3 chips of same element consecutively
- Lasts entire battle
- Affects all attacks (buster + chips)
- Can switch styles mid-battle

### 6.5 Soul Unison / Double Soul (MMBN 4-5)

**Mechanics**:
- Sacrifice element chip to transform
- Gain new form with unique charge shot
- Lasts 3 turns (or until overwritten)
- **Once per battle** (MMBN 5+)

**Soul Types** (MMBN 5):
- **ProtoMan Souls**: Defensive, setup-heavy
- **Colonel Souls**: Offensive, destructive power
- 6 souls per version (12 total)

### 6.6 Cross System (MMBN 6)

**Mechanics**:
- Combine with ally Navis
- Gain new form with unique abilities
- Access to new charge shots
- Elemental typing changes

**Cross Types**:
- **Gregar Crosses**: Offensive focus
- **Falzar Crosses**: Adaptability focus
- Different strengths per version

---

## 7. OVERWORLD SYSTEM

### 7.1 Two Worlds

**Real World**:
- Top-down exploration (like classic RPG)
- ACDC Town, SciLab, Yoka, Kotobuki, Netopia, Undernet
- NPC interaction
- Item collection
- Jack-in points (electrical outlets)

**Cyberworld (Net)**:
- Accessed via jack-in
- Maze-like structure
- Virus battles
- Chip/item collection
- Boss encounters

### 7.2 Jack-In Mechanics

**Jack-In Process**:
- Stand near electrical outlet/jack-in point
- Transmit MegaMan to cyberworld
- Time limit (varies by location)
- Can jack-out to return

**Wireless Jack-In** (MMBN 4+):
- No wire required
- Increased range
- Faster transmission

### 7.3 NPC Interaction

**Chip Traders**:
- Trade chips for other chips
- Fixed exchange rates
- Unlock new chips

**Chip Dealers**:
- Buy/sell chips for Zenny
- Stock varies by location
- Prices scale with game progression

**Operators**:
- Provide hints and support
- Unlock new areas
- Give story progression

---

## 8. DATA STRUCTURES

### 8.1 Chip Data Schema

```typescript
interface Chip {
  id: number;                    // 001-305+
  name: string;                  // "Cannon", "Sword", etc.
  type: ChipType;               // "Standard" | "Mega" | "Giga" | "Dark" | "Navi"
  element: Element;             // "Fire" | "Aqua" | "Elec" | "Wood" | "Null"
  baseDamage: number;           // 0-500+
  codes: string[];              // ["A", "B", "C", "*"]
  memoryUsage: number;          // 6-40 MB
  description: string;
  effect: AttackEffect;         // Knockback, panel change, status, etc.
  rarity: "Common" | "Uncommon" | "Rare" | "Very Rare";
  dropRate: number;             // 0.0-1.0
}

type ChipType = "Standard" | "Mega" | "Giga" | "Dark" | "Navi";
type Element = "Fire" | "Aqua" | "Elec" | "Wood" | "Null";

interface AttackEffect {
  type: "damage" | "panel_change" | "status" | "heal" | "summon";
  range: "single" | "line" | "area" | "all";
  areaSize?: { width: number; height: number };
  statusEffect?: StatusEffect;
  panelType?: PanelType;
}
```

### 8.2 Battle State Machine

```typescript
enum BattleState {
  CHIP_SELECTION = "chip_selection",
  EXECUTION = "execution",
  ENEMY_TURN = "enemy_turn",
  RESOLUTION = "resolution",
  VICTORY = "victory",
  DEFEAT = "defeat"
}

interface BattleContext {
  state: BattleState;
  turn: number;
  playerHP: number;
  playerMaxHP: number;
  enemies: Enemy[];
  field: Panel[][];           // 6x3 grid
  selectedChips: Chip[];
  chipPool: Chip[];
  burstingLevel: number;
  elementalBonus: Element | null;
}

interface Enemy {
  id: string;
  name: string;
  hp: number;
  maxHP: number;
  position: { x: number; y: number };
  aiPattern: AIPattern;
  element: Element;
  attacks: Chip[];
}
```

### 8.3 Panel Grid

```typescript
interface Panel {
  x: number;                    // 0-5
  y: number;                    // 0-2
  type: PanelType;
  owner: "player" | "enemy";
  crackLevel: 0 | 1 | 2;       // 0=normal, 1=cracked, 2=hole
  regenerationTimer: number;    // turns until regeneration
  occupant?: Entity;
}

type PanelType = 
  | "Normal" | "Cracked" | "Hole" | "Grass" | "Ice" 
  | "Lava" | "Holy" | "Swamp" | "Metal" | "Sand" 
  | "Water" | "Magnet" | "Arrow" | "Crater";
```

### 8.4 Folder Structure

```typescript
interface Folder {
  id: string;
  name: string;
  chips: Chip[];               // Max 30
  totalMemory: number;         // Sum of chip MB
  maxMemory: number;           // Varies by game
  chipCounts: Map<string, number>;  // Track duplicates
  isValid(): boolean;
}

interface ChipFolder {
  folder1: Folder;
  folder2?: Folder;            // MMBN 2+
  folder3?: Folder;            // MMBN 2+
  activeFolder: Folder;
}
```

---

## 9. GAME STATE MACHINE

### 9.1 Main States

```
OVERWORLD
  ├─ EXPLORATION (movement, NPC interaction)
  ├─ MENU (folder, items, status)
  └─ JACK_IN (transition to battle)
       │
       └─ BATTLE
            ├─ CHIP_SELECTION
            ├─ EXECUTION
            ├─ RESOLUTION
            ├─ VICTORY
            └─ DEFEAT
                 │
                 └─ JACK_OUT (return to overworld)
```

### 9.2 Turn Flow Diagram

```
TURN START
  │
  ├─ Generate chip pool (5 random chips)
  │
  ├─ CHIP SELECTION PHASE (player)
  │  ├─ Display pool
  │  ├─ Player selects 0-3 chips
  │  └─ Confirm selection
  │
  ├─ ENEMY AI PHASE
  │  ├─ Evaluate board state
  │  ├─ Select attack pattern
  │  └─ Queue actions
  │
  ├─ EXECUTION PHASE (real-time)
  │  ├─ Player movement (free)
  │  ├─ Buster firing (continuous)
  │  ├─ Chip activation (sequential)
  │  ├─ Enemy movement & attacks
  │  └─ Collision detection
  │
  ├─ RESOLUTION PHASE
  │  ├─ Apply damage
  │  ├─ Update HP
  │  ├─ Check victory/defeat
  │  └─ Calculate busting level
  │
  └─ TURN END
       ├─ Check battle status
       ├─ If ongoing: TURN START
       └─ If end: VICTORY/DEFEAT
```

---

## 10. COMPLETE CHIP LIST (MMBN 1 - Sample)

### Standard Chips (First 50)

| # | Name | Damage | Element | Codes | MB | Type |
|---|------|--------|---------|-------|----|----|
| 001 | Cannon | 40 | Null | A,B,C,D,E,* | 12 | Standard |
| 002 | HiCannon | 80 | Null | F,G,H,I,J,* | 24 | Standard |
| 003 | M-Cannon | 120 | Null | K,L,M,N,O,* | 36 | Standard |
| 004 | Shotgun | 30 | Null | K,M,N,Q,R | 12 | Standard |
| 005 | CrossGun | 30 | Null | A,B,C,D,E | 12 | Standard |
| 006 | Spreader | 30 | Null | L,M,N,O,P | 12 | Standard |
| 007 | Bubbler | 50 | Aqua | A,B,C,D,E | 18 | Standard |
| 008 | Aqua Tower | 80 | Aqua | F,G,H,I,J | 24 | Standard |
| 009 | Aqua Sword | 160 | Aqua | K,L,M,N,O | 36 | Standard |
| 010 | Sword | 80 | Null | S,T,U,V,W,X,Y,Z,* | 18 | Standard |
| 011 | WideSwrd | 100 | Null | L,M,N,O,P | 24 | Standard |
| 012 | LongSwrd | 120 | Null | Q,R,S,T,U | 30 | Standard |
| 013 | FireSwrd | 140 | Fire | V,W,X,Y,Z | 36 | Standard |
| 014 | IceSwrd | 140 | Aqua | A,B,C,D,E | 36 | Standard |
| 015 | ElecSwrd | 140 | Elec | F,G,H,I,J | 36 | Standard |
| 016 | WoodSwrd | 140 | Wood | K,L,M,N,O | 36 | Standard |
| 017 | Recov10 | 0 | Null | A,B,C,D,E,F,G,H,I,J,K,L | 6 | Standard |
| 018 | Recov30 | 0 | Null | M,N,O,P,Q,R,S,T,U,V,W,X | 12 | Standard |
| 019 | Recov80 | 0 | Null | Y,Z,* | 24 | Standard |
| 020 | Recov120 | 0 | Null | A,B,C | 36 | Standard |
| 021 | Escape | 0 | Null | F,G,H | 6 | Standard |
| 022 | Atk+10 | 0 | Null | * | 6 | Standard |
| 023 | Atk+20 | 0 | Null | * | 12 | Standard |
| 024 | Atk+30 | 0 | Null | * | 18 | Standard |
| 025 | Def+10 | 0 | Null | * | 6 | Standard |
| 026 | Def+20 | 0 | Null | * | 12 | Standard |
| 027 | Def+30 | 0 | Null | * | 18 | Standard |
| 028 | Invis | 0 | Null | S,T,U | 12 | Standard |
| 029 | Barrier | 0 | Null | V,W,X | 12 | Standard |
| 030 | Reflect | 0 | Null | Y,Z,* | 12 | Standard |

### Mega Chips (Sample)

| # | Name | Damage | Element | Codes | MB | Type |
|---|------|--------|---------|-------|----|----|
| 100 | MegaCannon | 300 | Null | A,B,C | 60 | Mega |
| 101 | MegaAquaTower | 280 | Aqua | D,E,F | 60 | Mega |
| 102 | MegaSword | 400 | Null | G,H,I | 60 | Mega |
| 103 | MegaFireSwrd | 420 | Fire | J,K,L | 60 | Mega |
| 104 | MegaIceSwrd | 420 | Aqua | M,N,O | 60 | Mega |

### Giga Chips (Sample)

| # | Name | Damage | Element | Codes | MB | Type |
|---|------|--------|---------|-------|----|----|
| 150 | GigaCannon1 | 500 | Null | A,B,C | 80 | Giga |
| 151 | GigaCannon2 | 600 | Null | D,E,F | 80 | Giga |
| 152 | GigaCannon3 | 700 | Null | G,H,I | 80 | Giga |
| 153 | GigaSword | 800 | Null | J,K,L | 80 | Giga |
| 154 | GigaFreeze | 750 | Aqua | M,N,O | 80 | Giga |

---

## 11. ENEMY PATTERNS & AI

### 11.1 Virus AI Behavior

**Canodumb Pattern**:
- Move toward player (1 panel/turn)
- Attack every 2 turns
- Use Cannon chips (40-80 damage)
- No special abilities

**Metool Pattern**:
- Stay in place
- Hide in shell (reduce damage 50%)
- Attack every 3 turns
- Use defensive chips

**Sparky Pattern**:
- Evasive movement (random)
- Attack every turn
- Use Elec chips (paralyze effect)
- Avoid Aqua attacks

### 11.2 Boss AI Behavior

**FireMan.EXE**:
- **Phase 1** (100-50% HP):
  - Move toward player
  - Use FireSwrd (140 damage)
  - Use Cannon (40 damage)
  - Attack every turn
  
- **Phase 2** (50-0% HP):
  - Aggressive movement
  - Use MegaFireSwrd (420 damage)
  - Change panels to Lava
  - Attack every turn + bonus attack

**IceMan.EXE**:
- **Phase 1**:
  - Defensive positioning
  - Use IceSwrd (140 damage)
  - Freeze status effect (paralyze)
  - Attack every 2 turns
  
- **Phase 2**:
  - Change panels to Ice (slippery)
  - Use MegaIceSwrd (420 damage)
  - Freeze + slow effects
  - Attack every turn

---

## 12. GAME PROGRESSION MILESTONES

### MMBN 1 Story Arc
1. **Tutorial**: Learn basics, defeat Canodumb
2. **Chapter 1**: FireMan battle, first boss
3. **Chapter 2**: IceMan, expand chip library
4. **Chapter 3**: ElecMan, unlock new areas
5. **Chapter 4**: StoneMan, mid-game power spike
6. **Chapter 5**: ColorMan, BombMan, progression
7. **Chapter 6**: MagicMan, approach endgame
8. **Chapter 7**: LifeVirus, final boss
9. **Post-Game**: Bass.EXE, secret bosses

### Chip Progression
- **Early Game**: Cannon, Shotgun, basic recovery
- **Mid Game**: Sword variants, element chips, Mega chips
- **Late Game**: Giga chips, Program Advances, rare drops
- **Post-Game**: Secret chips, 100% library completion

---

## 13. TECHNICAL NOTES

### Performance Considerations
- **Grid updates**: 60 FPS (real-time execution)
- **Chip pool generation**: O(1) random selection
- **Collision detection**: Per-panel per-frame
- **AI pathfinding**: Simple A* or greedy movement

### Memory Management
- **Chip data**: ~200 chips × 200 bytes = 40 KB
- **Battle state**: ~5 KB per active battle
- **Folder data**: ~30 chips × 50 bytes = 1.5 KB

### Randomization
- **Chip pool**: Weighted random (rarity-based)
- **Enemy drops**: Busting level determines drop table
- **Mystery Data**: Seeded RNG (resettable)

---

## 14. CROSS-GAME VARIATIONS

### MMBN 1 vs MMBN 2
- **Folder limit**: 10 copies → 5 copies
- **Wireless jack-in**: Not available
- **Styles**: Not available
- **Chip count**: 176 → 200+

### MMBN 2 vs MMBN 3
- **Styles**: Introduced
- **Navi chips**: Introduced
- **Folder limit**: 5 → 4 copies
- **Program Advances**: Expanded

### MMBN 3 vs MMBN 4
- **Styles**: Replaced by Soul Unison
- **Soul Unison**: Introduced
- **Tournament mode**: New gameplay
- **Chip count**: Expanded significantly

### MMBN 5 vs MMBN 6
- **Double Soul**: Refined mechanics
- **Cross System**: Replaces Soul Unison
- **Cybeast forms**: New transformation
- **Folder rules**: Size-based limits

---

## 15. IMPLEMENTATION PRIORITY

### Phase 1 (Core)
- [x] 6x3 grid system
- [x] Panel types (Normal, Cracked, Hole)
- [x] Buster attack (3 charge levels)
- [x] Chip selection & execution
- [x] Basic damage calculation
- [x] Enemy AI (simple patterns)

### Phase 2 (Mechanics)
- [ ] Program Advances
- [ ] Style changes
- [ ] Busting level system
- [ ] Chip folder management
- [ ] Progression system (HP, upgrades)

### Phase 3 (Content)
- [ ] 100+ chip database
- [ ] 20+ enemy types
- [ ] 10+ boss encounters
- [ ] Overworld exploration
- [ ] Story progression

### Phase 4 (Polish)
- [ ] Visual effects
- [ ] Sound design
- [ ] UI/UX refinement
- [ ] Performance optimization
- [ ] Testing & balance

---

**End of Mechanics Documentation**
