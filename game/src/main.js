// Wordgrow — boot and frame loop. The canvas is fixed at 1280x720 and the loop runs
// on a fixed 1/60 step, so the clock drains at the same rate on every machine. The
// best score is kept in localStorage under the key from config.js. In shot mode
// (?shot=start|play|end) the autopilot stages one scene, draws it once, and marks
// the frame ready; in normal play the loop runs and marks readiness after two
// paints, which is how the screenshot harness knows the first frame is up.
import { draw } from './render.js';
import { newRun, pickStart, tick } from './world.js';
import { attachInput } from './input.js';
import { createRandom } from './random.js';
import { runShot } from './shots.js';
import { FIELD, STEP, BEST_KEY } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(location.search);
const seedParam = Number(params.get('seed'));
const seed = Number.isInteger(seedParam) && seedParam > 0 ? seedParam : (Date.now() % 2147483647);
const rng = createRandom(seed);
const state = newRun(pickStart(rng));
attachInput(canvas, state, rng);

let best = 0;
try {
  best = Number(localStorage.getItem(BEST_KEY)) || 0;
} catch {
  best = 0;
}

function saveBest() {
  if (state.score > best) {
    best = state.score;
    try {
      localStorage.setItem(BEST_KEY, String(best));
    } catch {
      // Private mode or no storage: the run still counts, it just is not kept.
    }
  }
}

const shot = params.get('shot');
if (shot) {
  runShot(state, shot);
  draw(ctx, state, FIELD.width, FIELD.height, best);
  window.__shotReady = true;
} else {
  let last = performance.now();
  let acc = 0;
  let paints = 0;
  let saved = false;
  const frame = (now) => {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= STEP) {
      tick(state, STEP);
      acc -= STEP;
    }
    draw(ctx, state, FIELD.width, FIELD.height, best);
    paints += 1;
    if (paints === 2) window.__shotReady = true;
    if (state.screen === 'over' && !saved) {
      saved = true;
      saveBest();
    } else if (state.screen !== 'over') {
      saved = false;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
