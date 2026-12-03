// This video's own hook.
//
// The idea: two identical to-go bags slide onto Roma Tom's counter, each with the same "$24"
// order slip over it; from the left bag (the delivery app order), coins keep flipping off and
// flying up into a phone in the corner, one after another, while the right bag (your own site)
// sits still. Roma Tom sweats, then a big question mark pops up between them.
// Frame one shows: both bags already sliding in, the slips mid-swing.
// Readable by 0.5 s: "Same $24 order. How much do *you keep*?"
// The open loop: how much of the $24 is left on each side? (The money is visibly leaving one,
// but not how much.)
//
// props: { line, price, left, right, mark }

const { W, C, headline, tomato, pen } = require('../../scripts/lib/kit.js');
const { text, phone } = require('../../scripts/lib/marks.js');
const S = require('../../scripts/lib/stage.js');

const TOP = 1250, LX = 340, RX = 770, SLIP = 880;
// The phone the coins fly into, top left, under the headline.
const PH = { x: 36, y: 610, w: 160, h: 260 };
// When each coin leaves the left bag.
const COINS = [0.55, 0.8, 1.02, 1.22, 1.4, 1.58, 1.76, 1.94, 2.12];
const FLY = 0.5;
const ASK = 2.6;

function bag(ctx, x, y, seed) {
  // A brown paper to-go bag: body, folded top, a sticker seal.
  pen.shape(ctx, [{ x: x - 100, y: y - 300 }, { x: x + 100, y: y - 300 }, { x: x + 110, y: y - 4 }, { x: x - 110, y: y - 4 }], { fill: C.butter, width: 6, seed, offset: 0 });
  pen.shape(ctx, [{ x: x - 100, y: y - 300 }, { x: x + 100, y: y - 300 }, { x: x + 94, y: y - 345 }, { x: x - 94, y: y - 345 }], { fill: C.card, width: 6, seed: seed + 1, offset: 0 });
  pen.line(ctx, [{ x: x - 96, y: y - 322 }, { x: x + 96, y: y - 322 }], { width: 3, color: C.line, seed: seed + 2 });
  pen.shape(ctx, pen.ellipse(x, y - 305, 30, 30, 20), { fill: C.rose, width: 5, seed: seed + 3, offset: 0 });
  pen.line(ctx, [{ x: x - 60, y: y - 190 }, { x: x + 60, y: y - 190 }], { width: 4, color: C.line, seed: seed + 4 });
  pen.line(ctx, [{ x: x - 60, y: y - 140 }, { x: x + 30, y: y - 140 }], { width: 4, color: C.line, seed: seed + 5 });
}

// The order slip hanging over a bag, swinging by angle a, with the price on it.
function slip(ctx, x, a, price, seed) {
  ctx.save(); ctx.translate(x, SLIP - 110); ctx.rotate(a);
  pen.shape(ctx, pen.roundRect(-110, 0, 220, 150, 18), { fill: C.card, width: 6, seed, offset: 0 });
  text(ctx, price, 0, 112, { size: 108, align: 'center', color: C.rose });
  ctx.restore();
}

function hook(ctx, theme, t, props, info = {}) {
  const sec = info.sec ?? t * 3.5;
  const price = props.price || '$24';

  headline(ctx, theme, props.line || '', { x: 540, y: 290, size: 112, maxW: 840, appear: S.at(sec, 0, 0.3), seed: 7601 });

  // Roma Tom behind the counter, between the bags, getting nervous as the coins go.
  const j = S.jump(sec, ASK, 36);
  tomato(ctx, 'Roma Tom', W / 2 + 5, 1120 - j.hop, 460, { squash: j.squash, angle: Math.sin(sec * 3) * 0.04 });
  S.reaction(ctx, theme, 'sweat', W / 2 + 5, 1080, S.at(sec, 1.1, 1.5));
  S.counter(ctx, TOP);

  // The phone in the corner, where the app's cut goes. It lights up a little with each coin.
  const ph = phone(ctx, PH.x, PH.y, PH.w, PH.h, 7650);
  const got = COINS.filter((c) => sec >= c + FLY).length;
  const pile = Math.min(1, got / COINS.length);
  if (pile > 0) pen.fill(ctx, pen.roundRect(ph.x + 10, ph.y + ph.h - 20 - 150 * pile, ph.w - 20, 150 * pile, 20), C.butter, { seed: 7660 });

  // The two bags slide in from the edges and land with a little bounce.
  const inL = S.at(sec, -0.15, 0.4), inR = S.at(sec, -0.1, 0.45);
  const bL = S.jump(sec, 0.4, 24), bR = S.jump(sec, 0.45, 24);
  const lx = -220 + (LX + 220) * inL, rx = W + 220 - (W + 220 - RX) * inR;
  // The left bag shivers each time a coin leaves it.
  const shake = COINS.some((c) => sec >= c && sec < c + 0.12) ? Math.sin(sec * 90) * 6 : 0;
  bag(ctx, lx + shake, TOP + 20 - bL.hop, 7700);
  bag(ctx, rx, TOP + 20 - bR.hop, 7710);

  // Names on the counter front.
  const nk = S.at(sec, 0.35, 0.65);
  text(ctx, props.left || 'delivery app', LX, TOP + 150, { size: 60, align: 'center', alpha: nk });
  text(ctx, props.right || 'your own site', RX, TOP + 150, { size: 60, align: 'center', alpha: nk });

  // The same order slip over each bag, swinging and settling.
  const damp = Math.exp(-sec * 0.9);
  slip(ctx, lx + shake, Math.sin(sec * 6 + 0.6) * 0.22 * damp, price, 7720);
  slip(ctx, rx, Math.sin(sec * 6 + 2.4) * 0.22 * damp, price, 7730);

  // Coins flip off the left bag and fly up into the phone.
  COINS.forEach((c, i) => {
    S.coin(ctx, theme, LX, TOP - 300, PH.x + PH.w / 2, PH.y + PH.h - 60, S.seg(sec, c, c + FLY), 7740 + i, 38, 120);
  });

  // Then a big question mark pops up over Roma Tom.
  const q = S.pop(sec, ASK, 0.35);
  S.popIn(ctx, q, W / 2 + 5, 830, () => {
    pen.shape(ctx, pen.ellipse(W / 2 + 5, 770, 90, 90, 36), { fill: C.rose, width: 6, seed: 7790, offset: 0 });
    text(ctx, props.mark || '?', W / 2 + 5, 810, { size: 136, align: 'center', color: C.card });
  });
}

hook.cues = () => [
  { sec: 0.4, sfx: 'tap', gain: 0.5 },
  { sec: 0.45, sfx: 'rustle', gain: 0.4 },
  ...COINS.map((c, i) => ({ sec: c, sfx: i % 2 ? 'blip' : 'clink', gain: 0.35 })),
  { sec: ASK, sfx: 'boing', gain: 0.5 },
];
hook.cover = (p) => ({ kicker: 'CAFE MATH', headline: p.line });

module.exports = hook;
