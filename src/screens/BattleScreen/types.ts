/**
 * Boss battle phases for dialog and flow control
 */
export type BossBattlePhase =
  | "pre_battle"   // Showing pre-battle dialog
  | "fighting"     // Battle in progress
  | "phase_dialog" // Showing phase transition dialog
  | "victory"      // Showing victory dialog
  | "rewards"      // Showing rewards
  | "defeat";      // Showing defeat screen
