// Drawing toolkit for the profile art. No dependencies, Node 18+.
import { readFileSync } from 'node:fs';

const FONT = JSON.parse(readFileSync(new URL('./glyphs.json', import.meta.url), 'utf8'));
export const n = (v) => String(+(+v).toFixed(2));

/* ---------- colour ---------- */

// Colours come from Marrakech: Majorelle blue walls, saffron, rose, zellige green, rampart red, sky.
export const INK = '#15122e';
export const WALL = '#4334c9';
export const WHITE = '#ffffff';
export const THEME = {
  light: {
    ground: '#f3f3fb', panel: '#ffffff', edge: '#d9d8ee', ink: '#15122e', soft: '#5a5678', faint: '#dcdbef', river: '#d3d9f8', ripple: '#aab5ee',
    line: { B: '#4334c9', L: '#f29f00', F: '#ef5f96', D: '#0a8f67', C: '#e8432f', T: '#1590cc' },
  },
  dark: {
    ground: '#17142f', panel: '#1d1a3a', edge: '#342f61', ink: '#f4f3ff', soft: '#b3aedb', faint: '#2a2652', river: '#28235a', ripple: '#4b43a0',
    line: { B: '#8376ff', L: '#ffb81f', F: '#ff94bd', D: '#17a97c', C: '#ff5b47', T: '#4fc0f2' },
  },
};

/* ---------- type ---------- */

const face = (w) => FONT[w >= 700 ? '800' : '600'];

export function measure(str, { size, weight = 600, track = 0 }) {
  const F = face(weight);
  const ch = [...String(str)];
  let w = 0;
  ch.forEach((c, i) => {
    w += (F.g[c] ?? F.g['?'])[0];
    if (i < ch.length - 1) w += (F.k[c + ch[i + 1]] ?? 0) + track * F.upm;
  });
  return (w * size) / F.upm;
}

// Text as outlines, so it looks the same on every device and needs no font download.
export function text(str, { x = 0, y = 0, size = 16, weight = 600, anchor = 'start', track = 0, fill, attrs = '' }) {
  const F = face(weight);
  const ch = [...String(str)];
  let pen = 0;
  let d = '';
  ch.forEach((c, i) => {
    const g = F.g[c] ?? F.g['?'];
    if (g[1]) d += g[1].replace(/M(-?\d+)/g, (_, v) => `M${Math.round(+v + pen)}`);
    pen += g[0];
    if (i < ch.length - 1) pen += (F.k[c + ch[i + 1]] ?? 0) + track * F.upm;
  });
  const k = size / F.upm;
  const dx = anchor === 'middle' ? (-pen * k) / 2 : anchor === 'end' ? -pen * k : 0;
  return `<path transform="translate(${n(x + dx)} ${n(y)})scale(${+k.toFixed(5)})"${fill ? ` fill="${fill}"` : ''}${attrs ? ' ' + attrs : ''} d="${d}"/>`;
}

export const glyph = (c, weight = 600) => { const F = face(weight); return { d: (F.g[c] ?? F.g['?'])[1], w: (F.g[c] ?? F.g['?'])[0] / F.upm, upm: F.upm }; };

export function wrap(str, width, opts) {
  const lines = [];
  let line = '';
  for (const word of String(str).split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(next, opts) > width) { lines.push(line); line = word; } else line = next;
  }
  return line ? [...lines, line] : lines;
}

// Same number of lines, but evenly filled, so no word is left alone on the last one.
export function balance(split, width) {
  let best = split(width);
  for (let w = width; w > width * 0.4; w -= width / 60) {
    const lines = split(w);
    if (lines.length > best.length) break;
    best = lines;
  }
  return best;
}

// Dot-matrix text: returns dot centres on a (col,row) grid.
export function ledMeasure(str) {
  return [...str].reduce((w, c) => w + (FONT.led[c] ?? FONT.led['?'])[0], 0);
}
export function ledWrap(str, cols) {
  const lines = [];
  let line = '';
  for (const word of str.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && ledMeasure(next) > cols) { lines.push(line); line = word; } else line = next;
  }
  return line ? [...lines, line] : lines;
}
export function ledDots(str, col0, row0) {
  const out = [];
  let pen = col0;
  for (const c of str) {
    const g = FONT.led[c] ?? FONT.led['?'];
    if (g[1]) for (const p of g[1].split(' ')) { const [x, y] = p.split(',').map(Number); out.push([pen + x, row0 + y]); }
    pen += g[0];
  }
  return out;
}

/* ---------- geometry ---------- */

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const len = (v) => Math.hypot(v[0], v[1]);
const unit = (v) => { const l = len(v) || 1; return [v[0] / l, v[1] / l]; };

