import type { P } from '../mesh';

/** One axle: along the car, the middle of the tyre across, the tyre's radius, half its width, and the radius of its rim. */
export interface Axle {
  z: number;
  x: number;
  radius: number;
  halfWidth: number;
  rim: number;
  /** How many grooves run round the tread. None: a slick. */
  grooves?: number;
  /** Five if left out. */
  spokes?: number;
  /** Two arcs of coloured letters on the wall, too small to read, as on the tyres of the early 90s. */
  letters?: boolean;
}

/** One rod of the suspension: where it is held on the body, where it meets the wheel, and half its depth and thickness. */
export type Rod = [inner: P, outer: P, deep?: number, thick?: number];

/**
 * What every single seater of one era shares, whatever its bodywork: the size, the wheels and the suspension. A later era has
 * other tyres and another width, so it gets its own entry here. The page, the hall and the livery box are the same for all.
 */
export interface Era {
  size: { nose: number; tail: number; half: number; height: number };
  front: Axle;
  rear: Axle;
  /** The rods on the left, front and rear. */
  rods: Rod[];
  /** The upright and the brake duct inside each wheel: half its height, and half its length. */
  duct: [number, number];
  rims?: 'silver' | 'dark';
}

/**
 * About 1990 to 1992. The axles are 2.9 m apart and the tracks 1.8 and 1.68 m, as on the Williams FW14B (2.921, 1.803 and
 * 1.676 m). The other numbers were measured in Luke's photos, with the camera of each photo worked out from the wheels.
 */
export const EARLY_90S: Era = {
  size: { nose: 2.21, tail: -2.2, half: 1.06, height: 1 },
  front: { z: 1.21, x: 0.9, radius: 0.32, halfWidth: 0.155, rim: 0.178, letters: true },
  rear: { z: -1.69, x: 0.84, radius: 0.33, halfWidth: 0.215, rim: 0.178, letters: true },
  rods: [
    // The front wishbones, the push rod from the foot of the wheel to the top of the body, and the steering.
    [[0.13, 0.385, 1.43], [0.75, 0.405, 1.22]],
    [[0.18, 0.415, 0.95], [0.75, 0.405, 1.2]],
    [[0.1, 0.15, 1.5], [0.75, 0.175, 1.22]],
    [[0.16, 0.14, 0.92], [0.75, 0.175, 1.2]],
    [[0.15, 0.47, 1.17], [0.72, 0.2, 1.21], 0.014, 0.013],
    [[0.13, 0.35, 1.5], [0.75, 0.335, 1.33], 0.011, 0.009],
    // The same at the rear, and the driveshaft.
    [[0.14, 0.4, -1.42], [0.64, 0.455, -1.67]],
    [[0.08, 0.37, -1.98], [0.64, 0.455, -1.71]],
    [[0.14, 0.15, -1.36], [0.64, 0.185, -1.67]],
    [[0.09, 0.19, -1.98], [0.64, 0.185, -1.71]],
    [[0.16, 0.45, -1.55], [0.62, 0.21, -1.68], 0.014, 0.013],
    [[0.08, 0.29, -1.69], [0.64, 0.33, -1.69], 0.022, 0.022],
  ],
  duct: [0.13, 0.12],
};

/**
 * About 1996 to 1999: narrower than before, on tyres with four grooves, as the rules asked from 1998 on. The numbers were measured
 * in Luke's photos in the same way.
 */
export const LATE_90S: Era = {
  size: { nose: 2.47, tail: -2.2, half: 0.9, height: 1.1 },
  front: { z: 1.27, x: 0.735, radius: 0.33, halfWidth: 0.165, rim: 0.186, grooves: 4, spokes: 8 },
  rear: { z: -1.73, x: 0.715, radius: 0.33, halfWidth: 0.185, rim: 0.186, grooves: 4, spokes: 8 },
  rods: [
    [[0.12, 0.54, 1.4], [0.6, 0.45, 1.28]],
    [[0.16, 0.55, 0.97], [0.6, 0.45, 1.26]],
    [[0.1, 0.3, 1.4], [0.6, 0.2, 1.28]],
    [[0.14, 0.25, 0.95], [0.6, 0.2, 1.26]],
    [[0.14, 0.57, 1.25], [0.57, 0.23, 1.27], 0.014, 0.013],
    [[0.12, 0.45, 1.44], [0.6, 0.37, 1.38], 0.011, 0.009],
    // The same at the rear, and the driveshaft.
    [[0.15, 0.4, -1.43], [0.55, 0.44, -1.72]],
    [[0.08, 0.38, -1.95], [0.55, 0.44, -1.75]],
    [[0.2, 0.23, -1.41], [0.55, 0.2, -1.72]],
    [[0.09, 0.22, -1.95], [0.55, 0.2, -1.75]],
    [[0.14, 0.45, -1.63], [0.54, 0.22, -1.71], 0.014, 0.013],
    [[0.1, 0.32, -1.73], [0.55, 0.33, -1.73], 0.022, 0.022],
  ],
  duct: [0.12, 0.12],
  rims: 'silver',
};
