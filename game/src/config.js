// The Tidemaker's Study — room layout, items, codes and palette.
// One room, one frame: every lock, clue and tool is visible at once,
// so the puzzle is reading the room, not hunting pixel-wide hotspots.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const TIDE_SECONDS = 12 * 60; // escape before the tide bell

// The chain, in the order the room teaches it:
//   drawer -> screwdriver -> vent -> fuse -> fuse box (power)
//   letter + tide chart -> clock set to low water -> brass key
//   signal flags (dots, left to right) -> safe keypad -> wheel handle
//   brass key + wheel + ebb/flood/ebb turns -> tide door
export const LOW_WATER = { hour: 6, minute: 40 }; // on the tide chart
export const SAFE_CODE = '3142'; // dots on the four signal flags
export const WHEEL_SEQUENCE = ['ebb', 'flood', 'ebb']; // ebb = left, flood = right

export const ITEMS = {
  screwdriver: { name: 'Screwdriver', glyph: 'driver', note: 'Flat head, warm from the drawer.' },
  fuse: { name: 'Tide fuse', glyph: 'fuse', note: 'Ceramic, stamped 15A. Still good.' },
  brassKey: { name: 'Brass key', glyph: 'key', note: 'Heavy. Smells of clock oil.' },
  wheelHandle: { name: 'Wheel handle', glyph: 'wheel', note: 'Fits the tide-door spindle.' },
  letter: { name: "Father's letter", glyph: 'letter', note: 'Read it in the notebook (N).' },
};

export const CLUES = {
  letter: 'Letter: "I set the study clock to low water, never to the hour I leave. The safe counts what the flags show. Ebb, flood, ebb — then push."',
  chart: 'Tide chart: LOW WATER 06:40 · HIGH WATER 12:55. Legend: ebb pulls left, flood pushes right.',
  flags: 'Signal flags above the window: four flags, dotted. Count the dots left to right.',
  door: 'Tide door: a brass padlock, a pressure wheel with its handle missing, and a bolt that only moves at the right pressure.',
  safeNote: 'Note in the safe: "Wheel on. Ebb, flood, ebb. If the bolt complains, start the turns again."',
};

// Clickable regions in room coordinates (1280x720). Generous on purpose:
// the difficulty is the clue chain, never finding the hotspot.
export const HOTSPOTS = [
  { id: 'chart', label: 'Tide chart', x: 52, y: 128, w: 168, h: 196 },
  { id: 'flags', label: 'Signal flags', x: 300, y: 96, w: 300, h: 62 },
  { id: 'window', label: 'Harbour window', x: 330, y: 168, w: 240, h: 238 },
  { id: 'clock', label: 'Study clock', x: 612, y: 118, w: 132, h: 132 },
  { id: 'shelf', label: 'Bookshelf', x: 768, y: 128, w: 196, h: 300 },
  { id: 'safe', label: 'Wall safe · keypad', x: 986, y: 150, w: 128, h: 150 },
  { id: 'fusebox', label: 'Fuse box', x: 986, y: 330, w: 128, h: 104 },
  { id: 'desk', label: 'Desk & drawer', x: 120, y: 448, w: 330, h: 142 },
  { id: 'vent', label: 'Vent cover', x: 520, y: 486, w: 118, h: 92 },
  { id: 'plant', label: 'Salt fern', x: 664, y: 452, w: 104, h: 140 },
  { id: 'rug', label: 'Woven rug', x: 300, y: 596, w: 330, h: 52 },
  { id: 'door', label: 'Tide door · 3 locks', x: 1136, y: 118, w: 122, h: 474 },
];

export const P = { // palette
  wall: '#1d5a5e', wallDark: '#14464a', panel: '#22666a',
  cream: '#f3e6c8', paper: '#efe0ba', ink: '#17383b',
  brass: '#c9973f', brassLight: '#e8bc62', copper: '#b46a41',
  wood: '#7a4a2b', woodDark: '#5d3620', woodLight: '#96633a',
  sea: '#2e7f8c', seaDeep: '#1c5a6b', foam: '#cfe8dd',
  dawn: '#f2b879', dawnSoft: '#f7d9a8', red: '#c8543f',
  green: '#5f9e6e', teal: '#2b7a72', shadow: 'rgba(8,32,34,0.35)',
};
