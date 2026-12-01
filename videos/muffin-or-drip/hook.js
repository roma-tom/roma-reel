// This video's own hook.
//
// The idea: a muffin and a to-go drip coffee slide onto Roma Tom's counter from both sides, each
// under an identical swinging "$4" price tag; a red pen circle can't make up its mind, hopping
// from the muffin to the cup and back, faster and faster, until a big question mark pops up over
// Roma Tom, who is thinking hard.
// Frame one shows: both items already sliding in, the tags mid-swing.
// Readable by 0.5 s: "Same $4. Which *earns more*?"
// The open loop: which of the two actually leaves you more money? (Guess before the answer.)
//
// props: { line, price, left, right, mark }

const { W, C, headline, tomato, pen } = require('../../scripts/lib/kit.js');
const { text } = require('../../scripts/lib/marks.js');
const S = require('../../scripts/lib/stage.js');

const TOP = 1250, LX = 270, RX = 810, ANCHOR = 540;
// When the circle lands on each item: muffin, cup, muffin, cup, muffin...
const HOPS = [1.0, 1.45, 1.8, 2.08, 2.3, 2.48];
const ASK = 2.7;

function muffin(ctx, x, y) {
  // Paper wrapper with pleats, then the domed top with berries.
  pen.shape(ctx, [{ x: x - 95, y: y - 130 }, { x: x + 95, y: y - 130 }, { x: x + 72, y: y - 4 }, { x: x - 72, y: y - 4 }], { fill: C.card, width: 6, seed: 7101, offset: 0 });
  for (let i = -3; i <= 3; i++) pen.line(ctx, [{ x: x + i * 26, y: y - 124 }, { x: x + i * 20, y: y - 10 }], { width: 3, color: C.line, seed: 7110 + i });
  const dome = [];
  for (let j = 0; j <= 20; j++) { const a = Math.PI + (Math.PI * j) / 20; dome.push({ x: x + Math.cos(a) * 125, y: y - 130 + Math.sin(a) * 110 }); }
  pen.shape(ctx, dome, { fill: C.butter, width: 6, seed: 7102, offset: 0 });
  [[-60, -170], [-10, -205], [45, -175], [15, -150], [-40, -215], [75, -150]].forEach(([dx, dy], i) =>
    pen.fill(ctx, pen.ellipse(x + dx, y + dy, 11, 10, 12), C.ink, { seed: 7120 + i }));
}

function drip(ctx, x, y, sec) {
  // A to-go cup: body, sleeve, lid, steam.
  pen.shape(ctx, [{ x: x - 80, y: y - 250 }, { x: x + 80, y: y - 250 }, { x: x + 62, y: y - 4 }, { x: x - 62, y: y - 4 }], { fill: C.card, width: 6, seed: 7201, offset: 0 });
  pen.shape(ctx, [{ x: x - 76, y: y - 180 }, { x: x + 76, y: y - 180 }, { x: x + 69, y: y - 90 }, { x: x - 69, y: y - 90 }], { fill: C.butter, width: 5, seed: 7202, offset: 0 });
  pen.shape(ctx, pen.roundRect(x - 96, y - 285, 192, 40, 14), { fill: C.ink, width: 5, seed: 7203, offset: 0 });
  pen.shape(ctx, pen.roundRect(x - 60, y - 308, 120, 26, 10), { fill: C.ink, width: 4, seed: 7204, offset: 0 });
  [-25, 20].forEach((dx, i) => {
    const w = Math.sin(sec * 5 + i) * 8;
    pen.line(ctx, [{ x: x + dx, y: y - 330 }, { x: x + dx + 14 + w, y: y - 370 }, { x: x + dx - w, y: y - 410 }], { width: 5, color: C.muted, seed: 7210 + i });
  });
}

