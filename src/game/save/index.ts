/**
 * Save System - Game persistence via AsyncStorage
 */

export {
  type SaveData,
  SAVE_VERSION,
  createDefaultSaveData,
  isValidSaveData,
} from "./SaveData";

export {
  SaveSystem,
  saveSystem,
  quickSave,
  quickLoad,
  hasSaveData,
} from "./SaveSystem";
