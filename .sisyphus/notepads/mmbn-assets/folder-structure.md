# MMBN Asset Folder Structure & Organization

## Complete Directory Layout

```
mmbn/
├── assets/
│   ├── sprites/
│   │   ├── characters/
│   │   │   ├── megaman/
│   │   │   │   ├── megaman-battle.png          # 200x192 spritesheet
│   │   │   │   ├── megaman-battle.json         # Animation metadata
│   │   │   │   ├── megaman-overworld.png       # 160x64 spritesheet
│   │   │   │   ├── megaman-overworld.json      # Animation metadata
│   │   │   │   └── megaman-palette.pal         # GBA color palette
│   │   │   ├── enemies/
│   │   │   │   ├── beetank.png                 # 192x64 (6 frames)
│   │   │   │   ├── beetank.json
│   │   │   │   ├── canodumb.png
│   │   │   │   ├── canodumb.json
│   │   │   │   ├── fishy.png
│   │   │   │   ├── fishy.json
│   │   │   │   ├── flappy.png
│   │   │   │   ├── flappy.json
│   │   │   │   ├── mettaur.png
│   │   │   │   ├── mettaur.json
│   │   │   │   ├── piranha.png
│   │   │   │   ├── piranha.json
│   │   │   │   ├── puffy.png
│   │   │   │   ├── puffy.json
│   │   │   │   ├── ratty.png
│   │   │   │   ├── ratty.json
│   │   │   │   ├── enemy-10.png
│   │   │   │   └── enemy-10.json
│   │   │   └── navis/
│   │   │       ├── navi-1.png                  # Support navi
│   │   │       ├── navi-1.json
│   │   │       ├── navi-2.png
│   │   │       └── navi-2.json
│   │   ├── effects/
│   │   │   ├── sword-slash.png                 # 192x48 (4 frames)
│   │   │   ├── sword-slash.json
│   │   │   ├── cannon-blast.png                # 192x48 (4 frames)
│   │   │   ├── cannon-blast.json
│   │   │   ├── bomb-explosion.png              # 192x144 (12 frames)
│   │   │   ├── bomb-explosion.json
│   │   │   ├── heal-effect.png                 # 192x48 (4 frames)
│   │   │   ├── heal-effect.json
│   │   │   ├── status-poison.png               # 96x48 (2 frames)
│   │   │   ├── status-poison.json
│   │   │   ├── status-paralyze.png
│   │   │   ├── status-paralyze.json
│   │   │   ├── status-freeze.png
│   │   │   └── status-freeze.json
│   │   ├── ui/
│   │   │   ├── battle-grid.png                 # 192x96 (6x3 grid)
│   │   │   ├── battle-grid.json
│   │   │   ├── hp-bar-full.png                 # 128x16
│   │   │   ├── hp-bar-empty.png
│   │   │   ├── hp-bar-half.png
│   │   │   ├── buttons.png                     # 256x64 (4 buttons)
│   │   │   ├── buttons.json
│   │   │   ├── chip-icons.png                  # 160x160 (10x10 icons)
│   │   │   ├── chip-icons.json
│   │   │   ├── status-icons.png                # 96x32 (6 icons)
│   │   │   └── status-icons.json
│   │   └── backgrounds/
│   │       ├── battle-bg-1.png                 # 320x240 (standard)
│   │       ├── battle-bg-2.png
│   │       ├── battle-bg-3.png
│   │       ├── overworld-tileset.png           # 256x256 (16x16 tiles)
│   │       ├── overworld-tileset.json
│   │       ├── indoor-tileset.png
│   │       ├── indoor-tileset.json
│   │       ├── dungeon-tileset.png
│   │       └── dungeon-tileset.json
│   ├── palettes/
│   │   ├── gba-standard.pal                    # Standard GBA palette
│   │   ├── megaman-colors.pal                  # MegaMan.EXE colors
│   │   ├── enemy-palette.pal                   # Enemy colors
│   │   ├── effect-palette.pal                  # Effect colors
│   │   └── ui-palette.pal                      # UI colors
│   └── data/
│       ├── animations.json                     # Master animation definitions
│       ├── enemies.json                        # Enemy stats & sprites
│       ├── chips.json                          # Chip effects & data
│       ├── tilesets.json                       # Tileset metadata
│       └── ui-elements.json                    # UI element definitions
├── src/
│   ├── components/
│   │   ├── Sprite.tsx                          # Sprite component
│   │   ├── AnimatedSprite.tsx                  # Animated sprite component
│   │   ├── BattleGrid.tsx                      # Battle grid component
│   │   └── EffectAnimation.tsx                 # Effect animation component
│   ├── hooks/
│   │   ├── useSpriteAnimation.ts               # Animation hook
│   │   └── useSpriteSheet.ts                   # Sprite sheet hook
│   └── utils/
│       ├── spriteLoader.ts                     # Load sprite sheets
│       ├── animationPlayer.ts                  # Play animations
│       └── paletteManager.ts                   # Manage palettes
├── docs/
│   ├── ASSET_GUIDE.md                          # Asset creation guide
│   ├── ANIMATION_FORMAT.md                     # Animation JSON format
│   └── SPRITE_SPECIFICATIONS.md                # Sprite specifications
└── CREDITS.md                                  # Asset credits & licenses

```

---

## File Naming Conventions

### Sprite Sheets
```
{character}-{type}.png
{character}-{type}.json

Examples:
- megaman-battle.png / megaman-battle.json
- megaman-overworld.png / megaman-overworld.json
- beetank.png / beetank.json
- sword-slash.png / sword-slash.json
```

