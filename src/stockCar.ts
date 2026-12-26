import type { CarSpec, PlateSpot } from 'race-manager-3d-engine/render';
import type { FactoryLivery, SeriesCar } from './series';
import { PAINT_FROM, STOCK_BOX, STOCK_LAYOUT } from './stockWheel';

/**
 * The Stock Cars: for ovals, in the style of NASCAR's fourth generation (about 1992 to 2007) with the faces of today's cars. All
 * share one body, one chassis and one wheel. Only the face, the lamps, the name on the nose and the badge differ.
 */
export { STOCK_BOX, STOCK_LAYOUT };

export type StockId = 'chevrolet' | 'ford' | 'dodge' | 'toyota';
export type StockCar = SeriesCar<StockId>;
type Vec3 = [number, number, number];

/** Big numbers without a plate: on both doors, and on the roof to be read from the car's left. The body is the same on every car, so they are too. */
const NUMBERS: PlateSpot[] = [
  ...([1, -1] as const).map((s): PlateSpot => ({ name: s === 1 ? 'left' : 'right', center: [s * 0.93, 0.462, 0.1], normal: [s, 0.12, 0], up: [0, 1, 0], width: 1.05 })),
  { name: 'roof', center: [0, 1.212, -0.32], normal: [0, 1, 0], up: [-1, 0, 0], width: 1.18 },
];
/**
 * One team's liveries: `<id>-1.webp` and on, in `liveries/stock-car/`. There is an entry for each car, with the style of its race
 * numbers (Luke: every team has its own) and its two colours under the painting.
 */
export const team = (id: string, name: string, cars: Pick<FactoryLivery, 'number' | 'colours'>[]): StockCar['liveries'] => cars.map((own, i) => ({ id: `${id}-${i + 1}`, name, ...own }));
const car = (id: StockId, name: string, badge: { nose: [width: number, height: number]; tail: [width: number, height: number]; y?: number }, liveries: StockCar['liveries'] = []): StockCar => {
  const spec: CarSpec = {
    livery: { Paint: 1, Paint2: 2, Wheel: 2 },
    plates: NUMBERS,
    lamps: { Headlight: { color: '#fff4dc', strength: 1 }, Taillight: { color: '#ff2a2a', strength: 1.3 } },
  };
  const y = badge.y ?? 0.648;
  const spots: [Vec3, Vec3, [number, number]][] = [
    [[0, 0.567, 2.2], [0, 0.92, 0.391], badge.nose],
    [[0, y, -2.52 + ((y - 0.548) * 0.1) / 0.16 - 0.007], [0, 0.53, -0.848], badge.tail],
  ];
  // Partners' logos are not decided for these cars.
  return { id, name, liveries, spaces: [], twoTone: true, bigNumbers: true, paintFrom: PAINT_FROM, spec: { ...spec, layout: STOCK_LAYOUT }, badge: spots.map(([center, normal, [width, height]]) => ({ center, normal, width, height })) };
};

export const STOCK: StockCar[] = [
  car('chevrolet', 'Chevrolet Camaro', { nose: [0.3, 0.101], tail: [0.26, 0.087] }),
  car('ford', 'Ford Mustang', { nose: [0.26, 0.098], tail: [0.24, 0.091] }),
  car('dodge', 'Dodge Charger', { nose: [0.5, 0.0894], tail: [0.42, 0.0751], y: 0.668 }),
  car('toyota', 'Toyota Camry', { nose: [0.19, 0.129], tail: [0.17, 0.1155] }, team('toyota-gazoo-racing', 'Toyota Gazoo Racing', [
    { number: { design: 'gazoo', colour: '#f4f4f2', last: '#cf1220', outline: '#141519', rim: '#f4f4f2' }, colours: ['#141519', '#cf1220'] },
    { number: { design: 'gazoo', colour: '#f4f4f2', last: '#141519', outline: '#cf1220', rim: '#f4f4f2' }, colours: ['#cf1220', '#f4f4f2'] },
    { number: { design: 'gazoo', colour: '#141519', last: '#cf1220', outline: '#f4f4f2', rim: '#141519' }, colours: ['#f4f4f2', '#141519'] },
    { number: { design: 'gazoo', colour: '#141519', last: '#cf1220', outline: '#f4f4f2', rim: '#141519' }, colours: ['#7f868b', '#141519'] },
  ])),
];

/** Two colours for each car to start with: the body, then the wheels, the spoiler and the strip under the nose. */
export const STOCK_COLOURS: Record<StockId, [string, string]> = { chevrolet: ['#c8202a', '#1b1c1f'], ford: ['#1f57b0', '#1b1c1f'], dodge: ['#eaa41c', '#1b1c1f'], toyota: ['#5f6d7a', '#1b1c1f'] };
