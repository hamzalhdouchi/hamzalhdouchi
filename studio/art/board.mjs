// A split-flap departures board: what is being learned, offered and looked for right now.
import { n, text, measure, glyph, svg, THEME, INK, WHITE } from '../lib.mjs';

const FLIPS = 4; // letters that flutter past before the right one lands
const SHUFFLE = 'ABCDEFGHIKLMNOPRSTUVWXYZ';

export function board(rows, compact) {
  const W = compact ? 640 : 1280, m = compact ? 26 : 40;
  const DEST = 26, STAT = 12;
  const signW = compact ? 0 : 132, gap = compact ? 0 : 26;
  const pitch = compact ? (W - 2 * m) / DEST : (W - 2 * m - signW - gap) / (DEST + STAT);
  const cw = pitch - (compact ? 1.8 : 2.2), ch = compact ? 38 : 46, size = compact ? 29 : 35;
  const rowH = compact ? 112 : 60, top = compact ? 30 : 38;
  const H = top * 2 + rowH * (rows.length - 1) + (compact ? 88 : ch);
  const used = new Set();
  let cells = '', tops = '', flaps = '', extra = '', seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const base = (ch + size * 0.7) / 2;

  const put = (word, x0, y, count, fill, r) => {
    const chars = [...word.toUpperCase().padEnd(count).slice(0, count)];
    chars.forEach((c, i) => {
      const x = x0 + i * pitch;
      cells += `M${n(x)} ${n(y)}h${n(cw)}v${ch}h${n(-cw)}z`;
      tops += `M${n(x)} ${n(y)}h${n(cw)}v${ch / 2}h${n(-cw)}z`;
      if (c === ' ') return;
      used.add(c);
      const strip = [];
      for (let k = 0; k < FLIPS; k++) { const q = SHUFFLE[Math.floor(rand() * SHUFFLE.length)]; used.add(q); strip.push(q); }
      strip.push(c);
      const delay = (r * 0.16 + (x / W) * 0.9 + rand() * 0.12).toFixed(2);
      flaps += `<svg x="${n(x)}" y="${n(y)}" width="${n(cw)}" height="${ch}"><g class="f" fill="${fill}" style="--d:${delay}s">${strip.map((q, k) => `<use href="#${id(q)}"${k ? ` y="${k * ch}"` : ''}/>`).join('')}</g></svg>`;
    });
  };
  const id = (c) => `g${c.codePointAt(0)}`;

  let split = '';
  rows.forEach((row, r) => {
    const y = top + r * rowH;
    const tone = row.line ? THEME.dark.line[row.line] : WHITE;
    const ss = compact ? 22 : 19, sw = measure(row.sign, { size: ss, weight: 800 }) + (compact ? 24 : 22), sh = compact ? 36 : 34;
    const sy = compact ? y + ch + 13 : y + (ch - sh) / 2;
    extra += `<rect x="${m}" y="${n(sy)}" width="${n(sw)}" height="${sh}" rx="6" fill="${tone}"/>` + text(row.sign, { x: m + (compact ? 12 : 11), y: sy + sh / 2 + ss * 0.35, size: ss, weight: 800, fill: INK });
    put(row.to, m + signW, y, DEST, WHITE, r);
    split += `M${n(m + signW)} ${y + ch / 2}h${n(W - 2 * m - signW)}`;
    if (compact) extra += text(row.status, { x: m + sw + 16, y: sy + sh / 2 + 25 * 0.35, size: 25, fill: '#ffb81f' });
    else put(row.status, m + signW + DEST * pitch + gap, y, STAT, '#ffb81f', r);
  });

  const defs = [...used].map((c) => {
    const g = glyph(c, 800), k = Math.min(size, (cw - 3) / g.w), y = base;
    return `<path id="${id(c)}" transform="translate(${n((cw - g.w * k) / 2)} ${n(y)})scale(${(k / g.upm).toFixed(5)} ${(size / g.upm).toFixed(5)})" d="${g.d}"/>`;
  }).join('');
  // Each cell shows five letters in turn, then holds the last one for the rest of the cycle.
  const step = 0.55;
  const frames = Array.from({ length: FLIPS }, (_, k) => `${(k * step).toFixed(2)}%{transform:translateY(${-k * ch}px)}`).join('');
  return svg({
    w: W, h: H, title: `What I am working on. ${rows.map((r) => `${r.to}: ${r.status.toLowerCase()}`).join('. ')}.`,
    css: `.f{transform:translateY(${-FLIPS * ch}px)}`,
    motion: `@keyframes f{${frames}${(FLIPS * step).toFixed(2)}%,to{transform:translateY(${-FLIPS * ch}px)}}.f{animation:f 20s step-end var(--d) infinite backwards}`,
    defs,
    body: `<rect width="${W}" height="${H}" rx="10" fill="${INK}"/><path d="${cells}" fill="#231f47"/><path d="${tops}" fill="#2d2858"/>${flaps}<path d="${split}" stroke="${INK}" stroke-width="1.3" stroke-opacity=".75"/>${extra}`,
  });
}
