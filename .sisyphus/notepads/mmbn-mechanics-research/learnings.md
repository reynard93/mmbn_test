# MMBN Mechanics Research - Learnings & Patterns

**Date**: January 28, 2026  
**Researcher**: OpenCode Agent  
**Status**: Complete

---

## KEY DISCOVERIES

### 1. Battle System Architecture

**Hybrid Real-Time/Turn-Based Design**:
- Turn-based chip selection (strategic layer)
- Real-time execution (action layer)
- This dual nature is CRITICAL to MMBN's identity
- Separating these layers breaks the game feel

**Grid Constraints**:
- 6x3 grid is NOT arbitrary - it's perfectly balanced
- 3x3 per side creates natural "zones"
- Prevents both sides from occupying same space
- Enables interesting positioning strategies

**Movement vs Combat**:
- Movement is real-time and free
- Combat is turn-based and strategic
- This creates tension between positioning and chip selection

### 2. Chip System Elegance

**Code System is Genius**:
- A-Z codes + * wildcard = 27 possible codes
- Each chip has 1-5 codes (average 3)
- Enables Program Advances without explicit "combo" UI
- Players discover combos naturally through experimentation

**Folder Limits Evolve**:
- MMBN 1: 10 copies (loose)
- MMBN 2: 5 copies (tighter)
- MMBN 3: 4 copies (strategic)
- MMBN 6: Size-based (sophisticated)
- Shows progression toward deeper strategy

**Memory System**:
- 30-chip folder with memory limits
- Forces meaningful choices
- Prevents "bring everything" mentality
- Creates deck-building depth

### 3. Damage Calculation Simplicity

**Buster Formula**:
- Linear scaling: Level × 1
- Charge levels: 1, 10, 20, 40 damage
- Upgrades: +10% per level
- Simple but effective

**Chip Damage**:
- Base damage × element multiplier × weakness multiplier
- Element: 0.5× (weak), 1.0× (neutral), 1.5× (strong)
- Weakness: 1.0× (normal), 2.0× (weak)
- Creates rock-paper-scissors dynamics

**Defense**:
- Percentage-based reduction
- Armor chips stack
- Encourages defensive play

### 4. Panel System Depth

**Panel Types Create Micro-Strategies**:
- Normal: Safe
- Cracked: Risk/reward (breaks when stepped off)
- Hole: Impassable (regenerates)
- Grass: Healing zone
- Lava: Damage zone
- Ice: Movement penalty
- Holy: Reflect attacks
- Swamp: Slow + damage

**Panel Manipulation**:
- Chips can change panel types
- Bosses use panels strategically
- Creates dynamic battlefield
- Rewards adaptation

### 5. Enemy AI Patterns

**Virus Behavior**:
- Simple patterns (move, attack, repeat)
- Predictable but not trivial
- Allows player skill expression

**Boss Patterns**:
- Phase-based difficulty scaling
- Panel manipulation mid-battle
- Unique attack sequences
- Memorable encounters

**Busting Level System**:
- Rewards speed, efficiency, damage avoidance
- Determines drop quality
- Incentivizes mastery
- Creates replayability

### 6. Progression Mechanics

**Stats Are Collectibles**:
- HP Memory: +20 HP each
- Power UPs: +1 Attack each
- Armor: +1 Defense each
- Scattered throughout world
- Encourages exploration

**Chip Library**:
- 176-200+ chips per game
- Completion unlocks secrets
- Colored stars for 100%
- Creates long-term goals

**Zenny Economy**:
- Earned from battles
- Spent on chips and upgrades
- Scales with progression
- Prevents soft-locking

### 7. Style Changes (MMBN 2-3)

**Elegant Transformation**:
- Use 3 chips of same element
- Gain +50% damage, -50% weakness
- Lasts entire battle
- Can switch mid-battle

**Strategic Depth**:
- Folder building around styles
- Risk/reward of committing to style
- Enables diverse playstyles

### 8. Soul Unison / Double Soul (MMBN 4-5)

**Sacrifice Mechanic**:
- Sacrifice element chip to transform
- Gain unique charge shot
- Lasts 3 turns
- Once per battle (MMBN 5+)

**Prevents Spam**:
- One-per-battle limit prevents abuse
- Creates meaningful decision point
- Adds tension to battles

### 9. Cross System (MMBN 6)

**Evolution of Transformation**:
- Combines with ally Navis
- New forms with unique abilities
- Elemental typing changes
- Version-specific (Gregar vs Falzar)

**Sophistication**:
- Most complex transformation system
- Requires planning
- Rewards mastery

### 10. Overworld Design

**Two Worlds**:
- Real world: RPG exploration
- Cyberworld: Dungeon-like
- Jack-in creates transition
- Thematic coherence

