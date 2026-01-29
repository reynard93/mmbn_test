# MMBN Project Decisions

## Architectural Choices
<!-- Append new decisions below -->


### 2026-01-28: Project Initialization

**Decision**: Use Expo SDK 54 with blank-typescript template

**Rationale**:
- Expo SDK 54 is latest stable (docs showed SDK 52 request but 54 was installed via create-expo-app@latest)
- blank-typescript template provides minimal setup without navigation overhead
- TypeScript strict mode enabled with additional checks:
  - `noUncheckedIndexedAccess`: Safer array/object access
  - `noImplicitReturns`: Catch missing returns
  - `noFallthroughCasesInSwitch`: Prevent switch bugs
  - `forceConsistentCasingInFileNames`: Cross-platform safety

**Dependencies Installed**:
- `expo-av`: Native audio playback for game sounds/music
- `zustand`: Lightweight state management (better for game loops than Redux)

**Folder Structure**:
```
src/
  components/   # Reusable UI components
  screens/      # Screen-level components
  game/         # Game engine, battle system, entities
  assets/
    sprites/    # Character/enemy sprites
    audio/      # Sound effects, music
    fonts/      # Custom fonts
  hooks/        # Custom React hooks
  store/        # Zustand stores
  types/        # TypeScript type definitions
  utils/        # Helper functions
```

**Path Aliases**: `@/*` maps to `src/*` for cleaner imports
