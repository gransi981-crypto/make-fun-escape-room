// Module 7: The Orbital Greenhouse — puzzle state and the three-lock chain.
//
// The chain, in the order the room teaches it:
//   1. The tool locker holds a crank handle. The vine shutter (Lock 1) has a
//      square crank socket: fit the crank, wind the shutter up, and the star
//      chart painted behind it reads out a three-number drift.
//   2. The cryo-locker (Lock 2) opens on its dial safe with that drift.
//      Inside: a power fuse and the botanist's keycard.
//   3. The airlock (Lock 3) needs all three: fuse in the dead panel, keycard
//      in the reader, then the keypad code — the plants' bloom-days, tallest
//      to shortest, hidden in plain sight on their labels all along.

export const DIAL_CODE = [3, 1, 4];   // the star chart's drift, Lock 2
export const KEYPAD_CODE = '9742';    // bloom-days tallest→shortest, Lock 3

// The four bench plants, left to right. `height` is their rank on the bench
// (4 = tallest); `bloom` is the big digit on each label. Reading the labels
// tallest first spells the keypad code — see KEYPAD_CODE.
export const PLANTS = [
  { name: 'MIRA FERN',   bloom: 4, height: 3, hue: '#3fae5a', flower: '#ffb3d9' },
  { name: 'SOLA VINE',   bloom: 9, height: 4, hue: '#57c46a', flower: '#ffd97a' },
  { name: 'VESK MOSS',   bloom: 2, height: 1, hue: '#2e8b6e', flower: '#a8e6ff' },
  { name: 'ORIN BLOOM',  bloom: 7, height: 2, hue: '#46b878', flower: '#ff9d7a' },
];

export const ITEMS = {
  crank:   { name: 'Crank handle', blurb: 'A heavy square-shaft crank. Something in here winds.' },
  fuse:    { name: 'Power fuse',   blurb: 'A fat ceramic fuse, still cold from the cryo-locker.' },
  keycard: { name: 'Keycard',      blurb: 'DR. ILSE VANE — BOTANY. The stripe is scratched but readable.' },
};

export function freshState() {
  return {
    started: false,
    won: false,
    lockerSearched: false,   // tool locker opened, crank taken
    crankFitted: false,      // crank seated in the shutter socket
    shutterOpen: false,      // Lock 1 done — star chart visible
    chartRead: false,
    cryoOpen: false,         // Lock 2 done — fuse + keycard taken
    fuseIn: false,           // fuse seated in the airlock panel
    cardSwiped: false,       // keycard accepted by the reader
    airlockOpen: false,      // Lock 3 done
    inventory: [],           // item ids, in pickup order
    selected: null,          // selected inventory item id
    moves: 0,
    hintsUsed: 0,
    startedAt: 0,
    finishedAt: 0,
  };
}

// Which lock pips in the HUD read as open.
export function locksOpen(s) {
  return [s.shutterOpen, s.cryoOpen, s.airlockOpen];
}

// The next thing the player should be nudged toward. Hints walk this ladder,
// so a hint is always about the lock the player is actually stuck on.
export function nextObjective(s) {
  if (s.won) return 'done';
  if (!s.lockerSearched) return 'find-crank';
  if (!s.shutterOpen) return 'open-shutter';
  if (!s.cryoOpen) return 'open-cryo';
  if (!s.fuseIn) return 'fit-fuse';
  if (!s.cardSwiped) return 'swipe-card';
  if (!s.airlockOpen) return 'keypad-code';
  return 'step-through';
}

export const HINTS = {
  'find-crank': [
    'The airlock is dead and locked. Start with what the crew left behind — check the tool locker on the left.',
    'Click the tool locker. There is a crank handle inside, and something in this room winds.',
  ],
  'open-shutter': [
    'That vine shutter has a square socket beside it, exactly crank-shaped. Select the crank, then click the shutter.',
    'Select the crank handle in your inventory, then click the vine shutter to wind it up. Lock 1 is behind the vines.',
  ],
  'open-cryo': [
    'The star chart behind the shutter lists a three-number drift. The cryo-locker has a dial safe…',
    'Click the cryo-locker and turn its dial to 3, then 1, then 4, pressing SET after each number.',
  ],
  'fit-fuse': [
    'The airlock panel is dead because its fuse is missing. You are carrying a fresh one.',
    'Select the power fuse, then click the airlock door to seat it in the panel.',
  ],
  'swipe-card': [
    'The panel has power now, and its card reader is blinking. Whose card are you carrying?',
    'Select the keycard, then click the airlock door to swipe it.',
  ],
  'keypad-code': [
    'The keypad wants four digits. The plaque over the plant bench has been telling you where they grow.',
    'Read the bloom-day on each plant label, tallest plant first: 9, 7, 4, 2. Click the airlock and type it in.',
  ],
  'step-through': ['The airlock is open. Click it and go home.'],
  'done': ['You are already out. Earth looks lovely from here.'],
};

// Preset states for the maker's screenshots (?shot=...). These drive the
// game's own state machine to a real mid-game moment; nothing is faked in
// the render, the room simply is at that point in the chain.
export function applyShotPreset(s, shot) {
  s.started = true;
  if (shot === 'start') {
    // The cover moment: crank just found in the tool locker, all three
    // locks still shut, the whole room and its clue on show.
    s.lockerSearched = true;
    s.inventory = ['crank'];
    return s;
  }
  // Every later shot has wound the shutter up (Lock 1 open).
  s.lockerSearched = true;
  s.crankFitted = true;
  s.shutterOpen = true;
  s.chartRead = true;
  s.inventory = ['crank'];
  if (shot === 'dial') return s;
  // Keypad and win shots have also cracked the cryo-locker (Lock 2 open).
  s.cryoOpen = true;
  s.inventory = ['crank', 'fuse', 'keycard'];
  if (shot === 'keypad') {
    s.fuseIn = true;
    s.cardSwiped = true;
    s.inventory = ['crank'];
    s.selected = null;
    return s;
  }
  if (shot === 'win') {
    s.fuseIn = true;
    s.cardSwiped = true;
    s.airlockOpen = true;
    s.won = true;
    s.inventory = ['crank'];
    s.moves = 14;
    return s;
  }
  return s;
}
