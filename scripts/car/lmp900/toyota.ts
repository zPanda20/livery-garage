import { mix, type Detail, type Mesh, type Node, type P, type Pt } from '../mesh';
import { Body, type BodySpec } from './body';
import { assemble, underside } from './chassis';
import { disc, hump, mirrors, tube } from './parts';

/**
 * The Toyota GT-One of 1998, a closed car: a wedge of a nose that is painted down to the ground, a ridge that widens into a
 * bubble of a cabin with an air scoop on its roof, hollow flanks, and a low flat tail between two plates that carry the wing.
 */
const SPEC: BodySpec = {
  lines: {
    side: [[2.325, 0.95], [2.1, 0.97], [1.72, 0.985], [1.0, 0.985], [0.6, 0.965], [-0.6, 0.965], [-1.0, 0.985], [-1.75, 0.985], [-2.31, 0.955]],
    crestX: [[2.325, 0.86], [2.0, 0.83], [1.5, 0.81], [1.0, 0.82], [0.4, 0.84], [-0.6, 0.83], [-1.1, 0.8], [-1.8, 0.79], [-2.31, 0.82]],
    crestY: [[2.325, 0.165], [2.15, 0.33], [1.95, 0.505], [1.72, 0.66], [1.5, 0.75], [1.28, 0.785], [1.05, 0.765], [0.8, 0.7], [0.45, 0.645], [-0.3, 0.635], [-0.65, 0.68], [-0.95, 0.775], [-1.25, 0.825], [-1.5, 0.815], [-1.75, 0.745], [-2.0, 0.62], [-2.31, 0.475]],
    wingX: [[2.325, 0.7], [1.95, 0.67], [1.7, 0.645], [1.0, 0.65], [0.4, 0.68], [-0.6, 0.66], [-1.0, 0.635], [-1.75, 0.635], [-2.31, 0.66]],
    footX: [[2.325, 0.685], [1.95, 0.62], [1.7, 0.6], [1.0, 0.6], [0.4, 0.62], [-0.6, 0.6], [-1.2, 0.56], [-1.75, 0.55], [-2.31, 0.6]],
    valley: [[2.325, 0.145], [2.0, 0.25], [1.7, 0.345], [1.4, 0.435], [0.99, 0.5], [0.93, 0.645], [0.4, 0.625], [-0.4, 0.61], [-0.9, 0.61], [-1.4, 0.585], [-1.9, 0.52], [-2.31, 0.46]],
    baseX: [[2.325, 0.12], [2.0, 0.14], [1.7, 0.19], [1.4, 0.29], [1.1, 0.43], [0.9, 0.5], [0.5, 0.545], [0.0, 0.53], [-0.6, 0.47], [-1.2, 0.42], [-1.8, 0.4], [-2.31, 0.4]],
    bodyX: [[2.325, 0.105], [2.0, 0.115], [1.7, 0.155], [1.4, 0.25], [1.1, 0.4], [0.9, 0.475], [0.5, 0.52], [0.0, 0.5], [-0.6, 0.42], [-1.2, 0.34], [-1.8, 0.3], [-2.31, 0.3]],
    bodyY: [[2.325, 0.175], [2.0, 0.31], [1.7, 0.42], [1.4, 0.515], [1.1, 0.61], [0.9, 0.665], [0.5, 0.7], [0.0, 0.7], [-0.6, 0.665], [-1.2, 0.62], [-1.8, 0.54], [-2.31, 0.466]],
    middle: [[2.325, 0.2], [2.0, 0.345], [1.7, 0.465], [1.4, 0.57], [1.2, 0.635], [1.0, 0.765], [0.75, 0.925], [0.5, 1.02], [0.25, 1.05], [0.0, 1.035], [-0.35, 0.96], [-0.8, 0.815], [-1.3, 0.67], [-1.8, 0.565], [-2.31, 0.475]],
  },
  at: [2.325, 2.24, 2.12, 1.98, 1.84, 1.735, 0.99, 0.93, 0.8, 0.62, 0.45, 0.28, 0.1, -0.12, -0.35, -0.55, -0.72, -0.88, -0.98, -1.76, -1.9, -2.08, -2.31],
  keep: [2.325, 2.05, 1.74, 0.99, 0.93, 0.6, 0.25, -0.25, -0.7, -1.9, -2.31],
  sweep: [[0, 0], [0.12, 0.005], [0.7, 0.05], [0.86, 0.09], [0.95, 0.16]],
  mat: (part, z) => (part === 'valley' && z < 0.99 && z > 0.93 ? 'Dark' : undefined),
};

/** Black blades across an opening in the top of a rear wing, one behind the other. */
function gills(m: Mesh, b: Body, [x0, x1]: Pt, [z0, z1]: Pt, count: number) {
  for (let i = 0; i < count; i++) {
    const [front, back] = [(i + 0.15) / count, (i + 0.95) / count].map((t) => z0 + (z1 - z0) * t);
    const at = (x: number, z: number, up: number): P => [x, b.height(x, z) + up, z];
    const mid = mix([x0, 0, 0], [x1, 0, 0], 0.5)[0];
    for (const [xa, xb] of [[x0, mid], [mid, x1]]) {
      const top = [at(xa, front, 0.022), at(xb, front, 0.022), at(xb, back, -0.02), at(xa, back, -0.02)];
      m.face('Trim', top, { dir: [0, 1, 0] });
      m.face('Trim', [top[0], top[1], at(xb, front, -0.02), at(xa, front, -0.02)], { dir: [0, 0, 1] });
    }
  }
}

