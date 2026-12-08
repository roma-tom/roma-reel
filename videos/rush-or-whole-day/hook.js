// This video's own hook.
//
// The idea: 3 pm in an empty cafe. Three baristas lean on the counter with nothing to do (one
// polishes the same cup round and round), the wall clock says three, and the register beside
// them drips a coin out every half second, flying off the edge of the frame.
// Frame one shows: the cup already circling, the tomatoes swaying, the first coin leaving.
// Readable by 0.5 s: "3 pm. Three staff. *Zero guests.*"
// The open loop: who's paying for the quiet hours, and how much? (the video: $54 an hour,
// about $3,240 a month, and the fix is timing, not fewer people)
//
// props: { line, tag }

const { C, headline, kicker, tomato, pen } = require('../../scripts/lib/kit.js');
const S = require('../../scripts/lib/stage.js');

const TOP = 1340;                          // the counter's top edge
const STAFF = [['Ana', 190], ['Leo', 420], ['Theo', 650]];
const REG = { x: 860, y: TOP };            // the register, standing on the counter
const COIN_EVERY = 0.3;

function register(ctx, x, y, sec) {
  // Body, a slanted screen on top, and a drawer that pops open a little with each coin.
  const drip = (sec % COIN_EVERY) / COIN_EVERY;
  const open = Math.max(0, Math.sin(Math.PI * Math.min(1, drip * 3))) * 22;
  pen.shape(ctx, pen.roundRect(x - 120, y - 40, 240, 40, 8), { fill: C.card, width: 6, seed: 3110, offset: 0 });
  pen.shape(ctx, pen.roundRect(x - 125 + open, y - 44, 250, 30, 8), { fill: C.line, width: 5, seed: 3111, offset: 0 });
  pen.shape(ctx, pen.roundRect(x - 110, y - 190, 220, 150, 14), { fill: C.card, width: 6, seed: 3112, offset: 0 });
  pen.shape(ctx, [{ x: x - 70, y: y - 190 }, { x: x + 70, y: y - 190 }, { x: x + 90, y: y - 290 }, { x: x - 50, y: y - 290 }], { fill: C.sky, width: 6, seed: 3113, offset: 0 });
  // Keys.
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    pen.shape(ctx, pen.roundRect(x - 80 + c * 56, y - 165 + r * 52, 44, 36, 8), { fill: C.paper, width: 4, seed: 3120 + r * 3 + c, offset: 0 });
  }
}

function hook(ctx, theme, t, props, info = {}) {
  const sec = info.sec ?? t * 3.6;

  // The line, on screen from the first frame.
  headline(ctx, theme, props.line || '', { x: 520, y: 330, size: 116, maxW: 820, appear: S.at(sec, 0, 0.3), seed: 3101 });

  // The wall clock at three, hands sweeping in.
  S.clock(ctx, theme, 820, 820, 110, 3, 0, S.at(sec, 0, 0.5), 3130);

  // Three baristas behind the counter, swaying out of step, bored.
  STAFF.forEach(([name, x], i) => {
    const sway = Math.sin(sec * 1.7 + i * 1.9) * 0.07;
    tomato(ctx, name, x, TOP - 170, 360, { angle: sway + (i === 0 ? -0.08 : i === 2 ? 0.08 : 0), squash: S.breathe(sec + i) });
  });

  S.counter(ctx, TOP);

  // Leo polishes the same cup, round and round.
  const a = sec * 7;
  S.cup(ctx, 420 + Math.cos(a) * 10, TOP - 6, 1.1);
  pen.shape(ctx, pen.ellipse(420 + Math.cos(a) * 46, TOP - 50 + Math.sin(a) * 22, 34, 22, 14), { fill: C.paper, width: 4, seed: 3140, offset: 0 });

  register(ctx, REG.x, REG.y, sec);

  // A coin leaves the register every half second, off the right edge.
  for (let k = 0; k < 16; k++) {
    const p = (sec - k * COIN_EVERY) / 0.9;
    S.coin(ctx, theme, REG.x + 40, REG.y - 40, 1170, REG.y - 380, p, 3150 + k, 38, 260);
  }

  // The cost of the quiet, on the counter front.
  if (props.tag) S.popIn(ctx, S.pop(sec, 0.9, 0.35), 470, TOP + 140, () => kicker(ctx, props.tag, 470, TOP + 140, { seed: 3160 }));
}

hook.cues = () => {
  const cues = [{ sec: 0, sfx: 'swish', gain: 0.3 }];
  for (let k = 0; k < 10; k++) cues.push({ sec: k * COIN_EVERY + 0.05, sfx: 'clink', gain: 0.22 });
  cues.push({ sec: 0.9, sfx: 'pop', gain: 0.4 });
  return cues;
};
hook.cover = (p) => ({ kicker: 'STAFF', headline: p.line });

module.exports = hook;
