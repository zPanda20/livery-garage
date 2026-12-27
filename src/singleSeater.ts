import { type CarSpec, liveryLayout, type LiveryBox, type PlateSpot } from 'race-manager-3d-engine/render';
import type { SeriesCar } from './series';

/**
 * The Single Seaters: one invented car for each era, not a make's. Each era has its own size and wheels
 * (scripts/car/single-seater/eras.ts), its own body and its own livery template. The livery box is the same for all.
 */
export const SINGLE_BOX: LiveryBox = { length: 5.2, width: 2, height: 1.2 };
export const SINGLE_LAYOUT = liveryLayout(SINGLE_BOX);

export type SingleSeaterId = 'early-90s' | 'late-2000s';
export type SingleSeaterCar = SeriesCar<SingleSeaterId>;
type Vec3 = [number, number, number];

interface Own {
  /** The middle of the left side's plate, on the sidepod: just outside the bodywork, up, and along the car. */
  side: { at: Vec3; width?: number };
  /** The plate on the nose, read from in front of the car: its middle, how far it slopes to the front, and its width. */
  top: { at: Vec3; slope: number; width?: number };
  badge: SingleSeaterCar['badge'];
  /** The middle of the driver's helmet. */
  helmet: Vec3;
  liveries?: SingleSeaterCar['liveries'];
}
/** One team's liveries: `<id>-1.webp` and on, in `liveries/single-seater/`. */
export const team = (id: string, name: string, cars: number): SingleSeaterCar['liveries'] => Array.from({ length: cars }, (_, i) => ({ id: `${id}-${i + 1}`, name }));
const car = (id: SingleSeaterId, name: string, { side, top, badge, helmet, liveries = [] }: Own): SingleSeaterCar => {
  const spec: CarSpec = {
    livery: { Paint: 1, Paint2: 2 },
    plates: [
      ...([1, -1] as const).map((s): PlateSpot => ({ name: s === 1 ? 'left' : 'right', center: [s * side.at[0], side.at[1], side.at[2]], normal: [s, 0, 0], up: [0, 1, 0], width: side.width ?? 0.3 })),
      { name: 'roof', center: top.at, normal: [0, 1, top.slope], up: [0, 0, -1], width: top.width ?? 0.2 },
    ],
    lamps: { Taillight: { color: '#ff2a2a', strength: 1.5 } },
  };
  // The wings and the mirrors have the second colour. Partners' logos are not decided for these cars.
  return { id, name, liveries, badge, helmet, twoTone: true, spec: { ...spec, layout: SINGLE_LAYOUT }, spaces: [] };
};

export const SINGLE: SingleSeaterCar[] = [
  car('early-90s', 'Early 90s', {
    side: { at: [0.703, 0.3, 0.02] },
    top: { at: [0, 0.462, 1.4], slope: 0.36 },
    helmet: [0, 0.725, 0.06],
    badge: [{ center: [0, 0.247, 1.96], normal: [0, 0.94, 0.34], width: 0.085, height: 0.085 }],
  }),
  car('late-2000s', 'Late 2000s', {
    // On the end plate of the rear wing: the sidepods are hollow, with winglets round them.
    side: { at: [0.54, 0.64, -2.255], width: 0.26 },
    top: { at: [0, 0.572, 1.72], slope: 0.3, width: 0.17 },
    helmet: [0, 0.71, -0.06],
    badge: [{ center: [0, 0.484, 1.95], normal: [0, 0.92, 0.38], width: 0.1, height: 0.1 }],
  }),
];

/** Two colours for each car to start with. */
export const SINGLE_COLOURS: Record<SingleSeaterId, [string, string]> = {
  'early-90s': ['#c8161d', '#24262a'],
  'late-2000s': ['#b4bac0', '#e8432b'],
};
