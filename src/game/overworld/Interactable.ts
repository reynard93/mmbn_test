/**
 * Interactable - Defines interactive objects in the overworld
 * 
 * Handles NPCs, jack-in points, items, signs, and doors
 * that the player can interact with.
 */

// ============================================================================
// Types
// ============================================================================

/**
 * Types of interactable objects
 */
export type InteractableType = 'npc' | 'jack_in' | 'item' | 'sign' | 'door' | 'chest' | 'terminal';

/**
 * Base interactable interface
 */
export interface Interactable {
  /** Unique identifier */
  id: string;
  /** Type of interactable */
  type: InteractableType;
  /** Grid position */
  position: { x: number; y: number };
  /** Dialog ID for conversation (NPCs, signs) */
  dialogId?: string;
  /** Target map ID (doors, jack-in points) */
  targetMapId?: string;
  /** Target position in target map */
  targetPosition?: { x: number; y: number };
  /** Item ID for pickups */
  itemId?: number;
  /** Item quantity */
  itemQuantity?: number;
  /** Whether this interactable is visible */
  visible?: boolean;
  /** Whether this interactable is active/enabled */
  active?: boolean;
  /** Story flag required to interact */
  requiredFlag?: string;
  /** Story flag set after interaction */
  setsFlag?: string;
  /** Whether interactable is consumed after use */
  consumeOnUse?: boolean;
  /** Custom callback on interaction */
  onInteract?: () => void;
}

// ============================================================================
// NPC Specific
// ============================================================================

/**
 * Direction an NPC faces
 */
export type FacingDirection = 'up' | 'down' | 'left' | 'right';

/**
 * NPC movement pattern
 */
export type NPCMovementPattern = 
  | 'stationary'   // Stays in place
  | 'wander'       // Random movement in area
  | 'patrol'       // Follows a set path
  | 'follow';      // Follows player

/**
 * NPC-specific interactable
 */
export interface NPCInteractable extends Interactable {
  type: 'npc';
  /** Display name */
  name: string;
  /** Facing direction */
  facing: FacingDirection;
  /** Sprite/appearance ID */
  spriteId: string;
  /** Movement pattern */
  movementPattern: NPCMovementPattern;
  /** Patrol path (for patrol pattern) */
  patrolPath?: Array<{ x: number; y: number }>;
  /** Movement area bounds (for wander pattern) */
  wanderBounds?: { minX: number; minY: number; maxX: number; maxY: number };
  /** Whether NPC is a chip trader */
  isTrader?: boolean;
  /** Whether NPC is a shop */
  isShop?: boolean;
  /** Shop inventory (if isShop) */
  shopInventory?: ShopItem[];
}

/**
 * Shop item definition
 */
export interface ShopItem {
  /** Item/chip ID */
  itemId: number;
  /** Price in Zenny */
  price: number;
  /** Stock remaining (-1 for unlimited) */
  stock: number;
}

// ============================================================================
// Jack-In Point Specific
// ============================================================================

/**
 * Jack-in point for entering cyberworld
 */
export interface JackInInteractable extends Interactable {
  type: 'jack_in';
  /** Display name of device */
  deviceName: string;
  /** Destination area in cyberworld */
  targetMapId: string;
  /** Spawn position in cyberworld */
  targetPosition: { x: number; y: number };
  /** Whether point is unlocked */
  unlocked: boolean;
  /** Required story flag to unlock */
  unlockFlag?: string;
  /** Animation ID for jack-in effect */
  animationId?: string;
}

// ============================================================================
// Item Specific
// ============================================================================

/**
 * Item type categories
 */
export type ItemCategory = 'chip' | 'key_item' | 'consumable' | 'zenny' | 'hp_memory' | 'power_up';

/**
 * Item pickup interactable
 */
export interface ItemInteractable extends Interactable {
  type: 'item';
  /** Item category */
  category: ItemCategory;
  /** Item/chip ID */
  itemId: number;
  /** Quantity (for stackables) */
  itemQuantity: number;
  /** Zenny amount (for zenny pickups) */
  zennyAmount?: number;
  /** Whether item respawns */
  respawns?: boolean;
  /** Respawn time in seconds */
  respawnTime?: number;
  /** Whether item is hidden (mystery data) */
  hidden?: boolean;
  /** Whether item requires decryption */
  encrypted?: boolean;
  /** Decryption tool required */
  decryptionTool?: string;
}

// ============================================================================
// Door/Exit Specific
// ============================================================================

/**
 * Door transition interactable
 */
