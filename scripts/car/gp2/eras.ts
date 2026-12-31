import type { Era } from '../single-seater/eras';

/**
 * The one chassis every GP2 team races, for each era. Short beside a GP1 car of its time but on tyres of about the same size, so that it
 * looks stocky. The rules run a year ahead of GP1, which is why the first car already has slicks.
 */
export interface GP2Era extends Era {
  /** How far the axles of the real cars in Luke's photos are apart. The cars are drawn there, and shortened between the wheels. */
  drawn: number;
}

/** About 2008 to 2010. Drawn after Luke's photos of the cars of those years, with the camera of each photo worked out from the wheels. */
export const LATE_2000S: GP2Era = {
  drawn: 3.12,
  size: { nose: 2.31, tail: -2.22, half: 0.93, height: 1.064 },
  front: { z: 1.27, x: 0.765, radius: 0.33, halfWidth: 0.158, rim: 0.19, spokes: 10 },
  rear: { z: -1.53, x: 0.735, radius: 0.335, halfWidth: 0.195, rim: 0.19, spokes: 10 },
  rods: [
    // The front wishbones, the push rod and the steering.
    [[0.14, 0.46, 1.5], [0.64, 0.45, 1.29]],
    [[0.18, 0.47, 0.98], [0.64, 0.45, 1.25]],
    [[0.1, 0.17, 1.52], [0.64, 0.19, 1.29]],
    [[0.17, 0.16, 0.95], [0.64, 0.19, 1.25]],
    [[0.15, 0.53, 1.2], [0.62, 0.22, 1.26], 0.014, 0.013],
    [[0.14, 0.38, 1.5], [0.64, 0.36, 1.38], 0.011, 0.009],
    // The rear, and the driveshaft.
    [[0.12, 0.43, -1.21], [0.56, 0.46, -1.51]],
    [[0.07, 0.42, -1.79], [0.56, 0.46, -1.55]],
    [[0.14, 0.17, -1.17], [0.56, 0.19, -1.51]],
    [[0.08, 0.2, -1.79], [0.56, 0.19, -1.55]],
    [[0.08, 0.31, -1.53], [0.56, 0.335, -1.53], 0.022, 0.022],
  ],
  duct: [0.13, 0.12],
  rims: 'silver',
};

/** About 2011 to 2016: a little longer, with the engine cover like an anvil. */
export const EARLY_2010S: GP2Era = {
  drawn: 3.12,
  size: { nose: 2.49, tail: -2.34, half: 0.916, height: 1.1 },
  front: { z: 1.27, x: 0.76, radius: 0.33, halfWidth: 0.155, rim: 0.19, spokes: 9, letters: true },
  rear: { z: -1.58, x: 0.725, radius: 0.335, halfWidth: 0.19, rim: 0.19, spokes: 9, letters: true },
  rods: [
    [[0.16, 0.48, 1.5], [0.64, 0.45, 1.29]],
    [[0.19, 0.5, 0.98], [0.64, 0.45, 1.25]],
    [[0.13, 0.25, 1.52], [0.64, 0.19, 1.29]],
    [[0.18, 0.2, 0.95], [0.64, 0.19, 1.25]],
    [[0.17, 0.53, 1.2], [0.62, 0.22, 1.26], 0.014, 0.013],
    [[0.15, 0.4, 1.5], [0.64, 0.36, 1.38], 0.011, 0.009],
    [[0.12, 0.42, -1.24], [0.56, 0.46, -1.56]],
    [[0.07, 0.41, -1.84], [0.56, 0.46, -1.6]],
    [[0.14, 0.17, -1.2], [0.56, 0.19, -1.56]],
    [[0.08, 0.2, -1.84], [0.56, 0.19, -1.6]],
    [[0.08, 0.31, -1.58], [0.56, 0.335, -1.58], 0.022, 0.022],
  ],
  duct: [0.13, 0.12],
};
