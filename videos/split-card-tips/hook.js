// This video's own hook.
//
// The idea: two tip jars on the counter, Ana's by the card reader and Dev's by the espresso
// machine; coin after coin flies from the reader into Ana's jar while Dev's barely moves, and
// Dev, behind it, stares across at hers.
// Frame one shows: a coin already in the air from the reader to Ana's jar, both jars filling.
// Readable by 0.5 s: "Same shift. *$40 less* in tips." and the two names on the jars.
// The open loop: same hours, so why does one barista take home less, and is that fair?
//
// props: { line, reader, left: { name, role, total }, right: { name, role, total } }

const { W, C, headline, tomato, pen } = require('../../scripts/lib/kit.js');
const { text } = require('../../scripts/lib/marks.js');
const S = require('../../scripts/lib/stage.js');

const TOP = 1170, JAR_H = 210, JAR_W = 170;
const LX = 470, RX = 880, READER_X = 110;
const LT = 290, RT = 670; // where Ana and Dev stand, behind the counter
const LL = 380, RL = 790; // where their name tags sit
const GAP = 0.32, FILL_END = 3.2;

function jar(ctx, theme, x, level, seed) {
  const b = TOP + 10, t = b - JAR_H, hw = JAR_W / 2;
  const body = [{ x: x - hw, y: t + 20 }, { x: x + hw, y: t + 20 }, { x: x + hw - 8, y: b }, { x: x - hw + 8, y: b }];
  pen.shape(ctx, body, { fill: C.card, width: 6, seed, offset: 0 });
  // the coins inside, up to the level
  const top = b - 8 - (JAR_H - 40) * level;
  if (level > 0.01) {
    pen.shape(ctx, [{ x: x - hw + 12, y: top }, { x: x + hw - 12, y: top - 4 }, { x: x + hw - 16, y: b - 8 }, { x: x - hw + 16, y: b - 8 }],
      { fill: C.butter, width: 4, seed: seed + 1, offset: 0 });
    for (let i = 0; i < 3; i++) {
      pen.shape(ctx, pen.ellipse(x - 44 + i * 44, top + 4, 20, 8, 20), { fill: C.butter, width: 3, seed: seed + 2 + i, offset: 0 });
    }
  }
  // the rim, and a glint
  pen.shape(ctx, pen.roundRect(x - hw - 10, t, JAR_W + 20, 30, 10), { fill: C.card, width: 6, seed: seed + 6, offset: 0 });
  pen.line(ctx, [{ x: x - hw + 24, y: t + 50 }, { x: x - hw + 22, y: t + 120 }], { width: 6, color: C.line, seed: seed + 7 });
}

function reader(ctx, theme, x, sec, label) {
  const b = TOP + 10;
  pen.shape(ctx, pen.roundRect(x - 62, b - 170, 124, 170, 16), { fill: C.ink, width: 4, seed: 9101, offset: 0 });
  const blink = 0.75 + 0.25 * Math.sin(sec * 12);
  pen.shape(ctx, pen.roundRect(x - 46, b - 154, 92, 76, 8), { fill: C.lime, width: 3, seed: 9102, offset: 0 });
  text(ctx, label, x, b - 102, { size: 36, align: 'center', alpha: blink, font: 'Inter', weight: 800 });
}

function tag(ctx, theme, x, who, shownTotal) {
  text(ctx, who.name || '', x, TOP + 130, { size: 72, align: 'center' });
  text(ctx, who.role || '', x, TOP + 182, { size: 44, align: 'center', color: C.muted });
  text(ctx, `$${Math.round(shownTotal)}`, x, TOP + 268, { size: 84, align: 'center', color: theme.accent });
}

function hook(ctx, theme, t, props, info = {}) {
  const sec = info.sec ?? t * 3.5;
  const L = props.left || {}, R = props.right || {};

  headline(ctx, theme, props.line || '', { x: W / 2 - 50, y: 240, size: 104, maxW: 660, appear: S.at(sec, 0, 0.3), seed: 9001 });

  const fill = S.at(sec, 0, FILL_END, S.easeInOut);
  const lLevel = 0.18 + 0.7 * fill, rLevel = 0.12 + 0.25 * fill;

  // Ana, happily busy at the register; Dev behind his jar, turning to stare at hers.
  const look = S.at(sec, 0.6, 1.2);
  tomato(ctx, L.name || 'Ana', LT, 1000, 440, { squash: S.breathe(sec), angle: Math.sin(sec * 3) * 0.05 });
  tomato(ctx, R.name || 'Dev', RT, 1000 + look * 14, 440, { squash: S.breathe(sec + 1), angle: -0.16 * look });
  S.reaction(ctx, theme, 'sweat', RT, 880, S.seg(sec, 1.3, 1.8));

  S.counter(ctx, TOP);
  reader(ctx, theme, READER_X, sec, props.reader || '');
  jar(ctx, theme, LX, lLevel, 9200);
  jar(ctx, theme, RX, rLevel, 9220);

  // Coins fly from the card reader into Ana's jar, one after another.
  for (let i = -1; i < Math.ceil(FILL_END / GAP); i++) {
    const a = i * GAP;
    S.coin(ctx, theme, READER_X + 10, TOP - 190, LX, TOP - JAR_H + 10, S.seg(sec, a, a + 0.55), 9300 + ((i + 5) % 7), 28, 200);
  }
  // Dev's jar gets the odd one, from far away.
  [0.9, 2.4].forEach((a, k) => S.coin(ctx, theme, 1000, 640, RX + 10, TOP - JAR_H + 10, S.seg(sec, a, a + 0.7), 9320 + k, 28, 120));

  tag(ctx, theme, LL, L, (L.total || 0) * fill);
  tag(ctx, theme, RL, R, (R.total || 0) * fill);
}

hook.cues = () => [
  { sec: 0, sfx: 'pop', gain: 0.4 },
  ...Array.from({ length: 10 }, (_, i) => ({ sec: 0.25 + i * GAP, sfx: 'clink', gain: 0.28 })),
  { sec: 1.6, sfx: 'clink', gain: 0.2 },
  { sec: 1.3, sfx: 'boing', gain: 0.25 },
];
hook.cover = (p) => ({ headline: p.line });

module.exports = hook;
