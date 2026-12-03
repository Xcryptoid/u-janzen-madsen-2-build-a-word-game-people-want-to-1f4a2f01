// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The clock a run starts with, in seconds, and the most it can hold after bonuses. */
export const CLOCK = { start: 90, max: 90, bonusPerWord: 4 };

/** Strikes that end a run, and the points a hint costs. */
export const STRIKES = 3;
export const HINT_COST = 5;

/** Points: each valid word scores its length times this, plus the streak times this. */
export const SCORE = { perLetter: 10, perStreak: 5 };

/** How many words of the chain the ladder shows at once. */
export const LADDER_SHOWN = 7;

/** The letters of the alphabet strip, in the order the player sees them. */
export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export const PALETTE = {
  paper: '#f6f1e3',
  paperDeep: '#efe7d2',
  ink: '#23201a',
  muted: '#7a7263',
  tile: '#2f6f6a',
  tileText: '#f6f1e3',
  tileGhost: '#d8cfae',
  tileGhostText: '#8a7f63',
  tileGood: '#3d8a4f',
  tileBad: '#c0453e',
  accent: '#d98e2b',
  accentText: '#23201a',
  panel: '#fffdf4',
  line: '#cfc4a4',
  clock: '#3d8a4f',
  clockLow: '#c0453e',
  heart: '#c0453e',
  heartEmpty: '#d8cfae',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'wordgrow.best';
