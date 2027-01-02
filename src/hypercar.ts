import type { CarSpec, PlateSpot } from 'race-manager-3d-engine/render';
import { HYPERCAR_BOX, HYPERCAR_LAYOUT } from './hypercarBox';
import type { SeriesCar } from './series';
import { PAINT_FROM } from './stockWheel';

/**
 * The Hypercars: the Le Mans prototypes after the LMP1 cars, after Sean Bull's concept drawings rather than the real ones (Luke).
 * These are the early ones, with a tall fin. They share wheels, floor, wing and size, and so one livery box, and each has its own
 * body, livery template and badge. Their wheels take the livery, from a picture of a wheel on the sheet.
 */
export { HYPERCAR_BOX, HYPERCAR_LAYOUT };

export type HypercarId = 'mercedes' | 'mazda';
export type Hypercar = SeriesCar<HypercarId>;
type Vec3 = [number, number, number];

interface Own {
  /** The middle of the left side's plate: just outside the bodywork, up, and along the car. */
  side: Vec3;
  /** The plate that is seen from above, on the nose, read from in front of the car: its middle, how far it slopes to the front, and its width. */
  top: { at: Vec3; slope: number; width?: number };
  badge: Hypercar['badge'];
  liveries?: Hypercar['liveries'];
}
/** One team's liveries: `<id>-1.webp` and on, in `liveries/hypercar/`, with the race number of each car. No two cars of the class share a number. */
export const team = (id: string, name: string, races: string[]): Hypercar['liveries'] => races.map((race, i) => ({ id: `${id}-${i + 1}`, name, race }));
const car = (id: HypercarId, name: string, { side: [x, y, z], top, badge, liveries = [] }: Own): Hypercar => {
  const spec: CarSpec = {
    // Without a livery the wheels wear the car's second colour.
    livery: { Paint: 1, Paint2: 2, Wheel: 2 },
    plates: [
      ...([1, -1] as const).map((s): PlateSpot => ({ name: s === 1 ? 'left' : 'right', center: [s * x, y, z], normal: [s, 0, 0], up: [0, 1, 0], width: 0.34 })),
      { name: 'roof', center: top.at, normal: [0, 1, top.slope], up: [0, 0, -1], width: top.width ?? 0.34 },
    ],
    lamps: { Headlight: { color: '#eef4ff', strength: 1.2 }, Taillight: { color: '#ff2a2a', strength: 1.5 } },
  };
  // Partners' logos are not decided for these cars.
  return { id, name, liveries, badge, twoTone: true, paintFrom: PAINT_FROM, spec: { ...spec, layout: HYPERCAR_LAYOUT }, spaces: [] };
};

export const HYPERCARS: Hypercar[] = [
  // Sean Bull's number 77, an AMG One for Le Mans.
  car('mercedes', 'Mercedes', {
    side: [0.878, 0.43, 0.52],
    top: { at: [0, 0.535, 1.72], slope: 0.19, width: 0.3 },
    badge: [
      { center: [0, 0.426, 2.17], normal: [0, 0.9, 0.43], width: 0.17, height: 0.17 },
      { center: [0, 0.225, -2.442], normal: [0, 0, -1], width: 0.12, height: 0.12 },
    ],
  }),
  // Sean Bull's number 55, after the RX-Vision.
  car('mazda', 'Mazda', {
    side: [0.96, 0.58, 0.2],
    top: { at: [0, 0.56, 1.72], slope: 0.19, width: 0.3 },
    badge: [
      { center: [0, 0.452, 2.08], normal: [0, 0.93, 0.36], width: 0.19, height: 0.157 },
      { center: [0, 0.225, -2.442], normal: [0, 0, -1], width: 0.13, height: 0.107 },
    ],
  }),
];

/** What each car wears in plain paint: the body, then the fin, wing and wheels. */
export const HYPERCAR_COLOURS: Record<HypercarId, [string, string]> = {
  mercedes: ['#c5cacf', '#17181b'],
  mazda: ['#a90f1d', '#17181b'],
};
