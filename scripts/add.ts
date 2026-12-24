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
import { coloursOf, type Entry, nameFrom, NEW, readDetails, slug } from '../src/library';
import { panelPixels, THUMB, thumbnail } from '../src/thumbnail';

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

async function pixelsOf(file: string) {
  const image = await loadImage(file);
  const canvas = createCanvas(image.width, image.height);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0);
  return { canvas, data: ctx.getImageData(0, 0, image.width, image.height).data };
}
async function writeThumb({ id, paint, paint2 }: Entry, painting: Uint8ClampedArray) {
  const canvas = createCanvas(THUMB.width, THUMB.height);
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(THUMB.width, THUMB.height);
  image.data.set(thumbnail(painting, paint, paint2));
  ctx.putImageData(image, 0, 0);
  writeFileSync(join(DIR, 'thumbs', `${id}.webp`), await canvas.encode('webp', 85));
}

for (const file of readdirSync(folder).filter((f) => /\.(png|webp|jpe?g)$/i.test(f)).sort()) {
  const id = slug(file.replace(/\.[^.]+$/, ''));
  if (seen.has(id)) {
    problem(`${file}: ${seen.get(id)} has the same name`);
    continue;
  }
  const read = await pixelsOf(join(folder, file)).catch(() => undefined);
  if (!read) {
    problem(`${file}: not a picture that can be read`);
    continue;
  }
  const { canvas, data } = read;
  if (canvas.width !== LAYOUT.width || canvas.height !== LAYOUT.height) {
    problem(`${file}: ${canvas.width} x ${canvas.height}, not ${LAYOUT.width} x ${LAYOUT.height}`);
    continue;
  }
  seen.set(id, file);

  const line = lines.find((l) => l.file === file) ?? lines.find((l) => l.id === id);
  if (line) used.add(line);
  const old = liveries.find((l) => l.id === id);
  const entry: Entry = {
    id,
    name: nameFrom(file),
    ...NEW,
    ...old,
    ...(line && readDetails(line)),
    colours: coloursOf(panelPixels(data)),
    added: old?.added ?? new Date().toLocaleDateString('sv'),
  };
  writeFileSync(join(DIR, `${id}.webp`), await canvas.encode('webp', 92));
  await writeThumb(entry, data);
  if (old) liveries[liveries.indexOf(old)] = entry;
  else liveries.push(entry);
  console.log(`${old ? 'updated' : 'added'} ${id}`);
}

// Lines without a painting change the details of a livery that is already here.
for (const line of lines.filter((l) => !used.has(l))) {
  const old = liveries.find((l) => l.id === line.id);
  if (!old) problem(`details of "${line.name ?? line.id}": its painting isn't in the folder`);
  else {
    const colours = old.paint + old.paint2;
    Object.assign(old, readDetails(line));
    if (old.paint + old.paint2 !== colours) await writeThumb(old, (await pixelsOf(join(DIR, `${old.id}.webp`))).data);
    console.log(`details ${old.id}`);
  }
}
writeFileSync(list, `${JSON.stringify({ liveries }, null, 2)}\n`);
console.log(`${liveries.length} liveries in the library${problems ? `, ${problems} skipped` : ''}`);
if (problems) process.exitCode = 1;
