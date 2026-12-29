// "HAMZA" drawn as five metro lines running side by side.
import { n, text, track, offset, trainFrames, svg, wrap, INK, WALL, WHITE } from '../lib.mjs';

const STRIPES = ['#ffb81f', '#ff5b47', '#ff94bd', '#ffffff', '#22c48f'];
const H = 19;          // letter height, in line pitches
const CUT = 4;         // size of the 45 degree corner on the outside line

const arch = (w, o) => { // one line of an arch, `o` lines in from the outside
  const pts = [[0.5, H], [0.5, 0.5 + CUT], [0.5 + CUT, 0.5], [w - 0.5 - CUT, 0.5], [w - 0.5, 0.5 + CUT], [w - 0.5, H]];
  return offset(pts, o);
};
const soft = (o) => (turn) => Math.max(0.5, 5.2 - o * turn);
const bow = (w, o, y) => [[o + 0.5, H], [o + 0.5, y], [w - o - 0.5, y], [w - o - 0.5, H]];
const dip = (w, o, y) => [[o + 0.5, 0], [o + 0.5, y], [w - o - 0.5, y], [w - o - 0.5, 0]];

// Every glyph is a list of { pts, r, c } in pitch units. c is the stripe colour.
const GLYPH = {
  H() {
    const w = 14.5, m = 9.5, out = [];
    for (const o of [0, 1, 2]) { out.push({ pts: [[o + 0.5, H], [o + 0.5, 0]], c: o }, { pts: [[w - o - 0.5, H], [w - o - 0.5, 0]], c: o }); }
    out.push({ pts: dip(w, 3, m - 0.5), r: 1.9, c: 3 }, { pts: dip(w, 4, m - 1.5), r: 0.9, c: 4 });
    out.push({ pts: bow(w, 3, m + 0.5), r: 1.9, c: 3 }, { pts: bow(w, 4, m + 1.5), r: 0.9, c: 4 });
    return { w, lines: out, ends: [[2.5, 0], [w - 2.5, 0], [2.5, H], [w - 2.5, H]] };
  },
  A() {
    const w = 14.5, m = 11.6, out = [];
    for (const o of [0, 1, 2]) out.push({ pts: arch(w, o), r: soft(o), c: o });
    for (const o of [3, 4]) {
      const a = arch(w, o), y = m - (o === 3 ? 0.5 : 1.5), corner = o === 3 ? 1.9 : 0.9;
      const pts = [[w / 2, y], [a[0][0], y], a[1], a[2], a[3], a[4], [a[5][0], y], [w / 2, y]];
      out.push({ pts, r: (t, i) => (i === 1 || i === 6 ? corner : soft(o)(t)), c: o, loop: true });
    }
    out.push({ pts: bow(w, 3, m + 0.5), r: 1.9, c: 3 }, { pts: bow(w, 4, m + 1.5), r: 0.9, c: 4 });
    return { w, lines: out, ends: [[2.5, H], [w - 2.5, H]] };
  },
  M() {
    const w = 24, half = 14.5, mid = 12, out = [];
    const flip = (pts) => pts.map(([x, y]) => [w - x, y]);
    for (const o of [0, 1]) {
      const a = arch(half, o);
      const vy = a[3][1] + (mid - a[3][0]);
      const left = [a[0], a[1], a[2], a[3], [mid, vy]];
      out.push({ pts: [...left, ...flip(left.slice(0, 4)).reverse()], r: (t, i) => (i === 4 ? 0.8 + o : soft(o)(t)), c: o });
    }
    for (const o of [2, 3, 4]) {
      const a = arch(half, o);
      out.push({ pts: a, r: soft(o), c: o }, { pts: flip(a), r: soft(-o), c: o });
    }
    return { w, lines: out, ends: [[2.5, H], [mid, H], [w - 2.5, H]] };
  },
  Z() {
    const R = 2.5, e = 1.14, w = 14 - 2 * e;
    const pts = [[0, 2.5], [w + e, 2.5], [-e, H - 2.5], [w, H - 2.5]];
    const out = [];
    for (let i = 0; i < 5; i++) { const o = i - 2; out.push({ pts: offset(pts, o), r: (t) => R - t * o, c: i }); }
    return { w, lines: out, ends: [[0, 2.5, 1], [w, H - 2.5, 1]] };
  },
};

