/**
 * Story Dialogs
 * 
 * All dialog content for NPCs, story events, and interactions.
 * Organized by location and character.
 */

import {
  Dialog,
  DialogLine,
  createSimpleDialog,
  createNarration,
  createChoiceDialog,
} from '../../game/dialog/DialogSystem';

// ============================================================================
// CHARACTER PORTRAITS
// ============================================================================

export const PORTRAITS = {
  LAN: 'portrait_lan',
  MEGAMAN: 'portrait_megaman',
  DEX: 'portrait_dex',
  GUTSMAN: 'portrait_gutsman',
  MAYL: 'portrait_mayl',
  ROLL: 'portrait_roll',
  MOM: 'portrait_mom',
  DAD: 'portrait_dad',
  MS_MARI: 'portrait_ms_mari',
  MR_PROG: 'portrait_mr_prog',
} as const;

// ============================================================================
// LAN'S ROOM DIALOGS
// ============================================================================

export const LANS_ROOM_DIALOGS: Dialog[] = [
  // Computer interaction
  {
    id: 'lans_room_computer',
    lines: [
      { speaker: 'MegaMan.EXE', text: "Ready to jack in, Lan?", portrait: PORTRAITS.MEGAMAN },
    ],
  },

  // Wake up event (game start)
  {
    id: 'story_wake_up',
    lines: [
      { text: '...' },
      { text: '......' },
      { speaker: 'MegaMan.EXE', text: "Lan! Wake up, Lan!", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'MegaMan.EXE', text: "Come on, you're going to be late for school again!", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'Lan', text: "Mmm... five more minutes...", portrait: PORTRAITS.LAN },
      { speaker: 'MegaMan.EXE', text: "That's what you said 20 minutes ago!", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'MegaMan.EXE', text: "Get up already! Ms. Mari won't go easy on you this time!", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'Lan', text: "Alright, alright! I'm up!", portrait: PORTRAITS.LAN },
    ],
  },

  // MegaMan intro dialog
  {
    id: 'megaman_intro',
    lines: [
      { speaker: 'MegaMan.EXE', text: "Good morning, Lan!", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'MegaMan.EXE', text: "I'm MegaMan.EXE, your Personal Terminal Navigator!", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'MegaMan.EXE', text: "Together we can explore the Net and fight viruses!", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'Lan', text: "Yeah! Let's do this, MegaMan!", portrait: PORTRAITS.LAN },
    ],
  },
];

// ============================================================================
// LAN'S HOUSE DIALOGS
// ============================================================================

export const LANS_HOUSE_DIALOGS: Dialog[] = [
  // Mom NPC
  {
    id: 'mom_morning',
    lines: [
      { speaker: 'Mom', text: "Good morning, sweetheart!", portrait: PORTRAITS.MOM },
      { speaker: 'Mom', text: "Hurry up and eat your breakfast before school!", portrait: PORTRAITS.MOM },
      { speaker: 'Lan', text: "Thanks, Mom!", portrait: PORTRAITS.LAN },
    ],
  },

  // TV Jack-in point
  {
    id: 'tv_jackin',
    lines: [
      { speaker: 'MegaMan.EXE', text: "Want to jack into the TV's network?", portrait: PORTRAITS.MEGAMAN },
    ],
  },

  // Kitchen Jack-in point
  {
    id: 'kitchen_jackin',
    lines: [
      { speaker: 'MegaMan.EXE', text: "The kitchen appliances are connected to the home network.", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'MegaMan.EXE', text: "Want to take a look inside?", portrait: PORTRAITS.MEGAMAN },
    ],
  },
];

// ============================================================================
// ACDC TOWN DIALOGS
// ============================================================================

