// Draws every image in /assets and refreshes the generated parts of README.md.
//   node studio/build.mjs            draw with the saved numbers
//   node studio/build.mjs --fetch    read fresh numbers from GitHub first (needs GITHUB_TOKEN)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { profile, board as rows, projects, contacts, lines, links, jokes } from './content.mjs';
import { fetchActivity } from './fetch.mjs';
import { hero } from './art/hero.mjs';
import { board } from './art/board.mjs';
import { project, sign } from './art/cards.mjs';
import { map, mapCompact } from './art/map.mjs';
import { activity, summary } from './art/activity.mjs';
import { platform } from './art/platform.mjs';

const at = (p) => new URL(p, import.meta.url);
const DATA = at('./data/activity.json');
const README = at('../README.md');

if (process.argv.includes('--fetch')) {
  try {
    if (!process.env.GITHUB_TOKEN) throw new Error('GITHUB_TOKEN is not set');
    writeFileSync(DATA, JSON.stringify(await fetchActivity(profile.user, process.env.GITHUB_TOKEN)) + '\n');
  } catch (e) {
    // Keep the last good numbers, so the README never shows a broken image.
    console.warn(`Could not refresh the numbers, using the saved ones. ${e.message}`);
  }
}

const data = JSON.parse(readFileSync(DATA, 'utf8'));
const joke = jokes[Math.floor(Date.now() / 864e5) % jokes.length];
const modes = ['light', 'dark'];

mkdirSync(at('../assets/'), { recursive: true });
let files = 0;
const save = (name, svg) => { writeFileSync(at(`../assets/${name}.svg`), svg); files++; };

save('hero', hero(profile, false));
save('hero-small', hero(profile, true));
save('board', board(rows, false));
save('board-small', board(rows, true));
save('platform', platform(joke, profile.farewell, false));
save('platform-small', platform(joke, profile.farewell, true));
contacts.forEach((c) => save(`sign-${c.id}`, sign(c)));
for (const m of modes) {
  projects.forEach((p, i) => save(`project-${p.id}-${m}`, project(p, m, i)));
  save(`map-${m}`, map({ lines, links }, m));
  save(`map-small-${m}`, mapCompact({ lines, links }, m));
  save(`activity-${m}`, activity(data, m, false));
  save(`activity-small-${m}`, activity(data, m, true));
}

/* ---------- README ---------- */

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const NARROW = '(max-width: 1100px)', DARK = '(prefers-color-scheme: dark)';
const img = (src, alt, width = '100%') => `<img src="assets/${src}.svg" alt="${esc(alt)}" width="${width}">`;
const source = (media, src) => `  <source media="${media}" srcset="assets/${src}.svg">\n`;

const plain = (name, alt) => `<p>\n<picture>\n${source(NARROW, `${name}-small`)}  ${img(name, alt)}\n</picture>\n</p>`;
const themed = (name, alt) => `<p>\n<picture>\n${source(`${NARROW} and ${DARK}`, `${name}-small-dark`)}${source(NARROW, `${name}-small-light`)}${source(DARK, `${name}-dark`)}  ${img(`${name}-light`, alt)}\n</picture>\n</p>`;
const stops = (l) => l.stops.filter((s) => s[3]).map((s) => s[0].replace('|', ' ')).join(', ');

const blocks = {
  hero: plain('hero', `${profile.name}. ${profile.line}`),
  board: plain('board', `A departures board. ${rows.map((r) => `${r.to}: ${r.status.toLowerCase()}`).join('. ')}.`),
  projects: `<p align="center">\n${projects.map((p) => `<a href="${p.url}"><picture><source media="${DARK}" srcset="assets/project-${p.id}-dark.svg">${img(`project-${p.id}-light`, `${p.name}: ${p.about} Built with ${p.stops.map((s) => s[0]).join(', ')}.`, '412')}</picture></a>`).join('\n')}\n</p>`,
  stack: `${themed('map', 'My stack drawn as a metro map. A river called HTTP separates client side from server side. The full list is in the text version below.')}\n\n<details>\n<summary>Read the stack as text</summary>\n\n| Line | Stops |\n| :--- | :--- |\n${Object.values(lines).map((l) => `| **${l.name}** | ${stops(l)} |`).join('\n')}\n\n</details>`,
  activity: themed('activity', `${summary(data).head}. ${summary(data).sub} Main languages by number of public repositories: ${Object.entries(data.languages).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${k} ${v}`).join(', ')}.`),
  contact: `<p align="center">\n${contacts.map((c) => `<a href="${c.url}">${img(`sign-${c.id}`, `${c.name}, ${c.handle}`, '272')}</a>`).join('\n')}\n</p>`,
  platform: plain('platform', `A platform sign with a joke. ${joke[0]} ${joke[1]} On the platform edge: ${profile.farewell}`),
};

let readme = readFileSync(README, 'utf8');
for (const [name, html] of Object.entries(blocks)) {
  const re = new RegExp(`(<!-- ${name} -->)[\\s\\S]*?(<!-- /${name} -->)`);
  if (re.test(readme)) readme = readme.replace(re, (_, a, b) => `${a}\n${html}\n${b}`);
  else console.warn(`README.md has no "${name}" markers, so that block was left out.`);
}
writeFileSync(README, readme);
console.log(`Drew ${files} images. Numbers from ${data.updated}. Joke: ${joke[0]}`);
