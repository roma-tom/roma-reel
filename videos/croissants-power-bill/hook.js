// This video's own hook.
//
// The idea: a hand-drawn balance scale. One month's power bill sits heavy on the left pan;
// croissants drop onto the right pan one by one, each landing with a little bounce of the beam,
// but the bill side stays down. A big question mark lands over the croissant pile.
// Frame one shows: the beam already rocking and the first croissant falling.
// Readable by 0.5 s: "How many croissants pay the *power bill*?"
// The open loop: how many does it take? (the video's answer: 300 a month, 10 a day)
//
// props: { line, bill, amount, tag }

const { C, headline, kicker, pen } = require('../../scripts/lib/kit.js');
const { text } = require('../../scripts/lib/marks.js');
const S = require('../../scripts/lib/stage.js');

const PIV = { x: 520, y: 740 };   // the beam's pivot
const ARM = 300;                  // half the beam
const HANG = 330;                 // rope length to each pan
const BASE = 1470;                // the stand's foot
const EVERY = 0.2, FIRST = 0.05;
const PILE = [[-95, 0], [0, 0], [95, 0], [-48, -52], [48, -52], [0, -104]];
const Q = FIRST + PILE.length * EVERY + 0.1;

// A croissant: five puffy segments in an arc, tips first, the middle on top.
function croissant(ctx, x, y, s, seed) {
  const parts = [[-60, 22, 16, 13], [60, 22, 16, 13], [-34, 6, 26, 21], [34, 6, 26, 21], [0, 0, 32, 27]];
  parts.forEach(([dx, dy, rx, ry], i) => {
    pen.shape(ctx, pen.ellipse(x + dx * s, y + dy * s, rx * s, ry * s, 18), { fill: C.butter, width: 5, seed: seed + i, offset: 0 });
  });
  // Creases across the middle segments, so they read as rolled dough.
  [-8, 8].forEach((dx, k) => pen.line(ctx, [{ x: x + (dx - 4) * s, y: y - 20 * s }, { x: x + (dx + 4) * s, y: y + 20 * s }], { width: 3, seed: seed + 9 + k }));
}

// The power bill: a sheet with a lightning bolt, a label and the amount.
function bill(ctx, theme, x, y, props) {
  const w = 300, h = 300;
  pen.shape(ctx, [{ x: x - w / 2, y: y - h }, { x: x + w / 2, y: y - h }, { x: x + w / 2, y }, { x: x - w / 2, y }], { fill: C.card, width: 6, seed: 4410, offset: 0 });
  const bx = x, by = y - h + 95;
  pen.shape(ctx, [{ x: bx + 10, y: by - 60 }, { x: bx - 34, y: by + 6 }, { x: bx - 2, y: by + 6 }, { x: bx - 14, y: by + 62 }, { x: bx + 34, y: by - 8 }, { x: bx + 2, y: by - 8 }],
    { fill: C.butter, width: 5, seed: 4411, offset: 0 });
  text(ctx, props.bill || '', x, y - h + 200, { font: 'Inter', size: 20, weight: 800, spacing: 2, align: 'center' });
  text(ctx, props.amount || '', x, y - 30, { size: 78, align: 'center', color: theme.accent });
}

function hook(ctx, theme, t, props, info = {}) {
  const sec = info.sec ?? t * 3.5;

  headline(ctx, theme, props.line || '', { x: 540, y: 270, size: 108, maxW: 840, appear: S.at(sec, 0, 0.3), seed: 4401 });

  // The beam leans to the bill side; each landing croissant gives it a small bounce that dies away.
  const landed = Math.min(PILE.length, Math.max(0, Math.floor((sec - FIRST) / EVERY) + 1));
  let bounce = 0;
  for (let i = 0; i < landed; i++) {
    const dt = sec - (FIRST + i * EVERY + 0.14);
    if (dt > 0) bounce += Math.exp(-dt * 7) * Math.sin(dt * 22) * 0.07;
  }
  const settleIn = 0.2 * (1 - S.at(sec, 0, 0.4)) * Math.cos(sec * 14);
  const a = 0.2 - bounce + settleIn; // positive: the left (bill) end is lower
  const L = { x: PIV.x - ARM * Math.cos(a), y: PIV.y + ARM * Math.sin(a) };
  const R = { x: PIV.x + ARM * Math.cos(a), y: PIV.y - ARM * Math.sin(a) };

  // The stand and the beam.
  pen.line(ctx, [{ x: PIV.x, y: PIV.y }, { x: PIV.x, y: BASE }], { width: 10, seed: 4420 });
  pen.shape(ctx, [{ x: PIV.x - 130, y: BASE }, { x: PIV.x + 130, y: BASE }, { x: PIV.x + 100, y: BASE - 40 }, { x: PIV.x - 100, y: BASE - 40 }], { fill: C.card, width: 6, seed: 4421, offset: 0 });
  pen.line(ctx, [L, R], { width: 12, seed: 4422 });
  pen.shape(ctx, pen.ellipse(PIV.x, PIV.y, 20, 20, 14), { fill: C.tomato, width: 5, seed: 4423, offset: 0 });

  // A pan hanging from an end: two ropes down to a shallow bowl.
  const pan = (p, seed) => {
    const y = p.y + HANG;
    pen.line(ctx, [p, { x: p.x - 150, y }], { width: 4, seed });
    pen.line(ctx, [p, { x: p.x + 150, y }], { width: 4, seed: seed + 1 });
    pen.shape(ctx, [{ x: p.x - 170, y }, { x: p.x + 170, y }, { x: p.x + 120, y: y + 40 }, { x: p.x - 120, y: y + 40 }], { fill: C.line, width: 6, seed: seed + 2, offset: 0 });
    return { x: p.x, y };
  };
  const lp = pan(L, 4430), rp = pan(R, 4440);

  bill(ctx, theme, lp.x, lp.y, props);

  // Croissants fall onto the right pan and pile up.
  for (let i = 0; i < landed; i++) {
    const start = FIRST + i * EVERY;
    const fall = (1 - S.at(sec, start, start + 0.14)) * 260;
    const [dx, dy] = PILE[i];
    croissant(ctx, rp.x + dx, rp.y - 26 + dy - fall, 0.95, 4450 + i * 7);
  }

  // A small pill on the bill side, then the question mark over the pile.
  if (props.tag) S.popIn(ctx, S.pop(sec, 0.3, 0.3), lp.x, lp.y + 110, () => kicker(ctx, props.tag || '', lp.x, lp.y + 110, { seed: 4460 }));
  const qy = rp.y + 170;
  S.popIn(ctx, S.pop(sec, Q, 0.4), rp.x, qy, () => text(ctx, '?', rp.x, qy + 70, { size: 240, align: 'center', color: theme.accent }));
}

hook.cues = () => {
  const cues = [{ sec: 0, sfx: 'swish', gain: 0.35 }, { sec: 0.3, sfx: 'pop', gain: 0.35 }];
  for (let i = 0; i < PILE.length; i++) cues.push({ sec: FIRST + i * EVERY + 0.14, sfx: 'squish', gain: 0.3 });
  cues.push({ sec: Q, sfx: 'boing', gain: 0.4 });
  return cues;
};
hook.cover = (p) => ({ kicker: 'QUICK QUIZ', headline: p.line });

module.exports = hook;