export const ACDC_TOWN_DIALOGS: Dialog[] = [
  // Generic townsperson 1
  {
    id: 'townsperson_1',
    lines: [
      { speaker: 'Townsperson', text: "ACDC Town is a quiet place..." },
      { speaker: 'Townsperson', text: "But lately there have been strange occurrences on the Net!" },
    ],
  },

  // Generic townsperson 2
  {
    id: 'townsperson_2',
    lines: [
      { speaker: 'Townsperson', text: "Did you hear? Someone's been spreading viruses around!" },
      { speaker: 'Townsperson', text: "Be careful when you jack in!" },
    ],
  },

  // Dex outside his house
  {
    id: 'dex_outside',
    lines: [
      { speaker: 'Dex', text: "Yo, Lan!", portrait: PORTRAITS.DEX },
      { speaker: 'Dex', text: "You think you're hot stuff with that MegaMan of yours?", portrait: PORTRAITS.DEX },
      { speaker: 'Dex', text: "My GutsMan could crush him like a bug!", portrait: PORTRAITS.DEX },
      { speaker: 'Lan', text: "Oh yeah? Wanna prove it?", portrait: PORTRAITS.LAN },
    ],
  },

  // Mayl greeting
  {
    id: 'mayl_greeting',
    lines: [
      { speaker: 'Mayl', text: "Hi, Lan!", portrait: PORTRAITS.MAYL },
      { speaker: 'Mayl', text: "How's MegaMan doing today?", portrait: PORTRAITS.MAYL },
      { speaker: 'Lan', text: "He's great! Ready for anything!", portrait: PORTRAITS.LAN },
      { speaker: 'Mayl', text: "Roll says hi too!", portrait: PORTRAITS.MAYL },
    ],
  },
];

// ============================================================================
// SCHOOL DIALOGS
// ============================================================================

export const SCHOOL_DIALOGS: Dialog[] = [
  // Ms. Mari (teacher)
  {
    id: 'ms_mari_class',
    lines: [
      { speaker: 'Ms. Mari', text: "Good morning, class!", portrait: PORTRAITS.MS_MARI },
      { speaker: 'Ms. Mari', text: "Today we'll be learning about the history of the Net.", portrait: PORTRAITS.MS_MARI },
      { speaker: 'Ms. Mari', text: "Pay attention - this will be on the test!", portrait: PORTRAITS.MS_MARI },
    ],
  },

  // School computer jack-in
  {
    id: 'school_computer_jackin',
    lines: [
      { speaker: 'MegaMan.EXE', text: "This is the school's computer network.", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'MegaMan.EXE', text: "We should be careful - there might be security programs.", portrait: PORTRAITS.MEGAMAN },
    ],
  },

  // Classmate dialog
  {
    id: 'classmate_1',
    lines: [
      { speaker: 'Student', text: "Dex keeps bragging about how strong his GutsMan is." },
      { speaker: 'Student', text: "I bet MegaMan could take him!" },
    ],
  },
];

// ============================================================================
// CYBERWORLD DIALOGS
// ============================================================================

export const CYBERWORLD_DIALOGS: Dialog[] = [
  // Mr. Prog (friendly program NPC)
  {
    id: 'mr_prog_greeting',
    lines: [
      { speaker: 'Mr. Prog', text: "Beep boop! Welcome to the Net!", portrait: PORTRAITS.MR_PROG },
      { speaker: 'Mr. Prog', text: "I'm a maintenance program.", portrait: PORTRAITS.MR_PROG },
      { speaker: 'Mr. Prog', text: "Watch out for viruses around here!", portrait: PORTRAITS.MR_PROG },
    ],
  },

  // Mr. Prog shop
  {
    id: 'mr_prog_shop',
    lines: [
      { speaker: 'Mr. Prog', text: "Beep! I have items for sale!", portrait: PORTRAITS.MR_PROG },
      { speaker: 'Mr. Prog', text: "Would you like to see my wares?", portrait: PORTRAITS.MR_PROG },
    ],
  },

  // Mystery Data found
  {
    id: 'mystery_data_found',
    lines: [
      { speaker: 'MegaMan.EXE', text: "Lan! There's Mystery Data here!", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'Lan', text: "Nice find! Let's see what's inside!", portrait: PORTRAITS.LAN },
    ],
  },

  // Before boss fight
  {
    id: 'boss_warning',
    lines: [
      { speaker: 'MegaMan.EXE', text: "Lan, I'm detecting a powerful virus ahead...", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'MegaMan.EXE', text: "This isn't like the others. Be careful!", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'Lan', text: "Don't worry, MegaMan. We've got this!", portrait: PORTRAITS.LAN },
    ],
  },

  // GutsMan encounter (rival battle)
  {
    id: 'gutsman_encounter',
    lines: [
      { speaker: '???', text: "Hey! Who's there?!" },
      { speaker: 'GutsMan.EXE', text: "GutsMan here! Ready to smash!", portrait: PORTRAITS.GUTSMAN },
      { speaker: 'MegaMan.EXE', text: "GutsMan?! What are you doing here?", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'Dex', text: "Hah! Looks like we found you, Lan!", portrait: PORTRAITS.DEX },
      { speaker: 'Dex', text: "Time for that NetBattle I promised!", portrait: PORTRAITS.DEX },
      { speaker: 'Lan', text: "You're on, Dex!", portrait: PORTRAITS.LAN },
    ],
  },

  // After defeating GutsMan
  {
    id: 'gutsman_defeated',
    lines: [
      { speaker: 'GutsMan.EXE', text: "Guts... GutsMan... lost...", portrait: PORTRAITS.GUTSMAN },
      { speaker: 'Dex', text: "No way! GutsMan!!", portrait: PORTRAITS.DEX },
      { speaker: 'MegaMan.EXE', text: "Good battle, GutsMan!", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'Dex', text: "Grr... I'll get you next time, Lan!", portrait: PORTRAITS.DEX },
      { speaker: 'Lan', text: "Looking forward to it!", portrait: PORTRAITS.LAN },
    ],
  },
];

