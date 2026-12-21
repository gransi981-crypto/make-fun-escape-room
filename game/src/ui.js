// Module 7: The Orbital Greenhouse — DOM chrome: inventory dock, lock pips,
// message line, and the close-up overlays (dial safe, keypad, win card).
// The room itself is canvas (art.js); everything a player reads or presses
// outside the room lives here.

import { ITEMS, locksOpen } from './state.js';

const ICONS = {
  crank: `<svg width="26" height="26" viewBox="0 0 26 26"><path d="M6 20 L14 12 L14 5" fill="none" stroke="#ffd97a" stroke-width="3.4" stroke-linecap="round"/><circle cx="6" cy="20" r="3.6" fill="#b7792e"/><rect x="11" y="2" width="7" height="7" rx="1.5" fill="#cfe8dd"/></svg>`,
  fuse: `<svg width="26" height="26" viewBox="0 0 26 26"><rect x="8" y="4" width="10" height="18" rx="3" fill="#ffd97a"/><rect x="11.5" y="7" width="3" height="12" fill="#7a5a10"/><rect x="6" y="2" width="14" height="4" rx="2" fill="#cfe8dd"/><rect x="6" y="20" width="14" height="4" rx="2" fill="#cfe8dd"/></svg>`,
  keycard: `<svg width="26" height="26" viewBox="0 0 26 26"><rect x="2" y="5" width="22" height="16" rx="3" fill="#2e7d9e"/><rect x="2" y="9" width="22" height="4" fill="#0d2c3a"/><circle cx="8" cy="17" r="2.6" fill="#aef2c8"/><rect x="13" y="15.5" width="8" height="2.4" rx="1.2" fill="#dff6ff"/></svg>`,
};

export function renderInventory(el, s, onSelect) {
  el.innerHTML = '';
  const slots = Math.max(3, s.inventory.length);
  for (let i = 0; i < slots; i++) {
    const id = s.inventory[i];
    const slot = document.createElement('div');
    if (!id) {
      slot.className = 'slot';
      slot.textContent = '· empty ·';
    } else {
      slot.className = 'slot filled' + (s.selected === id ? ' selected' : '');
      slot.innerHTML = `${ICONS[id]}<span>${ITEMS[id].name}</span>`;
      slot.title = ITEMS[id].blurb + (s.selected === id ? ' (selected — click where it belongs)' : ' (click to select)');
      slot.addEventListener('click', () => onSelect(id));
    }
    el.appendChild(slot);
  }
}

export function renderPips(s) {
  const names = ['SHUTTER', 'CRYO-LOCKER', 'AIRLOCK'];
  locksOpen(s).forEach((open, i) => {
    const pip = document.getElementById(`pip${i + 1}`);
    pip.className = 'lockpip' + (open ? ' open' : '');
    pip.textContent = `${open ? '✓' : '🔒'} LOCK ${i + 1} · ${names[i]}${open ? ' OPEN' : ''}`;
  });
}

export function say(el, text) { el.textContent = text; }

export function formatTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function panelShell(title, sub) {
  const panel = document.createElement('div');
  panel.className = 'panel';
  const h = document.createElement('h2'); h.textContent = title;
  const p = document.createElement('div'); p.className = 'sub'; p.textContent = sub;
  panel.append(h, p);
  return panel;
}

function closeButton(panel, onClose, label = 'Step back  (Esc)') {
  const btn = document.createElement('button');
  btn.className = 'closebtn'; btn.type = 'button'; btn.textContent = label;
  btn.addEventListener('click', onClose);
  panel.appendChild(btn);
  return btn;
}

