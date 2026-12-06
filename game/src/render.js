// Wordgrow — everything the player sees, drawn on one canvas. No game logic here:
// it only reads state and paints it. The clickable regions it lays out are kept in
// REGIONS so the input layer can answer clicks without duplicating the layout.
import { currentWord, ghostTiles, summary } from './world.js';
import { LADDER_SHOWN } from './config.js';

export const PALETTE = {
  paper: '#f6f1e3',
  soft: '#efe7d3',
  card: '#fffdf6',
  ink: '#2b2620',
  muted: '#8a8172',
  teal: '#1f7a6d',
  tealSoft: '#cfe6df',
  amber: '#d99a2b',
  red: '#c0392b',
  line: '#ddd2b8',
};

export const REGIONS = { alphabet: [], hint: null, start: null, restart: null, resume: null };

const SERIF = "'DejaVu Serif', Georgia, serif";
const SANS = "'DejaVu Sans', Arial, sans-serif";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function tile(ctx, x, y, size, ch, opts = {}) {
  const { fill = PALETTE.card, stroke = PALETTE.line, color = PALETTE.ink, dashed = false } = opts;
  ctx.save();
  rr(ctx, x, y, size, size, 8);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = stroke;
  if (dashed) ctx.setLineDash([6, 5]);
  ctx.stroke();
  ctx.restore();
  if (ch) {
    ctx.fillStyle = color;
    ctx.font = `700 ${Math.round(size * 0.52)}px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch.toUpperCase(), x + size / 2, y + size / 2 + 2);
  }
}

function drawTopBar(ctx, state, w) {
  // Timer bar.
  ctx.fillStyle = PALETTE.line;
  ctx.fillRect(24, 14, w - 48, 10);
  const frac = Math.max(0, state.clock / 90);
  ctx.fillStyle = frac > 0.25 ? PALETTE.teal : PALETTE.red;
  ctx.fillRect(24, 14, (w - 48) * frac, 10);
  // Score, streak, strikes.
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `700 26px ${SANS}`;
  ctx.fillText(`SCORE ${state.score}`, 24, 52);
  ctx.textAlign = 'center';
  ctx.fillText(`STREAK ${state.streak}`, w / 2, 52);
  ctx.textAlign = 'right';
  let hearts = '';
  for (let i = 0; i < 3; i++) hearts += i < state.strikes ? '♥ ' : '♡ ';
  ctx.fillStyle = PALETTE.red;
  ctx.fillText(hearts.trim(), w - 24, 52);
}

function drawLadder(ctx, state) {
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 15px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('C H A I N', 40, 108);
  const shown = state.chain.slice(-LADDER_SHOWN);
  const baseY = 600;
  shown.forEach((word, i) => {
    const y = baseY - (shown.length - 1 - i) * 52;
    const isCurrent = i === shown.length - 1;
    ctx.font = `${isCurrent ? 700 : 400} ${isCurrent ? 34 : 26}px ${SANS}`;
    ctx.fillStyle = isCurrent ? PALETTE.teal : PALETTE.ink;
    ctx.fillText(word.toUpperCase(), 40, y);
    if (isCurrent) {
      ctx.fillStyle = PALETTE.amber;
      ctx.fillRect(24, y - 24, 6, 30);
    }
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `400 15px ${SANS}`;
  ctx.fillText(`${state.chain.length} word${state.chain.length === 1 ? '' : 's'} grown`, 40, 640);
}

function drawAlphabet(ctx, state) {
  const letters = 'abcdefghijklmnopqrstuvwxyz'.split('');
  const bw = 62, bh = 46, gap = 8;
  const startX = 340, startY = 560;
  REGIONS.alphabet = [];
  letters.forEach((ch, i) => {
    const row = Math.floor(i / 13);
    const col = i % 13;
    const x = startX + col * (bw + gap);
    const y = startY + row * (bh + gap);
    REGIONS.alphabet.push({ ch, x, y, w: bw, h: bh });
    const inTyped = (state.typed.match(new RegExp(ch, 'g')) || []).length;
    ctx.save();
    rr(ctx, x, y, bw, bh, 8);
    ctx.fillStyle = inTyped > 0 ? PALETTE.tealSoft : PALETTE.card;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = inTyped > 0 ? PALETTE.teal : PALETTE.line;
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = inTyped > 0 ? PALETTE.teal : PALETTE.ink;
    ctx.font = `700 24px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch.toUpperCase(), x + bw / 2, y + bh / 2 + 1);
  });
}

