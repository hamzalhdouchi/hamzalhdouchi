// The end of the line: a joke on the platform sign, answered as a train goes by.
import { n, text, wrap, balance, ledWrap, ledDots, ledMeasure, svg, INK, WALL, WHITE } from '../lib.mjs';

const SAFFRON = '#ffb81f';

export function platform([question, answer], gap, compact) {
  const W = compact ? 640 : 1280, m = compact ? 24 : 90, top = compact ? 40 : 44;
  const p = compact ? 3.6 : 4.4, line = 11;    // distance between LEDs, rows per line of text
  const cols = Math.floor((W - 2 * m - 32) / p);
  const q = balance((w) => ledWrap(question, w), cols), a = balance((w) => ledWrap(answer, w), cols);
  const rows = (q.length + a.length) * line + 7;
  const sw = W - 2 * m, sh = Math.round(rows * p + 20), bottom = top + sh;
  const dots = (lines, first, fill, cls) => {
    let d = '';
    lines.forEach((l, i) => {
      const c0 = Math.floor((cols - ledMeasure(l)) / 2);
      for (const [x, y] of ledDots(l, c0, first + i * line)) d += `M${n(m + 16 + (x + 0.5) * p)} ${n(top + 10 + (y + 0.5) * p)}h0`;
    });
    return `<path${cls ? ` class="${cls}"` : ''} d="${d}" stroke="${fill}" stroke-width="${n(p * 0.88)}" stroke-linecap="round" fill="none"/>`;
  };
  const edge = bottom + (compact ? 74 : 92);   // where the platform starts
  const gapSize = compact ? 34 : 42;
  const words = balance((w) => wrap(gap, w, { size: gapSize, weight: 800 }), W - (compact ? 52 : 80));
  const H = Math.round(edge + 14 + words.length * gapSize * 1.18 + (compact ? 34 : 40));

  // Train: four identical cars.
  const tall = compact ? 118 : 150, car = compact ? 420 : 600, cars = 4, y0 = edge - tall;
  let train = '';
  for (let i = 0; i < cars; i++) {
    const x = i * (car + 8);
    train += `<rect x="${x}" y="${y0}" width="${car}" height="${tall - 6}" rx="${compact ? 12 : 16}" fill="#f3f3fb"/>`;
    train += `<rect x="${x}" y="${n(y0 + tall * 0.66)}" width="${car}" height="${n(tall * 0.1)}" fill="${SAFFRON}"/><rect x="${x}" y="${n(y0 + tall * 0.76)}" width="${car}" height="${n(tall * 0.08)}" fill="#ff5b47"/>`;
    const win = car / 6;
    for (let k = 0; k < 6; k++) {
      const door = k === 1 || k === 4;
      train += `<rect x="${n(x + k * win + win * (door ? 0.24 : 0.12))}" y="${n(y0 + tall * 0.17)}" width="${n(win * (door ? 0.52 : 0.76))}" height="${n(tall * (door ? 0.72 : 0.4))}" rx="6" fill="${door ? '#c9c8e6' : '#ffe3a1'}"/>`;
      if (door) train += `<path d="M${n(x + (k + 0.5) * win)} ${n(y0 + tall * 0.17)}v${n(tall * 0.72)}" stroke="#f3f3fb" stroke-width="4"/>`;
    }
  }
  const span = cars * (car + 8);
  const tile = compact ? 32 : 40;
  const defs = `<pattern id="led" x="${m + 16}" y="${top + 10}" width="${p}" height="${p}" patternUnits="userSpaceOnUse"><circle cx="${p / 2}" cy="${p / 2}" r="${n(p * 0.3)}" fill="#282350"/></pattern>`
    + `<pattern id="tile" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse"><path d="M${tile} 0H0V${tile}" fill="none" stroke="#5546dc" stroke-width="2"/></pattern>`
    + `<clipPath id="room"><rect width="${W}" height="${H}" rx="10"/></clipPath>`;
  let bumps = '';
  const by = edge + 9;
  for (let x = 14; x < W; x += 20) bumps += `M${x} ${by}h0`;
  let floor = `<rect y="${edge}" width="${W}" height="${H - edge}" fill="${SAFFRON}"/><rect y="${edge - 5}" width="${W}" height="7" fill="${WHITE}"/><path d="${bumps}" stroke="#d99300" stroke-width="8" stroke-linecap="round"/>`;
  words.forEach((l, i) => { floor += text(l, { x: W / 2, y: edge + 22 + gapSize + i * gapSize * 1.18, size: gapSize, weight: 800, anchor: 'middle', fill: INK }); });

  const rods = [0.12, 0.88].map((k) => `<rect x="${n(m + sw * k - 4)}" width="8" height="${top + 4}" fill="${INK}"/>`).join('');
  const lit = `<rect x="${m + 16}" y="${top + 10}" width="${n(cols * p)}" height="${n(rows * p)}" fill="url(#led)"/>`;
  return svg({
    w: W, h: H, title: `${question} ${answer} ${gap}`,
    css: `.tr{transform:translateX(${W + 40}px)}`,
    // One 15 second loop: question, train, answer.
    motion: `@keyframes tr{0%,30%{transform:translateX(${W + 40}px)}50%,to{transform:translateX(${-span - 40}px)}}@keyframes an{0%,39%{opacity:0}40%{opacity:1}41%{opacity:.25}42%,97%{opacity:1}98%,to{opacity:0}}.tr{animation:tr 15s linear infinite}.an{animation:an 15s step-end infinite}`,
    defs,
    body: `<g clip-path="url(#room)"><rect width="${W}" height="${H}" fill="${WALL}"/><rect width="${W}" height="${edge}" fill="url(#tile)"/><rect y="${edge - 26}" width="${W}" height="26" fill="${INK}"/><g class="tr">${train}</g>${rods}<rect x="${m}" y="${top}" width="${sw}" height="${sh}" rx="10" fill="${INK}"/>${lit}${dots(q, 5, '#f3f3fb')}${dots(a, 5 + q.length * line, SAFFRON, 'an')}${floor}</g>`,
  });
}
