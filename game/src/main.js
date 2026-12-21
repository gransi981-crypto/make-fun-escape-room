// Module 7: The Orbital Greenhouse — game wiring.
// Mouse: hover names a thing, click uses it; select an inventory item first
// to use it on a thing. Keyboard: arrows cycle the room's hotspots, Enter
// activates, digits feed the keypad, Esc steps back, H asks for a hint.

import { drawRoom, HOTSPOTS } from './art.js';
import {
  freshState, applyShotPreset, nextObjective, HINTS,
  DIAL_CODE, KEYPAD_CODE, ITEMS, PLANTS,
} from './state.js';
import {
  renderInventory, renderPips, say, formatTime,
  buildDialPanel, buildKeypadPanel, buildWinPanel,
} from './ui.js';
import { sfx, startAmbient, setSoundEnabled, soundEnabled } from './audio.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const tooltip = document.getElementById('tooltip');
const overlay = document.getElementById('overlay');
const messageEl = document.getElementById('message');
const slotsEl = document.getElementById('slots');
const timerEl = document.getElementById('timer');
const hintBtn = document.getElementById('hintbtn');

let s = freshState();
let hoverId = null;
let focusIndex = -1;          // keyboard hotspot focus
let openPanel = null;         // { kind: 'dial'|'keypad'|'win', api }
let dialEntered = [];
let keypadEntered = '';
let lastActionAt = performance.now();
let hintLevel = 0;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

function refresh() {
  renderInventory(slotsEl, s, selectItem);
  renderPips(s);
}
function tell(text) { say(messageEl, text); }
function act() { s.moves++; lastActionAt = performance.now(); hintLevel = 0; }

function give(item) {
  if (!s.inventory.includes(item)) s.inventory.push(item);
  sfx.pickup();
}
function take(item) {
  s.inventory = s.inventory.filter((i) => i !== item);
  if (s.selected === item) s.selected = null;
}

function selectItem(id) {
  startAmbient();
  if (s.selected === id) {
    s.selected = null;
    tell(`${ITEMS[id].name} put away.`);
  } else {
    s.selected = id;
    sfx.click();
    tell(`${ITEMS[id].name} selected. ${ITEMS[id].blurb} Now click where it belongs.`);
  }
  refresh();
}

// ---------- overlays ----------
function showPanel(kind, api) {
  overlay.innerHTML = '';
  overlay.appendChild(api.panel);
  overlay.hidden = false;
  openPanel = { kind, api };
}
function closePanel() {
  overlay.hidden = true;
  overlay.innerHTML = '';
  openPanel = null;
  canvas.focus();
}

function openDial() {
  dialEntered = [];
  const api = buildDialPanel({
    onTick: () => sfx.dialTick(),
    onClose: closePanel,
    onSet: (value) => {
      act();
      dialEntered.push(value);
      sfx.dialSet();
      api.setReadout(dialEntered);
      if (dialEntered.length < 3) {
        tell(`Dial set to ${value}. ${3 - dialEntered.length} number${dialEntered.length === 2 ? '' : 's'} to go.`);
        return;
      }
      if (dialEntered.every((n, i) => n === DIAL_CODE[i])) {
        s.cryoOpen = true;
        give('fuse'); give('keycard');
        sfx.unlock();
        closePanel();
        tell('CLUNK. The cryo-locker sighs open in a cloud of frost — Lock 2 is yours. ' +
             'Inside: a power fuse and Dr. Vane\'s keycard. Both are in your inventory.');
        refresh();
      } else {
        sfx.error();
        api.shake();
        dialEntered = [];
        api.setReadout(dialEntered);
        tell('The dial spins back to zero with a sad clunk. Wrong drift — the star chart behind the shutter has the order.');
      }
    },
  });
  api.setReadout(dialEntered);
  showPanel('dial', api);
}

function openKeypad() {
  keypadEntered = '';
  const api = buildKeypadPanel({
    onBeep: () => sfx.keyBeep(),
    onClose: closePanel,
    onClear: (all) => {
      keypadEntered = all ? '' : keypadEntered.slice(0, -1);
      api.setDisplay(keypadEntered);
    },
    onDigit: (digit) => {
      if (keypadEntered.length >= 4) return;
      keypadEntered += digit;
      api.setDisplay(keypadEntered);
      if (keypadEntered.length < 4) return;
      act();
      if (keypadEntered === KEYPAD_CODE) {
        s.airlockOpen = true;
        s.won = true;
        s.finishedAt = performance.now();
        sfx.unlock();
        setTimeout(() => { sfx.airlock(); sfx.win(); }, 250);
        closePanel();
        tell('9-7-4-2. The keypad chimes green, the wheel spins itself, and Lock 3 lets go. ' +
             'The airlock is OPEN — Earth is right there.');
        refresh();
        setTimeout(showWin, 900);
      } else {
        sfx.error();
        api.setDisplay(keypadEntered, true);
        api.shake();
        tell('Red buzz. Not the bloom-days in that order — tallest plant first, remember the plaque.');
        setTimeout(() => { keypadEntered = ''; api.setDisplay(''); }, 650);
      }
    },
  });
  showPanel('keypad', api);
}

