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
  /** A closed cover over the rim, in place of spokes. */
  cover?: boolean;
  /** Two arcs of coloured letters on the wall, too small to read, as on the tyres of the early 90s. */
  letters?: boolean;
  /** Two coloured bands round the wall, beside the letters, as on the tyres of the late 2010s. */
  bands?: boolean;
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

/**
 * About 2006 to 2008: the longest of them, on grooved tyres. The axles are 3.13 m apart. The numbers were measured in Luke's
 * photos like the others; the tracks are a little wider than the real 1.8 m, so that each era is a step wider than the one before.
 */
export const LATE_2000S: Era = {
  size: { nose: 2.47, tail: -2.4, half: 0.94, height: 1.135 },
  front: { z: 1.35, x: 0.76, radius: 0.33, halfWidth: 0.18, rim: 0.186, grooves: 4, spokes: 7 },
  rear: { z: -1.78, x: 0.745, radius: 0.33, halfWidth: 0.195, rim: 0.186, grooves: 4, spokes: 7 },
  rods: [
    // The front wishbones, high on the nose, the push rod and the steering.
    [[0.12, 0.49, 1.5], [0.6, 0.45, 1.36], 0.028, 0.008],
    [[0.17, 0.5, 1.02], [0.6, 0.45, 1.34], 0.028, 0.008],
    [[0.1, 0.27, 1.5], [0.6, 0.19, 1.36], 0.028, 0.008],
    [[0.15, 0.24, 1.0], [0.6, 0.19, 1.34], 0.028, 0.008],
    [[0.17, 0.575, 1.24], [0.58, 0.22, 1.35], 0.014, 0.013],
    [[0.12, 0.44, 1.56], [0.6, 0.4, 1.5], 0.014, 0.008],
    // The rear, and the driveshaft.
    [[0.17, 0.42, -1.45], [0.56, 0.45, -1.76], 0.026, 0.008],
    [[0.07, 0.38, -2.02], [0.56, 0.45, -1.8], 0.026, 0.008],
    [[0.2, 0.2, -1.42], [0.56, 0.19, -1.76], 0.026, 0.008],
    [[0.08, 0.2, -2.02], [0.56, 0.19, -1.8], 0.026, 0.008],
    [[0.12, 0.43, -1.62], [0.55, 0.22, -1.77], 0.014, 0.013],
    [[0.08, 0.3, -1.78], [0.56, 0.33, -1.78], 0.02, 0.02],
  ],
  duct: [0.14, 0.13],
};

/**
 * About 2010 to 2015: the longest of them, and narrow: the axles are 3.32 m apart, and the car is 1.8 m wide on slicks that are
 * narrower at the front. The numbers were measured in Luke's photos like the others.
 */
export const EARLY_2010S: Era = {
  size: { nose: 2.53, tail: -2.545, half: 0.901, height: 1.13 },
  front: { z: 1.39, x: 0.75, radius: 0.33, halfWidth: 0.15, rim: 0.186, spokes: 9, letters: true },
  rear: { z: -1.93, x: 0.71, radius: 0.33, halfWidth: 0.19, rim: 0.186, spokes: 9, letters: true },
  rods: [
    // The front wishbones, long because the nose is high and narrow, the push rod and the steering.
    [[0.15, 0.53, 1.58], [0.62, 0.45, 1.4], 0.028, 0.008],
    [[0.18, 0.54, 1.02], [0.62, 0.45, 1.38], 0.028, 0.008],
    [[0.13, 0.35, 1.58], [0.62, 0.19, 1.4], 0.028, 0.008],
    [[0.15, 0.31, 1.0], [0.62, 0.19, 1.38], 0.028, 0.008],
    [[0.17, 0.57, 1.27], [0.6, 0.22, 1.39], 0.014, 0.013],
    [[0.15, 0.47, 1.64], [0.62, 0.4, 1.53], 0.014, 0.008],
    // The rear, with a pull rod, and the driveshaft.
    [[0.17, 0.42, -1.58], [0.53, 0.45, -1.91], 0.026, 0.008],
    [[0.07, 0.38, -2.15], [0.53, 0.45, -1.95], 0.026, 0.008],
    [[0.2, 0.2, -1.56], [0.53, 0.19, -1.91], 0.026, 0.008],
    [[0.08, 0.2, -2.15], [0.53, 0.19, -1.95], 0.026, 0.008],
    [[0.13, 0.17, -1.78], [0.53, 0.43, -1.92], 0.014, 0.013],
    [[0.08, 0.3, -1.93], [0.53, 0.33, -1.93], 0.02, 0.02],
  ],
  duct: [0.14, 0.13],
};

/**
 * About 2018 and 2019, at their real size: by far the longest and widest of them, on wide slicks. The axles are 3.66 m apart. The
 * numbers were measured in Luke's photos like the others.
 */