export interface DoorInteractable extends Interactable {
  type: 'door';
  /** Target map ID */
  targetMapId: string;
  /** Target position */
  targetPosition: { x: number; y: number };
  /** Target facing direction after transition */
  targetFacing?: FacingDirection;
  /** Whether door is locked */
  locked?: boolean;
  /** Key item required to unlock */
  keyItem?: string;
  /** Transition animation type */
  transitionType?: 'fade' | 'slide' | 'instant';
}

// ============================================================================
// Sign/Terminal Specific
// ============================================================================

/**
 * Sign/terminal interactable
 */
export interface SignInteractable extends Interactable {
  type: 'sign' | 'terminal';
  /** Text to display (simple sign) */
  text?: string;
  /** Dialog tree ID (complex interaction) */
  dialogId: string;
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create a basic NPC
 */
export function createNPC(
  id: string,
  name: string,
  position: { x: number; y: number },
  dialogId: string,
  options?: Partial<NPCInteractable>
): NPCInteractable {
  return {
    id,
    type: 'npc',
    name,
    position,
    dialogId,
    facing: 'down',
    spriteId: 'npc_default',
    movementPattern: 'stationary',
    visible: true,
    active: true,
    ...options,
  };
}

/**
 * Create a jack-in point
 */
export function createJackInPoint(
  id: string,
  deviceName: string,
  position: { x: number; y: number },
  targetMapId: string,
  targetPosition: { x: number; y: number },
  options?: Partial<JackInInteractable>
): JackInInteractable {
  return {
    id,
    type: 'jack_in',
    deviceName,
    position,
    targetMapId,
    targetPosition,
    unlocked: true,
    visible: true,
    active: true,
    ...options,
  };
}

/**
 * Create an item pickup
 */
export function createItemPickup(
  id: string,
  position: { x: number; y: number },
  category: ItemCategory,
  itemId: number,
  quantity: number = 1,
  options?: Partial<ItemInteractable>
): ItemInteractable {
  return {
    id,
    type: 'item',
    position,
    category,
    itemId,
    itemQuantity: quantity,
    visible: true,
    active: true,
    consumeOnUse: true,
    ...options,
  };
}

/**
 * Create a door/exit
 */
export function createDoor(
  id: string,
  position: { x: number; y: number },
  targetMapId: string,
  targetPosition: { x: number; y: number },
  options?: Partial<DoorInteractable>
): DoorInteractable {
  return {
    id,
    type: 'door',
    position,
    targetMapId,
    targetPosition,
    visible: true,
    active: true,
    transitionType: 'fade',
    ...options,
  };
}

/**
 * Create a sign
 */
export function createSign(
  id: string,
  position: { x: number; y: number },
  dialogId: string,
  options?: Partial<SignInteractable>
): SignInteractable {
  return {
    id,
    type: 'sign',
    position,
    dialogId,
    visible: true,
    active: true,
    ...options,
  };
}

// ============================================================================
// Interactable Registry
// ============================================================================

/**
 * Registry for managing interactables in a map
 */
export class InteractableRegistry {
  private interactables: Map<string, Interactable> = new Map();
  private positionIndex: Map<string, string> = new Map(); // "x,y" -> id

  /**
   * Register an interactable
   */
  register(interactable: Interactable): void {
    this.interactables.set(interactable.id, interactable);
    const posKey = `${interactable.position.x},${interactable.position.y}`;
    this.positionIndex.set(posKey, interactable.id);
  }

  /**
   * Unregister an interactable
   */
  unregister(id: string): boolean {
    const interactable = this.interactables.get(id);
    if (!interactable) return false;

    const posKey = `${interactable.position.x},${interactable.position.y}`;
    this.positionIndex.delete(posKey);
    this.interactables.delete(id);
    return true;
  }

  /**
   * Get interactable by ID
   */
  get(id: string): Interactable | undefined {
    return this.interactables.get(id);
  }

  /**
   * Get interactable at position
   */
  getAtPosition(x: number, y: number): Interactable | undefined {
    const posKey = `${x},${y}`;
    const id = this.positionIndex.get(posKey);
    return id ? this.interactables.get(id) : undefined;
  }

  /**
   * Get all interactables of a specific type
   */
  getByType<T extends Interactable>(type: InteractableType): T[] {
    const results: T[] = [];
    this.interactables.forEach(interactable => {
      if (interactable.type === type) {
        results.push(interactable as T);
      }
    });
    return results;
  }

  /**
   * Get all NPCs
   */
  getNPCs(): NPCInteractable[] {
    return this.getByType<NPCInteractable>('npc');
  }