function drawPlay(ctx, state, w) {
  drawTopBar(ctx, state, w);
  drawLadder(ctx, state);
  const cur = currentWord(state);
  // Current word, big.
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 15px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('GROW THIS WORD', 340, 108);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `700 64px ${SERIF}`;
  ctx.fillText(cur.toUpperCase(), 340, 168);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `400 17px ${SANS}`;
  ctx.fillText('use every letter, add exactly one new one', 340, 198);
  // Ghost tiles: required letters + one empty slot.
  const ghosts = ghostTiles(state);
  const size = 56, gap = 8;
  const gx = 340, gy = 228;
  ghosts.forEach((t, i) => {
    const x = gx + i * (size + gap);
    if (t.ch === '') {
      tile(ctx, x, gy, size, '?', { fill: PALETTE.soft, stroke: PALETTE.amber, color: PALETTE.amber, dashed: true });
    } else {
      tile(ctx, x, gy, size, t.ch, {
        fill: t.claimed ? PALETTE.tealSoft : PALETTE.card,
        stroke: t.claimed ? PALETTE.teal : PALETTE.line,
        color: t.claimed ? PALETTE.teal : PALETTE.ink,
      });
    }
  });
  // Typed buffer.
  const typed = state.typed.toUpperCase();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 15px ${SANS}`;
  // tile() leaves textAlign 'center' and textBaseline 'middle' behind, so reset
  // both here: the label must sit left-aligned over the tiles, not centred on them.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('YOUR WORD', 340, 330);
  const need = cur.length + 1;
  for (let i = 0; i < need; i++) {
    const x = gx + i * (size + gap);
    const ch = typed[i] || '';
    tile(ctx, x, 344, size, ch, {
      fill: ch ? PALETTE.card : PALETTE.soft,
      stroke: ch ? PALETTE.teal : PALETTE.line,
      color: PALETTE.ink,
    });
  }
  // Feedback message.
  if (state.message) {
    ctx.fillStyle = state.messageKind === 'bad' ? PALETTE.red : state.messageKind === 'hint' ? PALETTE.amber : PALETTE.teal;
    ctx.font = `700 20px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(state.message, 340, 440);
  }
  // Help line. It must be left-aligned at the play column: the tile() calls above
  // leave textAlign 'center' behind, which used to centre this line on x=340 and
  // stretch it left into the chain ladder, where it struck through the ladder word
  // sitting at y=496. Left-aligned it ends well clear of both the ladder and the
  // hint button.
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `400 16px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('type letters, ENTER to grow · BACKSPACE to fix · / for a hint · ESC to pause', 340, 472);
  // Hint button.
  const hx = 1060, hy = 420, hw = 180, hh = 48;
  ctx.save();
  rr(ctx, hx, hy, hw, hh, 10);
  ctx.fillStyle = PALETTE.amber;
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#fff';
  ctx.font = `700 20px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`HINT (−${5} pts)`, hx + hw / 2, hy + hh / 2 + 1);
  REGIONS.hint = { x: hx, y: hy, w: hw, h: hh };
  drawAlphabet(ctx, state);
}

