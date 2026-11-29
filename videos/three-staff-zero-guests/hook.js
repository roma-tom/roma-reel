// This video's own hook.
//
// The idea: 3 pm, an empty cafe. Three baristas lean on the counter, slowly polishing the same
// cup, yawning; the wall clock ticks, and with every tick a coin hops out of the register and
// rolls away, while an hourly counter climbs beside it.
// Frame one shows: the first coin already hopping out of the register.
// Readable by 0.5 s: "3 pm. Three staff. *Zero guests.*"
// The open loop: what is that costing, and what should the schedule look like?
//
// props: { label, line, rate }

const { W, C, kicker, headline, tomato, pen } = require('../../scripts/lib/kit.js');
const { text } = require('../../scripts/lib/marks.js');
const S = require('../../scripts/lib/stage.js');

const COUNTER = 1300, STAFF = [['Ana', 170], ['Leo', 410], ['Theo', 640]], COINS = [0.1, 0.8, 1.5, 2.2, 2.9];

function hook(ctx, theme, t, props, info = {}) {
  const sec = info.sec ?? t * 4;
  kicker(ctx, props.label || '', W / 2, 260, { seed: 48101 });
  headline(ctx, theme, props.line || '', { x: W / 2, y: 330, size: 112, maxW: 860, appear: S.at(sec, 0, 0.2), seed: 48102 });

  // The wall clock stuck around 3, ticking.
  S.clock(ctx, theme, 230, 720, 110, 3, Math.floor(sec * 2) * 2, 1, 48103);

  // The rate tag, popping up once the coins start rolling.
  S.popIn(ctx, S.pop(sec, 1.6, 0.3), 700, 700, () => {
    pen.shape(ctx, pen.roundRect(520, 640, 360, 120, 20), { fill: C.card, width: 6, seed: 48104, offset: 0 });
    text(ctx, props.rate || '', 700, 725, { size: 76, align: 'center', color: theme.accent });
  });

  // Three bored baristas behind the counter, swaying and yawning.
  STAFF.forEach(([name, x], i) => {
    const yawn = Math.sin(sec * 1.6 + i * 1.5) > 0.7;
    tomato(ctx, name, x, 1110, 400, { angle: 0.12 * Math.sin(sec * 1.2 + i), squash: S.breathe(sec * 0.6 + i), mouth: yawn ? 0.9 : undefined });
  });
  S.counter(ctx, COUNTER);
  // The register at the right end, coins hopping out with each tick.
  pen.shape(ctx, pen.roundRect(810, COUNTER - 210, 240, 210, 14), { fill: C.rose, width: 6, seed: 48110, offset: 0 });
  pen.shape(ctx, pen.roundRect(840, COUNTER - 180, 180, 60, 8), { fill: C.ink, width: 4, seed: 48111, offset: 0 });
  COINS.forEach((s0, i) => {
    const p = S.at(sec, s0, s0 + 0.9, (v) => v);
    if (p <= 0 || p >= 1) return;
    // Up out of the register, over to the front of the counter, then bouncing away along it.
    const x = 930 - p * 700, hop = Math.abs(Math.sin(Math.PI * p * 2.5)) * (1 - p) * 360;
    const y = COUNTER + 110 - hop;
    const sq = Math.abs(Math.cos(p * 14));
    pen.shape(ctx, pen.ellipse(x, y, 44 * sq + 6, 44, 20), { fill: C.lime, width: 5, seed: 48120 + i, offset: 0 });
  });
}

hook.cues = () => COINS.map((sec) => ({ sec, sfx: 'clink', gain: 0.4 })).concat([0.5, 1.0, 1.5, 2.0, 2.5, 3.0].map((sec) => ({ sec, sfx: 'tick', gain: 0.3 })));
hook.cover = (p) => ({ kicker: p.label, headline: p.line });

module.exports = hook;