  /**
   * Get all active interactables
   */
  getActive(): Interactable[] {
    const results: Interactable[] = [];
    this.interactables.forEach(interactable => {
      if (interactable.active !== false) {
        results.push(interactable);
      }
    });
    return results;
  }

  /**
   * Update interactable position
   */
  updatePosition(id: string, newPosition: { x: number; y: number }): boolean {
    const interactable = this.interactables.get(id);
    if (!interactable) return false;

    // Remove old position index
    const oldPosKey = `${interactable.position.x},${interactable.position.y}`;
    this.positionIndex.delete(oldPosKey);

    // Update position
    interactable.position = newPosition;

    // Add new position index
    const newPosKey = `${newPosition.x},${newPosition.y}`;
    this.positionIndex.set(newPosKey, id);

    return true;
  }

  /**
   * Check if position has an interactable
   */
  hasAtPosition(x: number, y: number): boolean {
    const posKey = `${x},${y}`;
    return this.positionIndex.has(posKey);
  }

  /**
   * Clear all interactables
   */
  clear(): void {
    this.interactables.clear();
    this.positionIndex.clear();
  }

  /**
   * Get count of registered interactables
   */
  get size(): number {
    return this.interactables.size;
  }

  /**
   * Iterate over all interactables
   */
  forEach(callback: (interactable: Interactable, id: string) => void): void {
    this.interactables.forEach((interactable, id) => callback(interactable, id));
  }

  /**
   * Get all interactables as array
   */
  getAll(): Interactable[] {
    return Array.from(this.interactables.values());
  }
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Check if interactable can be interacted with
 */
export function canInteract(
  interactable: Interactable,
  storyFlags?: Set<string>
): boolean {
  // Check if active
  if (interactable.active === false) {
    return false;
  }

  // Check if visible
  if (interactable.visible === false) {
    return false;
  }

  // Check required story flag
  if (interactable.requiredFlag && storyFlags) {
    if (!storyFlags.has(interactable.requiredFlag)) {
      return false;
    }
  }

  // Check jack-in unlock status
  if (interactable.type === 'jack_in') {
    const jackIn = interactable as JackInInteractable;
    if (!jackIn.unlocked) {
      return false;
    }
  }

  // Check door lock status
  if (interactable.type === 'door') {
    const door = interactable as DoorInteractable;
    if (door.locked) {
      return false;
    }
  }

  return true;
}

/**
 * Get interaction result type
 */
export type InteractionResult =
  | { type: 'dialog'; dialogId: string }
  | { type: 'transition'; targetMapId: string; targetPosition: { x: number; y: number }; targetFacing?: FacingDirection }
  | { type: 'item'; category: ItemCategory; itemId: number; quantity: number; zennyAmount?: number }
  | { type: 'shop'; shopInventory: ShopItem[] }
  | { type: 'jack_in'; targetMapId: string; targetPosition: { x: number; y: number } }
  | { type: 'none' };

/**
 * Get the result of interacting with an interactable
 */
export function getInteractionResult(interactable: Interactable): InteractionResult {
  switch (interactable.type) {
    case 'npc': {
      const npc = interactable as NPCInteractable;
      if (npc.isShop && npc.shopInventory) {
        return { type: 'shop', shopInventory: npc.shopInventory };
      }
      if (npc.dialogId) {
        return { type: 'dialog', dialogId: npc.dialogId };
      }
      return { type: 'none' };
    }

    case 'sign':
    case 'terminal': {
      const sign = interactable as SignInteractable;
      if (sign.dialogId) {
        return { type: 'dialog', dialogId: sign.dialogId };
      }
      return { type: 'none' };
    }

    case 'jack_in': {
      const jackIn = interactable as JackInInteractable;
      return {
        type: 'jack_in',
        targetMapId: jackIn.targetMapId,
        targetPosition: jackIn.targetPosition,
      };
    }

    case 'door': {
      const door = interactable as DoorInteractable;
      return {
        type: 'transition',
        targetMapId: door.targetMapId,
        targetPosition: door.targetPosition,
        targetFacing: door.targetFacing,
      };
    }

    case 'item': {
      const item = interactable as ItemInteractable;
      return {
        type: 'item',
        category: item.category,
        itemId: item.itemId,
        quantity: item.itemQuantity,
        zennyAmount: item.zennyAmount,
      };
    }

    case 'chest': {
      // Chests typically contain items, trigger dialog first
      if (interactable.dialogId) {
        return { type: 'dialog', dialogId: interactable.dialogId };
      }
      return { type: 'none' };
    }

    default:
      return { type: 'none' };
  }
}
