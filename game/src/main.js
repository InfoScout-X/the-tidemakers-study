// The Tidemaker's Study — entry point. Wires canvas, input, sound and
// the render loop; ?shot=1..4 poses the room for screenshots.
import { VIEW_W, VIEW_H } from './config.js';
import { createState, tick, say, selfTest } from './state.js';
import { drawRoom } from './render-room.js';
import { drawPanel, drawOverlay } from './render-panels.js';
import { handleClick, handleKey, hotspotAt } from './input.js';
import { playCue } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const state = createState();

function poseForShot(n) {
  state.mode = 'play';
  state.drawerOpen = true; state.ventOpen = true; state.powerOn = true;
  state.clues = ['letter', 'chart', 'flags'];
  state.elapsed = 214;
  if (n === 1) {
    state.compartmentOpen = true;
    state.clockHour = 6; state.clockMinute = 40;
    state.inventory = ['screwdriver', 'letter', 'brassKey'];
    state.selected = 'brassKey';
    state.hover = 'door';
    say(state, 'Brass key in hand. The safe is counting something — four dotted flags.');
  } else if (n === 2) {
    state.compartmentOpen = true;
    state.clockHour = 6; state.clockMinute = 40;
    state.inventory = ['screwdriver', 'letter', 'brassKey'];
    state.selected = 'brassKey';
    state.panel = 'safe'; state.keypad = '31';
    say(state, '3… 1… the flags, left to right.');
  } else if (n === 3) {
    state.compartmentOpen = true;
    state.clockHour = 6; state.clockMinute = 40;
    state.inventory = ['screwdriver', 'letter'];
    state.selected = 'letter';
    state.panel = 'clock';
    say(state, '6:40 — low water. Behind you, the bookshelf clicks open.');
  } else if (n === 4) {
    state.compartmentOpen = true; state.safeOpen = true;
    state.clockHour = 6; state.clockMinute = 40;
    state.inventory = ['screwdriver', 'letter', 'brassKey'];
    state.padlockOpen = true; state.wheelOn = true;
    state.wheelTurns = ['ebb', 'flood'];
    state.panel = 'door';
    say(state, 'Ebb… flood… one turn to go.');
  }
}

const shotParam = new URLSearchParams(location.search).get('shot')
  || (window.__SHOT ? String(window.__SHOT) : null);
if (shotParam) poseForShot(Number(shotParam));

function toRoomCoords(event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - r.left) / r.width * VIEW_W,
    y: (event.clientY - r.top) / r.height * VIEW_H,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toRoomCoords(event);
  const spot = state.mode === 'play' && !state.panel ? hotspotAt(x, y) : null;
  state.hover = spot ? spot.id : null;
});
canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toRoomCoords(event);
  const cue = handleClick(state, x, y);
  playCue(cue, state.muted);
  if (statusEl) statusEl.textContent = state.message;
});
window.addEventListener('keydown', (event) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) event.preventDefault();
  const cue = handleKey(state, event.key);
  playCue(cue, state.muted);
  if (statusEl) statusEl.textContent = state.message;
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shotParam) tick(state, dt);
  else if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.4);
  if (state.mode === 'won' && state.doorSwing < 1) state.doorSwing = Math.min(1, state.doorSwing + dt);
  const t = now / 1000;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawRoom(ctx, state, t);
  drawPanel(ctx, state, t);
  drawOverlay(ctx, state, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__tide = { state, selfTest };