export const LATE_2010S: Era = {
  size: { nose: 2.86, tail: -2.74, half: 1, height: 1.17 },
  front: { z: 1.62, x: 0.8475, radius: 0.335, halfWidth: 0.1525, rim: 0.182, spokes: 9, letters: true, bands: true },
  rear: { z: -2.04, x: 0.8, radius: 0.335, halfWidth: 0.2, rim: 0.182, spokes: 9, letters: true, bands: true },
  rods: [
    // The front wishbones, high on the nose, the push rod and the steering.
    [[0.17, 0.6, 1.82], [0.69, 0.5, 1.64], 0.03, 0.009],
    [[0.2, 0.62, 1.2], [0.69, 0.5, 1.6], 0.03, 0.009],
    [[0.15, 0.4, 1.86], [0.69, 0.21, 1.65], 0.03, 0.009],
    [[0.2, 0.36, 1.12], [0.69, 0.21, 1.6], 0.03, 0.009],
    [[0.19, 0.65, 1.42], [0.67, 0.24, 1.62], 0.015, 0.014],
    [[0.16, 0.5, 1.92], [0.69, 0.42, 1.78], 0.016, 0.009],
    // The rear, and the driveshaft.
    [[0.16, 0.5, -1.6], [0.6, 0.49, -2], 0.03, 0.009],
    [[0.07, 0.46, -2.34], [0.6, 0.49, -2.07], 0.03, 0.009],
    [[0.18, 0.25, -1.6], [0.6, 0.2, -2.02], 0.03, 0.009],
    [[0.07, 0.24, -2.34], [0.6, 0.2, -2.06], 0.03, 0.009],
    [[0.13, 0.52, -1.82], [0.59, 0.24, -2.03], 0.015, 0.014],
    [[0.08, 0.34, -2.04], [0.6, 0.335, -2.04], 0.024, 0.024],
  ],
  duct: [0.17, 0.15],
};

/**
 * About 2022 to 2024, at their real size, a little shorter than the cars before: grip from the floor, on low tyres with covered
 * wheels. The axles are 3.59 m apart.
 */
export const EARLY_2020S: Era = {
  size: { nose: 2.85, tail: -2.75, half: 1, height: 1.177 },
  front: { z: 1.5, x: 0.845, radius: 0.36, halfWidth: 0.155, rim: 0.235, cover: true, letters: true },
  rear: { z: -2.09, x: 0.8, radius: 0.36, halfWidth: 0.2, rim: 0.235, cover: true, letters: true },
  rods: [
    // The front wishbones, the push rod and the steering.
    [[0.17, 0.556, 1.71], [0.68, 0.503, 1.52], 0.036, 0.009],
    [[0.22, 0.578, 1.12], [0.68, 0.503, 1.49], 0.036, 0.009],
    [[0.14, 0.364, 1.66], [0.68, 0.225, 1.52], 0.036, 0.009],
    [[0.17, 0.3, 1.09], [0.68, 0.225, 1.49], 0.036, 0.009],
    [[0.2, 0.589, 1.33], [0.66, 0.257, 1.5], 0.018, 0.014],
    [[0.17, 0.449, 1.69], [0.68, 0.385, 1.63], 0.02, 0.008],
    // The rear, and the driveshaft.
    [[0.24, 0.482, -1.6], [0.6, 0.492, -2.07], 0.032, 0.009],
    [[0.1, 0.449, -2.25], [0.6, 0.492, -2.11], 0.032, 0.009],
    [[0.24, 0.257, -1.6], [0.6, 0.214, -2.07], 0.032, 0.009],
    [[0.08, 0.332, -2.31], [0.6, 0.214, -2.11], 0.032, 0.009],
    [[0.2, 0.514, -1.73], [0.59, 0.246, -2.08], 0.016, 0.014],
    [[0.1, 0.353, -2.09], [0.6, 0.364, -2.09], 0.022, 0.022],
  ],
  duct: [0.18, 0.18],
};

/**
 * About 2026: smaller at last. 40 cm shorter than the cars before, 10 cm narrower, on narrower tyres, and with open wheels again.
 * The axles are 3.32 m apart. The proportions were measured in Luke's photos like the others.
 */
export const LATE_2020S: Era = {
  size: { nose: 2.595, tail: -2.595, half: 0.952, height: 1.144 },
  front: { z: 1.41, x: 0.81, radius: 0.353, halfWidth: 0.14, rim: 0.235, spokes: 7, letters: true },
  rear: { z: -1.91, x: 0.7625, radius: 0.355, halfWidth: 0.1875, rim: 0.235, spokes: 7, letters: true },
  rods: [
    // The front wishbones, the push rod and the steering.
    [[0.17, 0.52, 1.66], [0.66, 0.49, 1.43], 0.034, 0.009],
    [[0.21, 0.55, 1.04], [0.66, 0.49, 1.4], 0.034, 0.009],
    [[0.13, 0.32, 1.62], [0.66, 0.215, 1.43], 0.034, 0.009],
    [[0.16, 0.3, 1.02], [0.66, 0.215, 1.4], 0.034, 0.009],
    [[0.19, 0.58, 1.25], [0.64, 0.25, 1.41], 0.018, 0.014],
    [[0.16, 0.42, 1.66], [0.66, 0.38, 1.55], 0.018, 0.008],
    // The rear, and the driveshaft.
    [[0.24, 0.5, -1.45], [0.565, 0.49, -1.89], 0.032, 0.009],
    [[0.09, 0.42, -2.12], [0.565, 0.49, -1.93], 0.032, 0.009],
    [[0.19, 0.25, -1.45], [0.565, 0.21, -1.89], 0.032, 0.009],
    [[0.08, 0.31, -2.15], [0.565, 0.21, -1.93], 0.032, 0.009],
    [[0.19, 0.52, -1.6], [0.555, 0.24, -1.9], 0.016, 0.014],
    [[0.1, 0.35, -1.91], [0.565, 0.355, -1.91], 0.022, 0.022],
  ],
  duct: [0.18, 0.17],
  rims: 'silver',
};
