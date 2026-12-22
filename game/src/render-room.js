// Draws the whole study in one frame: window, chart, flags, clock,
// shelf, safe, fuse box, desk, vent and the three-lock tide door,
// plus HUD, message toast and the inventory bar.
import { VIEW_W, VIEW_H, HOTSPOTS, ITEMS, P, TIDE_SECONDS } from './config.js';
import { objective, has } from './state.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function txt(ctx, s, x, y, size, color, align = 'left', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function rect(ctx, x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
function circle(ctx, x, y, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
function line(ctx, x1, y1, x2, y2, color, w = 2) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

export function drawItemGlyph(ctx, glyph, cx, cy, s, color = P.brassLight) {
  ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 3;
  if (glyph === 'key') {
    ctx.beginPath(); ctx.arc(-s * 0.45, 0, s * 0.34, 0, Math.PI * 2); ctx.stroke();
    line(ctx, -s * 0.14, 0, s * 0.75, 0, color, 4);
    line(ctx, s * 0.5, 0, s * 0.5, s * 0.34, color, 4);
    line(ctx, s * 0.75, 0, s * 0.75, s * 0.42, color, 4);
  } else if (glyph === 'driver') {
    line(ctx, -s * 0.7, s * 0.55, s * 0.25, -s * 0.4, '#c8d4d2', 5);
    rr(ctx, s * 0.18, -s * 0.72, s * 0.62, s * 0.34, 6); ctx.fillStyle = P.red; ctx.fill();
  } else if (glyph === 'fuse') {
    rr(ctx, -s * 0.62, -s * 0.24, s * 1.24, s * 0.48, 7); ctx.fillStyle = P.cream; ctx.fill();
    rect(ctx, -s * 0.62, -s * 0.24, s * 0.24, s * 0.48, color);
    rect(ctx, s * 0.38, -s * 0.24, s * 0.24, s * 0.48, color);
    txt(ctx, '15A', 0, 1, Math.max(9, s * 0.34), P.ink, 'center', '700');
  } else if (glyph === 'wheel') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.62, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.4;
      line(ctx, 0, 0, Math.cos(a) * s * 0.62, Math.sin(a) * s * 0.62, color, 4);
      circle(ctx, Math.cos(a) * s * 0.72, Math.sin(a) * s * 0.72, s * 0.13, color);
    }
    circle(ctx, 0, 0, s * 0.16, color);
  } else { // letter
    rr(ctx, -s * 0.68, -s * 0.46, s * 1.36, s * 0.92, 4); ctx.fillStyle = P.paper; ctx.fill();
    line(ctx, -s * 0.68, -s * 0.46, 0, s * 0.08, P.copper, 3);
    line(ctx, s * 0.68, -s * 0.46, 0, s * 0.08, P.copper, 3);
    circle(ctx, 0, s * 0.1, s * 0.14, P.red);
  }
  ctx.restore();
}

