/**
 * OverworldScreen - Main overworld exploration screen
 * 
 * Features:
 * - Tile-based map rendering with camera follow
 * - Grid-based player movement
 * - D-pad and button controls
 * - Interaction with NPCs, items, jack-in points
 * - Random encounter system (optional)
 */

import React, { useEffect, useRef, useCallback, useState, useMemo } from 'react';
import { View, StyleSheet, Dimensions, StatusBar, Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { TouchControls, useInput, useInputEvents, useDirectionEvents } from '@/game/input';
import type { Direction, Button } from '@/game/input/InputManager';

// Overworld imports
import { OverworldRenderer } from '@/game/overworld/OverworldRenderer';
import type { TileMap } from '@/game/overworld/TileMap';
import { createTileMap, createTile, addConnection, setTile } from '@/game/overworld/TileMap';
import {
  PlayerController,
  createOverworldPlayer,
  type OverworldPlayer,
} from '@/game/overworld/PlayerController';
import {
  InteractableRegistry,
  createNPC,
  createJackInPoint,
  createItemPickup,
  createSign,
  type InteractionResult,
} from '@/game/overworld/Interactable';

// Real world maps
import { REAL_WORLD_MAP_LOOKUP } from '@/data/maps/realWorld';

// ============================================================================
// Types
// ============================================================================

type Screen = 'Title' | 'Battle' | 'FolderEdit' | 'Overworld';

interface OverworldScreenProps {
  /** Navigation function */
  navigate: (screen: Screen) => void;
  /** Initial map ID to load (from REAL_WORLD_MAP_LOOKUP) */
  mapId?: string;
  /** Callback when transitioning to battle */
  onBattleStart?: () => void;
  /** Callback when jacking in */
  onJackIn?: (targetMapId: string) => void;
  /** Callback for map transitions */
  onMapTransition?: (targetMapId: string, targetPosition: { x: number; y: number }) => void;
  /** Debug mode */
  debug?: boolean;
}

// ============================================================================
// Constants
// ============================================================================

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const TILE_SIZE = 32;
const GAME_LOOP_INTERVAL = 16; // ~60fps

// ============================================================================
// Interactable Population
// ============================================================================

/**
 * Populate interactables from map tiles
 * Scans for N (NPC) and J (jack-in) tiles and creates appropriate interactables
 */
function populateInteractablesFromMap(map: TileMap): InteractableRegistry {
  const registry = new InteractableRegistry();
  const npcNames: Record<string, string> = {
    lans_room: "Lan's Mom",
    lans_house_1f: "Dad",
    acdc_town: "Townsperson",
    school_entrance: "Teacher",
    dex_house: "Dex",
  };

  const npcSprites: Record<string, string> = {
    lans_room: "npc_mom",
    lans_house_1f: "npc_dad",
    acdc_town: "npc_townsperson",
    school_entrance: "npc_teacher",
    dex_house: "npc_dex",
  };

  let npcCount = 0;
  let jackInCount = 0;

  // Scan tiles for interactables
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      const tile = map.tiles[y]?.[x];
      if (!tile) continue;

      // Create NPC from 'N' tile
      if (tile.type === 'npc') {
        npcCount++;
        const npcId = `npc_${map.id}_${npcCount}`;
        const baseName = npcNames[map.id] || 'NPC';
        const name = npcCount > 1 ? `${baseName} ${npcCount}` : baseName;
        const spriteId = npcSprites[map.id] || 'npc_default';

        registry.register(createNPC(
          npcId,
          name,
          { x, y },
          `dialog_${map.id}_npc_${npcCount}`,
          {
            facing: 'down',
            spriteId,
            movementPattern: 'stationary',
          }
        ));
      }

      // Create jack-in point from 'J' tile
      if (tile.type === 'jack_in') {
        jackInCount++;
        const jackInId = `jack_in_${map.id}_${jackInCount}`;
        const deviceName = `Computer ${jackInCount > 1 ? jackInCount : ''}`.trim();

        registry.register(createJackInPoint(
          jackInId,
          deviceName,
          { x, y },
          'acdc_homepage', // Default cyberworld map
          { x: 5, y: 5 }, // Default spawn position
          { unlocked: true }
        ));
      }
    }
  }

  return registry;
}