export function lettering(word, { x, y, width, gap = 2.6 }) {
  const glyphs = [...word].map((c) => GLYPH[c]());
  const units = glyphs.reduce((s, g) => s + g.w, 0) + gap * (glyphs.length - 1);
  const p = width / units;
  let pen = 0;
  let lines = '', ends = '', trains = '', frames = '';
  const edges = [];
  let k = 0;
  glyphs.forEach((g, gi) => {
    const ox = x + pen * p;
    edges.push(ox);
    const at = ([a, b]) => [ox + a * p, y + b * p];
    g.lines.forEach((l, li) => {
      const r = l.r === undefined ? 1 : l.r;
      const t = track(l.pts.map(at), typeof r === 'function' ? (turn, i) => r(turn, i) * p : r * p);
      const L = Math.ceil(t.length) + 2;
      const delay = (gi * 0.16 + l.c * 0.07).toFixed(2);
      lines += `<path class="s" stroke="${STRIPES[l.c]}" style="--l:${L};--d:${delay}s" d="${t.d}${l.loop ? 'Z' : ''}"/>`;
      // Trains: rings run round and round, the others shuttle from end to end.
      const T = 2.3 * p;
      const runs = { 0: [1, 6], 1: [1, 3, 6], 2: [0, 3, 5], 3: [1, 3], 4: [0, 4] }[gi] ?? [];
      if (runs.includes(li)) {
        const id = `t${k++}`;
        if (l.loop) {
          frames += `@keyframes ${id}{to{stroke-dashoffset:${n(-t.length)}}}.${id}{animation:${id} ${n(t.length / 46)}s linear 2.4s infinite}`;
          trains += `<path class="t ${id}" stroke-dasharray="${n(T)} ${n(t.length - T)}" d="${t.d}Z"/>`;
        } else {
          const f = trainFrames(id, t.length, T, [T * 0.9, t.length - T * 0.9], { dwell: 1.6, speed: 105 });
          frames += `${f.css}.${id}{animation:${id} ${f.seconds}s cubic-bezier(.5,0,.3,1) ${n(2.4 + (k % 4) * 0.5)}s infinite}`;
          trains += `<path class="t ${id}" stroke-dasharray="${n(T)} ${n(t.length + T)}" stroke-dashoffset="${f.start}" d="${t.d}"/>`;
        }
      }
    });
    g.ends.forEach(([a, b, upright], i) => {
      const [cx, cy] = at([a, b]);
      const long = 5 * p + p * 0.5, thick = p * 1.25;
      const [w, h] = upright ? [thick, long] : [long, thick];
      ends += `<rect class="e" style="--d:${(1.25 + gi * 0.16 + i * 0.05).toFixed(2)}s" x="${n(cx - w / 2)}" y="${n(cy - h / 2)}" width="${n(w)}" height="${n(h)}" rx="${n(thick / 2)}"/>`;
    });
    pen += g.w + gap;
  });
  const css =
    `.s{fill:none;stroke-width:${n(p * 0.76)}}` +
    `.t{fill:none;stroke:${INK};stroke-width:${n(p * 0.38)}}` +
    `.e{fill:${WHITE};stroke:${INK};stroke-width:${n(p * 0.3)};transform-box:fill-box;transform-origin:center}`;
  const motion =
    `@keyframes draw{from{stroke-dashoffset:var(--l)}to{stroke-dashoffset:0}}@keyframes pop{from{transform:scale(0)}70%{transform:scale(1.18)}to{transform:none}}@keyframes show{from{opacity:0}to{opacity:1}}` +
    `.s{stroke-dasharray:var(--l);animation:draw 1.5s cubic-bezier(.65,0,.25,1) var(--d) both}` +
    `.e{animation:pop .45s cubic-bezier(.3,.7,.3,1) var(--d) both}` +
    `.ts{animation:show .3s linear 2.2s both}` + frames;
  return { body: lines + `<g class="ts">${trains}</g>` + ends, css, motion, bottom: y + H * p, edges, pitch: p };
}

export function hero({ name, line }, compact) {
  const W = compact ? 640 : 1280, m = compact ? 30 : 50;
  const word = name.split(' ')[0].toUpperCase();
  const L = lettering(word, { x: m, y: compact ? 44 : 62, width: W - 2 * m });
  const size = compact ? 31 : 34, lead = compact ? 40 : 44;
  const y = L.bottom + (compact ? 80 : 92);
  const rows = wrap(line, W - 2 * m, { size });
  let copy = text(name, { x: m, y, size: compact ? 56 : 58, weight: 800, fill: WHITE });
  rows.forEach((l, i) => { copy += text(l, { x: m, y: y + (compact ? 52 : 54) + i * lead, size, fill: '#dcd8ff' }); });
  const h = Math.round(y + (compact ? 52 : 54) + (rows.length - 1) * lead + (compact ? 38 : 48));
  return svg({
    w: W, h, title: `${name}. ${line}`,
    css: L.css, motion: L.motion,
    body: `<rect width="${W}" height="${h}" rx="${compact ? 8 : 10}" fill="${WALL}"/>${L.body}${copy}`,
  });
}
