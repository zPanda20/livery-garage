/**
 * npm run add -- <folder>
 * Turns every painting in a folder into a livery: a WebP and a thumbnail in liveries/, and a line in liveries.json.
 * A painting whose name is already there replaces the old one and keeps its details.
 * The page's "Save details" file, liveries.json, may lie in the folder too: its names, tags, ratings, notes and statuses are taken over.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { LAYOUT } from '../src/car';
import { coloursOf, type Entry, nameFrom, readDetails, slug } from '../src/library';
import { thumbnail } from './library/thumbnail';

const folder = process.argv[2];
if (!folder || !existsSync(folder) || !statSync(folder).isDirectory()) {
  console.error(folder ? `There is no folder ${resolve(folder)}` : 'Say which folder: npm run add -- <folder>');
  process.exit(1);
}
const DIR = resolve(process.env.LIVERIES ?? join(import.meta.dirname, '../liveries'));
const list = join(DIR, 'liveries.json');
const { liveries } = JSON.parse(readFileSync(list, 'utf8')) as { liveries: Entry[] };

type Line = Record<string, unknown>;
const sheet = join(folder, 'liveries.json');
let lines: Line[] = [];
if (existsSync(sheet)) {
  const read = JSON.parse(readFileSync(sheet, 'utf8')) as { liveries?: Line[] };
  if (!Array.isArray(read.liveries)) throw new Error(`${sheet} has no list of liveries`);
  lines = read.liveries;
}
const used = new Set<Line>();
const seen = new Map<string, string>();
let problems = 0;
const problem = (text: string) => {
  problems++;
  console.warn(`SKIPPED ${text}`);
};
const hex = (v: unknown, other: string) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : other);

for (const file of readdirSync(folder).filter((f) => /\.(png|webp|jpe?g)$/i.test(f)).sort()) {
  const id = slug(file.replace(/\.[^.]+$/, ''));
  if (seen.has(id)) {
    problem(`${file}: ${seen.get(id)} has the same name`);
    continue;
  }
  const image = await loadImage(join(folder, file)).catch(() => undefined);
  if (!image) {
    problem(`${file}: not a picture that can be read`);
    continue;
  }
  if (image.width !== LAYOUT.width || image.height !== LAYOUT.height) {
    problem(`${file}: ${image.width} x ${image.height}, not ${LAYOUT.width} x ${LAYOUT.height}`);
    continue;
  }
  seen.set(id, file);
  const canvas = createCanvas(LAYOUT.width, LAYOUT.height);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0);
  const { data } = ctx.getImageData(0, 0, LAYOUT.width, LAYOUT.height);

  const line = lines.find((l) => l.file === file) ?? lines.find((l) => l.id === id);
  if (line) used.add(line);
  const old = liveries.find((l) => l.id === id);
  const entry: Entry = {
    id,
    name: nameFrom(file),
    tags: [],
    rating: 0,
    notes: '',
    status: 'idea',
    ...old,
    ...(line && readDetails(line)),
    colours: [],
    paint: hex(line?.paint, old?.paint ?? '#e9e7e0'),
    paint2: hex(line?.paint2, old?.paint2 ?? '#d9582b'),
    added: old?.added ?? new Date().toLocaleDateString('sv'),
  };
  const thumb = thumbnail(data, entry.paint, entry.paint2);
  entry.colours = coloursOf(panelPixels(data));
  writeFileSync(join(DIR, `${id}.webp`), await canvas.encode('webp', 92));
  writeFileSync(join(DIR, 'thumbs', `${id}.webp`), await thumb.encode('webp', 85));
  if (old) liveries[liveries.indexOf(old)] = entry;
  else liveries.push(entry);
  console.log(`${old ? 'updated' : 'added'} ${id}`);
}

// Lines without a painting change the details of a livery that is already here.
for (const line of lines.filter((l) => !used.has(l))) {
  const old = liveries.find((l) => l.id === line.id);
  if (!old) problem(`details of "${line.name ?? line.id}": its painting isn't in the folder`);
  else {
    Object.assign(old, readDetails(line));
    console.log(`details ${old.id}`);
  }
}
writeFileSync(list, `${JSON.stringify({ liveries }, null, 2)}\n`);
console.log(`${liveries.length} liveries in the library${problems ? `, ${problems} skipped` : ''}`);
if (problems) process.exitCode = 1;

/** Every 8th pixel each way inside the panels: enough to name the colours. */
function panelPixels(data: Uint8ClampedArray): number[] {
  const out: number[] = [];
  for (const p of LAYOUT.panels)
    for (let y = Math.ceil(p.y); y < p.y + p.heightM * LAYOUT.pxPerM; y += 8)
      for (let x = Math.ceil(p.x); x < p.x + p.widthM * LAYOUT.pxPerM; x += 8) {
        const i = (y * LAYOUT.width + x) * 4;
        out.push(data[i], data[i + 1], data[i + 2], data[i + 3]);
      }
  return out;
}
