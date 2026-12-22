// Mouse and keyboard for The Tidemaker's Study. Clicks land on the
// panel buttons first, then the inventory, then the room hotspots;
// every action returns a sound cue name for main.js to play.
import { HOTSPOTS, ITEMS } from './config.js';
import {
  interact, useFuse, turnClock, pressKeypad, doorAction, hint, say, createState,
} from './state.js';
import { panelButtons, overlayButtonAt } from './render-panels.js';
import { inventorySlotAt } from './render-room.js';

export function hotspotAt(x, y) {
  // Door first: it overlaps nothing, but its label matters most.
  const sorted = [...HOTSPOTS].sort((a, b) => (a.w * a.h) - (b.w * b.h));
  return sorted.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
}

function cueFor(before, state) {
  if (state.mode === 'won' && before.mode !== 'won') return 'win';
  if (state.shake > 0 && before.shake === 0) return 'deny';
  if (state.powerOn && !before.powerOn) return 'power';
  if ((state.padlockOpen && !before.padlockOpen)
      || (state.safeOpen && !before.safeOpen)
      || (state.compartmentOpen && !before.compartmentOpen)) return 'unlock';
  if (state.wheelOn && !before.wheelOn) return 'clunk';
  if (state.inventory.length > before.inventory.length) return 'pickup';
  return 'click';
}

export function handleClick(state, x, y) {
  const before = { ...state, inventory: [...state.inventory] };
  if (state.mode !== 'play') {
    if (overlayButtonAt(state, x, y)) {
      const fresh = createState();
      fresh.mode = 'play'; fresh.muted = state.muted;
      Object.assign(state, fresh);
      say(state, 'The tide door clicks shut behind you. Search the study — everything is in plain sight.');
      return 'unlock';
    }
    return 'click';
  }
  // inventory selection works even with a panel open (fuse, key, handle)
  const slot = inventorySlotAt(x, y);
  if (slot >= 0 && state.inventory[slot]) {
    const item = state.inventory[slot];
    state.selected = state.selected === item ? null : item;
    say(state, state.selected ? `${ITEMS[item].name} selected. ${ITEMS[item].note}` : `${ITEMS[item].name} put away.`);
    return 'click';
  }
  if (state.panel) {
    const btn = panelButtons(state).find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (!btn) return 'click';
    if (btn.id === 'close') { state.panel = null; return 'click'; }
    if (btn.id === 'hour-') turnClock(state, -1, 0);
    else if (btn.id === 'hour+') turnClock(state, 1, 0);
    else if (btn.id === 'min-') turnClock(state, 0, -5);
    else if (btn.id === 'min+') turnClock(state, 0, 5);
    else if (btn.id.startsWith('key:')) { pressKeypad(state, btn.id.slice(4)); return cueFor(before, state) === 'click' ? 'key' : cueFor(before, state); }
    else if (btn.id === 'fuse-slot') useFuse(state);
    else doorAction(state, btn.id);
    return cueFor(before, state);
  }
  const spot = hotspotAt(x, y);
  if (spot) { interact(state, spot.id); return cueFor(before, state); }
  return 'click';
}

export function handleKey(state, key) {
  const before = { ...state, inventory: [...state.inventory] };
  const k = key.toLowerCase();
  if (state.mode !== 'play' && (k === 'enter' || k === ' ')) {
    return handleClick(state, 640, 484);
  }
  if (k === 'escape') { state.panel = null; return 'click'; }
  if (k === 'm') { state.muted = !state.muted; say(state, state.muted ? 'Sound off.' : 'Sound on.'); return 'click'; }
  if (k === 'r') {
    const fresh = createState(); fresh.mode = 'play'; fresh.muted = state.muted;
    Object.assign(state, fresh);
    say(state, 'Again. The tide resets its twelve minutes.');
    return 'unlock';
  }
  if (state.mode !== 'play') return 'click';
  if (k === 'h') { hint(state); return 'click'; }
  if (k === 'n') { state.panel = state.panel === 'notebook' ? null : 'notebook'; return 'click'; }
  if (state.panel === 'safe' && /^[0-9]$/.test(k)) { pressKeypad(state, k); return 'key'; }
  if (state.panel === 'safe' && k === 'enter') { pressKeypad(state, 'E'); return cueFor(before, state); }
  if (state.panel === 'safe' && k === 'backspace') { pressKeypad(state, 'C'); return 'key'; }
  if (state.panel === 'clock') {
    if (k === 'arrowleft') { turnClock(state, 0, -5); return cueFor(before, state); }
    if (k === 'arrowright') { turnClock(state, 0, 5); return cueFor(before, state); }
    if (k === 'arrowup') { turnClock(state, 1, 0); return cueFor(before, state); }
    if (k === 'arrowdown') { turnClock(state, -1, 0); return cueFor(before, state); }
  }
  if (state.panel === 'door') {
    if (k === 'arrowleft') { doorAction(state, 'ebb'); return cueFor(before, state); }
    if (k === 'arrowright') { doorAction(state, 'flood'); return cueFor(before, state); }
  }
  return 'click';
}
