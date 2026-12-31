/**
 * Pictures of painted Single Seaters, R500 cars and VoltX cars, without a browser.
 *   npx tsx scripts/livery/preview.ts row <folder> <team id> <out.jpg>          its eight eras in one row, from the front and from behind
 *   npx tsx scripts/livery/preview.ts car <folder> <team id> <era> <out.jpg>    one car from both sides, front, rear and top, and close up
 *   npx tsx scripts/livery/preview.ts parts <out.jpg>                           what each part is called, on every era
 *   npx tsx scripts/livery/preview.ts r500 <folder> <team id> <out.jpg> [era]    a team's R500 cars, road and oval: its six eras, or one era or one-off (by its id) from all sides
 *   npx tsx scripts/livery/preview.ts r500-parts <out.jpg>                      what each part is called, on the R500 cars
 *   npx tsx scripts/livery/preview.ts voltx <folder> <arrow|bruiser|delta> <team id> <out.jpg>   a team's VoltX cars, one in each column
 *   npx tsx scripts/livery/preview.ts voltx-parts <out.jpg>                     what each part is called, on VoltX's cars
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { type Canvas, createCanvas, loadImage } from '@napi-rs/canvas';
import type { R500Id } from '../../src/r500';
import type { SingleSeaterId } from '../../src/singleSeater';
import { R500_ERA_IDS, R500_TEAMS } from '../../src/r500Teams';
import { type Era, SINGLE_TEAMS } from '../../src/singleSeaterTeams';
import { VOLTX, type VoltxId } from '../../src/voltx';
import { draw, look, type Shot } from '../picture';
import { pixelsOf } from '../pictured';
import { type CarId, carOf, nodesOf, paint, PART_COLOURS } from './paint';

const ERA_IDS: Era[] = ['early-90s', 'late-90s', 'early-2000s', 'late-2000s', 'early-2010s', 'late-2010s', 'early-2020s', 'late-2020s'];
const SHOTS: Record<string, Shot> = {
  left: { eye: [30, 1.6, 0], target: [0, 0.55, 0], across: 5.5, height: 260 },
  right: { eye: [-30, 1.6, 0], target: [0, 0.55, 0], across: 5.5, height: 260 },
  front34: { eye: [8, 5, 13], target: [0, 0.45, 0], across: 4.9, height: 560 },
  rear34: { eye: [-8, 5, -13], target: [0, 0.45, 0], across: 4.9, height: 560 },
  front: { eye: [0, 4, 18], target: [0, 0.45, 0], across: 2.9, height: 560 },
  rear: { eye: [0, 4, -18], target: [0, 0.45, 0], across: 2.9, height: 560 },
  above: { eye: [6, 20, 0], target: [0, 0.4, 0], across: 5.4, height: 430 },
};
const [what, ...rest] = process.argv.slice(2);

/** @param painting a file, or none for the parts. */
async function shoot(id: CarId, painting: string, race: string | undefined, shot: Shot, width: number): Promise<Canvas> {
  const own = carOf(id);
  const badge = own.badge.length ? { image: await loadImage(readFileSync(new URL(`../../assets/single-seater/badges/${id}.png`, import.meta.url))), spots: own.badge } : undefined;
  // Magenta under the painting: a place without paint can't be missed.
  return draw(look(nodesOf(id), shot, width), { spec: own.spec, painting: await pixelsOf(new URL(`file://${painting}`), own.spec.layout), paint: '#ff00ff', paint2: '#ff00ff', number: race, badge });
}
function sheet(rows: Canvas[][], file: string): void {
  const width = Math.max(...rows.map((r) => r.reduce((s, c) => s + c.width, 0)));
  const tall = rows.map((r) => Math.max(...r.map((c) => c.height)));
  const out = createCanvas(width, tall.reduce((a, b) => a + b, 0));
  const g = out.getContext('2d');
  g.fillStyle = '#c9ced3';
  g.fillRect(0, 0, out.width, out.height);
  let y = 0;
  rows.forEach((row, i) => {
    let x = 0;
    for (const c of row) {
      g.drawImage(c, x, y + (tall[i] - c.height) / 2);
      x += c.width;
    }
    y += tall[i];
  });
  writeFileSync(file, file.endsWith('.png') ? out.toBuffer('image/png') : out.toBuffer('image/jpeg', 90));
  console.log(`wrote ${file}`);
}
const full = (folder: string) => new URL(folder.endsWith('/') ? folder : `${folder}/`, `file://${process.cwd()}/`).pathname;

