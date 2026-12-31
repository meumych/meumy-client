// Writes previews/README.md and js/previews.js from js/data.js and the files already in previews/.
// Run it from the folder of the site: node tools/list.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const data = await import('data:text/javascript,' + encodeURIComponent(readFileSync('js/data.js', 'utf8')));
const { shows } = await import('./shows.mjs');
const files = readdirSync('previews').filter((name) => /\.(mp4|webm|webp|gif|png|jpe?g)$/i.test(name)).sort();
const have = new Map(files.map((name) => [data.slug(name.replace(/\.\w+$/, '')), name]));

const line = (key, name, text) => (have.has(key) ? `| ✅ | ${name} | \`${have.get(key)}\` | Done |` : `| ⬜ | ${name} | \`${key}.mp4\` | ${text} |`);
const table = (title, rows) => `## ${title}\n\n| | Preview | File name | What it should show |\n|---|---|---|---|\n${rows.join('\n')}\n`;
const parts = [
  table('Menus and HUD', Object.entries(data.scenes).map(([key, name]) => line(key, name, shows[key]))),
  table('Configs', data.configs.map(({ name, text }) => line(`config-${data.slug(name)}`, name, `The config in a world, third person, camera turning slowly. ${text}.`))),
  ...data.categories.map(({ name, modules }) => table(name, modules.filter((module) => !module.soon).map((module) => line(data.slug(module.name), module.name, shows[data.slug(module.name)] || `${module.text}.`)))),
];
const all = parts.join('\n'), done = all.split('✅').length - 1, left = all.split('⬜').length - 1;

writeFileSync('previews/README.md', `# Previews

Drop files here and the site shows them by itself, about a minute later. A preview without a file keeps its empty place.

**${done} done, ${left} missing.**

## How to add one

1. Name the file exactly as in the lists below, in lowercase with dashes.
2. Open [the upload page](https://github.com/meumych/meumy-client/upload/main/previews) and drag the files onto it. Several at once is fine.
3. Click **Commit changes**.

## Format

| | Video | Picture |
|---|---|---|
| Type | \`.mp4\` (H.264) or \`.webm\` | \`.webp\`, \`.png\` or \`.jpg\` |
| Size | 1280 x 720 (16:9) | 1280 x 720 (16:9) |
| Length | 5 to 8 seconds, it loops | |
| Weight | under 3 MB, 25 MB at the very most | under 500 KB |
| Sound | none | |

A picture works in place of any video: keep the same name and change the end, for example \`sky.png\`. If both are there, the video wins. To replace a file, delete the old one if its ending is different.

Before you film: play in a local world, close the chat, and check that no name, address or message is visible.

${all}`);
writeFileSync('js/previews.js', `/* Written by tools/list.mjs. Only used when GitHub does not answer. */\nexport default ${JSON.stringify(files, null, 2)};\n`);
console.log(`${done} done, ${left} missing`);