function showWin() {
  const api = buildWinPanel({
    timeText: formatTime((s.finishedAt || performance.now()) - s.startedAt),
    moves: s.moves,
    hints: s.hintsUsed,
    onRestart: () => { closePanel(); restart(); },
    onClose: closePanel,
  });
  showPanel('win', api);
}

// ---------- the room's verbs ----------
const VERBS = {
  locker() {
    if (!s.lockerSearched) {
      s.lockerSearched = true;
      give('crank');
      act();
      tell('The TOOLS drawer sticks, then gives. Inside: a heavy crank handle with a square shaft. ' +
           'Taken. Something in this room winds — look for a square socket.');
    } else {
      sfx.examine();
      tell('Seed packets, suit patches, a trowel. Nothing else that winds, turns or unlocks.');
    }
  },
  shutter() {
    if (s.shutterOpen) {
      s.chartRead = true;
      sfx.examine();
      tell('The star chart: CYGNUS RELAY, locker drift 3 · 1 · 4. Painted by someone who ' +
           'did not trust the cryo-locker\'s memory. Fair enough.');
      return;
    }
    if (s.selected === 'crank' || s.crankFitted) {
      s.crankFitted = true;
      s.shutterOpen = true;
      s.chartRead = true;
      s.selected = null;
      act();
      sfx.ratchet();
      setTimeout(() => sfx.unlock(), 650);
      tell('The crank seats with a clunk and you wind — vines snap, slats roll up, and Lock 1 opens. ' +
           'Behind the shutter, a painted star chart: CYGNUS RELAY, locker drift 3 · 1 · 4.');
    } else if (s.inventory.includes('crank')) {
      sfx.examine();
      tell('Vines have strangled the shutter slats. Beside it, a square crank socket — ' +
           'select the crank handle in your inventory, then click here.');
    } else {
      sfx.examine();
      tell('A steel shutter, strangled by vines. There is a square socket in its frame, ' +
           'and nothing in your hands that fits it. Yet.');
    }
  },
  plants() {
    sfx.examine();
    const order = [...PLANTS].sort((a, b) => b.height - a.height);
    tell('Four labels, four bloom-days: ' +
      PLANTS.map((p) => `${p.name} ${p.bloom}`).join(' · ') +
      `. The plaque says tallest first — that reads ${order.map((p) => p.bloom).join('-')}. ` +
      'A code, growing in plain sight.');
  },
  cryo() {
    if (s.cryoOpen) {
      sfx.examine();
      tell('Frost, empty shelves, and the faint smell of frozen basil. The fuse and keycard are already yours.');
      return;
    }
    sfx.click();
    if (!s.shutterOpen) {
      tell('A dial safe on the cryo-locker: three numbers, no hint on the door. ' +
           'The combination must be written down somewhere in this room…');
    } else {
      tell('The cryo-locker dial. The star chart said 3 · 1 · 4 — turn, SET, turn, SET, turn, SET.');
    }
    openDial();
  },
  airlock() {
    if (s.airlockOpen) { showWin(); return; }
    if (!s.fuseIn) {
      if (s.selected === 'fuse') {
        s.fuseIn = true;
        take('fuse');
        act();
        sfx.fuseSeat();
        tell('The fuse seats with a solid thunk and the panel wakes up: card reader blinking amber. ' +
             'One sub-lock down. Whose keycard are you carrying?');
      } else if (s.inventory.includes('fuse')) {
        sfx.examine();
        tell('The panel is dead — its fuse slot is empty and scorched. Select the power fuse, then click the airlock.');
      } else {
        sfx.examine();
        tell('Lock 3, in three parts: an empty fuse slot, a dark card reader, a keypad with no power. ' +
             'The wheel will not budge. Whatever feeds this door is locked up somewhere colder.');
      }
      refresh();
      return;
    }
    if (!s.cardSwiped) {
      if (s.selected === 'keycard') {
        s.cardSwiped = true;
        take('keycard');
        act();
        sfx.cardSwipe();
        tell('BEEP. "WELCOME, DR. VANE." The keypad lights green, waiting for four digits. ' +
             'Click the airlock to type them — the plants have been holding the code all along.');
      } else if (s.inventory.includes('keycard')) {
        sfx.examine();
        tell('The card reader blinks amber, patient as a cat. Select the keycard, then click the airlock to swipe it.');
      } else {
        sfx.examine();
        tell('Powered, but the reader wants a crew keycard before the keypad will listen.');
      }
      refresh();
      return;
    }
    sfx.click();
    tell('The keypad waits. Four digits: the bloom-days, tallest plant to shortest.');
    openKeypad();
  },
};

function activate(id) {
  if (!s.started || openPanel) return;
  startAmbient();
  VERBS[id]();
  refresh();
}

