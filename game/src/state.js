// Pure puzzle state for The Tidemaker's Study: no canvas, no DOM,
// so the whole clue chain can be self-tested in Node.
import { LOW_WATER, SAFE_CODE, WHEEL_SEQUENCE, TIDE_SECONDS } from './config.js';

export function createState() {
  return {
    mode: 'title', // title | play | won | lost
    panel: null, // chart | letter | clock | safe | fusebox | door | notebook | null
    inventory: [], selected: null,
    clues: [], message: '', messageAt: 0,
    drawerOpen: false, ventOpen: false, powerOn: false,
    clockHour: 11, clockMinute: 5, compartmentOpen: false,
    keypad: '', safeOpen: false,
    padlockOpen: false, wheelOn: false, wheelTurns: [],
    hints: 0, clicks: 0, elapsed: 0, lastProgressAt: 0, muted: false,
    hover: null, shake: 0, doorSwing: 0,
  };
}

export function has(state, item) { return state.inventory.includes(item); }

function give(state, item, text) {
  if (!has(state, item)) state.inventory.push(item);
  state.selected = item;
  return say(state, text, true);
}
function learn(state, clue) { if (!state.clues.includes(clue)) state.clues.push(clue); }
export function say(state, text, progress = false) {
  state.message = text;
  if (progress) state.lastProgressAt = state.elapsed;
  return text;
}

export function objective(state) {
  if (state.mode === 'won') return 'Out. The tide can have the study.';
  if (!has(state, 'screwdriver') && !state.ventOpen) return 'Search the study. The tide door has three locks.';
  if (!state.powerOn) return 'Something in this room wants power before it will talk.';
  if (!state.compartmentOpen) return 'Power hums. Now: what time does this room keep?';
  if (!state.safeOpen) return 'Brass key in hand. The safe is counting something.';
  if (!state.padlockOpen || !state.wheelOn) return 'Padlock, wheel, pressure. Finish the door.';
  return 'Ebb, flood, ebb — then push.';
}

// One click on a room hotspot. Returns the message to show.
export function interact(state, id) {
  state.clicks++;
  const sel = state.selected;
  switch (id) {
    case 'chart':
      learn(state, 'chart'); state.panel = 'chart';
      return say(state, 'The tide chart, framed like a portrait. Low water is circled twice.', true);
    case 'flags':
      learn(state, 'flags');
      return say(state, 'Four signal flags, dotted like dice. Nobody hangs those for decoration.', true);
    case 'window':
      return say(state, 'Harbour water, climbing the steps outside. Twelve minutes, give or take a gull.');
    case 'desk':
      if (!state.drawerOpen) {
        state.drawerOpen = true; learn(state, 'letter');
        if (!has(state, 'letter')) state.inventory.push('letter');
        return give(state, 'screwdriver', 'Drawer: a screwdriver, and a letter in your father\'s hand. Both yours now.');
      }
      state.panel = 'letter';
      return say(state, 'The letter again. He always did hide instructions in plain sight.');
    case 'vent':
      if (state.ventOpen) return say(state, 'The vent sighs harbour air. Nothing else in there but dust and a gull feather.');
      if (sel === 'screwdriver') {
        state.ventOpen = true;
        return give(state, 'fuse', 'Four screws, one tide fuse tucked behind the vent. Someone planned this.');
      }
      return say(state, has(state, 'screwdriver')
        ? 'Four flat-head screws. Select the screwdriver, then click the vent.'
        : 'A vent cover, screwed shut. You need a flat-head screwdriver.');
    case 'fusebox':
      state.panel = 'fusebox';
      return say(state, state.powerOn ? 'The fuse sits warm. The room hums.' : 'One empty fuse slot, labelled in pencil: SAFE + LAMPS.');
    case 'clock':
      state.panel = 'clock';
      return say(state, state.compartmentOpen
        ? 'The clock ticks at low water now, smug as a cat.'
        : 'The study clock, stopped at 11:05. Its hands move if you turn the dial.');
    case 'shelf':
      if (state.compartmentOpen && !has(state, 'brassKey'))
        return give(state, 'brassKey', 'A brass key in the clock\'s compartment, on a hook shaped like a wave.');
      return say(state, state.compartmentOpen
        ? 'The little compartment behind the tide tables stands open and empty.'
        : 'Tide tables, almanacs, a novel with the last page torn out. One shelf sounds hollow.');
    case 'safe':
      state.panel = 'safe';
      return say(state, state.safeOpen ? 'The safe stands open.' : state.powerOn
        ? 'The keypad wakes, four digits waiting.'
        : 'A wall safe with a dead keypad. No power, no opinion.');
    case 'plant':
      return say(state, 'A salt fern, thriving on neglect. Under the pot: a ring stain, nothing more.');
    case 'rug':
      return say(state, 'Under the rug: floorboards, and a chalk arrow pointing at the tide door. Helpful, father.');
    case 'door':
      state.panel = 'door';
      return say(state, 'Three locks: brass padlock, missing wheel handle, pressure bolt. In that order, mostly.');
    default:
      return say(state, 'Nothing answers that click.');
  }
}