// ============================================================================
// Demo Map Creation
// ============================================================================

/**
 * Create a demo map for testing
 */
function createDemoMap(): TileMap {
  const width = 20;
  const height = 15;
  
  // Start with floor
  let map = createTileMap({
    id: 'demo_town',
    name: 'Demo Town',
    width,
    height,
    spawnPoint: { x: 5, y: 7 },
    hasEncounters: false,
  });

  // Add walls around the edges
  for (let x = 0; x < width; x++) {
    map = setTile(map, x, 0, createTile('wall'));
    map = setTile(map, x, height - 1, createTile('wall'));
  }
  for (let y = 0; y < height; y++) {
    map = setTile(map, 0, y, createTile('wall'));
    map = setTile(map, width - 1, y, createTile('wall'));
  }

  // Add some internal walls (house outline)
  for (let x = 3; x <= 7; x++) {
    map = setTile(map, x, 3, createTile('wall'));
    map = setTile(map, x, 6, createTile('wall'));
  }
  for (let y = 3; y <= 6; y++) {
    map = setTile(map, 3, y, createTile('wall'));
    map = setTile(map, 7, y, createTile('wall'));
  }
  // Door in the house
  map = setTile(map, 5, 6, createTile('door'));

  // Add grass area
  for (let x = 12; x <= 17; x++) {
    for (let y = 8; y <= 12; y++) {
      map = setTile(map, x, y, createTile('grass', { 
        metadata: { encounterZone: true, encounterRate: 0.5 } 
      }));
    }
  }

  // Add water
  for (let x = 10; x <= 12; x++) {
    map = setTile(map, x, 2, createTile('water'));
    map = setTile(map, x, 3, createTile('water'));
  }

  // Add jack-in point
  map = setTile(map, 5, 4, createTile('jack_in', { interactable: 'pc_jack_in' }));

  // Add connection to another area
  map = addConnection(map, {
    fromX: 5,
    fromY: 6,
    toMapId: 'demo_house_interior',
    toX: 5,
    toY: 8,
    requiresInteraction: true,
  });

  return map;
}

/**
 * Create demo interactables
 */
function createDemoInteractables(): InteractableRegistry {
  const registry = new InteractableRegistry();

  // NPC
  registry.register(createNPC(
    'npc_tutorial',
    'Lan\'s Mom',
    { x: 8, y: 5 },
    'dialog_mom_greeting',
    { facing: 'left', spriteId: 'npc_mom' }
  ));

  // Another NPC
  registry.register(createNPC(
    'npc_friend',
    'Dex',
    { x: 15, y: 10 },
    'dialog_dex_greeting',
    { facing: 'down', spriteId: 'npc_dex' }
  ));

  // Jack-in point
  registry.register(createJackInPoint(
    'pc_jack_in',
    'Lan\'s PC',
    { x: 5, y: 4 },
    'acdc_homepage',
    { x: 5, y: 5 },
    { unlocked: true }
  ));

  // Item pickup
  registry.register(createItemPickup(
    'item_chip_1',
    { x: 16, y: 3 },
    'chip',
    1,
    1,
    { hidden: false }
  ));

  // Sign
  registry.register(createSign(
    'sign_welcome',
    { x: 10, y: 7 },
    'dialog_sign_welcome'
  ));

  return registry;
}

// ============================================================================
// Main Component
// ============================================================================

