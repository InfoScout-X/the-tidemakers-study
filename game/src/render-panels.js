// Zoom panels: tide chart, letter, clock dial, safe keypad, fuse box,
// tide-door locks and the clue notebook. Buttons are data, shared by
// rendering and input so what you see is exactly what you can click.
import { CLUES, ITEMS, P } from './config.js';
import { rr, txt, drawItemGlyph } from './render-room.js';
import { has, score } from './state.js';

export const PANEL = { x: 330, y: 104, w: 620, h: 486 };

export function panelButtons(state) {
  if (!state.panel) return [];
  const b = [{ id: 'close', x: PANEL.x + PANEL.w - 58, y: PANEL.y + 14, w: 44, h: 38, label: '✕' }];
  const cx = PANEL.x + PANEL.w / 2;
  if (state.panel === 'clock') {
    b.push(
      { id: 'hour-', x: cx - 240, y: 470, w: 104, h: 52, label: 'Hour −' },
      { id: 'hour+', x: cx - 124, y: 470, w: 104, h: 52, label: 'Hour +' },
      { id: 'min-', x: cx + 20, y: 470, w: 104, h: 52, label: 'Min −5' },
      { id: 'min+', x: cx + 136, y: 470, w: 104, h: 52, label: 'Min +5' },
    );
  } else if (state.panel === 'safe' && !state.safeOpen) {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'E'];
    keys.forEach((k, i) => {
      b.push({
        id: `key:${k}`,
        x: cx - 132 + (i % 3) * 92, y: 268 + Math.floor(i / 3) * 66,
        w: 80, h: 56, label: k === 'E' ? 'ENTER' : k === 'C' ? 'CLEAR' : k,
      });
    });
  } else if (state.panel === 'fusebox') {
    b.push({ id: 'fuse-slot', x: cx - 130, y: 300, w: 260, h: 92, label: state.powerOn ? 'FUSE IN · POWER ON' : 'CLICK TO FIT FUSE' });
  } else if (state.panel === 'door') {
    b.push(
      { id: 'padlock', x: PANEL.x + 56, y: 236, w: 150, h: 170, label: state.padlockOpen ? 'PADLOCK OPEN' : '1 · PADLOCK' },
      { id: 'wheel', x: cx - 75, y: 236, w: 150, h: 170, label: state.wheelOn ? 'WHEEL ON' : '2 · SPINDLE' },
      { id: 'ebb', x: PANEL.x + PANEL.w - 206, y: 252, w: 150, h: 64, label: '◀ EBB (left)' },
      { id: 'flood', x: PANEL.x + PANEL.w - 206, y: 330, w: 150, h: 64, label: 'FLOOD (right) ▶' },
    );
  }
  return b;
}

function panelShell(ctx, state, title, sub) {
  const shakeX = state.shake > 0 ? Math.sin(state.shake * 28) * 7 * state.shake : 0;
  ctx.fillStyle = 'rgba(8,32,34,0.62)';
  ctx.fillRect(0, 64, 1280, 584);
  ctx.save(); ctx.translate(shakeX, 0);
  rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18);
  ctx.fillStyle = '#f3e6c8'; ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 4; ctx.stroke();
  txt(ctx, title, PANEL.x + PANEL.w / 2, PANEL.y + 42, 29, P.ink, 'center', '700');
  if (sub) txt(ctx, sub, PANEL.x + PANEL.w / 2, PANEL.y + 76, 16, '#5d6d66', 'center');
  return shakeX;
}

function wrap(ctx, text, x, y, maxW, size, color, lh = 27) {
  ctx.font = `600 ${size}px Georgia, serif`;
  const words = text.split(' ');
  let lineText = '', yy = y;
  for (const word of words) {
    const trial = lineText ? `${lineText} ${word}` : word;
    if (ctx.measureText(trial).width > maxW && lineText) {
      txt(ctx, lineText, x, yy, size, color, 'center');
      lineText = word; yy += lh;
    } else lineText = trial;
  }
  if (lineText) txt(ctx, lineText, x, yy, size, color, 'center');
  return yy;
}

