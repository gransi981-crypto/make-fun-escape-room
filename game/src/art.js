// Module 7: The Orbital Greenhouse — the room, painted fresh on one canvas.
// One wide frame: glass dome and Earth overhead, tool locker, vine shutter
// (Lock 1), the labelled plant bench, cryo-locker dial safe (Lock 2) and
// the airlock door (Lock 3). Every lock carries a name plate so the room
// reads at a glance, and the clue plaque hangs over the plants in plain sight.

import { PLANTS } from './state.js';

export const W = 1280;
export const H = 380;

// Clickable regions, in canvas coordinates. main.js hit-tests these.
export const HOTSPOTS = [
  { id: 'locker',  x: 34,   y: 112, w: 146, h: 224, label: 'Tool locker' },
  { id: 'shutter', x: 202,  y: 70,  w: 252, h: 266, label: 'Vine shutter · Lock 1' },
  { id: 'plants',  x: 472,  y: 92,  w: 348, h: 244, label: 'Plant bench — read the labels' },
  { id: 'cryo',    x: 836,  y: 104, w: 150, h: 232, label: 'Cryo-locker · Lock 2 (dial safe)' },
  { id: 'airlock', x: 1006, y: 56,  w: 250, h: 280, label: 'Airlock · Lock 3 (fuse · card · keypad)' },
];

// Deterministic starfield: same sky every run, only the twinkle moves.
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const rand = seeded(20261221);
const STARS = Array.from({ length: 170 }, () => ({
  x: rand() * W, y: rand() * 250, r: 0.6 + rand() * 1.7, p: rand() * Math.PI * 2,
}));
const SPORES = Array.from({ length: 26 }, () => ({
  x: 430 + rand() * 460, y: 120 + rand() * 200, r: 1 + rand() * 2.2, p: rand() * Math.PI * 2,
}));

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function plate(ctx, cx, y, text, accent) {
  ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
  const w = ctx.measureText(text).width + 22;
  rr(ctx, cx - w / 2, y, w, 22, 11);
  ctx.fillStyle = 'rgba(4,20,18,0.88)'; ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = '#eafff2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, y + 11.5);
}