**NPC Interaction**:
- Chip traders
- Chip dealers
- Operators
- Creates living world

---

## IMPLEMENTATION INSIGHTS

### What Makes MMBN Special

1. **Hybrid Combat**: Real-time action + turn-based strategy
2. **Chip Codes**: Elegant system for combos without explicit UI
3. **Panel System**: Dynamic battlefield changes strategy
4. **Folder Building**: Deck-building depth with 30-chip limit
5. **Progression**: Collectible stats + chip library
6. **Busting Level**: Rewards mastery and efficiency
7. **Transformation Systems**: Evolves across games (Styles → Souls → Crosses)

### Critical Success Factors

- **Balance**: Buster vs Chips vs Movement
- **Feedback**: Clear damage numbers, visual effects
- **Progression**: Constant sense of growth
- **Replayability**: Busting levels, chip library, multiple folders
- **Accessibility**: Tutorial teaches mechanics well
- **Depth**: Advanced players can optimize folders and strategies

### Common Pitfalls to Avoid

1. **Unbalanced Chips**: Some chips too strong/weak breaks meta
2. **Folder Limits Too Loose**: Removes strategic choice
3. **Chip Pool Too Random**: Frustrates players
4. **Bosses Too Predictable**: Removes challenge
5. **Buster Too Weak**: Makes chips mandatory
6. **Buster Too Strong**: Makes chips irrelevant
7. **Panel System Ignored**: Wastes design space

---

## CROSS-GAME EVOLUTION

### MMBN 1: Foundation
- Establishes core mechanics
- Simple but solid
- Introduces Program Advances
- Sets tone for series

### MMBN 2: Refinement
- Tighter folder limits (10→5)
- Introduces Styles
- Expands chip library
- Improves balance

### MMBN 3: Expansion
- Navi chips introduced
- Styles refined
- Program Advances expanded
- Peak of MMBN 1-3 era

### MMBN 4: Experimentation
- Tournament mode
- Soul Unison introduced
- Randomized opponents
- Mixed reception

### MMBN 5: Refinement
- Double Soul refined
- Once-per-battle limit
- Balanced gameplay
- Strong entry

### MMBN 6: Sophistication
- Cross System
- Cybeast forms
- Size-based folder limits
- Most complex mechanics

---

## TECHNICAL PATTERNS

### Randomization
- Chip pool: Weighted by rarity
- Enemy drops: Busting level determines table
- Mystery Data: Seeded (resettable)
- Prevents frustration while maintaining unpredictability

### Performance
- 60 FPS real-time execution
- Simple collision detection (per-panel)
- Efficient AI (greedy movement)
- Runs on GBA hardware

### Memory
- Chip data: ~40 KB (200 chips)
- Battle state: ~5 KB
- Folder data: ~1.5 KB
- Efficient data structures

---

## DESIGN PHILOSOPHY

### Player Agency
- Multiple viable strategies
- Folder customization
- Playstyle diversity
- Skill expression

### Progression
- Constant sense of growth
- Multiple progression paths
- Long-term goals
- Replayability

### Balance
- Buster viable throughout
- Chips enhance, not replace
- No dominant strategy
- Counters exist for everything

### Accessibility
- Tutorial teaches mechanics
- Difficulty scaling
- Multiple difficulty modes
- Forgiving early game

---

## RECOMMENDATIONS FOR IMPLEMENTATION

### Phase 1 Priority
1. **Grid System**: 6x3, panel types, movement
2. **Buster**: 3 charge levels, distance-based fire rate
3. **Chips**: Selection, execution, basic damage
4. **Enemies**: Simple AI, basic attacks
5. **Damage**: Simple formulas, element system

### Phase 2 Priority
1. **Program Advances**: Zeta, Omega, Beta, Sigma
2. **Busting Level**: Scoring, rewards
3. **Folder Management**: 30-chip limit, duplicates
4. **Progression**: HP, upgrades, zenny
5. **Styles**: Element-based transformations

### Phase 3 Priority
1. **Chip Library**: 100+ chips, rarity system
2. **Enemy Variety**: 20+ virus types, boss patterns
3. **Overworld**: Exploration, NPCs, jack-in
4. **Story**: Progression, bosses, narrative
5. **Polish**: Effects, sound, UI

---

## METRICS TO TRACK

### Balance
- Buster usage rate (should be 30-40%)
- Chip usage distribution (should be varied)
- Win rate by difficulty
- Average busting level

### Progression
- Time to first boss
- Time to library completion
- Average folder changes
- Zenny economy health

### Engagement
- Playtime per session
- Replayability rate
- Folder diversity
- Strategy adoption

---

**End of Learnings Document**
