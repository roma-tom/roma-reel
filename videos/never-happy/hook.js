// This video's own hook.
//
// The idea: Ivan sits at the far end of the bar. Ana slides him a latte; he slides it back.
// She slides another; back it comes. A third one is on its way while the "try" pill ticks
// 1, 2, 3 and Ana starts to sweat. Ivan's bubble: "It's fine. Just not how I like it."
// Frame one shows: the first latte already sliding along the counter toward Ivan.
// Readable by 0.5 s: "Sent back. *Three times.*" (and Ivan's bubble pops just after)
// The open loop: what does he actually want, and how does Roma Tom win him over?
//
// props: { line, quote, tries: ["TRY 1", "TRY 2", "TRY 3"] }

const { W, C, headline, kicker, tomato, pen } = require('../../scripts/lib/kit.js');
const S = require('../../scripts/lib/stage.js');

const TOP = 1480;            // the counter's top edge
const ANA = { x: 210, y: 1330 };
const IVAN = { x: 870, y: 1330 };
const CUP_A = 420, CUP_I = 610; // where a cup rests near Ana, near Ivan

// Each latte: slides to Ivan [a, b], waits, then slides back [c, d] (the last one never comes back).
const RUNS = [
  { a: -0.25, b: 0.25, c: 0.5, d: 0.8 },
  { a: 0.85, b: 1.2, c: 1.45, d: 1.75 },
  { a: 1.85, b: 2.2, c: 99, d: 99 },
];

// The cup's x at sec, and which run is on the counter.
function cupAt(sec) {
  let i = 0;
  for (let k = 0; k < RUNS.length; k++) if (sec >= RUNS[k].a) i = k;
  const r = RUNS[i];
  const there = S.easeInOut(S.seg(sec, r.a, r.b));
  const back = S.easeInOut(S.seg(sec, r.c, r.d));
  const p = there - back;
  return { i, x: CUP_A + (CUP_I - CUP_A) * p, moving: (sec > r.a && sec < r.b) || (sec > r.c && sec < r.d) };
}

// A latte in a glass, a little different each try: big steam, a tall foam cap, pale.
function latte(ctx, x, y, kind, seed) {
  if (kind === 1) {
    pen.shape(ctx, pen.ellipse(x, y - 150, 58, 34, 20), { fill: C.card, width: 5, seed: seed + 9, offset: 0 });
  }
  pen.shape(ctx, [{ x: x - 52, y: y - 150 }, { x: x + 52, y: y - 150 }, { x: x + 42, y: y - 4 }, { x: x - 42, y: y - 4 }],
    { fill: kind === 2 ? C.butter : C.paper, width: 6, seed, offset: 0 });
  pen.line(ctx, [{ x: x - 48, y: y - 115 }, { x: x + 48, y: y - 115 }], { width: 4, color: C.muted, seed: seed + 1 });
  const steam = kind === 0 ? 3 : 1;
  for (let s = 0; s < steam; s++) {
    const sx = x - 24 + s * 24;
    pen.line(ctx, [{ x: sx, y: y - 175 - (kind === 1 ? 30 : 0) }, { x: sx + 10, y: y - 200 - (kind === 1 ? 30 : 0) }, { x: sx, y: y - 225 - (kind === 1 ? 30 : 0) }],
      { width: 4, color: C.muted, seed: seed + 2 + s });
  }
}

function hook(ctx, theme, t, props, info = {}) {
  const sec = info.sec ?? t * 3.5;
  const tries = props.tries || [];

  headline(ctx, theme, props.line || '', { x: 520, y: 290, size: 104, maxW: 840, appear: S.at(sec, 0, 0.3), seed: 9101 });

  // Ana behind the bar on the left, Ivan on a stool at the far right; the counter hides their lower halves.
  const c = cupAt(sec);
  const jA = S.jump(sec, 1.75, 26);
  tomato(ctx, 'Ana', ANA.x, ANA.y - jA.hop, 560, { squash: jA.squash, angle: Math.sin(sec * 2.2) * 0.03 });
  const shove = RUNS.some((r) => sec > r.c - 0.1 && sec < r.c + 0.25);
  tomato(ctx, 'Ivan', IVAN.x, IVAN.y, 560, { angle: shove ? -0.1 : 0.05 + Math.sin(sec * 1.5) * 0.02 });
  S.counter(ctx, TOP);

  // Speed lines behind a sliding cup.
  if (c.moving) {
    [-40, 0, 40].forEach((dy, k) => pen.line(ctx, [{ x: c.x - 170, y: TOP - 90 + dy }, { x: c.x - 110, y: TOP - 90 + dy }], { width: 4, color: C.muted, seed: 9120 + k }));
    [-40, 0, 40].forEach((dy, k) => pen.line(ctx, [{ x: c.x + 110, y: TOP - 90 + dy }, { x: c.x + 170, y: TOP - 90 + dy }], { width: 4, color: C.muted, seed: 9130 + k }));
  }
  ctx.save(); ctx.translate(c.x, TOP + 4); ctx.scale(1.35, 1.35); latte(ctx, 0, 0, c.i, 9140 + c.i * 20); ctx.restore();

  // The try count above the counter, popping on each new latte.
  if (tries[c.i]) S.popIn(ctx, S.pop(sec, Math.max(0, RUNS[c.i].a)), 540, 980, () => kicker(ctx, tries[c.i], 540, 980, { seed: 9150 + c.i }));

  // Ana sweats more with every try.
  S.reaction(ctx, theme, 'sweat', ANA.x, ANA.y, S.at(sec, 0.9, 1.5));
  S.reaction(ctx, theme, 'shock', ANA.x, ANA.y, S.at(sec, 1.85, 2.2));

  // Ivan's line, above him.
  S.say(ctx, props.quote || '', { x: 180, y: 560, w: 760, tx: IVAN.x - 40, ty: IVAN.y - 270, k: S.pop(sec, 0.35, 0.3), size: 84, seed: 9160 });
}

hook.cues = () => [
  { sec: 0.05, sfx: 'swish', gain: 0.35 },
  { sec: 0.35, sfx: 'pop', gain: 0.45 },
  { sec: 0.5, sfx: 'swish', gain: 0.35 },
  { sec: 0.85, sfx: 'swish', gain: 0.35 },
  { sec: 1.45, sfx: 'swish', gain: 0.35 },
  { sec: 1.75, sfx: 'boing', gain: 0.35 },
  { sec: 1.85, sfx: 'swish', gain: 0.35 },
];
hook.cover = (p) => ({ kicker: 'GUESTS', headline: p.line });

module.exports = hook;