function drawTitle(ctx, state, w, h, best) {
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.font = `700 92px ${SERIF}`;
  ctx.fillText('WORDGROW', w / 2, 190);
  ctx.fillStyle = PALETTE.teal;
  ctx.font = `400 26px ${SANS}`;
  ctx.fillText('every word grows from the last one — plus one letter', w / 2, 240);
  // Example chain.
  const chain = ['CAT', 'CART', 'CRATE', 'TRACES', 'CREATES'];
  ctx.font = `700 34px ${SANS}`;
  let x = w / 2 - 330;
  chain.forEach((word, i) => {
    const tw = ctx.measureText(word).width;
    ctx.fillStyle = i === chain.length - 1 ? PALETTE.teal : PALETTE.ink;
    ctx.fillText(word, x + tw / 2, 330);
    x += tw + 18;
    if (i < chain.length - 1) {
      ctx.fillStyle = PALETTE.amber;
      ctx.fillText('→', x + 8, 330);
      x += 34;
    }
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `400 20px ${SANS}`;
  ctx.fillText('90 seconds · +4s per word · 3 strikes · / reveals a word for 5 points', w / 2, 400);
  ctx.fillText('type the letters, press ENTER — the chain is the score', w / 2, 432);
  // Start button.
  const bw = 280, bh = 64, bx = w / 2 - bw / 2, by = 490;
  ctx.save();
  rr(ctx, bx, by, bw, bh, 12);
  ctx.fillStyle = PALETTE.teal;
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#fff';
  ctx.font = `700 26px ${SANS}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('▶  PLAY', w / 2, by + bh / 2 + 1);
  REGIONS.start = { x: bx, y: by, w: bw, h: bh };
  if (best > 0) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `400 18px ${SANS}`;
    ctx.fillText(`best score on this machine: ${best}`, w / 2, 600);
  }
  // The footer must name its own colour: the PLAY button above leaves fillStyle
  // '#fff' behind, so on a fresh machine (best 0) this line used to print white
  // on the cream paper and vanish. Ink on paper is readable at a glance.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `400 18px ${SANS}`;
  ctx.fillText('a word game by Xcryptoid · make.fun', w / 2, 640);
}

function drawPaused(ctx, w, h) {
  ctx.fillStyle = 'rgba(43, 38, 32, 0.55)';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = PALETTE.paper;
  ctx.textAlign = 'center';
  ctx.font = `700 64px ${SERIF}`;
  ctx.fillText('PAUSED', w / 2, h / 2 - 20);
  ctx.font = `400 22px ${SANS}`;
  ctx.fillText('press ESC or click to keep growing', w / 2, h / 2 + 30);
  REGIONS.resume = { x: 0, y: 0, w, h };
}

function drawOver(ctx, state, w, h) {
  const s = summary(state);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.font = `700 64px ${SERIF}`;
  ctx.fillText(state.overReason === 'time up' ? 'TIME UP' : 'OUT OF STRIKES', w / 2, 130);
  ctx.fillStyle = PALETTE.teal;
  ctx.font = `700 110px ${SERIF}`;
  ctx.fillText(`${s.score}`, w / 2, 260);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `400 20px ${SANS}`;
  ctx.fillText('FINAL SCORE', w / 2, 292);
  const stats = [
    `${s.wordsPlayed} words grown`,
    `longest word ${s.longestWord} letters`,
    `best streak ${s.bestStreak}`,
    `${s.hintsUsed} hint${s.hintsUsed === 1 ? '' : 's'} used`,
  ];
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `400 22px ${SANS}`;
  stats.forEach((line, i) => ctx.fillText(line, w / 2, 350 + i * 34));
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `400 18px ${SANS}`;
  const chainText = s.chain.join(' → ');
  ctx.fillText(chainText.length > 90 ? chainText.slice(0, 87) + '…' : chainText, w / 2, 520);
  const bw = 280, bh = 64, bx = w / 2 - bw / 2, by = 560;
  ctx.save();
  rr(ctx, bx, by, bw, bh, 12);
  ctx.fillStyle = PALETTE.teal;
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#fff';
  ctx.font = `700 26px ${SANS}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('↻  PLAY AGAIN', w / 2, by + bh / 2 + 1);
  REGIONS.restart = { x: bx, y: by, w: bw, h: bh };
}

export function draw(ctx, state, w, h, best = 0) {
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, w, h);
  // Reset the canvas text state every frame. tile() and the title screen both
  // leave textAlign/textBaseline behind, and either wart in v1 — the help line
  // striking through the ladder, the footer printing white — was a leak of that
  // state into the next label. Nothing below may assume a default.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  REGIONS.alphabet = [];
  REGIONS.hint = null;
  REGIONS.start = null;
  REGIONS.restart = null;
  REGIONS.resume = null;
  if (state.screen === 'title') drawTitle(ctx, state, w, h, best);
  else if (state.screen === 'play') drawPlay(ctx, state, w);
  else if (state.screen === 'paused') {
    drawPlay(ctx, state, w);
    drawPaused(ctx, w, h);
  } else if (state.screen === 'over') drawOver(ctx, state, w, h);
}
