import type { Era } from '../single-seater/eras';

/**
 * The one chassis every GP2 team races, for each era. A size smaller than a GP1 car of its time all round (about 15 % shorter, 8 to 10 %
 * narrower and lower), but on tyres of about the same size, so that it looks stocky. The rules run a year ahead of GP1, which is why the
 * first car already has slicks.
 */
export interface GP2Era extends Era {
  /**
   * The cars are drawn at the size of the real ones in Luke's photos, with the axles at z 1.27 and -1.85, and then made smaller: how much
   * of the width, the height, and the length ahead of and behind the wheels is left. What lies between the wheels fits the axles below.
   */
  scale: { wide: number; high: number; long: number };
}

/** The wishbones, push rods and driveshafts, from the axles out: `lift` is how high the front ones meet the nose. */
const rods = (front: number, rear: number, lift: number): Era['rods'] => [
  [[0.14, 0.43 + lift, front + 0.2], [0.55, 0.44, front + 0.02]],
  [[0.17, 0.44 + lift, front - 0.26], [0.55, 0.44, front - 0.02]],
  [[0.11, 0.17 + lift, front + 0.22], [0.55, 0.18, front + 0.02]],
  [[0.16, 0.16 + lift, front - 0.29], [0.55, 0.18, front - 0.02]],
  [[0.14, 0.49 + lift, front - 0.06], [0.54, 0.21, front - 0.01], 0.014, 0.013],
  [[0.12, 0.42, rear + 0.28], [0.49, 0.45, rear + 0.02]],
  [[0.07, 0.41, rear - 0.22], [0.49, 0.45, rear - 0.02]],
  [[0.14, 0.17, rear + 0.32], [0.49, 0.18, rear + 0.02]],
  [[0.08, 0.19, rear - 0.22], [0.49, 0.18, rear - 0.02]],
  [[0.08, 0.31, rear], [0.49, 0.32, rear], 0.022, 0.022],
];

/** About 2008 to 2010, drawn after Luke's photos of the cars of those years. */
export const LATE_2000S: GP2Era = {
  scale: { wide: 0.91, high: 0.94, long: 0.9 },
  size: { nose: 2.056, tail: -2.051, half: 0.845, height: 1.034 },
  front: { z: 1.12, x: 0.69, radius: 0.32, halfWidth: 0.155, rim: 0.184, spokes: 10 },
  rear: { z: -1.43, x: 0.655, radius: 0.33, halfWidth: 0.19, rim: 0.184, spokes: 10 },
  rods: rods(1.12, -1.43, 0),
  duct: [0.13, 0.12],
  rims: 'silver',
};

/** About 2011 to 2016: a little longer, with the engine cover like an anvil at its boldest. */
export const EARLY_2010S: GP2Era = {
  scale: { wide: 0.905, high: 0.94, long: 0.87 },
  size: { nose: 2.171, tail: -2.151, half: 0.831, height: 1.077 },
  front: { z: 1.11, x: 0.68, radius: 0.32, halfWidth: 0.15, rim: 0.184, spokes: 9, letters: true },
  rear: { z: -1.49, x: 0.645, radius: 0.33, halfWidth: 0.185, rim: 0.184, spokes: 9, letters: true },
  rods: rods(1.11, -1.49, 0.03),
  duct: [0.13, 0.12],
};
