// This video's own hook.
//
// The idea: Friday close at Roma Tom's cafe. Chairs are up on the tables, the wall clock says
// eleven, Roma Tom is mopping. Dev walks in from the side, already untying his apron, and asks
// "Can we talk?". The mop stops dead, Roma Tom freezes, and the apron drops to the floor.
// Frame one shows: the mop mid-swing and Dev mid-stride, walking in.
// Readable by 0.5 s: "Friday close. *Is Dev quitting?*"
// The open loop: is Dev leaving, and why? What does Roma Tom do about it?
//
// props: { line, quote }

const { W, C, headline, tomato, pen } = require('../../scripts/lib/kit.js');
const S = require('../../scripts/lib/stage.js');

const FLOOR = 1500;
const ASK = 0.85;    // Dev's bubble pops
const FREEZE = 1.15; // the mop stops, Roma Tom freezes
const DROP = 1.6;    // the apron falls

// A cafe table seen from the front, with a chair upside down on top (legs in the air).
function closedTable(ctx, x, y, seed) {
  S.table(ctx, x, y, { w: 300, seed });
  // Chair seat resting upside down on the table top, legs up.
  pen.shape(ctx, pen.roundRect(x - 95, y - 70, 190, 34, 10), { fill: C.card, width: 6, seed: seed + 10, offset: 0 });
  pen.line(ctx, [{ x: x - 80, y: y - 70 }, { x: x - 92, y: y - 230 }], { width: 7, seed: seed + 11 });
  pen.line(ctx, [{ x: x + 80, y: y - 70 }, { x: x + 92, y: y - 230 }], { width: 7, seed: seed + 12 });
  pen.line(ctx, [{ x: x - 86, y: y - 150 }, { x: x + 86, y: y - 150 }], { width: 5, seed: seed + 13 });
}

// A mop held at (hx, hy), its head on the floor at (fx, FLOOR).
function mop(ctx, theme, hx, hy, fx, seed) {
  pen.line(ctx, [{ x: hx, y: hy }, { x: fx, y: FLOOR - 40 }], { width: 9, color: C.muted, seed });
  for (let i = -4; i <= 4; i++) {
    pen.line(ctx, [{ x: fx, y: FLOOR - 44 }, { x: fx + i * 16, y: FLOOR + 6 }], { width: 6, color: C.ink, seed: seed + 5 + i });
  }
  // Wet streaks behind it.
  pen.line(ctx, [{ x: fx - 170, y: FLOOR + 30 }, { x: fx + 170, y: FLOOR + 24 }], { width: 4, color: theme.soft || C.line, seed: seed + 20 });
}

// Dev's apron, tied over his front, or falling to the floor as p goes 0..1.
function apron(ctx, x, y, p, seed) {
  const drop = S.easeInOut(p) * (FLOOR - y - 40);
  const tilt = p * 0.5;
  ctx.save();
  ctx.translate(x, y + drop); ctx.rotate(tilt);
  pen.shape(ctx, [{ x: -70, y: -30 }, { x: 70, y: -30 }, { x: 85, y: 120 }, { x: -85, y: 120 }], { fill: C.card, width: 5, seed, offset: 0 });
  pen.line(ctx, [{ x: -40, y: 30 }, { x: 40, y: 30 }], { width: 4, color: C.line, seed: seed + 1 });
  // Loose strings once it's untied.
  const sw = Math.sin(p * 9) * 14;
  pen.line(ctx, [{ x: -70, y: -24 }, { x: -110, y: 0 + sw }, { x: -130, y: 30 }], { width: 4, seed: seed + 2 });
  pen.line(ctx, [{ x: 70, y: -24 }, { x: 110, y: 0 - sw }, { x: 130, y: 30 }], { width: 4, seed: seed + 3 });
  ctx.restore();
}

function hook(ctx, theme, t, props, info = {}) {
  const sec = info.sec ?? t * 3.5;

  headline(ctx, theme, props.line || '', { x: 540, y: 290, size: 112, maxW: 840, appear: S.at(sec, 0, 0.3), seed: 8001 });

  // Floor line, the closed-up table on the left and the clock on the wall.
  pen.line(ctx, [{ x: -40, y: FLOOR + 60 }, { x: 1120, y: FLOOR + 54 }], { width: 6, seed: 8002 });
  closedTable(ctx, 150, 1330, 8010);
  S.clock(ctx, theme, 170, 760, 90, 11, 2, S.at(sec, 0, 0.4), 8030);

  // Roma Tom, center, mopping until Dev asks; then the mop stops and he freezes.
  const live = sec < FREEZE;
  const swing = live ? Math.sin(sec * 7) : Math.sin(FREEZE * 7);
  const j = S.jump(sec, FREEZE, 34);
  tomato(ctx, 'Roma Tom', W / 2 - 20, 1290 - j.hop, 600, { squash: j.squash, angle: live ? swing * 0.05 : 0 });
  mop(ctx, theme, W / 2 - 190, 1240 - j.hop, W / 2 - 250 + swing * 70, 8040);
  S.reaction(ctx, theme, 'shock', W / 2 - 20, 1290, S.at(sec, FREEZE, FREEZE + 0.4));

  // Dev walks in from the right, apron on, then the apron drops.
  const d = S.walk(sec, 1300, 870, -0.25, ASK, 1340);
  tomato(ctx, 'Dev', d.x, d.y, 440, { angle: d.angle });
  apron(ctx, d.x, d.y + 135, S.at(sec, DROP, DROP + 0.5, (x) => x), 8060);

  // His line, in a bubble above him.
  S.say(ctx, props.quote || '', { x: 470, y: 600, w: 480, tx: d.x - 30, ty: d.y - 190, k: S.pop(sec, ASK, 0.3), size: 92, seed: 8070 });
}

hook.cues = () => [
  { sec: 0.1, sfx: 'swish', gain: 0.35 },
  { sec: ASK, sfx: 'pop', gain: 0.5 },
  { sec: FREEZE, sfx: 'scratch', gain: 0.55 },
  { sec: DROP + 0.45, sfx: 'squish', gain: 0.45 },
];
hook.cover = (p) => ({ kicker: 'STAFF', headline: p.line });

module.exports = hook;
