import { type CarSpec, liveryLayout, type LiveryBox, type PlateSpot } from 'race-manager-3d-engine/render';
import type { SeriesCar } from './series';

/**
 * R500, the Redline 500: Luke's single seater series of the Americas, on road courses and ovals. One invented car for each era, in two
 * versions: `-road` with big wings and open wheels, `-oval` with thin blades and covered wheels. Both have the same bodywork, so one
 * livery, painted on the road car's template, fits both. Sizes and wheels are in scripts/car/r500/eras.ts.
 */
export const R500_BOX: LiveryBox = { length: 5.2, width: 2, height: 1.2 };
export const R500_LAYOUT = liveryLayout(R500_BOX);

type EraId = 'early-2000s' | 'late-2000s' | 'early-2010s' | 'late-2010s' | 'early-2020s' | 'late-2020s';
export type R500Id = `${EraId}-${'road' | 'oval'}`;
export type R500Car = SeriesCar<R500Id>;
type Vec3 = [number, number, number];

interface Own {
  /** The middle of the left side's plate, on the sidepod: just outside the bodywork, up, and along the car. */
  side: { at: Vec3; width?: number; lean?: number; /** How far it turns to the front. */ turn?: number };
  /** The plate on the nose, read from in front of the car: its middle, how far it slopes to the front, and its width. */
  top: { at: Vec3; slope: number; width?: number };
  /** The middle of the driver's helmet. */
  helmet: Vec3;
}
/** One era's car on road courses and on ovals. */
const era = (id: EraId, name: string, { side, top, helmet }: Own): R500Car[] =>
  (['road', 'oval'] as const).map((kit) => {
    const spec: CarSpec = {
      livery: { Paint: 1, Paint2: 2 },
      plates: [
        ...([1, -1] as const).map((s): PlateSpot => ({ name: s === 1 ? 'left' : 'right', center: [s * side.at[0], side.at[1], side.at[2]], normal: [s, side.lean ?? 0, side.turn ?? 0], up: [0, 1, 0], width: side.width ?? 0.3 })),
        { name: 'roof', center: top.at, normal: [0, 1, top.slope], up: [0, 0, -1], width: top.width ?? 0.2 },
      ],
      lamps: { Taillight: { color: '#ff2a2a', strength: 1.5 } },
    };
    // Invented cars, so there is no maker's badge. The wings and the mirrors have the second colour.
    return { id: `${id}-${kit}` as const, name: `${name}, ${kit}`, liveries: [], badge: [], helmet, twoTone: true, spec: { ...spec, layout: R500_LAYOUT }, spaces: [] };
  });

export const R500: R500Car[] = [
  // About 2000 to 2005, with an open roll hoop.
  ...era('early-2000s', 'Early 2000s', { side: { at: [0.757, 0.3, -0.12], width: 0.32 }, top: { at: [0, 0.562, 1.32], slope: 0.2, width: 0.2 }, helmet: [0, 0.672, 0.02] }),
  // About 2003 to 2011, with a tall air scoop.
  ...era('late-2000s', 'Late 2000s', { side: { at: [0.758, 0.38, -0.2], width: 0.34 }, top: { at: [0, 0.507, 1.27], slope: 0.215, width: 0.2 }, helmet: [0, 0.7, 0.04] }),
  // About 2012 to 2014, covered in around the rear wheels.
  ...era('early-2010s', 'Early 2010s', { side: { at: [0.902, 0.27, -1.05], width: 0.3, turn: 0.2 }, top: { at: [0, 0.552, 1.3], slope: 0.28, width: 0.2 }, helmet: [0, 0.735, 0.03] }),
  // About 2015 to 2017, boxy and flat.
  ...era('late-2010s', 'Late 2010s', { side: { at: [0.961, 0.3, -1.05], width: 0.36 }, top: { at: [0, 0.557, 1.3], slope: 0.26, width: 0.2 }, helmet: [0, 0.755, -0.14] }),
  // About 2020 to 2024, with a tall clear screen round the cockpit.
  ...era('early-2020s', 'Early 2020s', { side: { at: [0.961, 0.33, -1.33], width: 0.27 }, top: { at: [0, 0.498, 1.5], slope: 0.25, width: 0.19 }, helmet: [0, 0.755, -0.1] }),
  // About 2028, with a broad flat nose and a thin open hoop.
  ...era('late-2020s', 'Late 2020s', { side: { at: [0.961, 0.25, -1.32], width: 0.28 }, top: { at: [0, 0.578, 1.5], slope: 0.17, width: 0.2 }, helmet: [0, 0.75, -0.1] }),
];

/** Two colours for each car to start with. */
export const R500_COLOURS: Record<R500Id, [string, string]> = { 'early-2000s-road': ['#c8161d', '#f3f1ea'], 'early-2000s-oval': ['#c8161d', '#f3f1ea'], 'late-2000s-road': ['#f2b71f', '#1f2328'], 'late-2000s-oval': ['#f2b71f', '#1f2328'], 'early-2010s-road': ['#1b4fb8', '#f06a1e'], 'early-2010s-oval': ['#1b4fb8', '#f06a1e'], 'late-2010s-road': ['#1f2f8f', '#f4c21c'], 'late-2010s-oval': ['#1f2f8f', '#f4c21c'], 'early-2020s-road': ['#0f7f86', '#f3f1ea'], 'early-2020s-oval': ['#0f7f86', '#f3f1ea'], 'late-2020s-road': ['#5a2ca0', '#f59a23'], 'late-2020s-oval': ['#5a2ca0', '#f59a23'] };
