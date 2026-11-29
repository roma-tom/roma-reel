// This video's own hook.
//
// The idea: Ana walks a latte across on a tray; it tips, slides off and falls in slow motion,
// splashing on the floor, and the splash turns into coins that roll away under the counter.
// Frame one shows: the cup already wobbling on the tray.
// Readable by 0.5 s: "One dropped latte a day. *Guess the cost.*"
// The open loop: how much is that a year?
//
// props: { label, line }

const { W, C, kicker, headline, tomato, pen } = require('../../scripts/lib/kit.js');
const S = require('../../scripts/lib/stage.js');

const FLOOR = 1480, TIP = 0.6, HIT = 1.5;

function hook(ctx, theme, t, props, info = {}) {
  const sec = info.sec ?? t * 4;
  kicker(ctx, props.label || '', W / 2, 260, { seed: 46101 });
  headline(ctx, theme, props.line || '', { x: W / 2, y: 330, size: 108, maxW: 880, appear: S.at(sec, 0, 0.2), seed: 46102 });

  // Ana with the tray, wobbling, then shocked.
  const wob = sec < TIP ? Math.sin(sec * 20) * 0.08 : 0.2;
  tomato(ctx, 'Ana', 300, 1150, 460, { angle: -wob * 0.5, squash: S.breathe(sec), mouth: sec > HIT ? 0.8 : undefined });
  if (sec > HIT) S.reaction(ctx, theme, 'shock', 300, 1090, S.seg(sec, HIT, HIT + 0.4));
  // The tray, held out to the right.
  ctx.save(); ctx.translate(520, 930); ctx.rotate(wob);
  pen.shape(ctx, pen.roundRect(-60, 0, 340, 28, 10), { fill: C.card, width: 6, seed: 46103, offset: 0 });
  ctx.restore();

  // The latte: on the tray, then sliding off and falling in slow motion.
  const fall = S.at(sec, TIP, HIT, (v) => v * v);
  if (sec < HIT) {
    const x = 640 + fall * 140, y = 930 + fall * (FLOOR - 930), a = fall * 2.4;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1.6, 1.6);
    pen.shape(ctx, [{ x: -55, y: -110 }, { x: 55, y: -110 }, { x: 42, y: 0 }, { x: -42, y: 0 }], { fill: C.card, width: 6, seed: 46104, offset: 0 });
    pen.shape(ctx, pen.ellipse(0, -110, 55, 14, 20), { fill: C.butter, width: 4, seed: 46105, offset: 0 });
    ctx.restore();
    if (fall > 0) for (let i = 0; i < 4; i++) pen.shape(ctx, pen.ellipse(x - 20 + i * 14, y - 130 - i * 20 * fall, 8, 10, 10), { fill: C.butter, width: 3, seed: 46106 + i, offset: 0 });
  }
  // The splash, and coins rolling out of it under the counter.
  if (sec >= HIT) {
    const k = S.pop(sec, HIT, 0.3);
    S.popIn(ctx, k, 780, FLOOR, () => {
      ctx.save(); ctx.translate(780, FLOOR); ctx.scale(1.6, 1.6); ctx.translate(-780, -FLOOR);
      pen.shape(ctx, pen.ellipse(780, FLOOR - 6, 170, 30, 28), { fill: C.butter, width: 5, seed: 46110, offset: 0 });
      [[-120, -60], [-40, -90], [60, -80], [140, -50]].forEach(([dx, dy], i) => pen.shape(ctx, pen.ellipse(780 + dx, FLOOR + dy, 14, 18, 12), { fill: C.butter, width: 4, seed: 46111 + i, offset: 0 }));
      pen.line(ctx, [{ x: 740, y: FLOOR - 30 }, { x: 760, y: FLOOR - 70 }, { x: 800, y: FLOOR - 30 }], { width: 5, seed: 46115 });
      ctx.restore();
    });
    for (let i = 0; i < 4; i++) {
      const p = S.at(sec, HIT + 0.2 + i * 0.25, HIT + 1.0 + i * 0.25, (v) => v);
      if (p <= 0 || p >= 1) continue;
      const x = 780 + (i % 2 ? 1 : -1) * p * (220 + i * 40), sq = Math.abs(Math.cos(p * 14));
      pen.shape(ctx, pen.ellipse(x, FLOOR - 44, 44 * sq + 6, 44, 20), { fill: C.lime, width: 4, seed: 46120 + i, offset: 0 });
    }
  }
  pen.line(ctx, [{ x: -40, y: FLOOR }, { x: 1120, y: FLOOR - 4 }], { width: 7, seed: 46130 });
}

hook.cues = () => [{ sec: 0, sfx: 'tick', gain: 0.3 }, { sec: TIP, sfx: 'whoosh', gain: 0.4 }, { sec: HIT, sfx: 'squish', gain: 0.7 }, { sec: HIT + 0.3, sfx: 'clink', gain: 0.45 }, { sec: HIT + 0.6, sfx: 'clink', gain: 0.4 }, { sec: HIT + 0.9, sfx: 'clink', gain: 0.35 }];
hook.cover = (p) => ({ kicker: p.label, headline: p.line });

module.exports = hook;
