// Fixed numbers the whole game shares: the virtual screen, timing that sets the pace, and the
// warm dusk palette every scene, character and panel is painted from.

/** The game paints into a fixed 1280 x 720 virtual screen, letterboxed to fit the window. */
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
/** The painted scene fills the top 600 px; the inventory strip and objective line sit beneath. */
export const STAGE_HEIGHT = 600;

/** Walking speed in px/s at full size: fast enough that a click answers at once. */
export const WALK_SPEED = 470;
/** A double-click on the floor or an exit runs instead of walks. */
export const RUN_FACTOR = 1.8;
/** Two clicks this close together (seconds) count as a double-click. */
export const DOUBLE_CLICK_SECONDS = 0.32;

/** Speech types out this fast; a click shows the whole line, a second click moves on. */
export const TYPE_CHARS_PER_SECOND = 95;
/** How long a finished line stays up before moving on by itself. */
export const LINE_HOLD_BASE = 1.1;
export const LINE_HOLD_PER_CHAR = 0.038;
export const LINE_HOLD_MAX = 5.5;

/** Scene changes fade out and in this quickly. */
export const FADE_SECONDS = 0.22;

/** The inventory strip: how many slots, and where. */
export const INVENTORY_SLOTS = 8;
export const SLOT_SIZE = 78;
export const SLOT_GAP = 8;
export const SLOT_LEFT = 22;
export const SLOT_TOP = STAGE_HEIGHT + 14;

export const FONT_SERIF = '"Georgia", "DejaVu Serif", "Liberation Serif", serif';
export const FONT_SANS = '"Trebuchet MS", "DejaVu Sans", "Liberation Sans", sans-serif';

/** The painted palette: dusk plums and corals, lamplight ambers, sea teals. */
export const PALETTE = {
  ink: '#1c1320',
  night: '#1a1730',
  plum: '#3b2340',
  dusk: '#6b3a55',
  rose: '#a8506a',
  coral: '#e0785a',
  apricot: '#f09a62',
  amber: '#f2b45a',
  glow: '#ffd889',
  cream: '#f6e6c8',
  parchment: '#ead3a8',
  sea: '#24435a',
  seaDeep: '#152838',
  teal: '#2f6f73',
  tealLight: '#58a39b',
  moss: '#5d7a4a',
  mossDark: '#34472f',
  rust: '#b5452c',
  rustDark: '#7c2b1f',
  ochre: '#d39a3a',
  stone: '#8a7468',
  stoneDark: '#5a4842',
  wood: '#7a4c32',
  woodDark: '#432a1f',
  navy: '#26304a',
  fog: '#e8d8de',
};

/** Each speaker's name plate colour in the dialogue box. */
export const SPEAKER_STYLE = {
  tamsin: { name: 'Tamsin', plate: '#b5452c', text: '#fff3df' },
  bram: { name: 'Bram', plate: '#2c3e57', text: '#ffe1a0' },
  admiral: { name: 'The Admiral', plate: '#e8e2d6', text: '#2a2230' },
  narrator: { name: '', plate: '#3b2340', text: '#f6e6c8' },
};
