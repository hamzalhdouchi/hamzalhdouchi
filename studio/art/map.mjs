// The stack as a metro map. The river is HTTP: client side on one bank, server side on the other.
import { n, text, measure, track, trainFrames, svg, THEME, INK, WHITE } from '../lib.mjs';

const PLACE = {
  above: [0, -20, 'middle'], below: [0, 34, 'middle'], right: [20, 6, 'start'], left: [-20, 6, 'end'],
  upright: [14, -16, 'start'], downright: [15, 29, 'start'],
};

const label = (name, x, y, side, size, fill) => {
  if (!side) return '';
  const [dx, dy, anchor] = PLACE[side];
  const rows = name.split('|');
  const lead = size * 1.08;
  const lift = side === 'above' ? -(rows.length - 1) * lead : 0;
  return rows.map((r, i) => text(r, { x: x + dx, y: y + dy + lift + i * lead, size, anchor, fill })).join('');
};

// A train is drawn twice: a dark casing and a white body on top.
export function train(id, t, stops, opts = {}) {
  const T = opts.long ?? 26;
  const f = trainFrames(id, t.length, T, stops.map((s) => Math.min(t.length - T / 2, Math.max(T / 2, s))), { dwell: 1.1, speed: 120, ...opts });
  const gap = n(t.length + T);
  const path = (cls, extra) => `<path class="${cls} ${id}" stroke-dasharray="${n(T + extra)} ${gap}" stroke-dashoffset="${n(f.start + extra / 2)}" d="${t.d}"/>`;
  return {
    css: `${f.css}.${id}{animation:${id} ${f.seconds}s cubic-bezier(.45,0,.25,1) ${n(opts.delay ?? 0)}s infinite}`,
    body: path('tc', 0) + path('tb', 0),
  };
}

// Lines draw themselves in when the map first appears.
const line = (t, colour, delay) => `<path class="s" style="--l:${Math.ceil(t.length) + 14};--d:${delay.toFixed(2)}s" d="${t.d}" stroke="${colour}"/>`;
const LINE_CSS = '.s{fill:none;stroke-width:13;stroke-linecap:round}';
const LINE_MOTION = '@keyframes s{from{stroke-dashoffset:var(--l)}to{stroke-dashoffset:0}}.s{stroke-dasharray:var(--l);animation:s 1.5s cubic-bezier(.6,0,.25,1) var(--d) both}@keyframes o{from{opacity:0}}.o{animation:o .4s linear 1.7s both}';

export function map({ lines, links }, mode) {
  const c = THEME[mode];
  const W = 1280, H = 772, size = 19;
  const where = {};
  for (const l of Object.values(lines)) for (const [name, x, y] of l.stops) where[name] ??= [x, y];

  const river = track([[505, -40], [505, 380], [410, 475], [410, H + 40]], 70);
  let body = `<rect width="${W}" height="${H}" rx="10" fill="${c.ground}"/>`;
  body += `<g clip-path="url(#p)"><path d="${river.d}" fill="none" stroke="${c.river}" stroke-width="62"/>`;
  body += `<path class="rp" d="${river.d}" fill="none" stroke="${c.ripple}" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 27" transform="translate(-13 0)"/>`;
  body += `<path class="rp" d="${river.d}" fill="none" stroke="${c.ripple}" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 27" stroke-dashoffset="14" transform="translate(13 0)"/></g>`;
  // District names, set like a map: large and quiet.
  const quiet = mode === 'light' ? '#c6c3e2' : '#3f3975';
  body += text('Client side', { x: 40, y: 442, size: 46, weight: 800, fill: quiet });
  body += text('Server side', { x: 560, y: 262, size: 46, weight: 800, fill: quiet });
  body += `<g transform="translate(511 118) rotate(90)">${text('HTTP', { size: 19, weight: 800, anchor: 'middle', track: 0.12, fill: mode === 'light' ? '#7f8bd8' : '#7d74d8' })}</g>`;

  // Routes
  const routes = {};
  let order = 0;
  for (const [k, l] of Object.entries(lines)) {
    routes[k] = track(l.track, 34);
    body += line(routes[k], c.line[k], order++ * 0.12);
  }
  // Links between lines
  for (const pass of [0, 1]) for (const [a, b] of links) {
    const [x0, y0] = where[a], [x1, y1] = where[b];
    body += `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="${pass ? WHITE : INK}" stroke-width="${pass ? 6 : 13}" stroke-linecap="round"/>`;
  }
  // Trains
  let motion = LINE_MOTION + `@keyframes rp{to{stroke-dashoffset:-28}}.rp{animation:rp 2.6s linear infinite}`;
  let trains = '';
  Object.entries(lines).forEach(([k, l], i) => {
    const t = train(`m${k}`, routes[k], l.stops.map(([, x, y]) => routes[k].locate([x, y])), { delay: -i * 5 });
    motion += t.css; trains += t.body;
  });
  // Stops
  const linked = new Set(links.flat());
  let dots = '', names = '';
  const done = new Set();
  for (const l of Object.values(lines)) for (const [name, x, y, side] of l.stops) {
    if (!done.has(name)) {
      const big = linked.has(name) || name === 'REST API';
      dots += `<circle cx="${x}" cy="${y}" r="${big ? 10 : 7.5}" fill="${WHITE}" stroke="${INK}" stroke-width="${big ? 4 : 3.5}"/>`;
      done.add(name);
    }
    names += label(name, x, y, side, size, c.ink);
  }
  // Line signs
  let signs = '';
  for (const [k, l] of Object.entries(lines)) {
    const [x, y] = l.sign, w = measure(l.name, { size: 18, weight: 800 }) + 24;
    signs += `<rect x="${x}" y="${y - 16}" width="${n(w)}" height="32" rx="6" fill="${c.line[k]}"/>` + text(l.name, { x: x + 12, y: y + 6.5, size: 18, weight: 800, fill: k === 'L' || mode === 'dark' ? INK : WHITE });
  }
  // Key
  body += `<path d="M48 688H84" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M48 688H84" stroke="${WHITE}" stroke-width="6" stroke-linecap="round"/>`;
  dots += [48, 84].map((x) => `<circle cx="${x}" cy="688" r="8.5" fill="${WHITE}" stroke="${INK}" stroke-width="3.5"/>`).join('');
  names += text('work together', { x: 102, y: 694, size: 18, fill: c.soft });
  const all = [...done].map((s) => s.replace('|', ' ')).join(', ');
  return svg({
    w: W, h: H, title: `Stack map: ${all}.`, motion,
    css: LINE_CSS + `.tc,.tb{fill:none}.tc{stroke:${INK};stroke-width:10}.tb{stroke:#fff;stroke-width:5}`,
    defs: `<clipPath id="p"><rect width="${W}" height="${H}" rx="10"/></clipPath>`,
    // Trains run over the links but under the stop markers.
    body: `${body}<g class="o">${trains}</g>${dots}${names}${signs}`,
  });
}

