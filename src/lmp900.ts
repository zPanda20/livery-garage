import { type CarSpec, liveryLayout, type LiveryBox, type PlateSpot } from 'race-manager-3d-engine/render';
import type { SeriesCar } from './series';

/**
 * The LMP900 cars: the Le Mans prototypes of about 1999 to 2003. Like the Class 1 cars they share wheels, floor and size, and so
 * one livery box, and each has its own body, livery template and badge.
 */
export const LMP900_BOX: LiveryBox = { length: 5.2, width: 2, height: 1.2 };
export const LMP900_LAYOUT = liveryLayout(LMP900_BOX);

export type Lmp900Id = 'audi' | 'panoz' | 'bentley' | 'cadillac' | 'toyota' | 'acura' | 'chrysler' | 'nissan' | 'porsche' | 'bmw';
export type Lmp900Car = SeriesCar<Lmp900Id>;
type Vec3 = [number, number, number];

interface Own {
  /** The middle of the left side's plate: along the car and up. */
  side: [z: number, y: number];
  /** The plate that is seen from above, on the nose or the roof, read from in front of the car: its middle, how far it slopes to the front, and its width. */
  top: { at: Vec3; slope: number; width?: number };
  badge: Lmp900Car['badge'];
  /** The middle of the driver's helmet. A closed car has none to see. */
  helmet?: Vec3;
  liveries?: Lmp900Car['liveries'];
}
/** One team's liveries, most of them from Luke's "LMP900 liveries" pages: `<id>-1.webp` and on, in `liveries/lmp900/`. `cars` is how many, or the race number of each. */
const team = (id: string, name: string, cars: number | string[]): Lmp900Car['liveries'] =>
  typeof cars === 'number' ? Array.from({ length: cars }, (_, i) => ({ id: `${id}-${i + 1}`, name })) : cars.map((race, i) => ({ id: `${id}-${i + 1}`, name, race }));
const car = (id: Lmp900Id, name: string, { side: [z, y], top, badge, helmet, liveries = [] }: Own): Lmp900Car => {
  const spec: CarSpec = {
    livery: { Paint: 1, Paint2: 2 },
    plates: [
      ...([1, -1] as const).map((s): PlateSpot => ({ name: s === 1 ? 'left' : 'right', center: [s * 0.985, y, z], normal: [s, 0, 0], up: [0, 1, 0], width: 0.36 })),
      { name: 'roof', center: top.at, normal: [0, 1, top.slope], up: [0, 0, -1], width: top.width ?? 0.36 },
    ],
    lamps: { Headlight: { color: '#fff4dc', strength: 1.2 }, Taillight: { color: '#ff2a2a', strength: 1.5 } },
  };
  // Partners' logos are not decided for these cars.
  return { id, name, liveries, badge, helmet, spec: { ...spec, layout: LMP900_LAYOUT }, spaces: [] };
};