export function useFuse(state) {
  if (state.powerOn) return say(state, 'Already humming.');
  if (!has(state, 'fuse')) return say(state, 'An empty slot. Find a fuse first — somewhere screwed shut, perhaps.');
  if (state.selected !== 'fuse') return say(state, 'Select the tide fuse in your inventory, then click the slot.');
  state.inventory = state.inventory.filter((i) => i !== 'fuse');
  state.selected = null; state.powerOn = true;
  return say(state, 'Click. Lamps, keypad, and somewhere a relay wakes up. Power.', true);
}

export function turnClock(state, dHour, dMinute) {
  state.clockHour = (state.clockHour + dHour + 12) % 12 || 12;
  state.clockMinute = (state.clockMinute + dMinute + 60) % 60;
  if (!state.compartmentOpen
      && state.clockHour === LOW_WATER.hour % 12
      && state.clockMinute === LOW_WATER.minute) {
    state.compartmentOpen = true;
    return say(state, '6:40. Behind you, the bookshelf clicks — a compartment springs open.', true);
  }
  return say(state, `The hands settle at ${state.clockHour}:${String(state.clockMinute).padStart(2, '0')}. The room holds its breath.`);
}

export function pressKeypad(state, digit) {
  if (!state.powerOn) return say(state, 'Dead keys. The safe needs power first.');
  if (state.safeOpen) return say(state, 'Already open.');
  if (digit === 'C') { state.keypad = ''; return say(state, 'Cleared.'); }
  if (digit === 'E') {
    if (state.keypad === SAFE_CODE) {
      state.safeOpen = true; learn(state, 'safeNote');
      return give(state, 'wheelHandle', '3-1-4-2. The safe opens: a wheel handle, and a note about ebb and flood.');
    }
    state.keypad = ''; state.shake = 1;
    return say(state, 'A flat buzz. The flags would not lie — count their dots again, left to right.');
  }
  if (state.keypad.length < 4) state.keypad += digit;
  return say(state, `${state.keypad.length} digit${state.keypad.length === 1 ? '' : 's'} in. Enter when sure.`);
}