// Phone version: one strip per line, with a dot for every line a stop connects to.
export function mapCompact({ lines, links }, mode) {
  const c = THEME[mode];
  const W = 640, pitch = 47, top = 46;
  const columns = [['F', 'L', 'T'], ['B', 'D', 'C']];
  const lineOf = {};
  for (const [k, l] of Object.entries(lines)) for (const [s, , , side] of l.stops) if (side) lineOf[s] = k;
  const meets = (s, own) => [...new Set(links.filter((l) => l.includes(s)).map(([a, b]) => lineOf[a === s ? b : a]))].filter((k) => k !== own);
  let rails = '', trains = '', dots = '', names = '', signs = '', motion = LINE_MOTION, H = 0, i = 0;
  columns.forEach((col, ci) => {
    const x = ci ? 350 : 46;
    let y = top;
    for (const k of col) {
      const l = lines[k], stops = l.stops.filter((s) => s[3]);
      const y1 = y + 54, end = y1 + (stops.length - 1) * pitch;
      const t = track([[x, y], [x, end]]);
      rails += line(t, c.line[k], i * 0.12);
      const tr = train(`c${k}`, t, stops.map((_, j) => y1 - y + j * pitch), { delay: -i++ * 3, speed: 80 });
      motion += tr.css; trains += tr.body;
      const w = measure(l.name, { size: 25, weight: 800 }) + 28;
      signs += `<rect x="${x - 20}" y="${y - 21}" width="${n(w)}" height="42" rx="8" fill="${c.line[k]}"/>` + text(l.name, { x: x - 6, y: y + 9, size: 25, weight: 800, fill: k === 'L' || mode === 'dark' ? INK : WHITE });
      stops.forEach(([s], j) => {
        const sy = y1 + j * pitch, name = s.replace('|', ' '), m = meets(s, k);
        dots += `<circle cx="${x}" cy="${sy}" r="${m.length ? 11 : 9}" fill="${WHITE}" stroke="${INK}" stroke-width="4"/>`;
        names += text(name, { x: x + 28, y: sy + 9, size: 26, fill: c.ink });
        m.forEach((o, q) => { dots += `<circle cx="${n(x + 28 + measure(name, { size: 26 }) + 20 + q * 22)}" cy="${sy}" r="7.5" fill="${c.line[o]}"/>`; });
      });
      y = end + 74;
      H = Math.max(H, end + 48);
    }
  });
  names += text('Small dots mark the lines a stop works with.', { x: 26, y: H + 22, size: 23, fill: c.soft });
  H = Math.round(H + 54);
  const all = Object.values(lines).map((l) => `${l.name}: ${l.stops.filter((s) => s[3]).map((s) => s[0].replace('|', ' ')).join(', ')}`).join('. ');
  return svg({
    w: W, h: H, title: `Stack map. ${all}.`, motion,
    css: LINE_CSS + `.tc,.tb{fill:none}.tc{stroke:${INK};stroke-width:10}.tb{stroke:#fff;stroke-width:5}`,
    body: `<rect width="${W}" height="${H}" rx="10" fill="${c.ground}"/>` + `${rails}<g class="o">${trains}</g>${dots}${names}${signs}`,
  });
}