export const OverworldScreen: React.FC<OverworldScreenProps> = ({
  navigate,
  mapId = 'lans_room',
  onBattleStart,
  onJackIn,
  onMapTransition,
  debug = false,
}) => {
  // State
  const [map, setMap] = useState<TileMap>(() => {
    // Load real world map or fall back to demo
    const realMap = REAL_WORLD_MAP_LOOKUP[mapId];
    return realMap || createDemoMap();
  });
  const [player, setPlayer] = useState<OverworldPlayer>(() => 
    createOverworldPlayer(map.spawnPoint.x, map.spawnPoint.y, 'down')
  );
  const [interactables] = useState<InteractableRegistry>(() => {
    // Populate interactables from map tiles
    const realMap = REAL_WORLD_MAP_LOOKUP[mapId];
    if (realMap) {
      return populateInteractablesFromMap(realMap);
    }
    return createDemoInteractables();
  });
  const [interactionMessage, setInteractionMessage] = useState<string | null>(null);

  // Refs
  const controllerRef = useRef(new PlayerController());
  const lastTimeRef = useRef<number>(Date.now());
  const frameIdRef = useRef<number | null>(null);
  const playerRef = useRef(player);
  
  // Keep playerRef in sync
  useEffect(() => {
    playerRef.current = player;
  }, [player]);

  // Input hooks
  const { direction } = useInput();
  const directionRef = useRef<Direction>(null);
  
  // Track direction changes
  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  // Get interpolated position for smooth rendering
  const playerPosition = useMemo(() => {
    return controllerRef.current.getInterpolatedPosition(player);
  }, [player]);

  // ==========================================================================
  // Input Event Handlers
  // ==========================================================================

  // Handle button press/release events
  useInputEvents(useMemo(() => ({
    onPress: (button: Button) => {
      if (button === 'A') {
        const controller = controllerRef.current;
        const currentPlayer = playerRef.current;
        const result = controller.interact(currentPlayer, map, interactables);
        if (result.success && result.result) {
          handleInteractionResult(result.result);
        }
      } else if (button === 'B') {
        // B button could be used for running or canceling
        setInteractionMessage(null);
      }
    },
  }), [map, interactables]));

  // Handle direction changes for immediate movement
  useDirectionEvents(useCallback((newDirection: Direction, _prevDirection: Direction) => {
    if (newDirection && !playerRef.current.isMoving) {
      const controller = controllerRef.current;
      const { player: movedPlayer, result } = controller.move(playerRef.current, newDirection, map);
      
      if (result.success) {
        setPlayer(movedPlayer);
      } else {
        // Still update facing
        setPlayer(current => ({ ...current, facing: newDirection }));
      }
    }
  }, [map]));

  // ==========================================================================
  // Game Loop
  // ==========================================================================

  const gameLoop = useCallback(() => {
    const now = Date.now();
    const delta = now - lastTimeRef.current;
    lastTimeRef.current = now;

    const controller = controllerRef.current;
    const currentDirection = directionRef.current;

    setPlayer(currentPlayer => {
      // Update movement animation
      const { player: updatedPlayer, completed } = controller.update(currentPlayer, delta);

      // If movement completed, check for auto-triggers
      if (completed) {
        // Check for random encounter
        if (controller.shouldTriggerEncounter(updatedPlayer, map)) {
          // Reset step count and trigger battle
          const resetPlayer = controller.resetStepCount(updatedPlayer);
          onBattleStart?.();
          return resetPlayer;
        }
      }

       // Handle continuous movement if direction is held
       if (!updatedPlayer.isMoving && currentDirection) {
         const { player: movedPlayer, result } = controller.move(
           updatedPlayer,
           currentDirection,
           map
         );
         
         // Check for map transition (auto-transition on door tiles)
         if (result.connection && !result.connection.requiresInteraction) {
           const targetMap = REAL_WORLD_MAP_LOOKUP[result.connection.toMapId];
           if (targetMap) {
             // Update map and player position
             setMap(targetMap);
             setPlayer(createOverworldPlayer(
               result.connection.toX,
               result.connection.toY,
               'down'
             ));
             // Reset controller state for new map
             controllerRef.current = new PlayerController();
           }
         }
         
         return movedPlayer;
       }

      return updatedPlayer;
    });

    frameIdRef.current = requestAnimationFrame(gameLoop);
  }, [map, onBattleStart, onMapTransition]);

  // Start/stop game loop
  useEffect(() => {
    frameIdRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (frameIdRef.current) {
        cancelAnimationFrame(frameIdRef.current);
      }
    };
  }, [gameLoop]);

  // ==========================================================================
  // Interaction Handler
  // ==========================================================================

   const handleInteractionResult = useCallback((result: InteractionResult) => {
     switch (result.type) {
       case 'dialog':
         setInteractionMessage(`Dialog: ${result.dialogId}`);
         // In a real implementation, this would open the dialog system
         setTimeout(() => setInteractionMessage(null), 2000);
         break;

       case 'jack_in':
         setInteractionMessage('Jacking in...');
         onJackIn?.(result.targetMapId);
         setTimeout(() => setInteractionMessage(null), 1000);
         break;

       case 'transition': {
         // Handle map transition (doors)
         const targetMap = REAL_WORLD_MAP_LOOKUP[result.targetMapId];
         if (targetMap) {
           setMap(targetMap);
           setPlayer(createOverworldPlayer(
             result.targetPosition.x,
             result.targetPosition.y,
             result.targetFacing || 'down'
           ));
           // Reset controller state for new map
           controllerRef.current = new PlayerController();
           setInteractionMessage('Entering...');
           setTimeout(() => setInteractionMessage(null), 500);
         }
         break;
       }

       case 'item':
         setInteractionMessage(
           `Got ${result.category}: ${result.itemId} x${result.quantity}`
         );
         // Remove item from registry if consumed
         setTimeout(() => setInteractionMessage(null), 2000);
         break;

       case 'shop':
         setInteractionMessage('Shop opened');
         // Would open shop UI
         setTimeout(() => setInteractionMessage(null), 2000);
         break;

       default:
         break;
     }
   }, [onJackIn]);

  // ==========================================================================
  // Render
  // ==========================================================================

  return (
    <GestureHandlerRootView style={styles.container}>
      <StatusBar hidden />
      
      {/* Overworld Renderer */}
      <View style={styles.gameArea}>
        <OverworldRenderer
          map={map}
          player={player}
          playerPosition={playerPosition}
          interactables={interactables}
          width={SCREEN_WIDTH}
          height={SCREEN_HEIGHT - 150} // Leave room for controls
          tileSize={TILE_SIZE}
          cameraFollow={true}
          debug={debug}
        />

        {/* Interaction Message Overlay */}
        {interactionMessage && (
          <View style={styles.messageOverlay}>
            <View style={styles.messageBox}>
              <Text style={styles.messageText}>{interactionMessage}</Text>
            </View>
          </View>
        )}

        {/* Debug Info */}
        {debug && (
          <View style={styles.debugOverlay}>
            <Text style={styles.debugText}>
              Pos: ({player.x}, {player.y})
            </Text>
            <Text style={styles.debugText}>
              Facing: {player.facing}
            </Text>
            <Text style={styles.debugText}>
              Moving: {player.isMoving ? 'Yes' : 'No'}
            </Text>
            <Text style={styles.debugText}>
              Steps: {player.stepCount}
            </Text>
          </View>
        )}
      </View>

      {/* Touch Controls */}
      <View style={styles.controlsArea}>
        <TouchControls />
      </View>
    </GestureHandlerRootView>
  );
};

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  gameArea: {
    flex: 1,
    position: 'relative',
  },
  controlsArea: {
    height: 150,
    backgroundColor: '#1a1a2e',
  },
  messageOverlay: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  messageBox: {
    backgroundColor: '#1a1a2eee',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#4a90d9',
  },
  messageText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
  debugOverlay: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: '#000000aa',
    padding: 10,
    borderRadius: 4,
  },
  debugText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'monospace',
  },
});

export default OverworldScreen;
