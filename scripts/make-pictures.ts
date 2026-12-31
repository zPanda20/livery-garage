/**
 * npm run pictures: draws the pictures for the page with every car (grid.html), three of each car.
 * Not in the repository: GitHub draws them with every build and keeps the last ones, so nobody has to commit them.
 * Only of cars that changed since the last time; `npm run pictures -- all` draws them all again.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { loadImage } from '@napi-rs/canvas';
import { type Pictured, VIEWS, type View } from '../src/pictures';
import { draw, look } from './picture';
import { type Drawn, everyCar, MADE, PICTURES, pixelsOf } from './pictured';

mkdirSync(PICTURES, { recursive: true });
const before: Record<string, string> = process.argv[2] !== 'all' && existsSync(MADE) ? JSON.parse(readFileSync(MADE, 'utf8')) : {};
const cars = everyCar();
const views = Object.keys(VIEWS) as View[];
const files = ({ key }: Pictured) => views.map((v) => new URL(`${key}-${v}.webp`, PICTURES));

const stale = cars.filter(({ car, mark }) => before[car.key] !== mark || !files(car).every((f) => existsSync(f)));
// Cars of one model together: what the camera sees of a model is worked out once.
for (const group of Map.groupBy(stale, ({ model }: Drawn) => model).values()) {
  const seen = views.map((v) => look(group[0].nodes(), v));
  for (const { car, spec, badge, painting } of group) {
    const wear = { spec, paint: car.paint, paint2: car.paint2, number: car.race ?? (car.number ? String(car.number) : undefined), numberStyle: car.numberStyle, plate: car.plate, painting: painting && (await pixelsOf(painting, spec.layout)), badge: badge && { image: await loadImage(readFileSync(badge.file)), spots: badge.spots } };
    for (const [i, file] of files(car).entries()) {
      mkdirSync(new URL('.', file), { recursive: true });
      writeFileSync(file, await draw(seen[i], wear).encode('webp', 82));
    }
    console.log(`drew ${car.key}`);
  }
}
const wanted = new Set(cars.flatMap(({ car }) => files(car).map((f) => f.href)));
for (const folder of readdirSync(PICTURES, { withFileTypes: true }).filter((f) => f.isDirectory()))
  for (const name of readdirSync(new URL(`${folder.name}/`, PICTURES))) {
    const file = new URL(`${folder.name}/${name}`, PICTURES);
    if (!wanted.has(file.href)) rmSync(file);
  }
writeFileSync(MADE, `${JSON.stringify(Object.fromEntries(cars.map(({ car, mark }) => [car.key, mark])), null, 1)}\n`);
console.log(`${stale.length} of ${cars.length} cars drawn`);
