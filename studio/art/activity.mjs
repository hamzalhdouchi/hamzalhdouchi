// A year of GitHub activity as a city. One building per week, one palm for a week off.
import { n, text, measure, track, svg, THEME, INK, WHITE } from '../lib.mjs';
import { train } from './map.mjs';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const num = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ').replace(/ /g, ',');
const days = (v) => `${v} ${v === 1 ? 'day' : 'days'}`;

export function summary(a) {
  return {
    head: `${num(a.lastYear)} contributions in the last 12 months`,
    sub: `${num(a.allTime)} since ${a.since}. Longest streak ${days(a.longest)}, current streak ${days(a.current)}.`,
  };
}

function skyline(a, { x, base, width, tall }, mode) {
  const c = THEME[mode];
  const weeks = [];
  for (let i = 0; i < a.levels.length; i += 7) weeks.push(a.levels.slice(i, i + 7));
  const sum = (w) => w.reduce((s, v) => s + v, 0);
  const pitch = width / weeks.length, bw = pitch * 0.78;
  const floor = Math.min(tall / Math.max(4, ...weeks.map(sum)), pitch * 1.15);
  let seed = 11;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const wall = mode === 'light' ? c.line.B : '#4a40a8', dim = mode === 'light' ? '#6a5de0' : '#372f86', leaf = c.line.D;
  let walls = '', dark = '', lit = '', blink = '', palms = '';
  weeks.forEach((w, i) => {
    const s = sum(w), left = x + i * pitch + (pitch - bw) / 2;
    if (!s) {
      // Palm: a slightly leaning trunk and five fronds.
      const h = pitch * (0.95 + rand() * 0.75), lean = (rand() - 0.5) * pitch * 0.3, cx = left + bw / 2, r = pitch * 0.42;
      const f = [[-1.05, 0.38], [-0.95, -0.35], [0.05, -0.85], [0.95, -0.35], [1.05, 0.38]]
        .map(([u, v]) => `M0 0Q${n(u * r * 0.55)} ${n(v * r - r * 0.45)} ${n(u * r)} ${n(v * r)}`).join('');
      palms += `<g transform="translate(${n(cx)} ${n(base)})"><g class="w" style="--d:${(-rand() * 6).toFixed(1)}s"><path d="M0 0Q${n(lean)} ${n(-h * 0.5)} ${n(lean)} ${n(-h)}"/><path transform="translate(${n(lean)} ${n(-h)})" d="${f}"/></g></g>`;
      return;
    }
    const h = s * floor, top = base - h;
    walls += `M${n(left)} ${n(base)}V${n(top)}h${n(bw)}V${n(base)}z`;
    // Roofline: plain, a parapet, or battlements.
    const style = Math.floor(rand() * 3), u = bw / 5;
    if (style === 1) walls += `M${n(left - u * 0.4)} ${n(top)}h${n(bw + u * 0.8)}v${n(-u * 0.8)}h${n(-bw - u * 0.8)}z`;
    if (style === 2) for (const k of [0, 2, 4]) walls += `M${n(left + k * u)} ${n(top)}h${n(u)}v${n(-u)}h${n(-u)}z`;
    // Windows: two a floor. The share that is lit is the share of days with a contribution.
    const active = w.filter(Boolean).length / 7, ww = bw * 0.24, wh = floor * 0.42;
    for (let f = 0; f < s; f++) for (const q of [0.17, 0.59]) {
      const d = `M${n(left + bw * q)} ${n(top + f * floor + floor * 0.3)}h${n(ww)}v${n(wh)}h${n(-ww)}z`;
      if (rand() > 0.12 + active) dark += d;
      else if (rand() < 0.14) blink += `<path class="b" style="--d:${(rand() * 9).toFixed(1)}s" d="${d}"/>`;
      else lit += d;
    }
  });
  return {
    pitch,
    svg: `<path d="${walls}" fill="${wall}"/><path d="${dark}" fill="${dim}"/><g fill="#ffc94d"><path d="${lit}"/>${blink}</g><g fill="none" stroke="${leaf}" stroke-width="${n(pitch * 0.135)}" stroke-linecap="round">${palms}</g>`,
    motion: `@keyframes b{0%,70%,to{opacity:1}76%,92%{opacity:.18}}.b{animation:b 9s step-end var(--d) infinite}@keyframes w{to{transform:rotate(4deg)}}.w{transform:rotate(-2deg);animation:w 3.2s ease-in-out var(--d) infinite alternate}`,
  };
}