// Parallel copy of a polyline, `o` to the right of the direction of travel.
export function offset(pts, o) {
  const dirs = pts.slice(1).map((p, i) => unit(sub(p, pts[i])));
  const nor = dirs.map(([x, y]) => [-y, x]);
  return pts.map((p, i) => {
    if (i === 0) return [p[0] + nor[0][0] * o, p[1] + nor[0][1] * o];
    if (i === pts.length - 1) return [p[0] + nor[i - 1][0] * o, p[1] + nor[i - 1][1] * o];
    const a = nor[i - 1], b = nor[i];
    const m = unit([a[0] + b[0], a[1] + b[1]]);
    const c = m[0] * a[0] + m[1] * a[1];
    return [p[0] + (m[0] * o) / c, p[1] + (m[1] * o) / c];
  });
}

// Polyline with rounded corners. `r` is a number or (turn, i) => number, turn is +1 right, -1 left.
export function track(pts, r = 20) {
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  let cur = pts[0];
  let total = 0;
  const samples = [[...pts[0], 0]];
  const lineTo = (p) => { total += len(sub(p, cur)); samples.push([...p, total]); cur = p; d += `L${n(p[0])} ${n(p[1])}`; };
  for (let i = 1; i < pts.length - 1; i++) {
    const v1 = unit(sub(pts[i], pts[i - 1])), v2 = unit(sub(pts[i + 1], pts[i]));
    const cross = v1[0] * v2[1] - v1[1] * v2[0], dot = v1[0] * v2[0] + v1[1] * v2[1];
    const ang = Math.atan2(Math.abs(cross), dot);
    if (ang < 0.01) { lineTo(pts[i]); continue; }
    const turn = cross > 0 ? 1 : -1;
    const rad = Math.max(0.5, typeof r === 'function' ? r(turn, i) : r);
    const t = rad * Math.tan(ang / 2);
    const a = [pts[i][0] - v1[0] * t, pts[i][1] - v1[1] * t];
    const b = [pts[i][0] + v2[0] * t, pts[i][1] + v2[1] * t];
    lineTo(a);
    const c = [a[0] - v1[1] * rad * turn, a[1] + v1[0] * rad * turn];
    const a0 = Math.atan2(a[1] - c[1], a[0] - c[0]);
    const steps = Math.max(2, Math.ceil(ang / 0.12));
    for (let s = 1; s <= steps; s++) {
      const th = a0 + (turn * ang * s) / steps;
      samples.push([c[0] + rad * Math.cos(th), c[1] + rad * Math.sin(th), total + (rad * ang * s) / steps]);
    }
    total += rad * ang;
    d += `A${n(rad)} ${n(rad)} 0 0 ${turn > 0 ? 1 : 0} ${n(b[0])} ${n(b[1])}`;
    cur = b;
  }
  lineTo(pts[pts.length - 1]);
  return {
    d, length: total, samples,
    // distance along the track of the point nearest to p
    locate(p) {
      let best = [Infinity, 0];
      for (let i = 1; i < samples.length; i++) {
        const [x0, y0, s0] = samples[i - 1], [x1, y1, s1] = samples[i];
        const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy;
        const t = l2 ? Math.max(0, Math.min(1, ((p[0] - x0) * vx + (p[1] - y0) * vy) / l2)) : 0;
        const q = Math.hypot(x0 + vx * t - p[0], y0 + vy * t - p[1]);
        if (q < best[0]) best = [q, s0 + (s1 - s0) * t];
      }
      return best[1];
    },
  };
}

/* ---------- motion ---------- */

// A train is a short dash that runs along a track and stops at each distance in `stops`.
export function trainFrames(name, L, T, stops, { dwell = 1, speed = 150, back = true } = {}) {
  const seq = back && stops.length > 1 ? [...stops, ...stops.slice(1, -1).reverse(), stops[0]] : stops;
  let t = 0;
  const marks = [];
  seq.forEach((s, i) => {
    if (i) t += Math.max(0.5, Math.abs(s - seq[i - 1]) / speed);
    marks.push([t, s]);
    if (i < seq.length - 1) { t += dwell; marks.push([t, s]); }
  });
  const frames = marks.map(([at, s]) => `${+((at / t) * 100).toFixed(2)}%{stroke-dashoffset:${n(T / 2 - s)}}`).join('');
  return { css: `@keyframes ${name}{${frames}}`, seconds: +t.toFixed(2), start: n(T / 2 - seq[0]) };
}

/* ---------- document ---------- */

export function svg({ w, h, title, css = '', motion = '', defs = '', body }) {
  const style = css + (motion ? `@media (prefers-reduced-motion:no-preference){${motion}}` : '');
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(title).replace(/"/g, '&quot;')}"><title>${esc(title)}</title>${style ? `<style>${style}</style>` : ''}${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>\n`;
}