// Dial safe close-up: one big brass dial, 0–9. Turn it (buttons, arrow keys,
// or click its left/right half), press SET to commit each of the 3 numbers.
export function buildDialPanel({ onSet, onClose, onTick }) {
  const panel = panelShell('🔒 LOCK 2 · CRYO-LOCKER DIAL',
    'Three numbers, in order. The star chart knows them.');
  let value = 0;
  const wrap = document.createElement('div'); wrap.id = 'dialwrap';
  const left = document.createElement('div'); left.className = 'dialside';
  const canvas = document.createElement('canvas');
  canvas.id = 'dialface'; canvas.width = 190; canvas.height = 190;
  const right = document.createElement('div'); right.className = 'dialside';
  const readout = document.createElement('div'); readout.id = 'dialreadout';
  const setBtn = document.createElement('button');
  setBtn.id = 'dialset'; setBtn.type = 'button'; setBtn.textContent = 'SET NUMBER';

  function draw() {
    const ctx = canvas.getContext('2d');
    const cx = 95, cy = 95;
    ctx.clearRect(0, 0, 190, 190);
    const face = ctx.createRadialGradient(cx - 30, cy - 30, 10, cx, cy, 92);
    face.addColorStop(0, '#3d6570'); face.addColorStop(1, '#14262e');
    ctx.fillStyle = face;
    ctx.beginPath(); ctx.arc(cx, cy, 90, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 4; ctx.stroke();
    ctx.font = '800 21px "Consolas", monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let n = 0; n < 10; n++) {
      const a = -Math.PI / 2 + n * Math.PI / 5;
      ctx.fillStyle = n === value ? '#ffd97a' : '#cfe8ff';
      ctx.fillText(String(n), cx + Math.cos(a) * 68, cy + Math.sin(a) * 68);
      ctx.strokeStyle = 'rgba(207,232,255,0.4)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52);
      ctx.lineTo(cx + Math.cos(a) * 58, cy + Math.sin(a) * 58);
      ctx.stroke();
    }
    const a = -Math.PI / 2 + value * Math.PI / 5;
    ctx.strokeStyle = '#ff7a6b'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 50, cy + Math.sin(a) * 50); ctx.stroke();
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a5a10'; ctx.font = '800 17px "Consolas", monospace';
    ctx.fillText(String(value), cx, cy + 1);
  }
  function turn(delta) {
    value = (value + delta + 10) % 10;
    onTick();
    draw();
  }
  const mkBtn = (label, delta) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label;
    b.addEventListener('click', () => turn(delta));
    return b;
  };
  left.append(mkBtn('−1', -1), mkBtn('−2', -2));
  right.append(mkBtn('+1', 1), mkBtn('+2', 2));
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    turn(e.clientX - rect.left < rect.width / 2 ? -1 : 1);
  });
  setBtn.addEventListener('click', () => onSet(value));
  wrap.append(left, canvas, right);
  panel.append(wrap, readout, setBtn);
  closeButton(panel, onClose);
  draw();
  return {
    panel,
    turn,
    commit: () => onSet(value),
    setReadout(entered) {
      const cells = [0, 1, 2].map((i) => entered[i] === undefined ? '·' : entered[i]);
      readout.textContent = cells.join(' ');
    },
    shake() {
      panel.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-9px)' },
         { transform: 'translateX(9px)' }, { transform: 'translateX(0)' }],
        { duration: 260, iterations: 2 });
    },
  };
}

// Keypad close-up for Lock 3. Four digits; the plants know them.
export function buildKeypadPanel({ onDigit, onClear, onClose, onBeep }) {
  const panel = panelShell('🔒 LOCK 3 · AIRLOCK KEYPAD',
    'Fuse seated ✓ · Keycard accepted ✓ · Four digits remain — the bloom-days, tallest first.');
  const display = document.createElement('div');
  display.id = 'kpdisplay'; display.textContent = '····';
  const grid = document.createElement('div'); grid.className = 'kpgrid';
  for (const key of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫']) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = key;
    b.addEventListener('click', () => {
      onBeep();
      if (key === 'C' || key === '⌫') onClear(key === 'C');
      else onDigit(key);
    });
    grid.appendChild(b);
  }
  panel.append(display, grid);
  closeButton(panel, onClose);
  return {
    panel,
    setDisplay(text, isError = false) {
      display.textContent = text.padEnd(4, '·');
      display.className = isError ? 'err' : '';
      display.id = 'kpdisplay';
    },
    shake() {
      panel.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-9px)' },
         { transform: 'translateX(9px)' }, { transform: 'translateX(0)' }],
        { duration: 260, iterations: 2 });
    },
  };
}

export function buildWinPanel({ timeText, moves, hints, onRestart, onClose }) {
  const panel = panelShell('🌍 YOU ESCAPED MODULE 7', '');
  panel.classList.add('win');
  const body = document.createElement('p');
  body.textContent = 'The airlock sighs shut behind you and the rescue pod ' +
    'catches your tether. Below, Earth turns blue and patient. The ' +
    'greenhouse keeps growing without you — Mira, Sola, Vesk and Orin, ' +
    'still counting their bloom-days for the next gardener.';
  const stats = document.createElement('div');
  stats.className = 'stats';
  stats.textContent = `⏱ ${timeText} · ${moves} moves · ${hints} hint${hints === 1 ? '' : 's'} used`;
  panel.append(body, stats);
  const again = document.createElement('button');
  again.className = 'closebtn'; again.type = 'button';
  again.textContent = 'Play again';
  again.addEventListener('click', onRestart);
  panel.appendChild(again);
  closeButton(panel, onClose, 'Admire the room');
  return { panel };
}