function drawWindow(ctx, state, t) {
  const x = 330, y = 168, w = 240, h = 238;
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#f7d9a8'); grad.addColorStop(0.45, '#f2b879'); grad.addColorStop(1, P.sea);
  rr(ctx, x, y, w, h, 90); ctx.fillStyle = grad; ctx.fill();
  ctx.save(); rr(ctx, x, y, w, h, 90); ctx.clip();
  circle(ctx, x + 168, y + 92, 30, '#fff3cf'); circle(ctx, x + 168, y + 92, 44, 'rgba(255,226,160,0.35)');
  // lighthouse + harbour roofs in silhouette
  rect(ctx, x + 22, y + 118, 16, 74, '#27555e'); rect(ctx, x + 18, y + 108, 24, 12, P.red);
  ctx.fillStyle = 'rgba(255,240,190,0.5)';
  ctx.beginPath(); ctx.moveTo(x + 40, y + 112); ctx.lineTo(x + 150, y + 86); ctx.lineTo(x + 150, y + 128); ctx.closePath(); ctx.fill();
  rect(ctx, x + 128, y + 168, 92, 40, '#2b5f63');
  ctx.fillStyle = '#1f4c52'; ctx.beginPath();
  ctx.moveTo(x + 120, y + 170); ctx.lineTo(x + 174, y + 140); ctx.lineTo(x + 228, y + 170); ctx.closePath(); ctx.fill();
  // rising tide: higher as the clock runs down
  const frac = Math.min(1, state.elapsed / TIDE_SECONDS);
  const waterY = y + h - 34 - frac * 74;
  rect(ctx, x, waterY, w, y + h - waterY, 'rgba(28,90,107,0.88)');
  ctx.strokeStyle = P.foam; ctx.lineWidth = 3; ctx.beginPath();
  for (let i = 0; i <= w; i += 8) {
    const wy = waterY + Math.sin(i / 22 + t * 2.2) * 3;
    if (i === 0) ctx.moveTo(x + i, wy); else ctx.lineTo(x + i, wy);
  }
  ctx.stroke();
  for (let i = 0; i < 5; i++) { // gulls
    const gx = x + 44 + i * 42 + Math.sin(t + i) * 4, gy = y + 44 + (i % 2) * 18;
    ctx.strokeStyle = '#41686b'; ctx.lineWidth = 2; ctx.beginPath();
    ctx.arc(gx - 7, gy, 7, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(gx + 7, gy, 7, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }
  ctx.restore();
  rr(ctx, x, y, w, h, 90); ctx.strokeStyle = P.woodDark; ctx.lineWidth = 10; ctx.stroke();
  line(ctx, x + w / 2, y + 6, x + w / 2, y + h - 6, P.woodDark, 7);
  line(ctx, x + 8, y + 118, x + w - 8, y + 118, P.woodDark, 7);
}

function drawChart(ctx) {
  rect(ctx, 52, 128, 168, 196, P.woodDark);
  rect(ctx, 60, 136, 152, 180, P.paper);
  txt(ctx, 'TIDE CHART', 136, 156, 17, P.ink, 'center', '700');
  txt(ctx, 'LOW  06:40', 136, 188, 21, P.red, 'center', '700');
  ctx.strokeStyle = P.red; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(136, 188, 62, 19, -0.04, 0, Math.PI * 2); ctx.stroke();
  txt(ctx, 'HIGH 12:55', 136, 222, 18, P.ink, 'center');
  // sine tide curve
  ctx.strokeStyle = P.sea; ctx.lineWidth = 3; ctx.beginPath();
  for (let i = 0; i <= 128; i += 4) {
    const yy = 268 + Math.sin(i / 128 * Math.PI * 2) * 17;
    if (i === 0) ctx.moveTo(72 + i, yy); else ctx.lineTo(72 + i, yy);
  }
  ctx.stroke();
  txt(ctx, 'ebb ←   → flood', 136, 302, 14, P.ink, 'center');
}

function drawFlags(ctx, t) {
  const dots = [3, 1, 4, 2];
  const cols = [P.red, P.brass, P.teal, '#4169a8'];
  ctx.strokeStyle = 'rgba(243,230,200,0.75)'; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(296, 100); ctx.quadraticCurveTo(450, 126, 604, 100); ctx.stroke();
  dots.forEach((n, i) => {
    const x = 318 + i * 74, sway = Math.sin(t * 1.6 + i) * 2;
    rect(ctx, x, 104 + sway, 52, 42, cols[i]);
    ctx.fillStyle = P.cream;
    const pos = [[13, 12], [39, 12], [26, 24], [13, 33], [39, 33]];
    // arrange n dots readably: 1 centre, 2 diagonal, 3 triangle, 4 corners
    const sets = { 1: [[26, 21]], 2: [[14, 12], [38, 30]], 3: [[14, 11], [38, 11], [26, 31]], 4: [[13, 11], [39, 11], [13, 31], [39, 31]] };
    for (const [dx, dy] of sets[n]) circle(ctx, x + dx, 104 + sway + dy, 5, P.cream);
    void pos;
  });
}

function drawClock(ctx, state) {
  const cx = 678, cy = 184;
  circle(ctx, cx, cy, 64, P.woodDark); circle(ctx, cx, cy, 55, P.cream);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(ctx, cx + Math.sin(a) * 46, cy - Math.cos(a) * 46, cx + Math.sin(a) * 52, cy - Math.cos(a) * 52, P.ink, i % 3 ? 2 : 4);
  }
  const ha = ((state.clockHour % 12) + state.clockMinute / 60) * Math.PI / 6;
  const ma = state.clockMinute * Math.PI / 30;
  line(ctx, cx, cy, cx + Math.sin(ha) * 30, cy - Math.cos(ha) * 30, P.ink, 6);
  line(ctx, cx, cy, cx + Math.sin(ma) * 44, cy - Math.cos(ma) * 44, P.red, 4);
  circle(ctx, cx, cy, 6, P.brass);
  txt(ctx, 'STUDY CLOCK', cx, cy + 78, 13, P.cream, 'center', '700');
}

function drawShelf(ctx, state) {
  rect(ctx, 768, 128, 196, 300, P.woodDark);
  const bookCols = ['#a8442f', '#2b7a72', '#c9973f', '#4169a8', '#6d4a7a', '#5f9e6e', '#b46a41'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 146 + shelf * 94;
    rect(ctx, 780, y, 172, 78, '#3d2c1e');
    if (shelf === 1 && state.compartmentOpen) {
      rect(ctx, 826, y + 8, 84, 62, '#120d08');
      txt(ctx, 'OPEN', 868, y + 24, 13, P.brassLight, 'center', '700');
      if (!has(state, 'brassKey')) drawItemGlyph(ctx, 'key', 868, y + 48, 22);
    }
    let bx = 786;
    for (let i = 0; bx < 936; i++) {
      const bw = 13 + ((i * 7 + shelf * 5) % 9);
      if (!(shelf === 1 && state.compartmentOpen && bx > 818 && bx < 916)) {
        rect(ctx, bx, y + 12 + (i % 3) * 3, bw, 62 - (i % 3) * 3, bookCols[(i + shelf * 3) % bookCols.length]);
        rect(ctx, bx + 2, y + 20, bw - 4, 3, 'rgba(243,230,200,0.8)');
      }
      bx += bw + 3;
    }
    rect(ctx, 776, y + 78, 180, 9, P.wood);
  }
  txt(ctx, 'TIDE TABLES', 866, 446, 13, P.cream, 'center', '700');
}

function drawSafeAndFuse(ctx, state, t) {
  // safe with keypad
  rr(ctx, 986, 150, 128, 150, 10); ctx.fillStyle = '#33565a'; ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 3; ctx.stroke();
  circle(ctx, 1026, 208, 27, '#26474b'); circle(ctx, 1026, 208, 19, P.brass);
  line(ctx, 1026, 208, 1040, 194, P.ink, 4);
  txt(ctx, state.safeOpen ? 'SAFE · OPEN' : 'WALL SAFE', 1050, 168, 14, P.cream, 'center', '700');
  // keypad grid
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    const kx = 1064 + c * 15, ky = 188 + r * 19;
    rr(ctx, kx, ky, 12, 15, 3);
    ctx.fillStyle = state.powerOn ? '#7fd4c1' : '#4a6a6c'; ctx.fill();
  }
  txt(ctx, state.powerOn ? '● ● ● ●'.slice(0, Math.max(1, state.keypad.length * 2)) : 'no power', 1050, 282, 13, state.powerOn ? '#7fd4c1' : '#9db8b2', 'center', '700');
  if (state.safeOpen) rect(ctx, 998, 238, 58, 48, '#10181a');
  // fuse box
  rr(ctx, 986, 330, 128, 104, 8); ctx.fillStyle = '#5d4a33'; ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 2.5; ctx.stroke();
  txt(ctx, 'FUSE BOX', 1050, 350, 14, P.cream, 'center', '700');
  rr(ctx, 1018, 366, 64, 34, 6); ctx.fillStyle = state.powerOn ? P.cream : '#241a10'; ctx.fill();
  if (state.powerOn) drawItemGlyph(ctx, 'fuse', 1050, 383, 17, P.copper);
  else txt(ctx, 'EMPTY', 1050, 383, 13, '#c8a878', 'center', '700');
  circle(ctx, 1050, 418, 6, state.powerOn ? '#8fe3a8' : '#7a4a3a');
  if (state.powerOn && Math.sin(t * 3) > -0.7) circle(ctx, 1050, 418, 10, 'rgba(143,227,168,0.25)');
}

