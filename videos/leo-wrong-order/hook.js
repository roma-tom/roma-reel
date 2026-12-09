// This video's own hook.
//
// The idea: a burger slides across the table to Leo, he lifts the bun: onions, the one thing he
// asked them to leave off. The plate slides away, a remake slides back, he lifts the bun again:
// onions again. Each reveal gets a rose cross and a tally pill.
// Frame one shows: the first plate already sliding in toward Leo, Leo leaning in, his line popping up.
// Readable by 0.5 s: Leo's bubble, "This isn't what I ordered. *Again.*"
// The open loop: how does the same plate come out wrong twice, and does Leo ever come back?
//
// props: { line, tries: [first pill, second pill] }

const { C, kicker, tomato, pen, motion } = require('../../scripts/lib/kit.js');
const { cross } = require('../../scripts/lib/marks.js');
const S = require('../../scripts/lib/stage.js');

const TOP = 1190, CX = 540;

function table(ctx) {
  // the table top, seen a little from above, and its front edge
  pen.shape(ctx, [{ x: 40, y: TOP - 40 }, { x: 1040, y: TOP - 46 }, { x: 1060, y: TOP + 40 }, { x: 20, y: TOP + 46 }], { fill: C.card, width: 6, seed: 8101, offset: 0 });
  pen.shape(ctx, [{ x: 20, y: TOP + 46 }, { x: 1060, y: TOP + 40 }, { x: 1056, y: TOP + 110 }, { x: 24, y: TOP + 116 }], { fill: C.line, width: 6, seed: 8102, offset: 0 });
  // legs
  pen.line(ctx, [{ x: 110, y: TOP + 116 }, { x: 120, y: 1560 }], { width: 14, color: C.ink, seed: 8103 });
  pen.line(ctx, [{ x: 970, y: TOP + 112 }, { x: 960, y: 1560 }], { width: 14, color: C.ink, seed: 8104 });
}

// A burger on a plate at x, with the top bun lifted by `lift` (0..1) to show the onions.
function burger(ctx, x, lift, seed) {
  const y = TOP;
  ctx.save(); ctx.translate(x, y); ctx.scale(1.3, 1.3); ctx.translate(-x, -y);
  pen.shape(ctx, pen.ellipse(x, y, 200, 40, 28), { fill: C.paper, width: 5, seed, offset: 0 });
  pen.shape(ctx, pen.ellipse(x, y - 6, 140, 24, 24), { fill: C.card, width: 3, seed: seed + 1, offset: 0 });
  // bottom bun
  pen.shape(ctx, [{ x: x - 120, y: y - 30 }, { x: x + 120, y: y - 30 }, { x: x + 110, y: y - 4 }, { x: x - 110, y: y - 4 }], { fill: C.butter, width: 5, seed: seed + 2, offset: 0 });
  // patty
  pen.shape(ctx, pen.roundRect(x - 128, y - 70, 256, 42, 18), { fill: C.roseDark, width: 5, seed: seed + 3, offset: 0 });
  // lettuce
  const leaf = [];
  for (let i = 0; i <= 10; i++) leaf.push({ x: x - 135 + i * 27, y: y - 78 + (i % 2 ? 14 : -4) });
  leaf.push({ x: x + 130, y: y - 66 }, { x: x - 130, y: y - 66 });
  pen.shape(ctx, leaf, { fill: C.forest, width: 4, seed: seed + 4, offset: 0 });
  // onion rings, the thing he asked them to leave off
  [-70, 0, 70].forEach((dx, i) => {
    pen.shape(ctx, pen.ellipse(x + dx, y - 90, 44, 14, 18), { fill: C.card, width: 5, seed: seed + 5 + i, offset: 0 });
    pen.shape(ctx, pen.ellipse(x + dx, y - 90, 24, 6, 14), { fill: C.paper, width: 3, seed: seed + 8 + i, offset: 0 });
  });
  // top bun, lifting and tipping back
  const k = motion.easeOut(Math.max(0, Math.min(1, lift)));
  ctx.save();
  ctx.translate(x + 130, y - 100);
  ctx.rotate(0.75 * k);
  ctx.translate(-(x + 130) + k * 90, -(y - 100) - k * 40);
  const dome = [];
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI + (Math.PI * i) / 12;
    dome.push({ x: x + Math.cos(a) * 132, y: y - 104 + Math.sin(a) * 78 });
  }
  pen.shape(ctx, dome, { fill: C.butter, width: 5, seed: seed + 11, offset: 0 });
  [[-60, -140], [-10, -160], [45, -145], [10, -125]].forEach(([dx, dy], i) =>
    pen.shape(ctx, pen.ellipse(x + dx, y + dy, 8, 4, 8), { fill: C.card, width: 2, seed: seed + 12 + i, offset: 0 }));
  ctx.restore();
  ctx.restore();
}

