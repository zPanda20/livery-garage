/**
 * `npm run helmets`: paint the helmets of the fictional drivers into `liveries/helmets/`, or only the ones named after it.
 * A helmet that can change colour also gets its colour map, in `liveries/helmets/maps/`.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { recolour } from '../src/helmetColours';
import { HELMETS } from '../src/helmets';
import { glacier, halfAndHalf, lightningRod, marigold, signal, ultraviolet } from './helmets/bold';
import { cobra, firebird, koi, moth, stagBeetle } from './helmets/creatures';
import { ace, hotRod, pinstriper, quicksilver, tigerShark } from './helmets/customShop';
import { bigLetter, maze, nightHeron, shard, sundown } from './helmets/designs';
import { blueprint, crosscut } from './helmets/graphic';
import { enso, hanami, nimbus, paperCrane, ronin } from './helmets/ink';
import { kabuto, kitsune, luchador, oni } from './helmets/masks';
import { type Design, paint } from './helmets/paper';
import { azulejo, contour, dazzle, kente, woodblock } from './helmets/patterns';
import { cassette, mustardLine, oldGuard, riviera } from './helmets/stripes';
import { botanica, goldDragon, jungleCat, kraken } from './helmets/wild';

GlobalFonts.register(readFileSync(new URL('../node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2', import.meta.url)), 'Anton');

const DESIGNS: Record<string, () => Design> = {
  'night-heron': nightHeron,
  maze,
  shard,
  'big-letter': () => bigLetter('K'),
  sundown,
  firebird,
  koi,
  cobra,
  'stag-beetle': stagBeetle,
  moth,
  riviera,
  'mustard-line': mustardLine,
  cassette,
  'old-guard': oldGuard,
  dazzle,
  woodblock,
  kente,
  contour,
  azulejo,
  ultraviolet,
  glacier,
  'lightning-rod': lightningRod,
  'half-and-half': halfAndHalf,
  signal,
  marigold,
  'tiger-shark': tigerShark,
  ace,
  'hot-rod': hotRod,
  quicksilver,
  pinstriper,
  oni,
  kabuto,
  kitsune,
  luchador,
  ronin,
  hanami,
  enso,
  'paper-crane': paperCrane,
  nimbus,
  kraken,
  'gold-dragon': goldDragon,
  botanica,
  'jungle-cat': jungleCat,
  crosscut,
  blueprint,
};

const only = process.argv.slice(2);
for (const id of only) if (!DESIGNS[id]) throw new Error(`No design for "${id}". There are: ${Object.keys(DESIGNS).join(', ')}.`);
for (const [id, design] of Object.entries(DESIGNS)) {
  if (only.length && !only.includes(id)) continue;
  const dots = paint(design());
  const canvas = createCanvas(2048, 1024);
  const ctx = canvas.getContext('2d');
  const save = (file: string, quality: number) => {
    const image = ctx.createImageData(2048, 1024);
    image.data.set(dots);
    ctx.putImageData(image, 0, 0);
    writeFileSync(new URL(`../liveries/helmets/${file}.webp`, import.meta.url), canvas.encodeSync('webp', quality));
  };
  const colours = HELMETS.find((h) => h.id === id)?.colours;
  if (colours) {
    save(`maps/${id}`, 101); // Above 100 it is saved without loss: a map mustn't smear one colour into the next.
    recolour(dots, colours);
  }
  save(id, 92);
  console.log(id);
}