function drawDeskVentPlant(ctx, state, t) {
  // desk
  rect(ctx, 120, 500, 330, 18, P.woodLight);
  rect(ctx, 132, 518, 20, 74, P.woodDark); rect(ctx, 418, 518, 20, 74, P.woodDark);
  rect(ctx, 150, 448, 150, 52, P.wood); // drawer unit
  rect(ctx, 160, 458, 130, 32, state.drawerOpen ? '#2e1d11' : P.woodLight);
  circle(ctx, 225, 474, 6, P.brass);
  if (state.drawerOpen) txt(ctx, 'open', 262, 474, 13, P.brassLight, 'center');
  // lamp (lit when power on), papers, mug, globe-ish tide model
  line(ctx, 356, 500, 380, 446, P.brass, 6);
  ctx.fillStyle = state.powerOn ? '#ffd98a' : '#8a7a5c';
  ctx.beginPath(); ctx.moveTo(356, 446); ctx.lineTo(404, 446); ctx.lineTo(392, 416); ctx.lineTo(368, 416); ctx.closePath(); ctx.fill();
  if (state.powerOn) circle(ctx, 380, 452, 52, 'rgba(255,214,130,0.16)');
  rect(ctx, 176, 486, 86, 12, P.paper); rect(ctx, 186, 478, 70, 10, '#e2d0a4');
  circle(ctx, 322, 478, 17, P.sea); circle(ctx, 316, 472, 6, P.green); circle(ctx, 330, 484, 5, P.green);
  rect(ctx, 316, 494, 12, 8, P.woodDark);
  txt(ctx, 'DESK', 225, 440, 13, P.cream, 'center', '700');
  // vent
  rr(ctx, 520, 486, 118, 92, 8); ctx.fillStyle = state.ventOpen ? '#10181a' : '#6b7f7c'; ctx.fill();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 3; ctx.stroke();
  if (!state.ventOpen) {
    for (let i = 0; i < 5; i++) rect(ctx, 534, 500 + i * 15, 90, 7, '#425653');
    for (const [sx, sy] of [[532, 498], [626, 498], [532, 566], [626, 566]]) circle(ctx, sx, sy, 5, P.brassLight);
  } else {
    for (let i = 0; i < 5; i++) rect(ctx, 534, 500 + i * 15, 90, 5, 'rgba(127,212,193,0.35)');
    if (!has(state, 'fuse') && !state.powerOn) drawItemGlyph(ctx, 'fuse', 579, 532, 24);
    else txt(ctx, 'empty', 579, 532, 14, '#9db8b2', 'center');
  }
  txt(ctx, 'VENT', 579, 596, 12, P.cream, 'center', '700');
  // salt fern
  ctx.fillStyle = P.copper; ctx.beginPath();
  ctx.moveTo(688, 540); ctx.lineTo(744, 540); ctx.lineTo(734, 592); ctx.lineTo(698, 592); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34 + Math.sin(t * 1.3 + i) * 0.03;
    const ex = 716 + Math.cos(a) * 62, ey = 542 + Math.sin(a) * 74;
    ctx.strokeStyle = i % 2 ? P.green : '#487f57'; ctx.lineWidth = 5; ctx.beginPath();
    ctx.moveTo(716, 544); ctx.quadraticCurveTo(716 + Math.cos(a) * 34, 544 + Math.sin(a) * 44, ex, ey); ctx.stroke();
    circle(ctx, ex, ey, 7, i % 2 ? '#74b983' : P.green);
  }
  // rug
  rr(ctx, 300, 600, 330, 44, 8); ctx.fillStyle = '#8c4a3a'; ctx.fill();
  rr(ctx, 314, 608, 302, 28, 6); ctx.strokeStyle = P.brassLight; ctx.lineWidth = 2.5; ctx.stroke();
  txt(ctx, '◆  ◆  ◆  ◆  ◆', 465, 622, 15, P.cream, 'center');
}