function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, '#020610'); sky.addColorStop(0.55, '#07182b'); sky.addColorStop(1, '#0b2a33');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  for (const s of STARS) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.001 + s.p));
    ctx.globalAlpha = a; ctx.fillStyle = '#dff2ff';
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Earth, huge and close, shouldering into the dome's top-left glass.
  const ex = 128, ey = -58, er = 150;
  const earth = ctx.createRadialGradient(ex - 45, ey + 30, 20, ex, ey, er);
  earth.addColorStop(0, '#9fdcff'); earth.addColorStop(0.45, '#3d8fd1');
  earth.addColorStop(0.8, '#1c4f8a'); earth.addColorStop(1, '#0d2c52');
  ctx.fillStyle = earth;
  ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = 'rgba(74,190,120,0.85)';
  for (const [cx, cy, rx, ry] of [[70, 30, 52, 26], [150, 62, 40, 20], [96, 84, 30, 15], [185, 18, 26, 14]]) {
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [cx, cy, rx] of [[60, 52, 44], [140, 40, 52], [110, 96, 38], [200, 70, 30]]) {
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, 7, -0.15, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(140,220,255,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(ex, ey, er + 2, 0.15, Math.PI * 0.85); ctx.stroke();
  // Dome ribs and glass sheen.
  ctx.strokeStyle = 'rgba(120,200,190,0.35)'; ctx.lineWidth = 5;
  for (const x of [90, 330, 570, 810, 1050, 1240]) {
    ctx.beginPath(); ctx.moveTo(x, 336); ctx.quadraticCurveTo(x + (640 - x) * 0.12, 60, 640 + (x - 640) * 0.55, -30); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(120,200,190,0.22)'; ctx.lineWidth = 3;
  for (const y of [44, 104]) { ctx.beginPath(); ctx.moveTo(0, y + 26); ctx.quadraticCurveTo(640, y - 44, W, y + 26); ctx.stroke(); }
  const sheen = ctx.createLinearGradient(0, 0, W, 200);
  sheen.addColorStop(0, 'rgba(180,240,255,0.10)'); sheen.addColorStop(0.4, 'rgba(180,240,255,0)');
  ctx.fillStyle = sheen; ctx.fillRect(0, 0, W, 220);
}

function drawFloor(ctx) {
  const floor = ctx.createLinearGradient(0, 330, 0, H);
  floor.addColorStop(0, '#12333a'); floor.addColorStop(1, '#07161c');
  ctx.fillStyle = floor; ctx.fillRect(0, 330, W, H - 330);
  ctx.strokeStyle = 'rgba(90,180,170,0.25)'; ctx.lineWidth = 1.5;
  for (let x = 40; x < W; x += 92) { ctx.beginPath(); ctx.moveTo(x, 332); ctx.lineTo(x - 26, H); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 332); ctx.lineTo(W, 332);
  ctx.strokeStyle = 'rgba(140,240,200,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  // Grow-light strip washing the bench.
  const glow = ctx.createRadialGradient(646, 300, 40, 646, 300, 330);
  glow.addColorStop(0, 'rgba(255,120,200,0.20)'); glow.addColorStop(1, 'rgba(255,120,200,0)');
  ctx.fillStyle = glow; ctx.fillRect(300, 60, 700, 320);
}

function drawToolLocker(ctx, s) {
  const x = 44, y = 120, w = 126, h = 212;
  rr(ctx, x, y, w, h, 10);
  const body = ctx.createLinearGradient(x, y, x + w, y);
  body.addColorStop(0, '#2b4a52'); body.addColorStop(0.5, '#3d6570'); body.addColorStop(1, '#23404a');
  ctx.fillStyle = body; ctx.fill();
  ctx.strokeStyle = '#79c9b8'; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const dy = y + 14 + i * 66;
    rr(ctx, x + 10, dy, w - 20, 56, 7);
    ctx.fillStyle = s.lockerSearched && i === 1 ? '#16262c' : '#2e525e'; ctx.fill();
    ctx.strokeStyle = 'rgba(160,230,210,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
    rr(ctx, x + w / 2 - 24, dy + 8, 48, 7, 3.5); ctx.fillStyle = '#cfe8dd'; ctx.fill();
    ctx.font = '700 10.5px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#a9d8c8';
    ctx.fillText(['SEEDS', 'TOOLS', 'SUIT PATCH'][i], x + w / 2, dy + 36);
    if (s.lockerSearched && i === 1) {
      ctx.fillStyle = '#5f8577'; ctx.font = '700 10px "Segoe UI", sans-serif';
      ctx.fillText('(crank taken)', x + w / 2, dy + 49);
    }
  }
  if (!s.lockerSearched) {
    // A glint on the middle drawer: something in there wants finding.
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(x + w - 16, y + 96, 4, 0, Math.PI * 2); ctx.fill();
  }
  plate(ctx, x + w / 2, 340, 'TOOL LOCKER', '#2c5a66');
}

function drawVines(ctx, x, y, w, h, t) {
  ctx.strokeStyle = '#2e7d3e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const vx = x + 18 + i * (w - 36) / 5;
    ctx.beginPath();
    ctx.moveTo(vx, y + h);
    ctx.bezierCurveTo(vx + 26, y + h * 0.66, vx - 26, y + h * 0.4, vx + 12, y + 6);
    ctx.stroke();
  }
  const leafRand = seeded(77);
  for (let i = 0; i < 46; i++) {
    const lx = x + 8 + leafRand() * (w - 16);
    const ly = y + 8 + leafRand() * (h - 16);
    const sway = Math.sin(t * 0.0012 + i) * 1.6;
    ctx.save(); ctx.translate(lx + sway, ly); ctx.rotate(leafRand() * Math.PI);
    ctx.fillStyle = i % 3 ? '#3fae5a' : '#57c46a';
    ctx.beginPath(); ctx.ellipse(0, 0, 11, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function drawShutter(ctx, s, t) {
  const x = 212, y = 80, w = 232, h = 252;
  rr(ctx, x - 8, y - 8, w + 16, h + 16, 14);
  ctx.fillStyle = '#1b343c'; ctx.fill();
  ctx.strokeStyle = s.shutterOpen ? '#46e0a0' : '#e08a4c'; ctx.lineWidth = 2.5; ctx.stroke();
  if (!s.shutterOpen) {
    // Closed: steel slats strangled by vines.
    for (let i = 0; i < 9; i++) {
      const sy = y + i * (h / 9);
      ctx.fillStyle = i % 2 ? '#33565f' : '#3d6570';
      ctx.fillRect(x, sy, w, h / 9 - 2);
    }
    drawVines(ctx, x, y, w, h, t);
    ctx.font = '800 15px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd9ae';
    ctx.fillText('SEALED SHUTTER', x + w / 2, y + 30);
  } else {
    // Open: the star chart the botanist painted on the bulkhead behind it.
    rr(ctx, x, y, w, h, 8);
    const chart = ctx.createLinearGradient(x, y, x, y + h);
    chart.addColorStop(0, '#0a1e3a'); chart.addColorStop(1, '#123a4a');
    ctx.fillStyle = chart; ctx.fill();
    const pts = [[40, 60], [78, 38], [112, 66], [146, 44], [182, 74], [206, 48]];
    ctx.strokeStyle = 'rgba(168,230,255,0.8)'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    pts.forEach(([px, py], i) => i ? ctx.lineTo(x + px, y + py) : ctx.moveTo(x + px, y + py));
    ctx.stroke();
    for (const [px, py] of pts) {
      ctx.fillStyle = '#fff6d8';
      ctx.beginPath(); ctx.arc(x + px, y + py, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,246,216,0.6)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x + px, y + py, 9, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.textAlign = 'center';
    ctx.font = '800 12.5px "Segoe UI", sans-serif'; ctx.fillStyle = '#a8e6ff';
    ctx.fillText('★ CYGNUS RELAY — STAR CHART ★', x + w / 2, y + 24);
    ctx.font = '700 13px "Segoe UI", sans-serif'; ctx.fillStyle = '#9fc6b4';
    ctx.fillText('locker drift, in order:', x + w / 2, y + 116);
    ctx.font = '800 46px "Consolas", monospace'; ctx.fillStyle = '#ffd97a';
    ctx.fillText('3·1·4', x + w / 2, y + 164);
    ctx.font = '700 12px "Segoe UI", sans-serif'; ctx.fillStyle = '#9fc6b4';
    ctx.fillText('turn the cryo dial to each, SET between', x + w / 2, y + 196);
    // Rolled shutter slats bunched at the top.
    for (let i = 0; i < 3; i++) { ctx.fillStyle = '#3d6570'; ctx.fillRect(x, y + i * 7, w, 5); }
    drawVines(ctx, x, y + h - 40, w, 40, t);
  }
  // Crank socket on the right jamb; the crank itself once fitted.
  const sx = x + w + 2, sy = y + 168;
  rr(ctx, sx - 4, sy - 26, 34, 52, 8);
  ctx.fillStyle = '#14262e'; ctx.fill();
  ctx.strokeStyle = '#79c9b8'; ctx.lineWidth = 1.6; ctx.stroke();
  if (s.crankFitted) {
    const ang = s.shutterOpen ? -0.7 : 0.5;
    ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx + 13, sy);
    ctx.lineTo(sx + 13 + Math.cos(ang) * 30, sy + Math.sin(ang) * 30);
    ctx.stroke();
    ctx.fillStyle = '#b7792e';
    ctx.beginPath(); ctx.arc(sx + 13 + Math.cos(ang) * 36, sy + Math.sin(ang) * 36, 8, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 2.4;
    ctx.strokeRect(sx + 5, sy - 8, 16, 16);
  }
  plate(ctx, x + w / 2, 340, s.shutterOpen ? '✓ LOCK 1 · SHUTTER OPEN' : '🔒 LOCK 1 · VINE SHUTTER',
    s.shutterOpen ? '#46e0a0' : '#e08a4c');
}

function drawPlant(ctx, p, cx, benchY, t, i) {
  const stemH = 44 + p.height * 27;              // rank 4 towers, rank 1 crouches
  const sway = Math.sin(t * 0.0011 + i * 1.7) * 3;
  // Pot
  ctx.fillStyle = '#8a4a2e';
  ctx.beginPath();
  ctx.moveTo(cx - 30, benchY); ctx.lineTo(cx + 30, benchY);
  ctx.lineTo(cx + 22, benchY + 34); ctx.lineTo(cx - 22, benchY + 34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a85f3a'; ctx.fillRect(cx - 33, benchY - 7, 66, 10);
  // Stems and leaves
  ctx.strokeStyle = p.hue; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const lean of [-16, 0, 16]) {
    ctx.beginPath();
    ctx.moveTo(cx, benchY - 4);
    ctx.quadraticCurveTo(cx + lean * 0.4, benchY - stemH * 0.6, cx + lean + sway, benchY - stemH);
    ctx.stroke();
  }
  const leafRand = seeded(500 + i * 31);
  for (let j = 0; j < 15; j++) {
    const fy = benchY - 12 - leafRand() * (stemH - 14);
    const fx = cx + (leafRand() - 0.5) * (34 + p.height * 9) + sway * (benchY - fy) / stemH;
    ctx.save(); ctx.translate(fx, fy); ctx.rotate((leafRand() - 0.5) * 1.6);
    ctx.fillStyle = j % 3 ? p.hue : '#7ed492';
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Flower at the crown
  const fx = cx + sway, fy = benchY - stemH - 6;
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3 + t * 0.0002;
    ctx.fillStyle = p.flower;
    ctx.beginPath();
    ctx.ellipse(fx + Math.cos(a) * 10, fy + Math.sin(a) * 10, 9, 6, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(fx, fy, 6, 0, Math.PI * 2); ctx.fill();
  // The label: name, and the bloom-day digit big enough to read across the room.
  const lx = cx - 34, ly = benchY + 38;
  rr(ctx, lx, ly, 68, 44, 6);
  ctx.fillStyle = '#f4ecd8'; ctx.fill();
  ctx.strokeStyle = '#8a7a52'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '800 9.5px "Segoe UI", sans-serif'; ctx.fillStyle = '#5a4a28';
  ctx.fillText(p.name, cx, ly + 12);
  ctx.font = '800 24px "Segoe UI", sans-serif'; ctx.fillStyle = '#14532d';
  ctx.fillText(String(p.bloom), cx - 14, ly + 35);
  ctx.font = '700 8.5px "Segoe UI", sans-serif'; ctx.fillStyle = '#8a7a52';
  ctx.fillText('BLOOM-', cx + 16, ly + 29);
  ctx.fillText('DAY', cx + 16, ly + 39);
}

function drawBench(ctx, s, t) {
  // Clue plaque, in plain sight over the bench.
  const px = 478, py = 30, pw = 336, ph = 40;
  rr(ctx, px, py, pw, ph, 9);
  ctx.fillStyle = 'rgba(6,32,24,0.92)'; ctx.fill();
  ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '800 15.5px "Segoe UI", sans-serif'; ctx.fillStyle = '#ffe9a8';
  ctx.fillText('AIRLOCK CODE = BLOOM-DAYS', px + pw / 2, py + 17);
  ctx.font = '700 13px "Segoe UI", sans-serif'; ctx.fillStyle = '#aef2c8';
  ctx.fillText('tallest plant → shortest plant', px + pw / 2, py + 34);
  // Grow lamp
  ctx.strokeStyle = '#79c9b8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(646, 70); ctx.lineTo(646, 92); ctx.stroke();
  rr(ctx, 520, 92, 252, 13, 6); ctx.fillStyle = '#2b4a52'; ctx.fill();
  ctx.fillStyle = '#ff9dd2'; ctx.fillRect(528, 101, 236, 4);
  // Bench
  ctx.fillStyle = '#274b54'; ctx.fillRect(476, 290, 340, 12);
  ctx.fillStyle = '#1b343c';
  ctx.fillRect(492, 302, 12, 30); ctx.fillRect(788, 302, 12, 30);
  const centers = [524, 612, 700, 776];
  PLANTS.forEach((p, i) => drawPlant(ctx, p, centers[i], 256, t, i));
  // Drifting spores in the grow-light.
  ctx.fillStyle = 'rgba(200,255,220,0.7)';
  for (const sp of SPORES) {
    const x = sp.x + Math.sin(t * 0.0006 + sp.p) * 14;
    const y = sp.y + Math.cos(t * 0.0008 + sp.p) * 10;
    ctx.globalAlpha = 0.25 + 0.45 * Math.abs(Math.sin(t * 0.001 + sp.p));
    ctx.beginPath(); ctx.arc(x, y, sp.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  plate(ctx, 646, 340, 'PLANT BENCH · THE CLUE GROWS HERE', '#2c5a66');
}

function drawCryo(ctx, s, t) {
  const x = 846, y = 112, w = 130, h = 220;
  rr(ctx, x, y, w, h, 14);
  const body = ctx.createLinearGradient(x, y, x + w, y);
  body.addColorStop(0, '#33565f'); body.addColorStop(0.5, '#4a7a86'); body.addColorStop(1, '#2b4a52');
  ctx.fillStyle = body; ctx.fill();
  ctx.strokeStyle = s.cryoOpen ? '#46e0a0' : '#a8e6ff'; ctx.lineWidth = 2.4; ctx.stroke();
  // Frost creeping from the corners.
  ctx.fillStyle = 'rgba(220,245,255,0.35)';
  for (const [fx, fy, fr] of [[x + 12, y + 14, 22], [x + w - 10, y + 20, 18], [x + 16, y + h - 16, 20], [x + w - 14, y + h - 12, 24]]) {
    ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.font = '800 13px "Segoe UI", sans-serif'; ctx.fillStyle = '#dff6ff';
  ctx.fillText('CRYO-LOCKER', x + w / 2, y + 26);
  ctx.font = '700 10.5px "Segoe UI", sans-serif'; ctx.fillStyle = '#a8d8ea';
  ctx.fillText('−80°C · SEED VAULT', x + w / 2, y + 42);
  if (!s.cryoOpen) {
    // The dial safe face.
    const cx = x + w / 2, cy = y + 108;
    ctx.fillStyle = '#10262e';
    ctx.beginPath(); ctx.arc(cx, cy, 42, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 3; ctx.stroke();
    ctx.font = '800 13px "Consolas", monospace'; ctx.fillStyle = '#cfe8ff';
    for (let n = 0; n < 10; n++) {
      const a = -Math.PI / 2 + n * Math.PI / 5;
      ctx.fillText(String(n), cx + Math.cos(a) * 31, cy + Math.sin(a) * 31 + 4.5);
    }
    ctx.strokeStyle = '#ff7a6b'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 24); ctx.stroke();
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
    ctx.font = '700 11.5px "Segoe UI", sans-serif'; ctx.fillStyle = '#ffd9ae';
    ctx.fillText('DIAL SAFE — 3 NUMBERS', cx, y + 172);
  } else {
    // Door ajar, cold light spilling out, shelf emptied.
    rr(ctx, x + 14, y + 56, w - 28, 118, 9);
    const cold = ctx.createLinearGradient(x, y + 56, x, y + 174);
    cold.addColorStop(0, '#bdf3ff'); cold.addColorStop(1, '#4a90b8');
    ctx.fillStyle = cold; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(x + 22, y + 108, w - 44, 5);
    ctx.font = '800 12px "Segoe UI", sans-serif'; ctx.fillStyle = '#0a2c3a';
    ctx.fillText('FUSE + KEYCARD', x + w / 2, y + 92);
    ctx.fillText('TAKEN ✓', x + w / 2, y + 140);
    ctx.fillStyle = 'rgba(190,240,255,0.5)';
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 2, 62, 9, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Handle and status lamp.
  rr(ctx, x + w - 24, y + 182, 12, 34, 6); ctx.fillStyle = '#cfe8dd'; ctx.fill();
  const lampOn = Math.sin(t * 0.004) > 0;
  ctx.fillStyle = s.cryoOpen ? '#46e0a0' : (lampOn ? '#ff7a6b' : '#7a2e26');
  ctx.beginPath(); ctx.arc(x + 20, y + 196, 6, 0, Math.PI * 2); ctx.fill();
  plate(ctx, x + w / 2, 340, s.cryoOpen ? '✓ LOCK 2 · CRYO OPEN' : '🔒 LOCK 2 · CRYO-LOCKER',
    s.cryoOpen ? '#46e0a0' : '#a8e6ff');
}

function drawAirlock(ctx, s, t) {
  const x = 1018, y = 64, w = 228, h = 268;
  // Frame
  rr(ctx, x - 10, y - 10, w + 20, h + 20, 26);
  ctx.fillStyle = '#1b343c'; ctx.fill();
  ctx.strokeStyle = s.airlockOpen ? '#46e0a0' : '#e08a4c'; ctx.lineWidth = 3; ctx.stroke();
  if (s.airlockOpen) {
    // Open: bright corridor, Earth filling the far hatch.
    rr(ctx, x, y, w, h, 20);
    const corridor = ctx.createRadialGradient(x + w / 2, y + 120, 16, x + w / 2, y + 140, 240);
    corridor.addColorStop(0, '#eafff2'); corridor.addColorStop(0.45, '#7fd8c8'); corridor.addColorStop(1, '#14532d');
    ctx.fillStyle = corridor; ctx.fill();
    ctx.save();
    rr(ctx, x, y, w, h, 20); ctx.clip();
    const ex = x + w / 2 - 16, ey = y + 112, er = 64;
    const earth = ctx.createRadialGradient(ex - 22, ey - 22, 8, ex, ey, er);
    earth.addColorStop(0, '#9fdcff'); earth.addColorStop(0.6, '#3d8fd1'); earth.addColorStop(1, '#1c4f8a');
    ctx.fillStyle = earth;
    ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(74,190,120,0.9)';
    ctx.beginPath(); ctx.ellipse(ex - 18, ey - 8, 30, 16, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(ex + 26, ey + 22, 22, 12, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath(); ctx.ellipse(ex + 6, ey - 30, 34, 6, -0.1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.font = '800 20px "Segoe UI", sans-serif'; ctx.fillStyle = '#06281a';
    ctx.fillText('AIRLOCK OPEN', x + w / 2 - 16, y + h - 52);
    ctx.font = '700 13px "Segoe UI", sans-serif';
    ctx.fillText('Earth is that way. Go home.', x + w / 2 - 16, y + h - 30);
    // Door slid into the right wall.
    rr(ctx, x + w - 34, y + 6, 30, h - 12, 12);
    ctx.fillStyle = '#3d6570'; ctx.fill();
    ctx.strokeStyle = '#79c9b8'; ctx.lineWidth = 1.6; ctx.stroke();
  } else {
    // Closed door with porthole.
    rr(ctx, x, y, w, h, 20);
    const door = ctx.createLinearGradient(x, y, x + w, y);
    door.addColorStop(0, '#2b4a52'); door.addColorStop(0.5, '#47707c'); door.addColorStop(1, '#23404a');
    ctx.fillStyle = door; ctx.fill();
    ctx.strokeStyle = 'rgba(160,230,210,0.55)'; ctx.lineWidth = 2;
    rr(ctx, x + 14, y + 14, w - 28, h - 28, 16); ctx.stroke();
    const px = x + 128, py = y + 84;
    ctx.fillStyle = '#04101e';
    ctx.beginPath(); ctx.arc(px, py, 44, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#cfe8dd'; ctx.lineWidth = 5; ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.arc(px, py, 42, 0, Math.PI * 2); ctx.clip();
    const earth = ctx.createRadialGradient(px + 26, py + 30, 6, px + 30, py + 36, 58);
    earth.addColorStop(0, '#9fdcff'); earth.addColorStop(1, '#1c4f8a');
    ctx.fillStyle = earth;
    ctx.beginPath(); ctx.arc(px + 34, py + 42, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#dff2ff';
    for (const [sx2, sy2] of [[-26, -22], [-6, -32], [14, -18], [-34, 2], [24, -34]]) {
      ctx.beginPath(); ctx.arc(px + sx2, py + sy2, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // Wheel
    ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(px, y + 196, 30, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 3; k++) {
      const a = k * Math.PI * 2 / 3 + 0.5;
      ctx.beginPath(); ctx.moveTo(px, y + 196);
      ctx.lineTo(px + Math.cos(a) * 30, y + 196 + Math.sin(a) * 30); ctx.stroke();
    }
    ctx.fillStyle = '#b7792e';
    ctx.beginPath(); ctx.arc(px, y + 196, 8, 0, Math.PI * 2); ctx.fill();
    // Control panel: fuse slot, card reader, keypad — the three sub-locks.
    const cx0 = x + 22, cy0 = y + 40;
    rr(ctx, cx0, cy0, 62, 188, 10);
    ctx.fillStyle = '#0d2027'; ctx.fill();
    ctx.strokeStyle = s.fuseIn ? '#46e0a0' : '#7a4a2b'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = '800 9.5px "Segoe UI", sans-serif';
    ctx.fillStyle = '#9fc6b4'; ctx.fillText('FUSE', cx0 + 31, cy0 + 15);
    rr(ctx, cx0 + 16, cy0 + 21, 30, 40, 5);
    ctx.fillStyle = s.fuseIn ? '#ffd97a' : '#1a0f08'; ctx.fill();
    ctx.strokeStyle = s.fuseIn ? '#fff3c4' : '#7a4a2b'; ctx.lineWidth = 1.6; ctx.stroke();
    if (s.fuseIn) { ctx.fillStyle = '#7a5a10'; ctx.fillRect(cx0 + 27, cy0 + 27, 8, 28); }
    else { ctx.fillStyle = '#ff7a6b'; ctx.font = '800 15px "Segoe UI", sans-serif'; ctx.fillText('✕', cx0 + 31, cy0 + 47); }
    ctx.font = '800 9.5px "Segoe UI", sans-serif'; ctx.fillStyle = '#9fc6b4';
    ctx.fillText('CARD', cx0 + 31, cy0 + 80);
    rr(ctx, cx0 + 10, cy0 + 86, 42, 9, 4);
    ctx.fillStyle = '#04141a'; ctx.fill();
    ctx.strokeStyle = '#2c5a66'; ctx.lineWidth = 1.2; ctx.stroke();
    const readerOn = s.fuseIn && !s.cardSwiped && Math.sin(t * 0.006) > 0;
    ctx.fillStyle = s.cardSwiped ? '#46e0a0' : (readerOn ? '#ffd97a' : '#5a4a28');
    ctx.beginPath(); ctx.arc(cx0 + 31, cy0 + 108, 6, 0, Math.PI * 2); ctx.fill();
    ctx.font = '800 9.5px "Segoe UI", sans-serif'; ctx.fillStyle = '#9fc6b4';
    ctx.fillText('KEYPAD', cx0 + 31, cy0 + 130);
    for (let r2 = 0; r2 < 4; r2++) for (let c2 = 0; c2 < 3; c2++) {
      rr(ctx, cx0 + 11 + c2 * 15, cy0 + 137 + r2 * 13, 11, 9, 2.5);
      ctx.fillStyle = s.cardSwiped ? '#2e7d54' : '#23404a'; ctx.fill();
    }
    ctx.font = '800 14px "Segoe UI", sans-serif'; ctx.fillStyle = '#ffd9ae';
    ctx.fillText('AIRLOCK', px, y + 24);
  }
  plate(ctx, x + w / 2, 340, s.airlockOpen ? '✓ LOCK 3 · AIRLOCK OPEN' : '🔒 LOCK 3 · AIRLOCK',
    s.airlockOpen ? '#46e0a0' : '#e08a4c');
}

export function drawRoom(ctx, s, t, hoverId) {
  drawSky(ctx, t);
  drawFloor(ctx);
  drawToolLocker(ctx, s);
  drawShutter(ctx, s, t);
  drawBench(ctx, s, t);
  drawCryo(ctx, s, t);
  drawAirlock(ctx, s, t);
  if (hoverId) {
    const spot = HOTSPOTS.find((h) => h.id === hoverId);
    if (spot) {
      rr(ctx, spot.x, spot.y, spot.w, spot.h, 16);
      ctx.strokeStyle = 'rgba(255,217,122,0.95)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = 'rgba(255,217,122,0.07)'; ctx.fill();
    }
  }
}
