// Wordgrow — the autopilot that stages the three screenshots. Each scene is a fixed,
// seeded play-through, so the same query always paints the same frame: the title,
// a round in progress, and the end of a run. It only ever plays legal moves, using
// the same submitWord the player uses, so a screenshot can never show a state the
// real game cannot reach.
import { newRun, startPlaying, submitWord, typeLetter } from './world.js';
import { findNext } from './words.js';

function resetTo(state, startWord) {
  Object.assign(state, newRun(startWord));
}

export function runShot(state, name) {
  if (name === 'start') {
    resetTo(state, 'cat');
    return;
  }
  if (name === 'play') {
    resetTo(state, 'cat');
    startPlaying(state);
    // Grow a short chain, then type the first two letters of a legal next word
    // without submitting, so the ghost tiles show claimed letters and the typed
    // buffer shows a word in progress.
    for (const w of ['cart', 'crate', 'carpet']) submitWord(state, w);
    const next = findNext('carpet')[0];
    if (next) {
      typeLetter(state, next[0]);
      typeLetter(state, next[1]);
    }
    return;
  }
  if (name === 'end') {
    resetTo(state, 'cat');
    startPlaying(state);
    for (const w of ['cart', 'crate', 'carpet', 'capture', 'captures']) submitWord(state, w);
    state.clock = 0;
    state.screen = 'over';
    state.overReason = 'time up';
    return;
  }
  resetTo(state, 'cat');
}