function drawDoor(ctx, state) {
  const x = 1136, y = 118, w = 122, h = 474;
  rect(ctx, x - 8, y - 10, w + 16, h + 12, P.woodDark);
  if (state.mode === 'won') {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#ffe9b8'); g.addColorStop(1, P.sea);
    rect(ctx, x, y, w, h, g);
    circle(ctx, x + 62, y + 130, 30, '#fff6d8');
    txt(ctx, 'DAWN', x + w / 2, y + 210, 18, P.ink, 'center', '700');
    return;
  }
  rect(ctx, x, y, w, h, '#2e6b66');
  for (let i = 1; i < 4; i++) line(ctx, x + i * w / 4, y, x + i * w / 4, y + h, 'rgba(10,40,42,0.45)', 3);
  rect(ctx, x, y + 150, w, 12, P.brass); rect(ctx, x, y + 360, w, 12, P.brass);
  circle(ctx, x + w / 2, y + 52, 30, '#bfe0dc'); circle(ctx, x + w / 2, y + 52, 30, 'rgba(0,0,0,0)');
  ctx.strokeStyle = P.brass; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x + w / 2, y + 52, 30, 0, Math.PI * 2); ctx.stroke();
  txt(ctx, 'TIDE DOOR', x + w / 2, y + 104, 15, P.cream, 'center', '700');
  // padlock
  const px = x + w / 2, py = y + 196;
  ctx.strokeStyle = P.brassLight; ctx.lineWidth = 7; ctx.beginPath();
  if (state.padlockOpen) ctx.arc(px - 8, py - 16, 17, Math.PI * 0.95, Math.PI * 2.15);
  else ctx.arc(px, py - 14, 17, Math.PI, Math.PI * 2);
  ctx.stroke();
  rr(ctx, px - 24, py - 14, 48, 42, 7); ctx.fillStyle = state.padlockOpen ? '#8a6a34' : P.brass; ctx.fill();
  circle(ctx, px, py + 4, 7, P.ink); rect(ctx, px - 3, py + 4, 6, 13, P.ink);
  txt(ctx, state.padlockOpen ? 'PADLOCK OPEN' : '1 · PADLOCK', px, py + 46, 12, P.cream, 'center', '700');
  // wheel / spindle
  const wx = px, wy = y + 316;
  if (state.wheelOn) drawItemGlyph(ctx, 'wheel', wx, wy, 42);
  else { circle(ctx, wx, wy, 15, P.brass); circle(ctx, wx, wy, 7, P.ink); }
  txt(ctx, state.wheelOn ? 'WHEEL ON' : '2 · WHEEL?', wx, wy + 58, 12, P.cream, 'center', '700');
  // pressure bolt + turn pips
  rect(ctx, x + 14, y + 402, w - 28, 20, '#26474b');
  rect(ctx, x + 14, y + 402, (w - 28) * (state.wheelTurns.length / 3), 20, '#7fd4c1');
  txt(ctx, '3 · PRESSURE BOLT', px, y + 442, 12, P.cream, 'center', '700');
  ['ebb', 'flood', 'ebb'].forEach((s, i) => {
    circle(ctx, px - 34 + i * 34, y + 462, 9, state.wheelTurns.length > i ? '#8fe3a8' : 'rgba(243,230,200,0.35)');
  });
}