// ============================================================================
// BATTLE DIALOGS
// ============================================================================

export const BATTLE_DIALOGS: Dialog[] = [
  // Battle start
  {
    id: 'battle_virus_start',
    lines: [
      { text: "Virus Alert!" },
      { speaker: 'MegaMan.EXE', text: "Here they come, Lan!", portrait: PORTRAITS.MEGAMAN },
    ],
  },

  // Victory
  {
    id: 'battle_victory',
    lines: [
      { speaker: 'MegaMan.EXE', text: "Viruses deleted!", portrait: PORTRAITS.MEGAMAN },
    ],
  },

  // Defeat
  {
    id: 'battle_defeat',
    lines: [
      { speaker: 'MegaMan.EXE', text: "Lan... I couldn't...", portrait: PORTRAITS.MEGAMAN },
      { text: "MegaMan was logged out..." },
    ],
  },

  // Chip selection
  {
    id: 'chip_select_tutorial',
    lines: [
      { speaker: 'MegaMan.EXE', text: "Select Battle Chips to use in combat!", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'MegaMan.EXE', text: "Chips with the same letter code can be used together!", portrait: PORTRAITS.MEGAMAN },
    ],
  },
];

// ============================================================================
// TUTORIAL DIALOGS
// ============================================================================

export const TUTORIAL_DIALOGS: Dialog[] = [
  // Movement tutorial
  {
    id: 'tutorial_movement',
    lines: [
      { speaker: 'MegaMan.EXE', text: "Use the D-Pad to move around!", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'MegaMan.EXE', text: "Press A to interact with objects and people.", portrait: PORTRAITS.MEGAMAN },
    ],
  },

  // Jack-in tutorial
  {
    id: 'tutorial_jackin',
    lines: [
      { speaker: 'MegaMan.EXE', text: "See that jack-in port?", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'MegaMan.EXE', text: "Stand on it and press A to jack me in!", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'Lan', text: "Jack in! MegaMan.EXE, Execute!", portrait: PORTRAITS.LAN },
    ],
  },

  // Battle tutorial
  {
    id: 'tutorial_battle',
    lines: [
      { speaker: 'MegaMan.EXE', text: "In battle, move with the D-Pad to dodge attacks!", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'MegaMan.EXE', text: "Press B to fire the Buster, or use chips for special attacks!", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'MegaMan.EXE', text: "Charge the Buster by holding B for a powerful shot!", portrait: PORTRAITS.MEGAMAN },
    ],
  },

  // Folder tutorial
  {
    id: 'tutorial_folder',
    lines: [
      { speaker: 'MegaMan.EXE', text: "Your Chip Folder holds the chips you can use in battle.", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'MegaMan.EXE', text: "Build a good folder with chips that work well together!", portrait: PORTRAITS.MEGAMAN },
      { speaker: 'MegaMan.EXE', text: "Remember: same code chips can be selected together!", portrait: PORTRAITS.MEGAMAN },
    ],
  },
];

// ============================================================================
// ALL DIALOGS COMBINED
// ============================================================================

export const ALL_DIALOGS: Dialog[] = [
  ...LANS_ROOM_DIALOGS,
  ...LANS_HOUSE_DIALOGS,
  ...ACDC_TOWN_DIALOGS,
  ...SCHOOL_DIALOGS,
  ...CYBERWORLD_DIALOGS,
  ...BATTLE_DIALOGS,
  ...TUTORIAL_DIALOGS,
];

// ============================================================================
// DIALOG LOOKUP
// ============================================================================

export const DIALOG_LOOKUP: Record<string, Dialog> = Object.fromEntries(
  ALL_DIALOGS.map(dialog => [dialog.id, dialog])
);

export function getDialog(id: string): Dialog | undefined {
  return DIALOG_LOOKUP[id];
}