export const LMP900: Lmp900Car[] = [
  car('audi', 'Audi R8', {
    liveries: [...team('klm-jumbo', 'Danseker Racing', 2), ...team('street-breed', 'Street Breed', 3), ...team('joest-racing', 'Joest Racing', 3), ...team('audi-sport', 'Audi Sport', 3)],
    side: [-2.0, 0.36],
    top: { at: [0, 0.63, 1.24], slope: 0.3 },
    helmet: [0.15, 0.83, 0.28],
    badge: [
      { center: [0, 0.369, 2.06], normal: [0, 0.945, 0.33], width: 0.33, height: 0.137 },
      { center: [0, 0.579, -2.284], normal: [0, 0, -1], width: 0.09, height: 0.037 },
    ],
  }),
  car('panoz', 'Panoz LMP-1', {
    liveries: [...team('ici-paris-xl', 'Sugar Rush Racing', 3), ...team('gulfstream', 'Al Saqr Racing', 2)],
    side: [0.71, 0.4],
    top: { at: [0, 0.812, 0.98], slope: 0.12 },
    helmet: [0.2, 0.885, -0.84],
    badge: [
      { center: [0, 0.57, 1.83], normal: [0, 0.86, 0.51], width: 0.2, height: 0.22 },
      { center: [0, 0.623, -2.279], normal: [0, 0, -1], width: 0.062, height: 0.068 },
    ],
  }),
  car('bentley', 'Bentley Speed 8', {
    liveries: [...team('talon', 'Phantom Talon', 3), ...team('starbucks', 'Starbucks', 2)],
    side: [0.55, 0.36],
    top: { at: [0, 1.052, -0.08], slope: 0 },
    badge: [
      { center: [0, 0.548, 1.46], normal: [0, 0.94, 0.34], width: 0.36, height: 0.113 },
      { center: [0, 0.54, -2.284], normal: [0, 0, -1], width: 0.13, height: 0.041 },
    ],
  }),
  car('cadillac', 'Cadillac LMP-02', {
    liveries: [...team('hornet-sports', 'Hornet Sports', 3), ...team('blackwing', 'Palanca Negra Racing', 2), ...team('ironmile-racing', 'Ironmile Racing', 2), ...team('cadillac-racing-lmp-02', 'Cadillac Racing', ['5', '6', '7'])],
    side: [0.77, 0.36],
    top: { at: [0, 0.695, 1.14], slope: 0.25 },
    helmet: [-0.17, 0.835, 0.2],
    badge: [
      { center: [0, 0.45, 1.86], normal: [0, 0.91, 0.42], width: 0.25, height: 0.2 },
      { center: [0, 0.45, -2.29], normal: [0, 0, -1], width: 0.056, height: 0.045 },
    ],
  }),
  car('toyota', 'Toyota GT-One', {
    liveries: team('toyota-gazoo-racing', 'Toyota Gazoo Racing', 3),
    side: [-0.68, 0.35],
    top: { at: [0, 0.853, -0.72], slope: -0.32 },
    badge: [
      { center: [0, 0.277, 2.17], normal: [0, 0.91, 0.41], width: 0.15, height: 0.102 },
      { center: [0, 0.449, -2.314], normal: [0, 0, -1], width: 0.05, height: 0.034 },
    ],
  }),
  car('acura', 'Acura LMP900', {
    liveries: [...team('strakka-racing', 'Strakka Racing', 4), ...team('extreme-speed-lmp900', 'Extreme Speed Motorsports', 2)],
    side: [-2.0, 0.36],
    top: { at: [0, 0.655, 1.32], slope: 0.36 },
    helmet: [-0.17, 0.84, 0.28],
    badge: [
      { center: [0, 0.448, 1.93], normal: [0, 0.92, 0.39], width: 0.092, height: 0.091 },
      { center: [0, 0.37, -2.14], normal: [0, 0, -1], width: 0.09, height: 0.089 },
    ],
  }),
  car('chrysler', 'Chrysler LMP', {
    liveries: team('silver-bullet', 'Silver Bullet Racing', 3),
    side: [-0.46, 0.32],
    top: { at: [0, 0.635, 1.28], slope: 0.28 },
    helmet: [-0.2, 0.835, 0.27],
    badge: [
      { center: [0, 0.417, 1.83], normal: [0, 0.86, 0.51], width: 0.28, height: 0.07 },
      { center: [0, 0.408, -2.164], normal: [0, 0, -1], width: 0.16, height: 0.04 },
    ],
  }),
  car('nissan', 'Nissan R391', {
    liveries: team('nismo', 'Nismo', 3),
    side: [0.4, 0.35],
    top: { at: [0, 0.682, 1.08], slope: 0.28 },
    helmet: [-0.17, 0.865, 0],
    badge: [
      { center: [0, 0.4, 1.9], normal: [0, 0.92, 0.39], width: 0.17, height: 0.145 },
      { center: [0, 0.505, -2.303], normal: [0, 0, -1], width: 0.084, height: 0.072 },
    ],
  }),
  car('porsche', 'Porsche LMP2000', {
    liveries: team('porsche-motorsport', 'Porsche Motorsport', 3),
    side: [0.3, 0.43],
    top: { at: [0, 0.306, 1.79], slope: 0.33 },
    helmet: [-0.17, 0.85, 0.3],
    badge: [
      { center: [0, 0.387, 1.555], normal: [0, 0.91, 0.415], width: 0.12, height: 0.157 },
      { center: [0, 0.458, -2.284], normal: [0, 0, -1], width: 0.03, height: 0.039 },
    ],
  }),
  car('bmw', 'BMW V12 LMR', {
    liveries: [...team('bmw-works-lmp900', 'BMW Works Racing', 3), ...team('ice-watch', 'Ice Watch', 2)],
    side: [0.8, 0.455],
    top: { at: [0.77, 0.67, 0.35], slope: 0, width: 0.3 },
    helmet: [-0.16, 0.85, 0.3],
    badge: [
      { center: [0, 0.372, 1.97], normal: [0, 0.944, 0.33], width: 0.11, height: 0.11 },
      { center: [0, 0.541, -1.92], normal: [0, 0.987, -0.16], width: 0.12, height: 0.12 },
    ],
  }),
];

/** Two colours for each car to start with, after the pictures the cars were drawn from. */
export const LMP900_COLOURS: Record<Lmp900Id, [string, string]> = { audi: ['#b9bec4', '#e8c21c'], panoz: ['#8d959c', '#e2551c'], bentley: ['#14523a', '#c9ced0'], cadillac: ['#a39e95', '#17181b'], toyota: ['#cf1f28', '#1d1f23'], acura: ['#eceef0', '#1c3f94'], chrysler: ['#aeb4c0', '#e9c51e'], nissan: ['#7d8060', '#2a2f2c'], porsche: ['#2b2e33', '#e6e8ea'], bmw: ['#f1f1ee', '#1d1f23'] };