function drawHud(ctx, state) {
  rect(ctx, 0, 0, VIEW_W, 64, '#0f3538');
  txt(ctx, "THE TIDEMAKER'S STUDY", 24, 24, 24, P.cream, 'left', '700');
  txt(ctx, objective(state), 24, 48, 15, '#bfe0dc');
  const left = Math.max(0, TIDE_SECONDS - Math.floor(state.elapsed));
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  txt(ctx, 'H hint · N notebook · M sound · R restart', 990, 24, 13, '#9db8b2', 'right');
  txt(ctx, state.powerOn ? 'power on' : 'power off', 990, 46, 13, state.powerOn ? '#8fe3a8' : '#c8a878', 'right', '700');
  rr(ctx, 1010, 10, 246, 44, 9); ctx.fillStyle = left < 120 ? '#7a3226' : '#1d5a5e'; ctx.fill();
  txt(ctx, `TIDE  ${mm}:${ss}`, 1133, 33, 22, P.cream, 'center', '700');
}

function drawInventory(ctx, state) {
  rect(ctx, 0, 648, VIEW_W, 72, '#0f3538');
  txt(ctx, 'INVENTORY', 24, 672, 14, P.brassLight, 'left', '700');
  txt(ctx, 'click an item to select it, then click where it belongs', 24, 696, 12, '#9db8b2');
  const slots = 6;
  for (let i = 0; i < slots; i++) {
    const x = 330 + i * 132, y = 656, w = 120, h = 56;
    const item = state.inventory[i];
    rr(ctx, x, y, w, h, 10);
    ctx.fillStyle = item && state.selected === item ? '#2b7a72' : 'rgba(243,230,200,0.10)';
    ctx.fill();
    ctx.strokeStyle = item && state.selected === item ? P.brassLight : 'rgba(243,230,200,0.35)';
    ctx.lineWidth = item && state.selected === item ? 3 : 1.5; ctx.stroke();
    if (item) {
      const short = { screwdriver: 'Driver', letter: 'Letter', brassKey: 'Brass key', fuse: 'Fuse', wheelHandle: 'Wheel' }[item];
      drawItemGlyph(ctx, ITEMS[item].glyph, x + 26, y + 28, 18);
      txt(ctx, short, x + 48, y + 28, 14, P.cream, 'left', '700');
    } else txt(ctx, '·', x + w / 2, y + 28, 18, 'rgba(243,230,200,0.4)', 'center');
  }
}