export function toyota(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  const nose = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 && p[0] > 0.6 };
  // The cabin: a windscreen that wraps far round the bubble, and a side window that rises to the pillar behind the door.
  const cabin = (p: P) => p[1] > 0.655 && p[0] < 0.56 && p[2] < 1.25 && p[2] > -0.5;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.01, shape: [[0, 1.18], [0.2, 1.13], [0.34, 1.01], [0.45, 0.82], [0.47, 0.64], [0.37, 0.54], [0.2, 0.51], [0, 0.51]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.01, shape: [[0.62, 0.71], [0.5, 0.85], [0.33, 0.95], [0.1, 0.945], [-0.02, 0.71]], zone: cabin });
  // The round hole behind the door.
  if (near) m.sticker({ axis: 0, mat: 'Dark', depth: 0.004, shape: disc(-0.17, 0.79, 0.042, 8), zone: cabin });

  // Two big lamps above two small ones, under one clear cover, and a brake duct below.
  b.cut({ ...nose, mat: 'Dark', depth: 0.02, shape: [[0.735, 0.395], [0.9, 0.38], [0.945, 0.47], [0.925, 0.58], [0.86, 0.655], [0.735, 0.66], [0.7, 0.53]] });
  for (const [x, y, r] of [[0.772, 0.575, 0.045], [0.874, 0.555, 0.045], [0.775, 0.462, 0.034], [0.868, 0.448, 0.034]]) {
    if (near) m.sticker({ ...nose, on: ['Dark'], mat: 'Steel', depth: 0.006, shape: disc(x, y, r) });
    m.sticker({ ...nose, on: ['Dark'], mat: 'Headlight', depth: 0.013, shape: disc(x, y, r * 0.74, near ? 8 : 4) });
  }
  b.cut({ ...nose, mat: 'Dark', wall: 'Dark', depth: 0.07, shape: [[0.725, 0.235], [0.85, 0.22], [0.865, 0.33], [0.735, 0.35]] });

  // The inner side of each front wing is open: the tyre stands in the hole.
  b.cut({ axis: 0, from: -1, mat: 'Dark', wall: 'Dark', depth: 0.09, shape: [[1.67, 0.44], [1.63, 0.53], [1.52, 0.64], [1.37, 0.69], [1.2, 0.68], [1.08, 0.6], [1.04, 0.52]], zone: (p) => p[0] > 0.59 && p[0] < 0.66 && p[2] > 1.02 && p[2] < 1.7 });

  // The hollow flank with the radiator at its back end, in front of the panel for the number.
  const flank = (p: P) => p[0] > 0.9;
  b.cut({ axis: 0, mat: 'Trim', wall: 'Dark', depth: 0.17, shape: [[0.72, 0.1], [0.72, 0.51], [-0.16, 0.51], [-0.24, 0.1]], zone: flank });
  b.cut({ axis: 0, mat: 'Dark', wall: 'Trim', depth: 0.09, shape: [[-0.27, 0.1], [-0.19, 0.51], [-0.38, 0.51], [-0.43, 0.1]], zone: flank });

  b.louvres([0.7, 0.93], [0.98, 0.82], 3);
  // The gills in front of the rear wheels.
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.05, shape: [[0.68, -0.78], [0.93, -0.78], [0.93, -1.14], [0.68, -1.14]], zone: (p) => p[1] > 0.6 && p[0] > 0.63 });
  if (near) gills(m, b, [0.683, 0.927], [-0.79, -1.13], 4);

  // Three round lights on each side, in the black band under the sharp edge of the tail.
  const rear = { axis: 2 as const, from: -1 as const, zone: (p: P) => p[2] < -2.1 };
  for (const x of [0.62, 0.735, 0.85]) m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.03, shape: disc(x, 0.365, 0.037, near ? 10 : 4) });

  // The plates at the tail carry the wing. They are black on the inside.
  const plate: Pt[] = [[-1.86, 1.07], [-2.325, 1.075], [-2.325, 0.28], [-2.1, 0.28], [-2.02, 0.55], [-1.89, 0.72]];
  underside(m, detail, {
    splitter: [[0, 2.29], [0.7, 2.25], [0.86, 2.2], [0.94, 2.1]],
    plate,
    pylon: { x: 0.934, shape: plate.map(([z, y]): Pt => [z * 0.998, y - 0.004]) },
  });

  // Outside they are part of the flank, so they have its colour. Only the blade has the second one.
  for (const t of m.tris) if (t.mat === 'Paint2' && t.p.every(([x]) => x > 0.954)) t.mat = 'Paint';

  const whole = m.mirrored();
  // The air scoop on the roof, as wide as a letterbox.
  hump(whole, detail, [
    { z: 0.6, x: 0, foot: 0.25, shoulder: 0.215, base: 0.985, top: 1.075 },
    { z: 0.45, x: 0, foot: 0.25, shoulder: 0.21, base: 0.985, top: 1.088 },
    { z: 0.25, x: 0, foot: 0.22, shoulder: 0.17, base: 1.0, top: 1.082 },
    { z: -0.1, x: 0, foot: 0.15, shoulder: 0.1, base: 0.98, top: 1.025 },
  ]);
  if (near) {
    mirrors(whole, [0.7, 0.9, 0.92], [0.735, 0.72, 0.94]);
    // One wiper, and an aerial behind the scoop.
    const on = (z: number, up: number): P => [0.02, b.height(0, z) + up, z];
    whole.hexa('Trim', [on(1.15, 0), on(1.15, 0.014), on(1.125, 0.014), on(1.125, 0), on(0.7, 0), on(0.7, 0.014), on(0.68, 0.014), on(0.68, 0)].map(([x, y, z], i): P => [x + (i % 4 < 2 ? 0 : 0.012), y, z]));
    tube(whole, 'Trim', [[0, 0.96, -0.3], [0, 1.085, -0.35]], [0.008, 0.012]);
  }
  return assemble(whole, detail, 'dark');
}