export function doorAction(state, action) {
  if (action === 'padlock') {
    if (state.padlockOpen) return say(state, 'The padlock hangs open, beaten fair and square.');
    if (!has(state, 'brassKey')) return say(state, 'A brass padlock. Its key is somewhere in this room, kept by a clock, perhaps.');
    if (state.selected !== 'brassKey') return say(state, 'Select the brass key, then click the padlock.');
    state.padlockOpen = true;
    return say(state, 'The brass key turns like it was oiled yesterday. One lock down.', true);
  }
  if (action === 'wheel') {
    if (state.wheelOn) return say(state, 'The wheel is seated. Turn it: ebb, flood, ebb.');
    if (!has(state, 'wheelHandle')) return say(state, 'A bare spindle. The wheel handle is locked away — a safe would be a sensible place.');
    if (state.selected !== 'wheelHandle') return say(state, 'Select the wheel handle, then click the spindle.');
    state.wheelOn = true;
    state.inventory = state.inventory.filter((i) => i !== 'wheelHandle');
    state.selected = null;
    return say(state, 'The handle seats with a clunk. Now the pressure dance.', true);
  }
  if (action === 'ebb' || action === 'flood') {
    if (!state.wheelOn) return say(state, 'No handle, no turning.');
    if (!state.padlockOpen) return say(state, 'The padlock still holds the bolt. Key first.');
    state.wheelTurns.push(action);
    const want = WHEEL_SEQUENCE[state.wheelTurns.length - 1];
    if (action !== want) {
      state.wheelTurns = []; state.shake = 1;
      return say(state, 'The bolt complains and resets. Ebb, flood, ebb — from the top.');
    }
    if (state.wheelTurns.length === WHEEL_SEQUENCE.length) {
      state.mode = 'won'; state.panel = null;
      return say(state, 'Ebb. Flood. Ebb. The bolt slides, the door sighs open on dawn and harbour air.', true);
    }
    return say(state, `${action === 'ebb' ? 'Ebb' : 'Flood'}… the pipes answer. ${WHEEL_SEQUENCE.length - state.wheelTurns.length} turn(s) to go.`, true);
  }
  return say(state, 'The door ignores that.');
}

export function hint(state) {
  state.hints++;
  if (!state.drawerOpen) return say(state, 'Hint: start with the desk. Drawers keep tools and letters.');
  if (!state.ventOpen) return say(state, 'Hint: select the screwdriver, click the vent cover by the floor.');
  if (!state.powerOn) return say(state, 'Hint: select the fuse, open the fuse box, click the empty slot.');
  if (!state.compartmentOpen) return say(state, 'Hint: letter + tide chart. Set the clock dial to low water, 6:40.');
  if (!has(state, 'brassKey')) return say(state, 'Hint: the bookshelf compartment is open. Take the brass key.');
  if (!state.safeOpen) return say(state, 'Hint: count the dots on the four signal flags, left to right. That is the safe code.');
  if (!state.padlockOpen) return say(state, 'Hint: select the brass key, open the tide door panel, click the padlock.');
  if (!state.wheelOn) return say(state, 'Hint: select the wheel handle, click the door spindle.');
  return say(state, 'Hint: turn the wheel ebb (left), flood (right), ebb (left).');
}

export function tick(state, dt) {
  if (state.mode !== 'play') return;
  state.elapsed += dt;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.4);
  if (state.elapsed >= TIDE_SECONDS) {
    state.mode = 'lost'; state.panel = null;
    say(state, 'The tide bell rings. Water over the step — the study keeps you a while longer.');
  }
}

export function score(state) {
  const left = Math.max(0, TIDE_SECONDS - Math.floor(state.elapsed));
  return Math.max(0, left * 2 - state.hints * 120 - state.clicks * 2 + 600);
}

// Walk the intended chain end to end; used by screenshots and Node checks.
export function selfTest() {
  const s = createState(); s.mode = 'play';
  interact(s, 'desk'); interact(s, 'vent'); interact(s, 'fusebox'); useFuse(s);
  interact(s, 'chart'); interact(s, 'clock');
  // 11:05 -> 6:40
  turnClock(s, -5, 35);
  interact(s, 'shelf');
  interact(s, 'flags'); interact(s, 'safe');
  for (const d of SAFE_CODE) pressKeypad(s, d);
  pressKeypad(s, 'E');
  interact(s, 'door');
  s.selected = 'brassKey'; doorAction(s, 'padlock');
  s.selected = 'wheelHandle'; doorAction(s, 'wheel');
  for (const t of WHEEL_SEQUENCE) doorAction(s, t);
  return {
    won: s.mode === 'won', powerOn: s.powerOn, safeOpen: s.safeOpen,
    compartmentOpen: s.compartmentOpen, inventory: [...s.inventory],
    clues: s.clues.length, score: score(s),
  };
}