export function inventorySlotAt(x, y) {
  if (y < 656 || y > 712) return -1;
  for (let i = 0; i < 6; i++) {
    const sx = 330 + i * 132;
    if (x >= sx && x <= sx + 120) return i;
  }
  return -1;
}

export function drawRoom(ctx, state, t) {
  // walls + floor
  rect(ctx, 0, 64, VIEW_W, 470, P.wall);
  for (let i = 0; i < 9; i++) rect(ctx, i * 150 + 20, 84, 118, 430, 'rgba(255,255,255,0.035)');
  rect(ctx, 0, 534, VIEW_W, 114, P.wood);
  for (let i = 0; i < 14; i++) line(ctx, i * 98, 534, i * 98 - 44, 648, 'rgba(60,32,16,0.5)', 3);
  line(ctx, 0, 534, VIEW_W, 534, P.woodDark, 6);
  rect(ctx, 0, 64, VIEW_W, 14, P.wallDark);
  drawChart(ctx);
  drawWindow(ctx, state, t);
  drawFlags(ctx, t);
  drawClock(ctx, state);
  drawShelf(ctx, state);
  drawSafeAndFuse(ctx, state, t);
  drawDeskVentPlant(ctx, state, t);
  drawDoor(ctx, state);
  // hover outline + label
  if (state.hover && state.mode === 'play' && !state.panel) {
    const h = HOTSPOTS.find((s) => s.id === state.hover);
    if (h) {
      rr(ctx, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 12);
      ctx.strokeStyle = 'rgba(232,188,98,0.95)'; ctx.lineWidth = 3; ctx.stroke();
      const label = h.label;
      ctx.font = "700 15px Georgia, serif";
      const tw = ctx.measureText(label).width + 22;
      const lx = Math.min(VIEW_W - tw - 8, Math.max(8, h.x + h.w / 2 - tw / 2));
      const ly = Math.max(70, h.y - 34);
      rr(ctx, lx, ly, tw, 26, 8); ctx.fillStyle = 'rgba(15,53,56,0.94)'; ctx.fill();
      txt(ctx, label, lx + tw / 2, ly + 14, 15, P.cream, 'center', '700');
    }
  }
  drawHud(ctx, state);
  // message toast
  if (state.message && state.mode === 'play') {
    ctx.font = "600 16px Georgia, serif";
    const tw = Math.min(1080, ctx.measureText(state.message).width + 40);
    rr(ctx, (VIEW_W - tw) / 2, 602, tw, 38, 12);
    ctx.fillStyle = 'rgba(15,53,56,0.93)'; ctx.fill();
    ctx.strokeStyle = 'rgba(232,188,98,0.7)'; ctx.lineWidth = 1.5; ctx.stroke();
    txt(ctx, state.message, VIEW_W / 2, 622, 16, P.cream, 'center');
  }
  drawInventory(ctx, state);
  void VIEW_H;
}
