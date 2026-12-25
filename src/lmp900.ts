import { type CarSpec, liveryLayout, type LiveryBox, type PlateSpot } from 'race-manager-3d-engine/render';
import type { SeriesCar } from './series';

/**
 * The LMP900 cars: the Le Mans prototypes of about 1999 to 2003. Like the Class 1 cars they share wheels, floor and size, and so
 * one livery box, and each has its own body, livery template and badge.
 */
export const LMP900_BOX: LiveryBox = { length: 5.2, width: 2, height: 1.2 };
export const LMP900_LAYOUT = liveryLayout(LMP900_BOX);

export type Lmp900Id = 'audi' | 'panoz' | 'bentley' | 'cadillac';
export type Lmp900Car = SeriesCar<Lmp900Id>;
type Vec3 = [number, number, number];

interface Own {
  /** The middle of the left side's plate: along the car and up. */
  side: [z: number, y: number];
  /** The plate that is seen from above, on the nose or the roof: its middle, how far it slopes to the front, and its width. */
  top: { at: Vec3; slope: number; width?: number };
  badge: Lmp900Car['badge'];
  liveries?: Lmp900Car['liveries'];
}
/** One team's liveries, from Luke's "LMP900 liveries" pages: `<id>-1.webp` and on, in `liveries/lmp900/`. */
const team = (id: string, name: string, cars: number): Lmp900Car['liveries'] => Array.from({ length: cars }, (_, i) => ({ id: `${id}-${i + 1}`, name }));
const car = (id: Lmp900Id, name: string, { side: [z, y], top, badge, liveries = [] }: Own): Lmp900Car => {
  const spec: CarSpec = {
    livery: { Paint: 1, Paint2: 2 },
    plates: [
      ...([1, -1] as const).map((s): PlateSpot => ({ name: s === 1 ? 'left' : 'right', center: [s * 0.985, y, z], normal: [s, 0, 0], up: [0, 1, 0], width: 0.36 })),
      { name: 'roof', center: top.at, normal: [0, 1, top.slope], up: [0, 0, 1], width: top.width ?? 0.36 },
    ],
    lamps: { Headlight: { color: '#fff4dc', strength: 1.2 }, Taillight: { color: '#ff2a2a', strength: 1.5 } },
  };
  // Partners' logos are not decided for these cars.
  return { id, name, liveries, badge, spec: { ...spec, layout: LMP900_LAYOUT }, spaces: [] };
};

export const LMP900: Lmp900Car[] = [
  car('audi', 'Audi R8', {
    liveries: [...team('klm-jumbo', 'KLM Jumbo', 2), ...team('street-breed', 'Street Breed', 3)],
    side: [0.6, 0.36],
    top: { at: [0, 0.655, 1.24], slope: 0.27 },
    badge: [
      { center: [0, 0.425, 1.965], normal: [0, 0.89, 0.45], width: 0.3, height: 0.124 },
      { center: [0, 0.579, -2.284], normal: [0, 0, -1], width: 0.09, height: 0.037 },
    ],
  }),
  car('panoz', 'Panoz LMP-1', {
    liveries: [...team('ici-paris-xl', 'ICI Paris XL', 3), ...team('gulfstream', 'Gulfstream', 2)],
    side: [0.71, 0.4],
    top: { at: [0, 0.812, 0.98], slope: 0.12 },
    badge: [
      { center: [0, 0.57, 1.83], normal: [0, 0.86, 0.51], width: 0.2, height: 0.22 },
      { center: [0, 0.623, -2.279], normal: [0, 0, -1], width: 0.062, height: 0.068 },
    ],
  }),
  car('bentley', 'Bentley Speed 8', {
    liveries: [...team('talon', 'Talon', 3), ...team('starbucks', 'Starbucks', 2)],
    side: [0.55, 0.36],
    top: { at: [0, 1.052, -0.08], slope: 0 },
    badge: [
      { center: [0, 0.548, 1.46], normal: [0, 0.94, 0.34], width: 0.36, height: 0.113 },
      { center: [0, 0.54, -2.284], normal: [0, 0, -1], width: 0.13, height: 0.041 },
    ],
  }),
  car('cadillac', 'Cadillac LMP-02', {
    liveries: [...team('hornet-sports', 'Hornet Sports', 3), ...team('blackwing', 'Blackwing', 2)],
    side: [0.77, 0.36],
    top: { at: [0, 0.695, 1.14], slope: 0.25 },
    badge: [
      { center: [0, 0.45, 1.86], normal: [0, 0.91, 0.42], width: 0.25, height: 0.2 },
      { center: [0, 0.45, -2.29], normal: [0, 0, -1], width: 0.056, height: 0.045 },
    ],
  }),
];
