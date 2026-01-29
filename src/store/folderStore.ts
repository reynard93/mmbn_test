import { create } from 'zustand';
import { Chip, ChipInstance, ChipCode } from '@/types/chip';
import { ALL_CHIPS, getChipById } from '@/data/chips';

const MAX_FOLDER_SIZE = 30;
const MAX_DUPLICATES = 4;

interface FolderStore {
  // Player's chip library (all owned chips)
  library: Map<number, number>; // chipId -> count owned
  
  // Active folder (30 chips max)
  folder: ChipInstance[];
  
  // UI state
  selectedChipId: number | null;
  
  // Actions
  addChipToFolder: (chipId: number, code: ChipCode) => boolean;
  removeChipFromFolder: (index: number) => void;
  swapChips: (indexA: number, indexB: number) => void;
  setSelectedChip: (chipId: number | null) => void;
  
  // Queries
  canAddChip: (chipId: number) => boolean;
  getFolderCount: () => number;
  getChipInFolderCount: (chipId: number) => number;
  getLibraryChipCount: (chipId: number) => number;
  
  // Initialize with starter chips
  initializeStarterFolder: () => void;
}

export const useFolderStore = create<FolderStore>((set, get) => ({
  library: new Map(),
  folder: [],
  selectedChipId: null,
  
  addChipToFolder: (chipId: number, code: ChipCode) => {
    const state = get();
    
    // Check if folder is full
    if (state.folder.length >= MAX_FOLDER_SIZE) {
      return false;
    }
    
    // Check duplicate limit
    const currentCount = state.getChipInFolderCount(chipId);
    if (currentCount >= MAX_DUPLICATES) {
      return false;
    }
    
    // Check if we own the chip
    const ownedCount = state.library.get(chipId) ?? 0;
    if (ownedCount <= currentCount) {
      return false;
    }
    
    const chip = getChipById(chipId);
    if (!chip) return false;
    
    // Verify code is valid for this chip
    if (!chip.codes.includes(code)) {
      return false;
    }
    
    const instance: ChipInstance = {
      chip,
      code,
    };
    
    set({ folder: [...state.folder, instance] });
    return true;
  },
  
  removeChipFromFolder: (index: number) => {
    const state = get();
    if (index < 0 || index >= state.folder.length) return;
    
    const newFolder = [...state.folder];
    newFolder.splice(index, 1);
    set({ folder: newFolder });
  },
  
  swapChips: (indexA: number, indexB: number) => {
    const state = get();
    if (
      indexA < 0 || indexA >= state.folder.length ||
      indexB < 0 || indexB >= state.folder.length
    ) return;
    
    const newFolder = [...state.folder];
    const temp = newFolder[indexA]!;
    newFolder[indexA] = newFolder[indexB]!;
    newFolder[indexB] = temp;
    set({ folder: newFolder });
  },
  
  setSelectedChip: (chipId: number | null) => {
    set({ selectedChipId: chipId });
  },
  
  canAddChip: (chipId: number) => {
    const state = get();
    
    if (state.folder.length >= MAX_FOLDER_SIZE) return false;
    
    const currentCount = state.getChipInFolderCount(chipId);
    if (currentCount >= MAX_DUPLICATES) return false;
    
    const ownedCount = state.library.get(chipId) ?? 0;
    if (ownedCount <= currentCount) return false;
    
    return true;
  },
  
  getFolderCount: () => get().folder.length,
  
  getChipInFolderCount: (chipId: number) => {
    return get().folder.filter(ci => ci.chip.id === chipId).length;
  },
  
  getLibraryChipCount: (chipId: number) => {
    return get().library.get(chipId) ?? 0;
  },
  
  initializeStarterFolder: () => {
    // Give player starter chips
    const starterLibrary = new Map<number, number>();
    
    // Add 4 copies of basic chips
    starterLibrary.set(1, 4);   // Cannon
    starterLibrary.set(2, 4);   // HiCannon
    starterLibrary.set(4, 4);   // Shotgun
    starterLibrary.set(10, 4);  // Sword
    starterLibrary.set(11, 4);  // WideSword
    starterLibrary.set(17, 4);  // Recov10
    starterLibrary.set(18, 4);  // Recov30
    starterLibrary.set(21, 2);  // Escape
    starterLibrary.set(22, 2);  // Atk+10
    starterLibrary.set(28, 2);  // Invis
    starterLibrary.set(29, 2);  // Barrier
    
    // Create starter folder
    const starterFolder: ChipInstance[] = [];
    
    const addToFolder = (chipId: number, code: ChipCode) => {
      const chip = getChipById(chipId);
      if (chip) {
        starterFolder.push({ chip, code });
      }
    };
    
    // Add starter chips to folder
    addToFolder(1, 'A');  // Cannon A
    addToFolder(1, 'B');  // Cannon B
    addToFolder(1, 'C');  // Cannon C
    addToFolder(2, 'F');  // HiCannon F
    addToFolder(4, 'K');  // Shotgun K
    addToFolder(10, 'S'); // Sword S
    addToFolder(10, 'T'); // Sword T
    addToFolder(11, 'L'); // WideSword L
    addToFolder(17, 'A'); // Recov10 A
    addToFolder(17, 'B'); // Recov10 B
    addToFolder(18, 'M'); // Recov30 M
    addToFolder(21, 'F'); // Escape F
    addToFolder(22, '*'); // Atk+10 *
    addToFolder(28, 'S'); // Invis S
    addToFolder(29, 'V'); // Barrier V
    
    set({ library: starterLibrary, folder: starterFolder });
  },
}));

// Selector hooks for performance
export const useFolderChips = () => useFolderStore(state => state.folder);
export const useLibrary = () => useFolderStore(state => state.library);
export const useSelectedChip = () => useFolderStore(state => state.selectedChipId);
