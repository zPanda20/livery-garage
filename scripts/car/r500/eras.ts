import type { Era } from '../single-seater/eras';

/** What the car wears: big wings and open wheels for road courses, thin blades and covered wheels for ovals. The bodywork is the same. */
export type Kit = 'road' | 'oval';
/** The size without `nose` and `tail`, which the wings decide: they are given for each kit. */
export interface R500Era extends Omit<Era, 'size'> {
  size: Record<Kit, Era['size']>;
}

/**
 * About 2000 to 2005. The axles are 3.05 m apart and the car is 1.99 m wide, as the rules of the real series asked. The rest was measured
 * in Luke's photos, with the camera of each photo worked out from the wheels.
 */
export const EARLY_2000S: R500Era = {
  size: { road: { nose: 2.34, tail: -2.5, half: 0.996, height: 0.945 }, oval: { nose: 2.34, tail: -2.5, half: 0.996, height: 0.921 } },
  front: { z: 1.2, x: 0.858, radius: 0.325, halfWidth: 0.137, rim: 0.196, spokes: 9, letters: true },
  rear: { z: -1.85, x: 0.808, radius: 0.35, halfWidth: 0.187, rim: 0.196, spokes: 9, letters: true },
  rods: [
    // The front wishbones, the push rod and the steering.
    [[0.17, 0.44, 1.5], [0.74, 0.44, 1.22], 0.024, 0.009],
    [[0.22, 0.46, 0.86], [0.74, 0.44, 1.18], 0.024, 0.009],
    [[0.14, 0.15, 1.5], [0.74, 0.19, 1.22], 0.024, 0.009],
    [[0.2, 0.14, 0.82], [0.74, 0.19, 1.18], 0.024, 0.009],
    [[0.19, 0.5, 1.16], [0.72, 0.22, 1.2], 0.015, 0.014],
    [[0.16, 0.36, 1.52], [0.74, 0.35, 1.33], 0.012, 0.009],
    // The rear, and the driveshaft.
    [[0.16, 0.42, -1.5], [0.63, 0.46, -1.83], 0.026, 0.01],
    [[0.09, 0.4, -2.05], [0.63, 0.46, -1.88], 0.026, 0.01],
    [[0.2, 0.17, -1.45], [0.63, 0.2, -1.83], 0.026, 0.01],
    [[0.1, 0.18, -2.08], [0.63, 0.2, -1.88], 0.026, 0.01],
    [[0.14, 0.45, -1.66], [0.62, 0.23, -1.84], 0.015, 0.014],
    [[0.1, 0.31, -1.85], [0.63, 0.35, -1.85], 0.024, 0.024],
  ],
  duct: [0.14, 0.13],
};

/** About 2003 to 2011: the same axles and tyres, a longer pointed nose and a tall air scoop. Measured in Luke's photos like the one before. */
export const LATE_2000S: R500Era = {
  ...EARLY_2000S,
  size: { road: { nose: 2.42, tail: -2.56, half: 0.996, height: 0.99 }, oval: { nose: 2.42, tail: -2.56, half: 0.996, height: 0.99 } },
  front: { ...EARLY_2000S.front, spokes: 7 },
  rear: { ...EARLY_2000S.rear, spokes: 7 },
  rods: [
    [[0.17, 0.385, 1.48], [0.74, 0.44, 1.22], 0.026, 0.01],
    [[0.2, 0.41, 0.82], [0.74, 0.44, 1.18], 0.026, 0.01],
    [[0.15, 0.16, 1.48], [0.74, 0.19, 1.22], 0.026, 0.01],
    [[0.22, 0.15, 0.8], [0.74, 0.19, 1.18], 0.026, 0.01],
    [[0.165, 0.43, 1.12], [0.72, 0.22, 1.2], 0.015, 0.014],
    [[0.17, 0.31, 1.5], [0.74, 0.35, 1.33], 0.012, 0.009],
    ...EARLY_2000S.rods.slice(6),
  ],
};

/** About 2012 to 2014: covered in beside and behind the rear wheels, with a wide low nose. Measured in Luke's photos like the two before. */
export const EARLY_2010S: R500Era = {
  ...EARLY_2000S,
  size: { road: { nose: 2.47, tail: -2.57, half: 0.996, height: 1.055 }, oval: { nose: 2.47, tail: -2.5, half: 0.996, height: 1.055 } },
  front: { ...EARLY_2000S.front, spokes: 10 },
  rear: { ...EARLY_2000S.rear, spokes: 10 },
  rods: [
    [[0.17, 0.42, 1.5], [0.74, 0.44, 1.22], 0.028, 0.01],
    [[0.2, 0.44, 0.84], [0.74, 0.44, 1.18], 0.028, 0.01],
    [[0.15, 0.17, 1.5], [0.74, 0.19, 1.22], 0.028, 0.01],
    [[0.18, 0.16, 0.82], [0.74, 0.19, 1.18], 0.028, 0.01],
    [[0.17, 0.46, 1.14], [0.72, 0.22, 1.2], 0.015, 0.014],
    [[0.16, 0.33, 1.52], [0.74, 0.35, 1.33], 0.012, 0.009],
    ...EARLY_2000S.rods.slice(6),
  ],
};

/** About 2015 to 2017: the same car made boxy, with large flat panels ahead of and behind the rear wheels. Measured in Luke's photos. */
export const LATE_2010S: R500Era = {
  ...EARLY_2010S,
  size: { road: { nose: 2.47, tail: -2.6, half: 0.996, height: 1.06 }, oval: { nose: 2.47, tail: -2.57, half: 0.996, height: 1.06 } },
  front: { ...EARLY_2000S.front, spokes: 8 },
  rear: { ...EARLY_2000S.rear, spokes: 8 },
};

/** About 2020 to 2024: a tall clear screen round the cockpit, and nothing behind the rear wheels any more. Measured in Luke's photos. */
export const EARLY_2020S: R500Era = {
  ...EARLY_2010S,
  size: { road: { nose: 2.4, tail: -2.6, half: 0.996, height: 1.12 }, oval: { nose: 2.4, tail: -2.6, half: 0.996, height: 1.12 } },
  front: { ...EARLY_2000S.front, spokes: 6 },
  rear: { ...EARLY_2000S.rear, spokes: 6 },
};

/** About 2028: a broad flat nose held high, a thin open roll hoop, and sidepods cut away far below. Measured in Luke's photos. */
export const LATE_2020S: R500Era = {
  ...EARLY_2010S,
  size: { road: { nose: 2.5, tail: -2.597, half: 0.996, height: 1.105 }, oval: { nose: 2.5, tail: -2.543, half: 0.996, height: 1.105 } },
  front: { ...EARLY_2000S.front, spokes: 10 },
  rear: { ...EARLY_2000S.rear, spokes: 10 },
};