export function activity(a, mode, compact) {
  const c = THEME[mode];
  const W = compact ? 640 : 1280, m = compact ? 26 : 40, width = W - 2 * m;
  const { head, sub } = summary(a);
  let body = '', y;
  if (compact) {
    body += text(num(a.lastYear) + ' contributions', { x: m, y: 62, size: 42, weight: 800, fill: c.ink });
    body += text('in the last 12 months', { x: m, y: 98, size: 28, fill: c.ink });
    body += text(`${num(a.allTime)} since ${a.since}.`, { x: m, y: 142, size: 25, fill: c.soft });
    body += text(`Longest streak ${days(a.longest)}, current streak ${days(a.current)}.`, { x: m, y: 175, size: 25, fill: c.soft });
    y = 330;
  } else {
    body += text(head, { x: m, y: 68, size: 40, weight: 800, fill: c.ink });
    body += text(sub, { x: m, y: 104, size: 23, fill: c.soft });
    y = 326;
  }
  const city = skyline(a, { x: m, base: y, width, tall: compact ? 120 : 176 }, mode);
  body += city.svg;

  // The time axis is a metro line with a stop for every month.
  const ly = y + (compact ? 17 : 21), start = new Date(a.start + 'T00:00:00Z');
  const stops = [];
  for (let w = 0; w * 7 < a.levels.length; w++) for (let d = 0; d < 7; d++) {
    const t = new Date(start.getTime() + (w * 7 + d) * 864e5);
    if (t.getUTCDate() === 1 && w * 7 + d < a.levels.length) stops.push([m + (w + 0.5) * city.pitch, MONTHS[t.getUTCMonth()]]);
  }
  const t = track([[m, ly], [W - m, ly]]);
  const tr = train('y', t, stops.map(([x]) => x - m), { long: compact ? 26 : 34, speed: compact ? 60 : 110, dwell: 0.9 });
  body += `<path d="${t.d}" stroke="${c.line.T}" stroke-width="${compact ? 11 : 13}" stroke-linecap="round"/>${tr.body}`;
  stops.forEach(([x, name], i) => {
    body += `<circle cx="${n(x)}" cy="${n(ly)}" r="${compact ? 7 : 8}" fill="${WHITE}" stroke="${INK}" stroke-width="3.5"/>`;
    if (!compact || i % 2 === 0) body += text(name, { x, y: ly + (compact ? 36 : 36), size: compact ? 24 : 19, anchor: 'middle', fill: c.ink });
  });
  const noteY = ly + (compact ? 78 : 76);
  body += text(compact ? 'Tall building, busy week. Palm, week off.' : 'Each building is a week: taller means busier. Palms are weeks off.', { x: m, y: noteY, size: compact ? 25 : 20, fill: c.soft });

  // Languages: one line, stops spaced by the number of repositories.
  const entries = Object.entries(a.languages).sort((p, q) => q[1] - p[1]);
  const keep = entries.slice(0, 5), rest = entries.slice(5).reduce((s, e) => s + e[1], 0);
  if (rest) keep.push(['Other', rest]);
  const total = keep.reduce((s, e) => s + e[1], 0);
  const hy = noteY + (compact ? 64 : 62), by = hy + (compact ? 38 : 36);
  body += text(`Main language of ${total} public repositories`, { x: m, y: hy, size: compact ? 28 : 25, weight: 800, fill: c.ink });
  let H;
  if (compact) {
    // Phone: horizontal bars, one row each.
    const label = Math.max(...keep.map(([k]) => measure(k, { size: 25 }))) + 22, max = Math.max(...keep.map((e) => e[1]));
    keep.forEach(([k, v], i) => {
      const ry = by + 8 + i * 40, len = ((width - label - 50) * v) / max;
      body += text(k, { x: m, y: ry + 9, size: 25, fill: c.ink });
      body += `<path d="M${n(m + label)} ${n(ry)}h${n(len)}" stroke="${c.line.L}" stroke-width="14"/>`;
      for (const q of [0, len]) body += `<circle cx="${n(m + label + q)}" cy="${n(ry)}" r="8.5" fill="${WHITE}" stroke="${INK}" stroke-width="3.5"/>`;
      body += text(v, { x: m + label + len + 20, y: ry + 9, size: 25, weight: 800, fill: c.ink });
    });
    H = by + 8 + (keep.length - 1) * 40 + 44;
  } else {
    let pen = m + 10;
    const unit = (width - 20) / total;
    body += `<path d="M${m + 10} ${by}H${W - m - 10}" stroke="${c.line.L}" stroke-width="15"/>`;
    keep.forEach(([k, v], i) => {
      const seg = v * unit;
      const kw = measure(k, { size: 21 }), vw = measure(v, { size: 21, weight: 800 }), lx = pen + (seg - kw - 8 - vw) / 2;
      body += text(k, { x: lx, y: by + 38, size: 21, fill: c.ink }) + text(v, { x: lx + kw + 8, y: by + 38, size: 21, weight: 800, fill: c.ink });
      body += `<circle cx="${n(pen)}" cy="${by}" r="10" fill="${WHITE}" stroke="${INK}" stroke-width="4"/>`;
      pen += seg;
      if (i === keep.length - 1) body += `<circle cx="${n(pen)}" cy="${by}" r="10" fill="${WHITE}" stroke="${INK}" stroke-width="4"/>`;
    });
    H = by + 72;
  }
  H = Math.round(H);
  return svg({
    w: W, h: H, title: `${head}. ${sub} Main language of ${total} public repositories: ${keep.map(([k, v]) => `${k} ${v}`).join(', ')}.`,
    css: `.tc,.tb{fill:none}.tc{stroke:${INK};stroke-width:${compact ? 8 : 10}}.tb{stroke:#fff;stroke-width:${compact ? 4 : 5}}`,
    motion: city.motion + tr.css,
    body: `<rect width="${W}" height="${H}" rx="10" fill="${c.ground}"/>${body}`,
  });
}