// A price tag hanging on a string from (x, ANCHOR), swinging by angle a.
function tag(ctx, theme, x, a, price, seed) {
  ctx.save(); ctx.translate(x, ANCHOR); ctx.rotate(a);
  pen.line(ctx, [{ x: 0, y: 0 }, { x: 0, y: 120 }], { width: 4, seed });
  pen.shape(ctx, [{ x: 0, y: 110 }, { x: 90, y: 160 }, { x: 90, y: 330 }, { x: -90, y: 330 }, { x: -90, y: 160 }], { fill: C.card, width: 6, seed: seed + 1, offset: 0 });
  pen.shape(ctx, pen.ellipse(0, 150, 12, 12, 14), { fill: theme.bg, width: 4, seed: seed + 2, offset: 0 });
  text(ctx, price, 0, 290, { size: 120, align: 'center', color: C.rose });
  ctx.restore();
}

function hook(ctx, theme, t, props, info = {}) {
  const sec = info.sec ?? t * 3.5;
  const price = props.price || '$4';

  headline(ctx, theme, props.line || '', { x: 540, y: 290, size: 116, maxW: 820, appear: S.at(sec, 0, 0.3), seed: 7001 });

  // Roma Tom behind the counter, between the two, thinking it over.
  const j = S.jump(sec, ASK, 40);
  tomato(ctx, 'Roma Tom', W / 2, 1150 - j.hop, 500, { squash: j.squash, angle: Math.sin(sec * 3) * 0.04 });
  S.reaction(ctx, theme, 'think', W / 2 - 190, 1180, S.at(sec, 0.6, 1.2));
  S.counter(ctx, TOP);

  // The two items slide in from the edges and land with a little bounce.
  const inL = S.at(sec, -0.15, 0.4), inR = S.at(sec, -0.1, 0.45);
  const bL = S.jump(sec, 0.4, 26), bR = S.jump(sec, 0.45, 26);
  muffin(ctx, -200 + (LX + 200) * inL, TOP + 20 - bL.hop);
  drip(ctx, W + 200 - (W + 200 - RX) * inR, TOP + 20 - bR.hop, sec);

  // Names on the counter front.
  const nk = S.at(sec, 0.4, 0.7);
  text(ctx, props.left || 'muffin', LX, TOP + 140, { size: 66, align: 'center', alpha: nk });
  text(ctx, props.right || 'drip coffee', RX - 10, TOP + 140, { size: 66, align: 'center', alpha: nk });

  // The identical tags swing, settling over time.
  const damp = Math.exp(-sec * 0.9);
  tag(ctx, theme, LX, Math.sin(sec * 6 + 0.6) * 0.32 * damp, price, 7300);
  tag(ctx, theme, RX, Math.sin(sec * 6 + 2.4) * 0.32 * damp, price, 7310);

  // The pen circle hops between the two, faster and faster.
  let cur = -1;
  HOPS.forEach((h, i) => { if (sec >= h) cur = i; });
  if (cur >= 0 && sec < ASK + 0.15) {
    const x = cur % 2 ? RX : LX, y = cur % 2 ? TOP - 140 : TOP - 100;
    const len = Math.min(0.3, (HOPS[cur + 1] ?? ASK) - HOPS[cur]);
    S.circle(ctx, theme, { x, y, rx: 175, ry: cur % 2 ? 230 : 170 }, S.at(sec, HOPS[cur], HOPS[cur] + len), 7400 + cur);
  }

  // Then a big question mark pops up over Roma Tom.
  const q = S.pop(sec, ASK, 0.35);
  S.popIn(ctx, q, W / 2, 820, () => {
    pen.shape(ctx, pen.ellipse(W / 2, 760, 95, 95, 36), { fill: C.rose, width: 6, seed: 7500, offset: 0 });
    text(ctx, props.mark || '?', W / 2, 800, { size: 140, align: 'center', color: C.card });
  });
}

hook.cues = () => [
  { sec: 0.4, sfx: 'tap', gain: 0.5 },
  { sec: 0.45, sfx: 'clink', gain: 0.4 },
  ...HOPS.map((h) => ({ sec: h, sfx: 'tick', gain: 0.45 })),
  { sec: ASK, sfx: 'boing', gain: 0.5 },
];
hook.cover = (p) => ({ kicker: 'QUIZ', headline: p.line });

module.exports = hook;
