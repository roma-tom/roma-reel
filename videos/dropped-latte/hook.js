// This video's own hook.
//
// The idea: Theo carries a tray with a latte on it; the latte is already sliding off the edge
// on frame one, tumbles down in slow motion, splashes on the floor, and the splash flies out as
// coins that roll away off the right of the screen.
// Frame one shows: the tray tipping and the cup mid-slide, Theo already wide-eyed.
// Readable by 0.5 s: "One dropped latte a day. *What's that cost?*"
// The open loop: what does one a day add up to in a year? (the video's answer: $630)
//
// props: { line, tag }

const { C, headline, kicker, tomato, pen } = require('../../scripts/lib/kit.js');
const S = require('../../scripts/lib/stage.js');

const FLOOR = 1450;            // the floor line
const THEO = { x: 290, y: 1230 };
const START = { x: 660, y: 1000 }; // where the cup leaves the tray
const HIT = { x: 700, y: FLOOR }; // where it lands
const T_HIT = 1.0;             // slow-motion fall time
const COINS = [
  { dx: 210, arc: 200, roll: 40 },
  { dx: -210, arc: 240, roll: -50 },
  { dx: 270, arc: 300, roll: 50 },
  { dx: -150, arc: 160, roll: -30 },
  { dx: 150, arc: 340, roll: 30 },
];

// A latte glass drawn around (0, 0), its foam on top, ~150 px tall.
function latte(ctx, seed) {
  const body = [{ x: -55, y: -75 }, { x: 55, y: -75 }, { x: 42, y: 75 }, { x: -42, y: 75 }];
  pen.shape(ctx, body, { fill: C.card, width: 6, seed, offset: 0 });
  // Coffee band under the foam, then the foam.
  pen.shape(ctx, [{ x: -50, y: -30 }, { x: 50, y: -30 }, { x: 43, y: 66 }, { x: -43, y: 66 }], { fill: C.muted, width: 0.1, seed: seed + 1, offset: 0 });
  pen.shape(ctx, pen.ellipse(0, -62, 54, 22, 20), { fill: C.line, width: 5, seed: seed + 2, offset: 0 });
  pen.line(ctx, [{ x: -16, y: -64 }, { x: 0, y: -54 }, { x: 16, y: -64 }], { width: 3, color: C.muted, seed: seed + 3 });
}

function hook(ctx, theme, t, props, info = {}) {
  const sec = info.sec ?? t * 4;

  headline(ctx, theme, props.line || '', { x: 540, y: 270, size: 112, maxW: 820, appear: S.at(sec, 0, 0.3), seed: 5101 });

  // The floor.
  pen.line(ctx, [{ x: -20, y: FLOOR + 6 }, { x: 1100, y: FLOOR - 4 }], { width: 7, seed: 5102 });

  // Theo, leaning after the cup, eyes wide; a sweat drop then shock lines when it lands.
  const lean = 0.06 + 0.08 * S.at(sec, 0, 0.6);
  tomato(ctx, 'Theo', THEO.x, THEO.y, 560, { angle: lean, squash: 1 + 0.06 * Math.sin(sec * 9) * (1 - S.at(sec, 0.6, 1.4)) });
  S.reaction(ctx, theme, 'shock', THEO.x, THEO.y - 120, S.at(sec, T_HIT, T_HIT + 0.35));

  // The tray in Theo's hand, tipping toward the drop.
  const tip = 0.12 + 0.16 * S.at(sec, 0, 0.5);
  ctx.save();
  ctx.translate(450, 1060);
  ctx.rotate(tip);
  pen.shape(ctx, pen.roundRect(-30, -12, 250, 24, 10), { fill: C.line, width: 6, seed: 5110, offset: 0 });
  ctx.restore();

  // The cup: slides off and tumbles down, slowly, spinning.
  if (sec < T_HIT) {
    const f = S.seg(sec, 0, T_HIT);
    const fall = f * f; // speeds up as it falls
    const x = START.x + (HIT.x - START.x) * f;
    const y = START.y + (HIT.y - 80 - START.y) * fall;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.3 + f * 2.2);
    latte(ctx, 5120);
    ctx.restore();
    // Motion lines above the falling cup.
    if (f > 0.15) [-30, 0, 30].forEach((dx, i) => pen.line(ctx, [{ x: x + dx, y: y - 140 }, { x: x + dx, y: y - 210 }], { width: 4, color: theme.soft, seed: 5130 + i }));
  }

  // The splash: a puddle and a crown of drops, then the drops fly out as coins.
  if (sec >= T_HIT) {
    const k = S.pop(sec, T_HIT, 0.35);
    S.popIn(ctx, k, HIT.x, FLOOR, () => {
      pen.shape(ctx, pen.ellipse(HIT.x, FLOOR - 4, 190, 34, 28), { fill: C.line, width: 5, seed: 5140, offset: 0 });
      pen.shape(ctx, pen.ellipse(HIT.x - 20, FLOOR - 6, 80, 14, 20), { fill: C.muted, width: 0.1, seed: 5141, offset: 0 });
    });
    // Broken glass: two shards on the puddle, once it has landed.
    if (k > 0) {
    pen.shape(ctx, [{ x: HIT.x - 120, y: FLOOR - 10 }, { x: HIT.x - 70, y: FLOOR - 60 }, { x: HIT.x - 50, y: FLOOR - 8 }], { fill: C.card, width: 5, seed: 5142, offset: 0 });
    pen.shape(ctx, [{ x: HIT.x + 60, y: FLOOR - 8 }, { x: HIT.x + 100, y: FLOOR - 50 }, { x: HIT.x + 125, y: FLOOR - 6 }], { fill: C.card, width: 5, seed: 5143, offset: 0 });
    }

    COINS.forEach((c, i) => {
      const a = T_HIT + 0.05 + i * 0.07;
      const land = { x: HIT.x + c.dx, y: FLOOR - 32 };
      S.coin(ctx, theme, HIT.x, FLOOR - 40, land.x, land.y, S.seg(sec, a, a + 0.45), 5150 + i, 32, c.arc);
      if (sec >= a + 0.45) {
        // Roll a little way along the floor and come to rest, still spinning down.
        const r = S.at(sec, a + 0.45, a + 1.3);
        const x = land.x + c.roll * r;
        {
          const sq = 0.35 + 0.65 * Math.abs(Math.cos((sec - a) * 10 * (1 - r) + i));
          pen.shape(ctx, pen.ellipse(x, land.y, 32 * sq + 6, 32, 24), { fill: theme.mark === C.lime ? C.lime : C.butter, width: 4, seed: 5160 + i, offset: 0 });
        }
      }
    });
  }

  // A pill under the floor line that names the cadence.
  if (props.tag) S.popIn(ctx, S.pop(sec, 1.5, 0.3), 540, FLOOR + 120, () => kicker(ctx, props.tag, 540, FLOOR + 120, { seed: 5170 }));
}

hook.cues = () => [
  { sec: 0, sfx: 'swish', gain: 0.35 },
  { sec: T_HIT, sfx: 'clink', gain: 0.6 },
  { sec: T_HIT + 0.02, sfx: 'squish', gain: 0.45 },
  ...COINS.map((c, i) => ({ sec: T_HIT + 0.5 + i * 0.07, sfx: 'tap', gain: 0.25 })),
  { sec: 1.5, sfx: 'pop', gain: 0.35 },
];
hook.cover = (p) => ({ kicker: p.tag || 'CAFE MATH', headline: p.line });

module.exports = hook;