function drawButtons(ctx, state) {
  for (const btn of panelButtons(state)) {
    const isClose = btn.id === 'close';
    rr(ctx, btn.x, btn.y, btn.w, btn.h, 12);
    ctx.fillStyle = isClose ? P.red : '#1d5a5e'; ctx.fill();
    ctx.strokeStyle = P.brass; ctx.lineWidth = 2; ctx.stroke();
    const labelY = (btn.id === 'padlock' || btn.id === 'wheel') ? btn.y + btn.h - 24 : btn.y + btn.h / 2 + 1;
    txt(ctx, btn.label, btn.x + btn.w / 2, labelY, btn.w > 130 ? 16 : 18, P.cream, 'center', '700');
  }
}

export function drawPanel(ctx, state, t) {
  if (!state.panel) return;
  const cx = PANEL.x + PANEL.w / 2;
  if (state.panel === 'chart') {
    panelShell(ctx, state, 'TIDE CHART', 'framed, circled, and hung where you cannot miss it');
    txt(ctx, 'LOW WATER', cx - 140, 250, 20, P.red, 'center', '700');
    txt(ctx, '06:40', cx - 140, 300, 54, P.red, 'center', '700');
    ctx.strokeStyle = P.red; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx - 140, 300, 104, 42, -0.03, 0, Math.PI * 2); ctx.stroke();
    txt(ctx, 'HIGH WATER', cx + 140, 250, 20, P.ink, 'center', '700');
    txt(ctx, '12:55', cx + 140, 300, 54, P.ink, 'center', '700');
    ctx.strokeStyle = P.sea; ctx.lineWidth = 4; ctx.beginPath();
    for (let i = 0; i <= 420; i += 5) {
      const yy = 408 + Math.sin(i / 420 * Math.PI * 2) * 30;
      if (i === 0) ctx.moveTo(cx - 210 + i, yy); else ctx.lineTo(cx - 210 + i, yy);
    }
    ctx.stroke();
    txt(ctx, 'ebb pulls LEFT  ·  flood pushes RIGHT', cx, 478, 19, P.ink, 'center', '700');
    txt(ctx, 'Below, in pencil: "the clock keeps low water."', cx, 522, 16, '#5d6d66', 'center');
  } else if (state.panel === 'letter') {
    panelShell(ctx, state, "FATHER'S LETTER", 'left in the desk drawer, on purpose');
    wrap(ctx, '"If you are reading this, the tide door has done its trick again. I set the study clock to low water, never to the hour I leave. The safe counts what the flags show — dots, left to right, like reading. Wheel on, then ebb, flood, ebb, and push. Mind the fern. — F."',
      cx, 250, 500, 21, P.ink, 34);
    drawItemGlyph(ctx, 'letter', cx, 516, 30, P.copper);
  } else if (state.panel === 'clock') {
    panelShell(ctx, state, 'STUDY CLOCK', state.compartmentOpen ? 'it ticks at low water; the shelf compartment is open' : 'turn the hands with the dial buttons (or arrow keys)');
    const cy = 322;
    ctx.fillStyle = P.woodDark; ctx.beginPath(); ctx.arc(cx, cy, 112, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.cream; ctx.beginPath(); ctx.arc(cx, cy, 98, 0, Math.PI * 2); ctx.fill();
    for (let i = 1; i <= 12; i++) {
      const a = i * Math.PI / 6;
      txt(ctx, String(i), cx + Math.sin(a) * 76, cy - Math.cos(a) * 76, 21, P.ink, 'center', '700');
    }
    const ha = ((state.clockHour % 12) + state.clockMinute / 60) * Math.PI / 6;
    const ma = state.clockMinute * Math.PI / 30;
    ctx.strokeStyle = P.ink; ctx.lineWidth = 9; ctx.beginPath();
    ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(ha) * 52, cy - Math.cos(ha) * 52); ctx.stroke();
    ctx.strokeStyle = P.red; ctx.lineWidth = 6; ctx.beginPath();
    ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(ma) * 78, cy - Math.cos(ma) * 78); ctx.stroke();
    ctx.fillStyle = P.brass; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
    txt(ctx, `${state.clockHour}:${String(state.clockMinute).padStart(2, '0')}`, cx + 190, cy - 30, 40, P.ink, 'center', '700');
    txt(ctx, state.compartmentOpen ? '✓ low water' : 'set to…?', cx + 190, cy + 16, 17, state.compartmentOpen ? P.teal : '#5d6d66', 'center', '700');
    drawButtons(ctx, state);
    ctx.restore(); return;
  } else if (state.panel === 'safe') {
    panelShell(ctx, state, 'WALL SAFE', state.safeOpen ? 'open — the wheel handle was inside' : state.powerOn ? 'four digits. the flags are counting something.' : 'the keypad is dead. no power, no opinion.');
    if (state.safeOpen) {
      ctx.fillStyle = '#10181a'; rr(ctx, cx - 150, 230, 300, 210, 14); ctx.fill();
      drawItemGlyph(ctx, 'wheel', cx, 318, 52);
      wrap(ctx, CLUES.safeNote, cx, 478, 500, 18, P.ink, 26);
    } else {
      rr(ctx, cx - 132, 196, 264, 54, 10);
      ctx.fillStyle = state.powerOn ? '#17383b' : '#8a948e'; ctx.fill();
      const shown = state.powerOn
        ? ('● '.repeat(state.keypad.length) + '○ '.repeat(4 - state.keypad.length)).trim()
        : '— — — —';
      txt(ctx, shown, cx, 224, 26, state.powerOn ? '#7fd4c1' : '#e8e2d2', 'center', '700');
      drawButtons(ctx, state);
      ctx.restore(); return;
    }
  } else if (state.panel === 'fusebox') {
    panelShell(ctx, state, 'FUSE BOX', 'pencil label: SAFE + LAMPS');
    ctx.fillStyle = '#5d4a33'; rr(ctx, cx - 170, 230, 340, 240, 16); ctx.fill();
    ctx.strokeStyle = P.brass; ctx.lineWidth = 3; ctx.stroke();
    if (state.powerOn) drawItemGlyph(ctx, 'fuse', cx, 346, 44, P.copper);
    else txt(ctx, has(state, 'fuse') ? 'select the fuse below,\nthen click the slot' : 'one empty slot', cx, 340, 19, P.cream, 'center', '700');
    drawButtons(ctx, state);
    ctx.restore(); return;
  } else if (state.panel === 'door') {
    panelShell(ctx, state, 'TIDE DOOR — THREE LOCKS', 'padlock · wheel · pressure bolt');
    drawButtons(ctx, state); // buttons first, lock art on top
    // padlock button art
    const px = PANEL.x + 131, py = 308;
    ctx.strokeStyle = P.brass; ctx.lineWidth = 10; ctx.beginPath();
    if (state.padlockOpen) ctx.arc(px - 14, py - 34, 30, Math.PI * 0.95, Math.PI * 2.15);
    else ctx.arc(px, py - 30, 30, Math.PI, Math.PI * 2);
    ctx.stroke();
    rr(ctx, px - 42, py - 30, 84, 74, 10); ctx.fillStyle = state.padlockOpen ? '#8a6a34' : P.brass; ctx.fill();
    ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(px, py + 2, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(px - 4, py + 2, 8, 22);
    if (state.wheelOn) drawItemGlyph(ctx, 'wheel', cx, 308, 56, P.brassLight);
    else {
      ctx.fillStyle = P.brass; ctx.beginPath(); ctx.arc(cx, 308, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(cx, 308, 11, 0, Math.PI * 2); ctx.fill();
      txt(ctx, 'handle missing', cx, 356, 15, P.cream, 'center');
    }
    txt(ctx, 'PRESSURE', PANEL.x + PANEL.w - 131, 228, 16, P.ink, 'center', '700');
    ['ebb', 'flood', 'ebb'].forEach((s, i) => {
      ctx.fillStyle = state.wheelTurns.length > i ? P.teal : 'rgba(23,56,59,0.18)';
      ctx.beginPath(); ctx.arc(PANEL.x + PANEL.w - 165 + i * 34, 446, 12, 0, Math.PI * 2); ctx.fill();
      txt(ctx, s[0].toUpperCase(), PANEL.x + PANEL.w - 165 + i * 34, 447, 13, P.cream, 'center', '700');
    });
    txt(ctx, 'ebb = left · flood = right', PANEL.x + PANEL.w - 131, 482, 15, '#5d6d66', 'center');
    ctx.restore(); return;
  } else if (state.panel === 'notebook') {
    panelShell(ctx, state, 'NOTEBOOK', 'every clue you have actually found');
    let y = 228;
    if (!state.clues.length) txt(ctx, 'Nothing yet. Click the room — it talks.', cx, y, 18, '#5d6d66', 'center');
    for (const clue of state.clues) {
      y = wrap(ctx, '• ' + CLUES[clue], cx, y, 520, 17, P.ink, 24) + 34;
      if (y > 540) break;
    }
    const held = state.inventory.map((i) => ITEMS[i].name).join(' · ') || 'empty pockets';
    txt(ctx, `Carrying: ${held}`, cx, 556, 15, P.teal, 'center', '700');
  }
  drawButtons(ctx, state);
  ctx.restore();
  void t;
}

export function drawOverlay(ctx, state, t) {
  if (state.mode === 'play') return;
  ctx.fillStyle = state.mode === 'title' ? 'rgba(10,38,40,0.55)' : 'rgba(10,38,40,0.66)';
  ctx.fillRect(0, 0, 1280, 720);
  const cx = 640;
  if (state.mode === 'title') {
    txt(ctx, "THE TIDEMAKER'S STUDY", cx, 218, 52, P.cream, 'center', '700');
    txt(ctx, 'One room. Three locks. Twelve minutes of tide.', cx, 272, 22, P.dawnSoft, 'center');
    wrap(ctx, 'Your father locked the study door behind him — padlock, wheel and pressure bolt. Everything you need is in plain sight: a letter, a tide chart, four dotted flags, a stopped clock. Chain the clues in the order the room teaches them.',
      cx, 330, 760, 19, '#e8f0e4', 29);
    rr(ctx, cx - 170, 452, 340, 64, 14); ctx.fillStyle = P.brass; ctx.fill();
    txt(ctx, '▶  ENTER THE STUDY', cx, 485, 23, P.ink, 'center', '700');
    txt(ctx, 'mouse to search · click item, then where it belongs · H hint · N notebook', cx, 552, 16, '#bfe0dc', 'center');
  } else if (state.mode === 'won') {
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, 'rgba(247,217,168,0.25)'); g.addColorStop(1, 'rgba(28,90,107,0.25)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
    txt(ctx, '☀  YOU ARE OUT', cx, 226, 54, P.cream, 'center', '700');
    txt(ctx, 'Ebb, flood, ebb — and dawn over the harbour.', cx, 282, 22, P.dawnSoft, 'center');
    const mins = Math.floor(state.elapsed / 60), secs = Math.floor(state.elapsed % 60);
    txt(ctx, `Escaped in ${mins}:${String(secs).padStart(2, '0')} · ${state.clicks} clicks · ${state.hints} hint(s)`, cx, 348, 20, '#e8f0e4', 'center');
    txt(ctx, `SCORE  ${score(state)}`, cx, 398, 34, P.brassLight, 'center', '700');
    rr(ctx, cx - 170, 452, 340, 64, 14); ctx.fillStyle = P.brass; ctx.fill();
    txt(ctx, '↻  PLAY AGAIN', cx, 485, 23, P.ink, 'center', '700');
  } else {
    txt(ctx, '🌊  THE TIDE WINS', cx, 236, 50, P.cream, 'center', '700');
    wrap(ctx, 'Water over the step, bell ringing, fern unbothered. The clues were all in plain sight — run the chain again, faster.',
      cx, 320, 700, 20, '#e8f0e4', 30);
    rr(ctx, cx - 170, 452, 340, 64, 14); ctx.fillStyle = P.brass; ctx.fill();
    txt(ctx, '↻  TRY AGAIN', cx, 485, 23, P.ink, 'center', '700');
  }
  void t;
}

export function overlayButtonAt(state, x, y) {
  if (state.mode === 'play') return false;
  return x >= 470 && x <= 810 && y >= 452 && y <= 516;
}