if (what === 'row') {
  const [folder, id, out] = rest;
  const { race } = SINGLE_TEAMS.find((t) => t.id === id)!;
  const cars = ERA_IDS.flatMap((era): [SingleSeaterId, string][] => [[era, era]]).filter(([, era]) => existsSync(`${full(folder)}${id}-${era}.webp`));
  const row = (shot: Shot) => Promise.all(cars.map(([car, era]) => shoot(car, `${full(folder)}${id}-${era}.webp`, race, shot, 560)));
  sheet([await row({ ...SHOTS.front34, height: 340 }), await row({ ...SHOTS.rear34, height: 340 }), await row({ ...SHOTS.left, height: 170 })], out);
} else if (what === 'car') {
  const [folder, id, car, out] = rest;
  const { race } = SINGLE_TEAMS.find((t) => t.id === id)!;
  const file = `${full(folder)}${id}-${car.replace('-fin', '')}.webp`;
  const see = (view: string, width: number) => shoot(car as SingleSeaterId, file, race, SHOTS[view], width);
  sheet([[await see('left', 960), await see('right', 960)], [await see('front34', 960), await see('rear34', 960)], [await see('front', 640), await see('rear', 640), await see('above', 640)]], out);
} else if (what === 'parts') {
  const cards: Canvas[] = [];
  for (const id of ERA_IDS) {
    paint(id, '/tmp/single-seater-parts', id, (_, part) => PART_COLOURS[part]);
    const car = id === 'early-2010s' ? 'early-2010s-fin' : id;
    for (const view of ['front34', 'rear34']) cards.push(await shoot(car, `/tmp/single-seater-parts/${id}.webp`, undefined, { ...SHOTS[view], height: 330 }, 560));
  }
  sheet([0, 4, 8, 12].map((i) => cards.slice(i, i + 4)), rest[0]);
} else if (what === 'voltx') {
  const [folder, car, id, out] = rest;
  const numbers = [1, 2, 3, 4].filter((n) => existsSync(`${full(folder)}${id}-${n}.webp`));
  const raced = (n: number) => carOf(car as VoltxId).liveries.find((l) => l.id === `${id}-${n}`)?.race ?? String(n);
  const see = (view: string) => Promise.all(numbers.map((n) => shoot(car as VoltxId, `${full(folder)}${id}-${n}.webp`, raced(n), SHOTS[view], 960)));
  sheet([await see('front34'), await see('left'), await see('rear34'), await see('right'), await see('front'), await see('rear'), await see('above')], out);
} else if (what === 'voltx-parts') {
  const cards: Canvas[] = [];
  for (const { id } of VOLTX) {
    paint(id, '/tmp/voltx-parts', id, (_, part) => PART_COLOURS[part]);
    for (const view of ['front34', 'rear34']) cards.push(await shoot(id, `/tmp/voltx-parts/${id}.webp`, undefined, SHOTS[view], 800));
  }
  sheet([0, 2, 4].map((i) => cards.slice(i, i + 2)), rest[0]);
} else if (what === 'r500') {
  const [folder, id, out, only] = rest;
  const { race, specials = [] } = R500_TEAMS.find((t) => t.id === id)!;
  const see = (era: string, kit: string, view: string, width: number, height = SHOTS[view].height) => shoot(`${specials.find((s) => s.id === era)?.era ?? era}-${kit}` as R500Id, `${full(folder)}${id}-${era}.webp`, race, { ...SHOTS[view], height }, width);
  if (only) sheet([
    [await see(only, 'road', 'front34', 960), await see(only, 'oval', 'front34', 960)],
    [await see(only, 'road', 'left', 960), await see(only, 'oval', 'right', 960)],
    [await see(only, 'road', 'rear34', 960), await see(only, 'oval', 'rear34', 960)],
    [await see(only, 'road', 'front', 640), await see(only, 'road', 'rear', 640), await see(only, 'road', 'above', 640)],
  ], out);
  else {
    const eras = R500_ERA_IDS.filter((era) => existsSync(`${full(folder)}${id}-${era}.webp`));
    const row = (kit: string, view: string, height: number) => Promise.all(eras.map((era) => see(era, kit, view, 640, height)));
    sheet([await row('road', 'front34', 380), await row('road', 'left', 180), await row('oval', 'rear34', 380)], out);
  }
} else if (what === 'r500-parts') {
  const cards: Canvas[] = [];
  for (const era of R500_ERA_IDS) {
    paint(`${era}-road`, '/tmp/r500-parts', era, (_, part) => PART_COLOURS[part]);
    for (const [kit, view] of [['road', 'front34'], ['road', 'rear34'], ['oval', 'front34'], ['oval', 'rear34']]) cards.push(await shoot(`${era}-${kit}` as R500Id, `/tmp/r500-parts/${era}.webp`, undefined, { ...SHOTS[view], height: 330 }, 560));
  }
  sheet(R500_ERA_IDS.map((_, i) => cards.slice(i * 4, i * 4 + 4)), rest[0]);
} else console.log('row <folder> <team> <out>  |  car <folder> <team> <era> <out>  |  parts <out>  |  r500 <folder> <team> <out> [era]  |  r500-parts <out>  |  voltx <folder> <car> <team> <out>  |  voltx-parts <out>');