function hook(ctx, theme, t, props, info = {}) {
  const sec = info.sec ?? t * 3.2;
  const tries = props.tries || [];

  // Plate one slides in, gets its bun lifted, then slides away; plate two does the same.
  const in1 = S.at(sec, -0.15, 0.35);
  const out1 = S.at(sec, 1.05, 1.35);
  const in2 = S.at(sec, 1.35, 1.75);
  const second = sec >= 1.35;
  const reveal = second ? 1.85 : 0.45;
  const plateX = second ? 1400 - (1400 - CX) * in2 : CX + (1400 - CX) * (1 - in1) + 900 * out1;
  const lift = motion.seg(sec, reveal, reveal + 0.22);

  // Leo, sitting at the table, leaning in to look, then jolting back at each reveal.
  const jolt = S.jump(sec, second ? 1.95 : 0.55, 34);
  tomato(ctx, 'Leo', CX, 840 - jolt.hop, 720, { squash: jolt.squash, angle: Math.sin(sec * 1.8) * 0.03 });
  S.reaction(ctx, theme, second ? 'shock' : 'think', CX, 820, second ? motion.seg(sec, 1.95, 2.35) : motion.seg(sec, 0.6, 1.0));

  table(ctx);
  burger(ctx, plateX, lift, 8120);

  // Motion lines behind a sliding plate.
  const sliding = (sec > 0 && sec < 0.35) || (sec > 1.05 && sec < 1.75);
  if (sliding) [0, 1].forEach((k) => pen.line(ctx, [{ x: plateX + 290, y: TOP - 70 - k * 50 }, { x: plateX + 380, y: TOP - 70 - k * 50 }],
    { width: 6, color: theme.text, seed: 8150 + k, alpha: 0.7 }));

  // A rose cross over each wrong plate while it sits there, and a tally pill on the table front.
  const c1 = motion.seg(sec, 0.62, 0.86), c2 = motion.seg(sec, 2.02, 2.26);
  if (!second && out1 < 0.2) cross(ctx, plateX, TOP - 90, 300, c1, theme.accent, 8160, 16);
  if (second) cross(ctx, plateX, TOP - 90, 300, c2, theme.accent, 8162, 16);
  S.popIn(ctx, S.pop(sec, 0.62), 300, TOP + 230, () => kicker(ctx, tries[0] || '', 300, TOP + 230, { seed: 8170 }));
  S.popIn(ctx, S.pop(sec, 2.02), 780, TOP + 230, () => kicker(ctx, tries[1] || '', 780, TOP + 230, { seed: 8171 }));

  // Leo's line, readable from the start.
  S.say(ctx, props.line || '', { x: 70, y: 240, w: 860, tx: CX - 60, ty: 540, k: S.pop(sec, 0, 0.3), size: 96, seed: 8180 });
}

hook.cues = () => [
  { sec: 0, sfx: 'swish', gain: 0.4 },
  { sec: 0.45, sfx: 'boing', gain: 0.3 },
  { sec: 0.62, sfx: 'scratch', gain: 0.4 },
  { sec: 1.05, sfx: 'swish', gain: 0.3 },
  { sec: 1.4, sfx: 'swish', gain: 0.35 },
  { sec: 1.85, sfx: 'boing', gain: 0.3 },
  { sec: 2.02, sfx: 'scratch', gain: 0.45 },
];
hook.cover = (p) => ({ kicker: 'GUESTS', headline: p.line });

module.exports = hook;
