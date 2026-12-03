// Wordgrow — keyboard and pointer input. It translates raw events into world.js
// calls and never touches the canvas itself. Clicks are resolved against the
// regions render.js laid out on the last frame.
import { REGIONS } from './render.js';
import {
  typeLetter, backspace, submitWord, useHint,
  startPlaying, togglePause, newRun, pickStart,
} from './world.js';

function inside(r, x, y) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function attachInput(canvas, state, rng) {
  const fresh = () => {
    const next = newRun(pickStart(rng));
    Object.keys(state).forEach((k) => delete state[k]);
    Object.assign(state, next);
  };

  function onKey(e) {
    const key = e.key;
    if (state.screen === 'title') {
      if (key === 'Enter' || key === ' ') { startPlaying(state); e.preventDefault(); }
      return;
    }
    if (state.screen === 'over') {
      if (key === 'r' || key === 'R' || key === 'Enter') { fresh(); startPlaying(state); }
      return;
    }
    if (key === 'Escape') { togglePause(state); return; }
    if (state.screen !== 'play') {
      if (state.screen === 'paused' && (key === 'Enter' || key === ' ')) togglePause(state);
      return;
    }
    if (key === 'Enter') {
      if (state.typed.length > 0) submitWord(state, state.typed);
    } else if (key === 'Backspace') {
      backspace(state);
    } else if (key === '/') {
      useHint(state);
    } else if (/^[a-zA-Z]$/.test(key)) {
      typeLetter(state, key);
    }
  }

  function onPointer(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    if (state.screen === 'title') {
      if (inside(REGIONS.start, x, y)) startPlaying(state);
      return;
    }
    if (state.screen === 'over') {
      if (inside(REGIONS.restart, x, y)) { fresh(); startPlaying(state); }
      return;
    }
    if (state.screen === 'paused') {
      togglePause(state);
      return;
    }
    if (state.screen !== 'play') return;
    if (inside(REGIONS.hint, x, y)) { useHint(state); return; }
    for (const b of REGIONS.alphabet) {
      if (inside(b, x, y)) { typeLetter(state, b.ch); return; }
    }
  }

  window.addEventListener('keydown', onKey);
  canvas.addEventListener('pointerdown', onPointer);
  return () => {
    window.removeEventListener('keydown', onKey);
    canvas.removeEventListener('pointerdown', onPointer);
  };
}
