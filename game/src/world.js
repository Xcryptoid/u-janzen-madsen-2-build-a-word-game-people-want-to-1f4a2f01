// Wordgrow — the game state. Pure logic, no drawing, no DOM: the renderer reads
// this state and the input layer calls these methods. The rules live here and
// nowhere else, so the autopilot, the hint, and the player all play the same game.
import { START_WORDS, isWord, isOneLetterGrowth, findNext, letterCounts } from './words.js';

export const CLOCK_START = 90;
export const CLOCK_BONUS = 4;
export const MAX_STRIKES = 3;
export const HINT_COST = 5;
export const POINTS_PER_LETTER = 10;
export const POINTS_PER_STREAK = 5;

export function pickStart(rng) {
  return START_WORDS[Math.floor(rng() * START_WORDS.length)];
}

// A fresh run: one start word on the ladder, a full clock, three strikes.
export function newRun(startWord) {
  return {
    screen: 'title',
    startWord,
    chain: [startWord],
    typed: '',
    clock: CLOCK_START,
    score: 0,
    streak: 0,
    bestStreak: 0,
    strikes: MAX_STRIKES,
    hintsUsed: 0,
    wordsPlayed: 0,
    longestWord: startWord.length,
    message: '',
    messageKind: '',
    events: [],
    overReason: '',
  };
}

export function currentWord(state) {
  return state.chain[state.chain.length - 1];
}

// The ghost tiles: the letters of the current word, each shown once, in the order
// they appear, plus one empty slot where the new letter goes. As the player types,
// each typed letter claims the matching ghost tile.
export function ghostTiles(state) {
  const used = letterCounts(state.typed);
  const tiles = [];
  for (const ch of currentWord(state)) {
    const claimed = (used[ch] || 0) > 0;
    if (claimed) used[ch] -= 1;
    tiles.push({ ch, claimed });
  }
  tiles.push({ ch: '', claimed: false });
  return tiles;
}

// Why a typed word was rejected, in plain words the player can act on.
export function rejectionReason(state, word) {
  const cur = currentWord(state);
  if (word.length !== cur.length + 1) {
    return `needs ${cur.length + 1} letters — ${cur} plus one`;
  }
  if (!isWord(word)) return `${word.toUpperCase()} is not in the dictionary`;
  if (!isOneLetterGrowth(cur, word)) {
    return `use every letter of ${cur.toUpperCase()} plus one new letter`;
  }
  return '';
}

export function submitWord(state, word) {
  const cur = currentWord(state);
  const reason = rejectionReason(state, word);
  if (reason) {
    state.strikes -= 1;
    state.streak = 0;
    state.message = reason;
    state.messageKind = 'bad';
    state.typed = '';
    state.events.push({ kind: 'strike', word, reason, strikesLeft: state.strikes });
    if (state.strikes <= 0) {
      state.screen = 'over';
      state.overReason = 'out of strikes';
      state.events.push({ kind: 'over', reason: state.overReason });
    }
    return false;
  }
  state.chain.push(word);
  state.wordsPlayed += 1;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.longestWord = Math.max(state.longestWord, word.length);
  state.score += word.length * POINTS_PER_LETTER + state.streak * POINTS_PER_STREAK;
  state.clock = Math.min(CLOCK_START, state.clock + CLOCK_BONUS);
  state.message = `+${word.length * POINTS_PER_LETTER + state.streak * POINTS_PER_STREAK} — ${word.toUpperCase()} grows the chain`;
  state.messageKind = 'good';
  state.typed = '';
  state.events.push({ kind: 'word', word, score: state.score, streak: state.streak });
  return true;
}

// The hint reveals one legal next word and costs points plus the streak. It never
// invents a word: it only ever shows a word findNext already proved legal.
export function useHint(state) {
  const options = findNext(currentWord(state));
  if (options.length === 0) {
    state.message = `no word grows from ${currentWord(state).toUpperCase()} — the chain ends here`;
    state.messageKind = 'bad';
    return null;
  }
  const hint = options[0];
  state.score = Math.max(0, state.score - HINT_COST);
  state.streak = 0;
  state.hintsUsed += 1;
  state.message = `hint: ${hint.toUpperCase()} (cost ${HINT_COST} pts)`;
  state.messageKind = 'hint';
  state.events.push({ kind: 'hint', word: hint });
  return hint;
}

export function tick(state, dt) {
  if (state.screen !== 'play') return;
  state.clock -= dt;
  if (state.clock <= 0) {
    state.clock = 0;
    state.screen = 'over';
    state.overReason = 'time up';
    state.events.push({ kind: 'over', reason: state.overReason });
  }
}

export function typeLetter(state, ch) {
  if (state.screen !== 'play') return;
  if (state.typed.length >= currentWord(state).length + 1) return;
  state.typed += ch.toLowerCase();
  state.message = '';
}

export function backspace(state) {
  if (state.screen !== 'play') return;
  state.typed = state.typed.slice(0, -1);
}

export function startPlaying(state) {
  state.screen = 'play';
  state.events.push({ kind: 'start', word: state.startWord });
}

export function togglePause(state) {
  if (state.screen === 'play') state.screen = 'paused';
  else if (state.screen === 'paused') state.screen = 'play';
}

export function summary(state) {
  return {
    score: state.score,
    wordsPlayed: state.wordsPlayed,
    longestWord: state.longestWord,
    bestStreak: state.bestStreak,
    hintsUsed: state.hintsUsed,
    chain: [...state.chain],
    overReason: state.overReason,
  };
}