### Palettes
```
{subject}-palette.pal

Examples:
- gba-standard.pal
- megaman-colors.pal
- enemy-palette.pal
```

### Data Files
```
{category}.json

Examples:
- animations.json
- enemies.json
- chips.json
```

---

## Asset Specifications by Category

### Characters
| Asset | Size | Frames | Format |
|-------|------|--------|--------|
| MegaMan Battle | 40x48 | 20 | PNG + JSON |
| MegaMan Overworld | 32x32 | 8 | PNG + JSON |
| Enemy (Standard) | 32x32 | 12 | PNG + JSON |
| Enemy (Large) | 48x48 | 12 | PNG + JSON |
| Navi | 24x24 | 4 | PNG + JSON |

### Effects
| Asset | Size | Frames | Format |
|-------|------|--------|--------|
| Sword Slash | 48x48 | 4 | PNG + JSON |
| Cannon Blast | 48x48 | 4 | PNG + JSON |
| Bomb Explosion | 48x48 | 12 | PNG + JSON |
| Heal Effect | 48x48 | 4 | PNG + JSON |
| Status Effect | 32x32 | 2 | PNG + JSON |

### UI
| Asset | Size | Grid | Format |
|-------|------|------|--------|
| Battle Grid | 32x32 | 6x3 | PNG + JSON |
| HP Bar | 128x16 | - | PNG |
| Buttons | 64x64 | 4 | PNG + JSON |
| Chip Icons | 32x32 | 10x10 | PNG + JSON |
| Status Icons | 16x16 | 6 | PNG + JSON |

### Backgrounds
| Asset | Size | Type | Format |
|-------|------|------|--------|
| Battle BG | 320x240 | Static | PNG |
| Overworld Tileset | 256x256 | 16x16 tiles | PNG + JSON |
| Indoor Tileset | 256x256 | 16x16 tiles | PNG + JSON |
| Dungeon Tileset | 256x256 | 16x16 tiles | PNG + JSON |

---

## JSON File Structure

### Animation Metadata (megaman-battle.json)
```json
{
  "version": "1.0",
  "spriteSheet": "megaman-battle.png",
  "frameWidth": 40,
  "frameHeight": 48,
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
    },
    "hurt": {
      "frames": [10, 11],
      "frameDuration": 100,
      "loop": false
    },
    "charge": {
      "frames": [12, 13, 14, 13],
      "frameDuration": 120,
      "loop": true
    }
  }
}
```

### Tileset Metadata (overworld-tileset.json)
```json
{
  "version": "1.0",
  "spriteSheet": "overworld-tileset.png",
  "tileWidth": 16,
  "tileHeight": 16,
  "tiles": {
    "grass": [0, 1, 2, 3],
    "water": [4, 5, 6, 7],
    "tree": [8, 9],
    "rock": [10, 11],
    "building": [12, 13, 14, 15]
  }
}
```

### Enemy Data (enemies.json)
```json
{
  "enemies": [
    {
      "id": "beetank",
      "name": "Beetank",
      "sprite": "sprites/characters/enemies/beetank.png",
      "animation": "sprites/characters/enemies/beetank.json",
      "stats": {
        "hp": 50,
        "attack": 10,
        "defense": 5
      }
    }
  ]
}
```

---

## Asset Creation Checklist

### For Each Character Sprite
- [ ] Create base sprite (40x48 or 32x32)
- [ ] Design idle animation (2-4 frames)
- [ ] Design walk animation (4-6 frames)
- [ ] Design attack animation (6-8 frames)
- [ ] Design hurt animation (2-3 frames)
- [ ] Design charge animation (4-6 frames)
- [ ] Export as PNG spritesheet
- [ ] Create animation JSON metadata
- [ ] Test in React Native
- [ ] Document in CREDITS.md

### For Each Effect
- [ ] Create effect sprite
- [ ] Design animation frames (4-12 frames)
- [ ] Export as PNG spritesheet
- [ ] Create animation JSON metadata
- [ ] Test timing and visuals
- [ ] Document in CREDITS.md

### For Each Tileset
- [ ] Create 16x16 tile grid
- [ ] Design all tile variations
- [ ] Export as PNG spritesheet
- [ ] Create tileset JSON metadata
- [ ] Test in level editor
- [ ] Document in CREDITS.md

---

## Storage & Performance

### File Size Targets
- **Character sprite**: 20-50 KB
- **Enemy sprite**: 10-30 KB
- **Effect sprite**: 5-20 KB
- **Tileset**: 50-100 KB
- **Total assets**: < 5 MB

### Optimization Tips
1. Use PNG compression
2. Limit color palette (15 colors + transparency)
3. Remove unnecessary metadata
4. Use sprite sheets (not individual frames)
5. Batch similar assets

---

## Version Control

### .gitignore
```
# Don't commit large binary files
*.psd
*.aseprite
*.kra

# Commit these
*.png
*.json
*.pal
*.md
```

### Commit Strategy
```
git add assets/sprites/characters/megaman/
git commit -m "Add MegaMan.EXE battle sprite with animations"
```

---

## Next Steps

1. **Create directory structure**: `mkdir -p assets/sprites/{characters,effects,ui,backgrounds}`
2. **Set up palettes**: Create GBA color palette files
3. **Create first sprite**: MegaMan.EXE (40x48)
4. **Generate animations**: Idle, walk, attack, hurt, charge
5. **Export spritesheet**: PNG with transparency
6. **Create JSON metadata**: Animation definitions
7. **Test in React Native**: Verify 60 FPS performance
8. **Document assets**: Update CREDITS.md

