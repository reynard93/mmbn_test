# MMBN Pixel Art Asset Creation Strategy

**Date**: January 28, 2026  
**Status**: Research Complete  
**Target**: Create all MMBN-style assets from scratch (legally)

---

## 1. ORIGINAL ASSET SPECIFICATIONS

### MegaMan.EXE Sprite Dimensions
- **Battle Sprite**: ~40x48 pixels (confirmed from sprite rips)
- **Overworld Sprite**: ~32x32 pixels (standard GBA)
- **Animation Frames**: 4-8 frames per action (idle, walk, attack, hurt, charge)

### GBA Color Palette Constraints
- **Colors per sprite**: 15 colors + 1 transparency (16-color limit)
- **Palette mode**: Indexed color (not RGB)
- **Dithering**: Minimal (GBA doesn't support dithering well)
- **Tile size**: 8x8 pixel tiles (fundamental GBA unit)

### MMBN Sprite Archive Format
From Rockman EXE Zone research:
```
Sprite Archive Structure:
├── Metadata header
├── Animation 0
│   ├── Frame 0
│   │   ├── Tileset (8x8 tiles)
│   │   └── Palettes (up to 16 palettes)
│   └── Mini-animations (up to 256 frames)
└── Objects (sprite composition data)
```

### Animation Frame Counts (Typical)
- **Idle**: 2-4 frames
- **Walk**: 4-6 frames
- **Attack**: 6-8 frames
- **Hurt**: 2-3 frames
- **Charge**: 4-6 frames
- **Total per character**: 20-30 frames minimum

---

## 2. ASSET SOURCES (LEGAL)

### Primary Sources

#### OpenGameArt.org
- **URL**: https://opengameart.org
- **Content**: 1000+ free pixel art assets
- **Licenses**: CC0, CC-BY, MIT (check each asset)
- **Best for**: RPG sprites, tilesets, backgrounds
- **Examples**:
  - RPG Character Sprites (Vircon32)
  - Pixel Art RPG Monster Sprites (CraftPix.net)
  - Top Down RPG Pixel Art (Muad'dweeb)

#### Itch.io Free Assets
- **URL**: https://itch.io/game-assets/free/tag-pixel-art
- **Content**: 500+ free pixel art packs
- **Licenses**: CC0, MIT, custom (verify each)
- **Best for**: Complete asset packs, character sets
- **Examples**:
  - Free Pixel Mob (16x16 animated slime, CC0)
  - Paper Pixels (8x8 platformer pack, CC0)
  - Dungeon Crawler Pixel Art (16x16 sprites, free)
  - PIPOYA Free RPG Characters (32x32, free)
  - Free 16x16 RPG Asset Pack (100+ assets)

#### Spriters Resource
- **URL**: https://www.spriters-resource.com
- **Content**: 21 MMBN sprite sheets available
- **Licenses**: Educational/archival (check terms)
- **Note**: Ripped from original games - use as reference only
- **Available**: MegaMan.EXE, enemies, NetNavis

### License Verification Checklist
- [ ] CC0 (Public Domain) - safest option
- [ ] CC-BY (requires attribution)
- [ ] MIT License (commercial use allowed)
- [ ] Custom license (read carefully)
- [ ] Avoid: Copyrighted material without explicit permission

---

## 3. PROGRAMMATIC GENERATION TOOLS

### Aseprite (Recommended for MMBN)
- **Type**: Professional pixel art editor
- **Cost**: $20 one-time (or free open-source build)
- **Automation**: Lua scripting API
- **Features**:
  - Layer system
  - Frame-by-frame animation
  - Palette management
  - Sprite sheet export
  - Command-line interface

**Aseprite Lua Scripting**:
```lua
-- Example: Create sprite with palette
local sprite = Sprite(40, 48)
sprite:setPalette(palette)
-- Draw frames programmatically
-- Export as PNG spritesheet
```

**Resources**:
- Official API: https://github.com/aseprite/api
- Script Examples: https://github.com/aseprite/Aseprite-Script-Examples
- MCP Server: https://github.com/willibrandon/pixel-mcp (AI-assisted creation)
- Tutorial: "Creating Pixel Art in Aseprite with Lua Scripts" (Medium, Nov 2025)

### Piskel (Free, Web-Based)
- **Type**: Free online sprite editor
- **Cost**: Free (open-source)
- **URL**: https://www.piskelapp.com
- **Features**:
  - Browser-based (no installation)
  - Animation preview
  - Spritesheet export
  - Offline desktop version available
  - Collaborative editing

**Best for**: Quick prototyping, team collaboration

### AI Pixel Art Generators (Supplementary)
- **Pixelfy**: https://github.com/DavidTParks/pixelfy (open-source)
- **Pixel-Art-AI-Generator**: https://github.com/Rucol/Pixel-Art-AI-Generator (GAN-based)
- **Pixel Perfect AI Art Converter**: Refines AI output to true pixel precision
- **Pyxelate**: Python library for pixelating images

**Workflow**: Generate base → Refine in Aseprite/Piskel → Export

### Procedural Generation
- **Pickcells**: https://github.com/shikaan/pickcells (browser-based)
- **Pixie**: JavaScript pixel art generator with OpenCV
- **Use case**: Backgrounds, tilesets, procedural enemies

---

## 4. REACT NATIVE SPRITE ANIMATION LIBRARIES

### Recommended Stack

#### 1. **react-native-reanimated** (Primary)
- **Performance**: 60 FPS guaranteed
- **Use case**: Sprite sheet animation
- **Integration**: Works with Expo
- **Example**: Animating sprite in Expo React Native (Medium, Jan 2025)

#### 2. **react-native-skia** (GPU Acceleration)
- **Performance**: Hardware-accelerated rendering
- **Use case**: Complex sprite effects, particle systems
- **Integration**: Pairs with Reanimated
- **Tutorial**: "Animating a sprite in Expo React Native using Skia and Reanimated"

#### 3. **@kaizer433/react-native-spritesheet** (Specialized)
- **NPM**: https://www.npmjs.com/package/@kaizer433/react-native-spritesheet
- **Features**: Sprite and AnimatedSprite components
- **Performance**: 60 FPS
- **Dependencies**: react-native-reanimated, expo-image

#### 4. **williamngan/react-native-sprite** (Alternative)
- **GitHub**: https://github.com/williamngan/react-native-sprite
- **Features**: Animated image component
- **Lightweight**: Minimal dependencies

### Animation Data Format (JSON)
```json
{
  "sprite": "megaman.png",
  "width": 40,
  "height": 48,
  "animations": {
    "idle": {
      "frames": [0, 1, 2, 1],
      "frameDuration": 150,
      "loop": true
    },
    "walk": {
      "frames": [3, 4, 5, 6],
      "frameDuration": 100,
      "loop": true
    },
    "attack": {
      "frames": [7, 8, 9],
      "frameDuration": 80,
      "loop": false
    }
  }
}
```

---

## 5. TECHNICAL REQUIREMENTS

### Sprite Sheet Format
- **Format**: PNG with transparency
- **Compression**: PNG (lossless)
- **Color space**: RGBA (32-bit)
- **Grid layout**: Horizontal strips or grid
- **Padding**: 1-2 pixels between frames (optional)

### Recommended Sprite Sheet Layout
```
MegaMan.EXE Battle Sprites (40x48 each):
┌─────────────────────────────────────────────────┐
│ Idle 1  │ Idle 2  │ Idle 3  │ Idle 4  │ Idle 5  │
├─────────────────────────────────────────────────┤
│ Walk 1  │ Walk 2  │ Walk 3  │ Walk 4  │ Walk 5  │
├─────────────────────────────────────────────────┤
│ Attack1 │ Attack2 │ Attack3 │ Attack4 │ Attack5 │
├─────────────────────────────────────────────────┤
│ Hurt 1  │ Hurt 2  │ Hurt 3  │ Charge1 │ Charge2 │
└─────────────────────────────────────────────────┘
```

### Asset Organization Structure
```
assets/
├── sprites/
│   ├── characters/
│   │   ├── megaman/
│   │   │   ├── megaman-battle.png (spritesheet)
│   │   │   ├── megaman-battle.json (animation data)
│   │   │   ├── megaman-overworld.png
│   │   │   └── megaman-overworld.json
│   │   ├── enemies/
│   │   │   ├── beetank.png
│   │   │   ├── canodumb.png
│   │   │   └── ... (10+ enemy types)
│   │   └── navis/
│   │       ├── navi-1.png
│   │       └── ... (support navis)
│   ├── effects/
│   │   ├── sword-slash.png
│   │   ├── cannon-blast.png
│   │   ├── bomb-explosion.png
│   │   └── ... (chip effects)
│   ├── ui/
│   │   ├── battle-grid.png
│   │   ├── hp-bar.png
│   │   ├── buttons.png
│   │   └── ... (UI elements)
│   └── backgrounds/
│       ├── battle-bg-1.png
│       ├── overworld-tileset.png
│       └── ... (environment tiles)
├── palettes/
│   ├── gba-standard.pal
│   ├── megaman-colors.pal
│   └── ... (color palettes)
└── data/
    ├── animations.json (master animation definitions)
    ├── enemies.json (enemy stats & sprites)
    └── chips.json (chip effects & data)
```

---

## 6. CREATION WORKFLOW

### Phase 1: Asset Gathering (Week 1)
1. **Download reference sprites** from Spriters Resource
2. **Analyze dimensions** and color palettes
3. **Document animation frames** for each action
4. **Create color palette** (15 colors max per sprite)

### Phase 2: Base Asset Creation (Weeks 2-3)
1. **MegaMan.EXE** (priority)
   - Battle sprite (40x48)
   - Overworld sprite (32x32)
   - All animation states
   
2. **Enemy sprites** (10+ types)
   - Beetank, Canodumb, Fishy, Flappy, Mettaur, Piranha, Puffy, Ratty, etc.
   - Typical size: 32x32 to 48x48
   - 4-6 frames per enemy

3. **Chip effects**
   - Sword slash
   - Cannon blast
   - Bomb explosion
   - Heal effect
   - Status effects

### Phase 3: UI & Environment (Week 4)
1. **Battle grid** (8x8 tiles, 32x32 each)
2. **HP bars and status displays**
3. **Overworld tileset** (16x16 tiles)
4. **Background layers**

### Phase 4: Integration & Testing (Week 5)
1. **Create animation JSON** for all sprites
2. **Test in React Native** with Reanimated
3. **Optimize performance** (60 FPS target)
4. **Iterate on visuals**

---

## 7. TOOL RECOMMENDATIONS

### Tier 1: Essential
- **Aseprite** ($20) - Professional sprite creation & animation
- **Piskel** (Free) - Quick prototyping & collaboration
- **React Native Reanimated** (Free) - Animation library

### Tier 2: Supplementary
- **Pixelfy** (Free, open-source) - AI-assisted generation
- **Pyxelate** (Free, Python) - Image pixelation
- **GIMP** (Free) - General image editing

### Tier 3: Optional
- **Krita** (Free) - Advanced painting
- **Blender** (Free) - 3D to pixel art conversion
- **Godot** (Free) - Sprite testing environment

---

## 8. SPRITE SHEET TEMPLATE DIMENSIONS

### MegaMan.EXE Battle
- **Frame size**: 40x48 pixels
- **Frames per row**: 5
- **Total rows**: 4 (20 frames)
- **Sheet size**: 200x192 pixels

### Standard Enemy
- **Frame size**: 32x32 pixels
- **Frames per row**: 6
- **Total rows**: 2 (12 frames)
- **Sheet size**: 192x64 pixels

### Chip Effects
- **Frame size**: 48x48 pixels
- **Frames per row**: 4
- **Total rows**: 3 (12 frames)
- **Sheet size**: 192x144 pixels

### Battle Grid Tile
- **Tile size**: 32x32 pixels
- **Grid**: 6x3 (18 tiles)
- **Sheet size**: 192x96 pixels

---

## 9. ANIMATION DATA FORMAT (JSON)

```json
{
  "version": "1.0",
  "sprites": {
    "megaman-battle": {
      "file": "sprites/characters/megaman/megaman-battle.png",
      "width": 40,
      "height": 48,
      "frameWidth": 40,
      "frameHeight": 48,
      "animations": {
        "idle": {
          "frames": [0, 1, 2, 1],
          "frameDuration": 150,
          "loop": true,
          "direction": "forward"
        },
        "walk": {
          "frames": [3, 4, 5, 6],
          "frameDuration": 100,
          "loop": true,
          "direction": "forward"
        },
        "attack": {
          "frames": [7, 8, 9],
          "frameDuration": 80,
          "loop": false,
          "direction": "forward"
        },
        "hurt": {
          "frames": [10, 11],
          "frameDuration": 100,
          "loop": false,
          "direction": "forward"
        },
        "charge": {
          "frames": [12, 13, 14, 13],
          "frameDuration": 120,
          "loop": true,
          "direction": "forward"
        }
      }
    }
  }
}
```

---

## 10. LEGAL COMPLIANCE CHECKLIST

- [ ] All assets are original creations OR properly licensed
- [ ] CC0 assets require no attribution (but document anyway)
- [ ] CC-BY assets have attribution in credits
- [ ] No copyrighted material from original MMBN games
- [ ] License file included in project root
- [ ] Asset sources documented in CREDITS.md

---

## 11. ESTIMATED TIMELINE & EFFORT

| Phase | Task | Duration | Effort |
|-------|------|----------|--------|
| 1 | Research & Planning | 1 week | Low |
| 2 | MegaMan.EXE sprites | 2 weeks | High |
| 3 | Enemy sprites (10+) | 2 weeks | High |
| 4 | Chip effects & UI | 1 week | Medium |
| 5 | Backgrounds & tiles | 1 week | Medium |
| 6 | Integration & testing | 1 week | Medium |
| **Total** | | **8 weeks** | **High** |

**Optimization**: Use AI generators + manual refinement to reduce timeline by 30-40%

---

## 12. NEXT STEPS

1. **Set up Aseprite** with GBA color palette
2. **Create MegaMan.EXE** base sprite (40x48)
3. **Generate animation frames** (idle, walk, attack, hurt, charge)
4. **Export as PNG spritesheet** with transparency
5. **Create animation JSON** metadata
6. **Test in React Native** with Reanimated
7. **Iterate on visual quality**
8. **Document all assets** with licenses

---

## REFERENCES

- Spriters Resource MMBN: https://www.spriters-resource.com/game_boy_advance/mmbn/
- Aseprite API: https://github.com/aseprite/api
- Piskel Editor: https://www.piskelapp.com
- OpenGameArt: https://opengameart.org
- Itch.io Assets: https://itch.io/game-assets/free/tag-pixel-art
- React Native Reanimated: https://docs.swmansion.com/react-native-reanimated/
- React Native Skia: https://shopify.github.io/react-native-skia/