// ---------- pointer ----------
function spotAt(x, y) {
  return HOTSPOTS.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
}
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (1280 / rect.width);
  const y = (e.clientY - rect.top) * (380 / rect.height);
  const spot = spotAt(x, y);
  hoverId = spot ? spot.id : null;
  if (spot && s.started && !openPanel) {
    tooltip.hidden = false;
    tooltip.textContent = spot.label;
    tooltip.style.left = `${e.clientX - rect.left}px`;
    tooltip.style.top = `${e.clientY - rect.top}px`;
  } else {
    tooltip.hidden = true;
  }
});
canvas.addEventListener('mouseleave', () => { hoverId = null; tooltip.hidden = true; });
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (1280 / rect.width);
  const y = (e.clientY - rect.top) * (380 / rect.height);
  const spot = spotAt(x, y);
  if (spot) activate(spot.id);
});

// ---------- keyboard ----------
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && openPanel) { closePanel(); return; }
  if (openPanel?.kind === 'dial') {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') openPanel.api.turn(-1);
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') openPanel.api.turn(1);
    else if (e.key === 'Enter') openPanel.api.commit();
    else return;
    e.preventDefault();
    return;
  }
  if (openPanel?.kind === 'keypad') {
    if (/^[0-9]$/.test(e.key)) {
      sfx.keyBeep();
      overlay.querySelectorAll('.kpgrid button').forEach((b) => {
        if (b.textContent === e.key) b.click();
      });
    }
    return;
  }
  if (!s.started || openPanel) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    focusIndex = (focusIndex + 1) % HOTSPOTS.length;
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    focusIndex = (focusIndex - 1 + HOTSPOTS.length) % HOTSPOTS.length;
  } else if (e.key === 'Enter' && focusIndex >= 0) {
    activate(HOTSPOTS[focusIndex].id);
    return;
  } else if (e.key === 'h' || e.key === 'H') {
    askHint();
    return;
  } else {
    return;
  }
  hoverId = HOTSPOTS[focusIndex].id;
  tell(`${HOTSPOTS[focusIndex].label} — press Enter to use it.`);
  e.preventDefault();
});

// ---------- hints: only once the room has stalled ----------
function askHint() {
  const stalledMs = performance.now() - lastActionAt;
  if (stalledMs < 20000 && hintLevel === 0 && !shot) {
    tell('No hint yet — poke the room a little first. The greenhouse rewards the curious. ' +
         `(A hint unlocks after ${Math.ceil((20000 - stalledMs) / 1000)}s of being stuck.)`);
    return;
  }
  const ladder = HINTS[nextObjective(s)];
  const text = ladder[Math.min(hintLevel, ladder.length - 1)];
  hintLevel++;
  s.hintsUsed++;
  sfx.examine();
  tell(`💡 ${text}`);
}
hintBtn.addEventListener('click', () => { if (s.started && !openPanel) askHint(); });

document.getElementById('soundbtn').addEventListener('click', (e) => {
  setSoundEnabled(!soundEnabled());
  e.currentTarget.textContent = soundEnabled() ? '♪ On' : '♪ Off';
  if (soundEnabled()) startAmbient();
});

function restart() {
  s = freshState();
  s.started = true;
  s.startedAt = performance.now();
  lastActionAt = performance.now();
  hintLevel = 0;
  closePanel();
  document.getElementById('intro').hidden = true;
  tell('The dome hums. Three locks between you and Earth. Start with what the crew left behind.');
  refresh();
}
document.getElementById('restartbtn').addEventListener('click', restart);

document.getElementById('startbtn').addEventListener('click', () => {
  startAmbient();
  sfx.unlock();
  restart();
});

// ---------- boot (and the maker's screenshot presets) ----------
if (shot) {
  document.getElementById('intro').hidden = true;
  s = applyShotPreset(freshState(), shot);
  s.startedAt = performance.now() - (shot === 'win' ? 247000 : 96000);
  if (shot === 'start') {
    tell('Crank handle found in the tool locker. Three locks between you and Earth — the vine shutter, the cryo-locker, the airlock. That square socket by the shutter looks crank-shaped…');
  } else if (shot === 'dial') {
    tell('Lock 1 is open and the star chart reads 3 · 1 · 4. Now the cryo-locker dial — turn, SET, turn, SET.');
    openDial();
    // Pre-enter the first two numbers so the shot shows the safe mid-crack.
    openPanel.api.turn(3);
    dialEntered = [3, 1];
    openPanel.api.setReadout(dialEntered);
  } else if (shot === 'keypad') {
    tell('Fuse seated, keycard accepted — "WELCOME, DR. VANE." Four digits remain: the bloom-days, tallest first.');
    openKeypad();
    keypadEntered = '97';
    openPanel.api.setDisplay('97');
  } else if (shot === 'win') {
    s.finishedAt = performance.now();
    tell('9-7-4-2. The keypad chimes green and Lock 3 lets go. The airlock is OPEN — Earth is right there.');
  }
} else {
  tell('The dome hums. Somewhere, water drips in zero-g slow motion.');
}
refresh();
canvas.focus();

// ---------- render loop ----------
function frame(t) {
  drawRoom(ctx, s, t, openPanel ? null : hoverId);
  if (s.started && !s.won) timerEl.textContent = formatTime(t - s.startedAt);
  else if (s.won && s.finishedAt) timerEl.textContent = formatTime(s.finishedAt - s.startedAt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
