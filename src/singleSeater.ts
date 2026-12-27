import { type CarSpec, liveryLayout, type LiveryBox, type PlateSpot } from 'race-manager-3d-engine/render';
import type { SeriesCar } from './series';

/**
 * The Single Seaters: one invented car for each era, not a make's. Each era has its own size and wheels
 * (scripts/car/single-seater/eras.ts), its own body and its own livery template. The livery box is the same for
 * all but the two longest, which have one that is 0.6 m longer.
 */
export const SINGLE_BOX: LiveryBox = { length: 5.2, width: 2, height: 1.2 };
export const SINGLE_LAYOUT = liveryLayout(SINGLE_BOX);
/** For the cars of the late 2010s and early 2020s, which are 5.6 m long. Its template has 170 px per metre in place of 190. */
export const LONG_BOX: LiveryBox = { length: 5.8, width: 2, height: 1.2 };

export type SingleSeaterId = 'early-90s' | 'late-90s' | 'early-2000s' | 'late-2000s' | 'early-2010s' | 'early-2010s-fin' | 'late-2010s' | 'early-2020s' | 'late-2020s';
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
  /** Its own livery box, if it doesn't fit the class's. */
  box?: LiveryBox;
}
/** One team's liveries: `<id>-1.webp` and on, in `liveries/single-seater/`. */
export const team = (id: string, name: string, cars: number): SingleSeaterCar['liveries'] => Array.from({ length: cars }, (_, i) => ({ id: `${id}-${i + 1}`, name }));
const car = (id: SingleSeaterId, name: string, { side, top, badge, helmet, liveries = [], box }: Own): SingleSeaterCar => {
  const spec: CarSpec = {
    livery: { Paint: 1, Paint2: 2 },
    plates: [
      ...([1, -1] as const).map((s): PlateSpot => ({ name: s === 1 ? 'left' : 'right', center: [s * side.at[0], side.at[1], side.at[2]], normal: [s, 0, 0], up: [0, 1, 0], width: side.width ?? 0.3 })),
      { name: 'roof', center: top.at, normal: [0, 1, top.slope], up: [0, 0, -1], width: top.width ?? 0.2 },
    ],
    lamps: { Taillight: { color: '#ff2a2a', strength: 1.5 } },
  };
  // The wings and the mirrors have the second colour. Partners' logos are not decided for these cars.
  return { id, name, liveries, badge, helmet, twoTone: true, spec: { ...spec, layout: box ? liveryLayout(box) : SINGLE_LAYOUT }, box, spaces: [] };
};

/** About 2010 to 2015. The same car with and without its shark fin: a livery painted on the template with the fin fits both. */
const early2010s = (id: 'early-2010s' | 'early-2010s-fin', name: string): SingleSeaterCar =>
  car(id, name, {
    side: { at: [0.627, 0.42, -0.1] },
    top: { at: [0, 0.6155, 1.25], slope: 0.048, width: 0.16 },
    helmet: [0, 0.73, 0.12],
    badge: [{ center: [0, 0.5135, 2.25], normal: [0, 0.987, 0.16], width: 0.095, height: 0.095 }],
  });

export const SINGLE: SingleSeaterCar[] = [
  car('early-90s', 'Early 90s', {
    side: { at: [0.703, 0.3, 0.02] },
    top: { at: [0, 0.462, 1.4], slope: 0.36 },
    helmet: [0, 0.712, 0.07],
    badge: [{ center: [0, 0.247, 1.96], normal: [0, 0.94, 0.34], width: 0.085, height: 0.085 }],
  }),
  car('late-90s', 'Late 90s', {
    side: { at: [0.676, 0.33, -0.4] },
    top: { at: [0, 0.656, 1.45], slope: 0.08 },
    helmet: [0, 0.7, 0.07],
    badge: [{ center: [0, 0.529, 2.27], normal: [0, 0.97, 0.24], width: 0.085, height: 0.085 }],
  }),
  // About 2000 to 2005.
  car('early-2000s', 'Early 2000s', {
    side: { at: [0.712, 0.385, -0.25] },
    top: { at: [0, 0.659, 1.1], slope: 0.088, width: 0.24 },
    helmet: [0, 0.77, -0.05],
    badge: [{ center: [0, 0.489, 1.95], normal: [0, 0.949, 0.316], width: 0.1, height: 0.1 }],
  }),
  // About 2006 to 2008. Its sidepods are hollow, with winglets round them, so the plate is on the end of the rear wing.
  car('late-2000s', 'Late 2000s', {
    side: { at: [0.54, 0.64, -2.255], width: 0.26 },
    top: { at: [0, 0.572, 1.72], slope: 0.3, width: 0.17 },
    helmet: [0, 0.71, -0.06],
    badge: [{ center: [0, 0.484, 1.95], normal: [0, 0.92, 0.38], width: 0.1, height: 0.1 }],
  }),
  early2010s('early-2010s', 'Early 2010s'),
  early2010s('early-2010s-fin', 'Early 2010s, shark fin'),
  // About 2018 and 2019. The side plate is on the sidepod, the other on the broad nose.
  car('late-2010s', 'Late 2010s', {
    box: LONG_BOX,
    side: { at: [0.728, 0.52, -0.35], width: 0.3 },
    top: { at: [0, 0.631, 1.72], slope: 0.33, width: 0.24 },
    helmet: [0, 0.77, 0.1],
    badge: [{ center: [0, 0.409, 2.3], normal: [0, 0.938, 0.347], width: 0.12, height: 0.12 }],
  }),
  // About 2022 to 2024. The plate is on the end of the rear wing here too.
  car('early-2020s', 'Early 2020s', {
    box: LONG_BOX,
    side: { at: [0.585, 0.71, -2.4], width: 0.29 },
    top: { at: [0, 0.62, 1.71], slope: 0.24, width: 0.22 },
    helmet: [0, 0.735, -0.05],
    badge: [{ center: [0, 0.44, 2.27], normal: [0, 0.92, 0.38], width: 0.12, height: 0.12 }],
  }),
  // About 2026. Short enough for the class's own box again. The side plate is on the square end of the rear wing.
  car('late-2020s', 'Late 2020s', {
    side: { at: [0.571, 0.862, -2.32], width: 0.29 },
    top: { at: [0, 0.576, 1.65], slope: 0.28, width: 0.2 },
    helmet: [0, 0.735, -0.05],
    badge: [{ center: [0, 0.327, 2.345], normal: [0, 0.91, 0.415], width: 0.11, height: 0.11 }],
  }),
];

/** Two colours for each car to start with. */
export const SINGLE_COLOURS: Record<SingleSeaterId, [string, string]> = { 'early-90s': ['#c8161d', '#24262a'], 'late-90s': ['#1f4fc4', '#f2f1ec'], 'early-2000s': ['#2f86d6', '#f2c21a'], 'late-2000s': ['#b4bac0', '#e8432b'], 'early-2010s': ['#0f6b3c', '#f2c21a'], 'early-2010s-fin': ['#0f6b3c', '#f2c21a'], 'late-2010s': ['#f07a1c', '#23262d'], 'early-2020s': ['#4b2a8c', '#35c9c3'], 'late-2020s': ['#c6e01f', '#1f3d45'] };
