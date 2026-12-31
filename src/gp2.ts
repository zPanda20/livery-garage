import { type CarSpec, liveryLayout, type LiveryBox, type PlateSpot } from 'race-manager-3d-engine/render';
import type { SeriesCar } from './series';

/**
 * GP2, the step below the Single Seaters (GP1): one chassis for each era that every team races, so a car is an era here, not a make.
 * Shorter than a GP1 car on tyres of about the same size, and with rules a year ahead. Sizes and wheels are in scripts/car/gp2/eras.ts.
 */
export const GP2_BOX: LiveryBox = { length: 5.2, width: 2, height: 1.2 };
export const GP2_LAYOUT = liveryLayout(GP2_BOX);

export type GP2Id = 'late-2000s' | 'early-2010s';
export type GP2Car = SeriesCar<GP2Id>;
type Vec3 = [number, number, number];

interface Own {
  /** The middle of the left side's plate, on the end of the rear wing: just outside it, up, and along the car. */
  side: { at: Vec3; width: number };
  /** The plate on the nose, read from in front of the car: its middle, how far it slopes to the front, and its width. */
  top: { at: Vec3; slope: number; width: number };
  /** The middle of the driver's helmet. */
  helmet: Vec3;
}
const car = (id: GP2Id, name: string, { side, top, helmet }: Own): GP2Car => {
  const spec: CarSpec = {
    livery: { Paint: 1, Paint2: 2 },
    plates: [
      ...([1, -1] as const).map((s): PlateSpot => ({ name: s === 1 ? 'left' : 'right', center: [s * side.at[0], side.at[1], side.at[2]], normal: [s, 0, 0], up: [0, 1, 0], width: side.width })),
      { name: 'roof', center: top.at, normal: [0, 1, top.slope], up: [0, 0, -1], width: top.width },
    ],
    lamps: { Taillight: { color: '#ff2a2a', strength: 1.5 } },
  };
  // Invented cars, so there is no maker's badge. The engine cover, the wings and the mirrors have the second colour.
  return { id, name, liveries: [], badge: [], helmet, twoTone: true, spec: { ...spec, layout: GP2_LAYOUT }, spaces: [] };
};

export const GP2: GP2Car[] = [
  // About 2008 to 2010, with an engine cover like a wedge.
  car('late-2000s', 'Late 2000s', { side: { at: [0.546, 0.73, -1.97], width: 0.3 }, top: { at: [0, 0.586, 1.4], slope: 0.17, width: 0.17 }, helmet: [0, 0.72, 0.138] }),
  // About 2011 to 2016, with one like an anvil.
  car('early-2010s', 'Early 2010s', { side: { at: [0.446, 0.84, -1.98], width: 0.32 }, top: { at: [0, 0.607, 1.5], slope: 0.15, width: 0.2 }, helmet: [0, 0.735, 0.164] }),
];

/** Two colours for each car to start with. */
export const GP2_COLOURS: Record<GP2Id, [string, string]> = { 'late-2000s': ['#1d2f6b', '#b9d532'], 'early-2010s': ['#cf1f2c', '#f3f1ea'] };
