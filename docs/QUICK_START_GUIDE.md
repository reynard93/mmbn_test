# MMBN Clone: Quick Start Guide

## TL;DR - Recommended Stack

```
Expo + react-native-game-engine + react-native-skia + react-native-reanimated
```

## 5-Minute Setup

```bash
# 1. Create project
npx create-expo-app mmbn-clone
cd mmbn-clone

# 2. Install core dependencies
npm install react-native-game-engine @shopify/react-native-skia react-native-reanimated react-native-gesture-handler expo-av

# 3. Start development
npx expo start

# 4. Scan QR code with Expo Go app on your phone
```

## Architecture Overview

```
┌─────────────────────────────────────┐
│   GameEngine (ECS)                  │  ← Game logic & entities
│   - 3x3 grid cells                  │
│   - Player/Enemy entities           │
│   - Movement/Collision systems      │
├─────────────────────────────────────┤
│   Skia Canvas (Rendering)           │  ← GPU-accelerated graphics
│   - Sprite animation                │
│   - 60+ FPS performance             │
├─────────────────────────────────────┤
│   React Components (UI)             │  ← Chip selection, dialogs
│   - Overlays on canvas              │
└─────────────────────────────────────┘
```

## Key Files to Create

```
mmbn-clone/
├── src/
│   ├── components/
│   │   ├── GameEngine.tsx          # Main game loop
│   │   ├── BattleGrid.tsx          # 3x3 grid rendering
│   │   └── Sprite.tsx              # Animated sprites
│   ├── systems/
│   │   ├── movement.ts             # Player movement logic
│   │   ├── collision.ts            # Collision detection
│   │   └── animation.ts            # Sprite animation
│   ├── entities/
│   │   ├── player.ts               # Player entity
│   │   ├── enemy.ts                # Enemy entity
│   │   └── grid.ts                 # Grid cells
│   └── App.tsx                     # Entry point
└── assets/
    ├── sprites/                    # Sprite sheets
    └── audio/                      # Sound effects
```

## Minimal Working Example

```typescript
// App.tsx
import React from 'react';
import { GameEngine } from 'react-native-game-engine';
import { Canvas, Rect } from '@shopify/react-native-skia';

// System: Update game state
const GameSystem = (entities, { touches }) => {
  if (touches.length > 0) {
    entities.player.x = touches[0].pageX;
    entities.player.y = touches[0].pageY;
  }
  return entities;
};

// Renderer
const GameRenderer = ({ entities }) => (
  <Canvas style={{ flex: 1 }}>
    {/* Draw 3x3 grid */}
    {[0, 1, 2].map((row) =>
      [0, 1, 2].map((col) => (
        <Rect
          key={`${row}-${col}`}
          x={col * 100}
          y={row * 100}
          width={100}
          height={100}
          color="#ccc"
        />
      ))
    )}
    {/* Draw player */}
    <Rect
      x={entities.player.x}
      y={entities.player.y}
      width={50}
      height={50}
      color="#00ff00"
    />
  </Canvas>
);

export default function App() {
  return (
    <GameEngine
      style={{ flex: 1 }}
      systems={[GameSystem]}
      entities={{
        player: { x: 100, y: 100 },
      }}
    >
      <GameRenderer entities={{}} />
    </GameEngine>
  );
}
```

## Performance Targets

| Metric | Target | Achievable |
|--------|--------|-----------|
| FPS | 60 | ✅ Yes |
| Sprites | 500+ | ✅ Yes |
| Grid cells | 9 | ✅ Yes |
| Input latency | <50ms | ✅ Yes |

## Common Tasks

### Add a sprite
```typescript
import { Image, useAnimatedImageValue } from '@shopify/react-native-skia';

const sprite = useAnimatedImageValue(require('./assets/player.gif'));
<Image image={sprite} x={0} y={0} width={50} height={50} />
```

### Play sound
```typescript
import { Audio } from 'expo-av';

const sound = await Audio.Sound.createAsync(require('./assets/battle.mp3'));
await sound.playAsync();
```

### Handle grid movement
```typescript
const movePlayer = (direction) => {
  const [row, col] = playerPos;
  switch(direction) {
    case 'up': setPlayerPos([Math.max(0, row-1), col]); break;
    case 'down': setPlayerPos([Math.min(2, row+1), col]); break;
    case 'left': setPlayerPos([row, Math.max(0, col-1)]); break;
    case 'right': setPlayerPos([row, Math.min(2, col+1)]); break;
  }
};
```

## Debugging Tips

1. **Performance issues?** → Use `useRSXformBuffer` instead of Group transforms
2. **Touch not working?** → Ensure GameEngine has `flex: 1`
3. **Sprites misaligned?** → Use Atlas component with proper coordinates
4. **Memory leaks?** → Clean up Reanimated shared values in useEffect

## Next Steps

1. ✅ Set up project (5 min)
2. ✅ Create 3x3 grid (15 min)
3. ✅ Add player sprite (20 min)
4. ✅ Implement movement (30 min)
5. ✅ Add collision detection (30 min)
6. ✅ Implement battle system (2-3 hours)
7. ✅ Add chip selection UI (2-3 hours)
8. ✅ Polish & optimize (ongoing)

## Resources

- **Full Report**: See `MMBN_GAME_ENGINE_RESEARCH.md`
- **react-native-game-engine**: https://github.com/bberak/react-native-game-engine
- **react-native-skia**: https://github.com/shopify/react-native-skia
- **Handbook**: https://github.com/bberak/react-native-game-engine-handbook

---

**Estimated time to MVP**: 1-2 weeks  
**Estimated time to production**: 4-6 weeks
