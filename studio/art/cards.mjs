// Project cards drawn as the strip map above a train door, and contact links drawn as station signs.
import { n, text, measure, wrap, track, svg, THEME, INK, WALL, WHITE } from '../lib.mjs';
import { train } from './map.mjs';

export function project({ name, about, stops }, mode, index = 0) {
  const c = THEME[mode];
  const W = 640, H = 270, m = 34, y = 190;
  // Stops are spaced by the width of their labels, so names never touch.
  const widths = stops.map(([s]) => measure(s, { size: 24 }));
  const air = (W - 2 * m - widths.reduce((a, b) => a + b, 0)) / (stops.length - 1);
  let pen = m;
  const xs = widths.map((w, i) => {
    const x = i === 0 ? m + 12 : i === stops.length - 1 ? W - m - 12 : pen + w / 2;
    pen += w + air;
    return x;
  });
  let rail = '', dots = '', names = '';
  stops.forEach(([s, k], i) => {
    const a = i ? (xs[i - 1] + xs[i]) / 2 : xs[i], b = i < xs.length - 1 ? (xs[i] + xs[i + 1]) / 2 : xs[i];
    rail += `<path d="M${n(a)} ${y}H${n(b)}" stroke="${c.line[k]}" stroke-width="15"/>`;
    dots += `<circle cx="${n(xs[i])}" cy="${y}" r="10.5" fill="${WHITE}" stroke="${INK}" stroke-width="4"/>`;
    const anchor = i === 0 ? 'start' : i === xs.length - 1 ? 'end' : 'middle';
    names += text(s, { x: anchor === 'start' ? m : anchor === 'end' ? W - m : xs[i], y: y + 44, size: 24, anchor, fill: c.ink });
  });
  const t = track([[xs[0], y], [xs[xs.length - 1], y]]);
  const tr = train('p', t, xs.map((x) => x - xs[0]), { long: 34, speed: 110, dwell: 1.3, delay: -index * 2.6 });
  const rows = wrap(about, W - 2 * m, { size: 25.5 });
  const copy = text(name, { x: m, y: 64, size: 38, weight: 800, fill: c.ink })
    + rows.map((l, i) => text(l, { x: m, y: 105 + i * 33, size: 25.5, fill: c.soft })).join('');
  const tag = `<rect x="${W - m - 74}" y="33" width="74" height="38" rx="6" fill="none" stroke="${c.ink}" stroke-width="2.5"/>` + text('Code', { x: W - m - 37, y: 59.5, size: 21, weight: 800, anchor: 'middle', fill: c.ink });
  return svg({
    w: W, h: H, title: `${name}. ${about} Built with ${stops.map((s) => s[0]).join(', ')}.`,
    css: `.tc,.tb{fill:none}.tc{stroke:${INK};stroke-width:12}.tb{stroke:#fff;stroke-width:6}`, motion: tr.css,
    body: `<rect width="${W}" height="${H}" rx="10" fill="${c.ground}"/>${rail}${tr.body}${dots}${copy}${tag}${names}`,
  });
}

export function sign({ name, handle }) {
  const W = 640, H = 160;
  const arrow = `<rect x="22" y="22" width="116" height="116" rx="8" fill="${WHITE}"/><g class="a"><path d="M58 102L100 60M66 60H100V94" fill="none" stroke="${WALL}" stroke-width="13"/></g>`;
  return svg({
    w: W, h: H, title: `${name}, ${handle}`,
    motion: `@keyframes a{0%,86%,to{transform:none}93%{transform:translate(7px,-7px)}}.a{animation:a 5s ease-in-out infinite}`,
    body: `<rect width="${W}" height="${H}" rx="14" fill="${WALL}"/>${arrow}` + text(name, { x: 166, y: 78, size: 54, weight: 800, fill: WHITE }) + text(handle, { x: 167, y: 120, size: 30, fill: '#dcd8ff' }),
  });
}
