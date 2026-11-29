// This video's own hook.
//
// The idea: Maria walks up to the counter beaming, the chalkboard behind shows "SOUP OF THE DAY";
// Dev holds up the soup pot and tips it toward her: empty, a single drip falls out. A big red
// "SOLD OUT" tag slaps across the board and Maria's face falls.
// Frame one shows: Maria already walking up, happy.
// Readable by 0.5 s: "You're out? *I came for that.*"
// The open loop: does Maria leave, or does something win her back?
//
// props: { label, line, board, soldout }

const { W, C, kicker, headline, tomato, pen } = require('../../scripts/lib/kit.js');
const { text } = require('../../scripts/lib/marks.js');
const S = require('../../scripts/lib/stage.js');

const COUNTER = 1300, TIP = 1.2, SLAP = 1.9;

function hook(ctx, theme, t, props, info = {}) {
  const sec = info.sec ?? t * 4;
  kicker(ctx, props.label || '', W / 2, 260, { seed: 47101 });
  headline(ctx, theme, props.line || '', { x: W / 2, y: 330, size: 112, maxW: 860, appear: S.at(sec, 0, 0.2), seed: 47102 });

  // The chalkboard with the day's special, and the SOLD OUT tag slapping across it.
  pen.shape(ctx, pen.roundRect(520, 590, 480, 260, 14), { fill: C.ink, width: 7, seed: 47103, offset: 0 });
  text(ctx, props.board || '', 760, 740, { size: 64, align: 'center', color: C.card });
  const k = S.pop(sec, SLAP, 0.25);
  if (k > 0) S.popIn(ctx, k, 760, 720, () => {
    ctx.save(); ctx.translate(760, 720); ctx.rotate(-0.12);
    pen.shape(ctx, pen.roundRect(-220, -60, 440, 120, 14), { fill: C.rose, width: 6, seed: 47104, offset: 0 });
    text(ctx, props.soldout || '', 0, 28, { size: 80, align: 'center', color: C.card });
    ctx.restore();
  });

  // Dev behind the counter, tipping the empty pot toward the guest.
  tomato(ctx, 'Dev', 800, 1140, 380, { squash: S.breathe(sec), angle: -0.06, mouth: sec > TIP ? 0.5 : undefined });
  const tip = S.at(sec, TIP - 0.3, TIP + 0.2);
  ctx.save(); ctx.translate(600, 1080); ctx.rotate(-tip * 1.1);
  pen.shape(ctx, [{ x: -90, y: -70 }, { x: 90, y: -70 }, { x: 80, y: 60 }, { x: -80, y: 60 }], { fill: C.muted, width: 6, seed: 47110, offset: 0 });
  pen.line(ctx, [{ x: -90, y: -50 }, { x: -130, y: -50 }], { width: 8, seed: 47111 });
  pen.line(ctx, [{ x: 90, y: -50 }, { x: 130, y: -50 }], { width: 8, seed: 47112 });
  pen.shape(ctx, pen.ellipse(0, -70, 90, 18, 20), { fill: C.ink, width: 5, seed: 47113, offset: 0 });
  ctx.restore();
  // A single sad drip falling out of the pot.
  const d = S.at(sec, TIP + 0.2, TIP + 0.8, (v) => v * v);
  if (d > 0 && d < 1) pen.shape(ctx, pen.ellipse(520, 1030 + d * 260, 10, 14, 12), { fill: C.butter, width: 3, seed: 47114, offset: 0 });
  S.counter(ctx, COUNTER);

  // Maria walking up, happy, then crestfallen.
  const w = S.walk(sec, -120, 250, 0, 0.8, 1520);
  const sad = sec > SLAP;
  tomato(ctx, 'Maria', w.x, w.y - 260, 440, { angle: sad ? -0.15 : w.angle, mouth: sad ? 0.7 : undefined });
  if (sad) S.reaction(ctx, theme, 'sweat', w.x, w.y - 300, S.seg(sec, SLAP + 0.1, SLAP + 0.7));
  else if (sec > 0.8) S.reaction(ctx, theme, 'joy', w.x, w.y - 300, S.seg(sec, 0.8, 1.3));
}

hook.cues = () => [{ sec: 0, sfx: 'tap', gain: 0.3 }, { sec: 0.4, sfx: 'tap', gain: 0.3 }, { sec: TIP, sfx: 'clink', gain: 0.45 }, { sec: TIP + 0.8, sfx: 'blip', gain: 0.35 }, { sec: SLAP, sfx: 'scratch', gain: 0.6 }];
hook.cover = (p) => ({ kicker: p.label, headline: p.line });

module.exports = hook;
