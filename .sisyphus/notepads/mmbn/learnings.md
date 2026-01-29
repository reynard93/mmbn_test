# MMBN Project Learnings

## Conventions & Patterns
<!-- Append new learnings below -->


## 2026-01-28: Game Engine Setup

### Packages Installed
- `react-native-game-engine@1.2.0` - ECS for game logic
- `@shopify/react-native-skia@2.2.12` - GPU-accelerated 2D rendering
- `react-native-reanimated@4.1.1` - Smooth animations
- `react-native-gesture-handler@2.28.0` - Touch input

### Configuration
- `babel.config.js` requires `react-native-reanimated/plugin` as last plugin
- `babel-preset-expo` must be in devDependencies for Metro bundler

### Verification Pattern
- `npx tsc --noEmit` for TypeScript
- `npx expo export --platform ios` for bundle verification (faster than full build)

### Test Screen Pattern
- GameEngineTestScreen.tsx demonstrates integration of GameEngine + Skia Canvas
- Entity pattern: `{ renderer: <Component /> }` for GameEngine entities
