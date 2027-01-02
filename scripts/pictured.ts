/** Every car on the page with every car, with what is needed to draw it. For `npm run pictures`. */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import type { LiveryLayout } from 'race-manager-3d-engine/render';
import { GT3, LAYOUT } from '../src/car';
import { CLASS1 } from '../src/class1';
import type { Entry } from '../src/library';
import { GT1 } from '../src/gt1';
import { GT3_CARS } from '../src/gt3';
import { GTE } from '../src/gte';
import { HYPERCARS } from '../src/hypercar';
import { LMP1 } from '../src/lmp1';
import { LMP900 } from '../src/lmp900';
import { carsOf, type Pictured, pictured } from '../src/pictures';
import type { SeriesCar } from '../src/series';
import { GP2 } from '../src/gp2';
import { R500 } from '../src/r500';
import { SINGLE } from '../src/singleSeater';
import { STOCK } from '../src/stockCar';
import { VOLTX } from '../src/voltx';
import { class1 } from './car/class1';
import { gt1 } from './car/gt1';
import { gte } from './car/gte';
import { gt3 } from './car/gt3';
import { gt3Makes } from './car/gt3-makes';
import { hypercar } from './car/hypercar';
import { lmp1 } from './car/lmp1';
import { lmp900 } from './car/lmp900';
import { gp2 } from './car/gp2';
import { r500 } from './car/r500';
import { singleSeater } from './car/single-seater';
import { stock } from './car/stock';
import { voltx } from './car/voltx';
import type { Node } from './car/mesh';
import type { Wear } from './picture';

export const PICTURES = new URL('../assets/pictures/', import.meta.url);
/** What each picture was drawn from. */
export const MADE = new URL('made.json', PICTURES);

export interface Drawn {
  car: Pictured;
  model: string;
  nodes(): Node[];
  spec: Wear['spec'];
  painting?: URL;
  badge?: { file: URL; spots: SeriesCar['badge'] };
  /** Changes when the car, its livery, what is put on it, or the way it is drawn changes. */
  mark: string;
}

export async function pixelsOf(file: URL, { width, height }: LiveryLayout): Promise<Uint8ClampedArray> {
  const ctx = createCanvas(width, height).getContext('2d');
  ctx.drawImage(await loadImage(readFileSync(file)), 0, 0, width, height);
  return ctx.getImageData(0, 0, width, height).data;
}

export function everyCar(): Drawn[] {
  const { liveries } = JSON.parse(readFileSync(new URL('../liveries/liveries.json', import.meta.url), 'utf8')) as { liveries: Entry[] };
  const series: Record<string, { cars: SeriesCar[]; nodes: Record<string, (detail: 'near') => Node[]> }> = { 'class-1': { cars: CLASS1, nodes: class1 }, lmp900: { cars: LMP900, nodes: lmp900 }, lmp1: { cars: LMP1, nodes: lmp1 }, hypercar: { cars: HYPERCARS, nodes: hypercar }, gt1: { cars: GT1, nodes: gt1 }, gte: { cars: GTE, nodes: gte }, gt3: { cars: GT3_CARS, nodes: gt3Makes }, 'single-seater': { cars: SINGLE, nodes: singleSeater }, gp2: { cars: GP2, nodes: gp2 }, r500: { cars: R500, nodes: r500 }, 'stock-car': { cars: STOCK, nodes: stock }, voltx: { cars: VOLTX, nodes: voltx } };
  const [drawing, digits] = ['picture.ts', '../src/bigNumbers.ts'].map((file) => readFileSync(new URL(file, import.meta.url)));
  return pictured(liveries).flatMap(({ id, makes }) =>
    makes.flatMap(carsOf).map((car): Drawn => {
      const own = series[id]?.cars.find((c) => c.id === car.car);
      const model = own ? `${id}/${car.car}` : 'gt3';
      const spec = own?.spec ?? { ...GT3, layout: LAYOUT };
      const badge = own?.badge.length ? { file: new URL(`../assets/${id}/badges/${own.id}.png`, import.meta.url), spots: own.badge } : undefined;
      const painting = car.painting ? new URL(`../liveries/${car.painting}`, import.meta.url) : undefined;
      const hash = createHash('sha256').update(drawing).update(JSON.stringify([car.race ?? car.number, car.paint, car.paint2, spec.livery, spec.plates, badge?.spots, ...(car.plate ? [car.plate] : [])]));
      if (own?.bigNumbers) hash.update(digits).update(JSON.stringify(car.numberStyle ?? null));
      for (const file of [new URL(`../assets/${model}.glb`, import.meta.url), badge?.file, painting]) if (file) hash.update(readFileSync(file));
      return { car, model, nodes: () => (own ? series[id].nodes[own.id]('near') : gt3('near')), spec: { ...spec, bigNumbers: own?.bigNumbers }, badge, painting, mark: hash.digest('hex').slice(0, 16) };
    }),
  );
}
