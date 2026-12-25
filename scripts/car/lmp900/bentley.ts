import type { Detail, Node, P } from '../mesh';
import { Body, type BodySpec } from './body';
import { assemble, underside } from './chassis';
import { disc, mirrors, pipes, scoop } from './parts';

/**
 * The Bentley Speed 8 of 2003, a closed car: a teardrop cabin, wings that stand apart from a needle of a nose, and between them
 * a big black splitter that runs back under the bodywork.
 */
const SPEC: BodySpec = {
  lines: {
    side: [[2.12, 0.92], [1.95, 0.965], [1.72, 0.985], [1.0, 0.985], [0.6, 0.95], [-0.6, 0.955], [-1.0, 0.985], [-1.75, 0.985], [-2.28, 0.95]],
    crestX: [[2.12, 0.79], [1.0, 0.81], [0.3, 0.79], [-0.7, 0.8], [-2.28, 0.78]],
    crestY: [[2.12, 0.2], [2.04, 0.38], [1.9, 0.55], [1.7, 0.69], [1.5, 0.752], [1.33, 0.765], [1.0, 0.71], [0.7, 0.615], [0.3, 0.565], [-0.4, 0.58], [-0.75, 0.665], [-1.05, 0.79], [-1.37, 0.83], [-1.62, 0.81], [-1.95, 0.71], [-2.28, 0.57]],
    wingX: [[2.12, 0.67], [1.7, 0.632], [1.0, 0.635], [0.3, 0.63], [-1.0, 0.632], [-1.75, 0.632], [-2.28, 0.63]],
    footX: [[2.12, 0.64], [1.7, 0.59], [1.0, 0.58], [0.3, 0.55], [-1.0, 0.54], [-1.75, 0.52], [-2.28, 0.48]],
    valley: [[2.12, 0.085], [1.8, 0.09], [1.55, 0.1], [1.455, 0.4], [1.1, 0.43], [0.8, 0.44], [0.76, 0.56], [0.3, 0.55], [-0.4, 0.56], [-0.9, 0.595], [-1.5, 0.585], [-2.28, 0.525]],
    baseX: [[2.12, 0.13], [1.8, 0.2], [1.46, 0.28], [1.0, 0.39], [0.6, 0.46], [0.1, 0.5], [-0.5, 0.48], [-1.2, 0.36], [-2.28, 0.22]],
    bodyX: [[2.12, 0.125], [1.8, 0.21], [1.46, 0.3], [1.0, 0.4], [0.6, 0.47], [0.1, 0.5], [-0.5, 0.46], [-1.2, 0.31], [-2.28, 0.14]],
    bodyY: [[2.12, 0.14], [1.8, 0.31], [1.46, 0.45], [1.1, 0.565], [0.8, 0.62], [0.3, 0.65], [-0.5, 0.65], [-1.2, 0.61], [-2.28, 0.535]],
    middle: [[2.12, 0.2], [2.0, 0.31], [1.7, 0.45], [1.4, 0.56], [1.1, 0.645], [0.95, 0.69], [0.7, 0.835], [0.45, 0.965], [0.2, 1.03], [-0.1, 1.045], [-0.5, 1.0], [-0.9, 0.9], [-1.4, 0.745], [-1.8, 0.64], [-2.28, 0.56]],
  },
  at: [2.12, 2.07, 1.99, 1.88, 1.745, 0.95, 0.8, 0.76, 0.6, 0.45, 0.3, 0.12, -0.1, -0.35, -0.6, -0.8, -0.95, -1.77, -1.95, -2.12, -2.28],
  keep: [2.12, 1.95, 1.75, 0.95, 0.8, 0.76, 0.45, 0.1, -0.4, -0.85, -1.9, -2.28],
  sweep: [[0, -0.05], [0.12, -0.02], [0.6, 0.03], [0.8, 0.02], [0.95, 0.12]],
  mat: (part, z) => (part !== 'valley' ? undefined : z > 1.54 ? 'Trim' : z > 1.47 ? 'Dark' : z < 0.8 && z > 0.76 ? 'Dark' : undefined),
};

export function bentley(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  const nose = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 && p[0] > 0.6 };
  // The windscreen wraps round the front of the teardrop; the side windows follow it, with a pillar between them.
  const cabin = (p: P) => p[1] > 0.66 && p[0] < 0.52 && p[2] < 1.02 && p[2] > -0.9;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.01, shape: [[0, 0.94], [0.2, 0.9], [0.34, 0.76], [0.445, 0.5], [0.425, 0.3], [0.3, 0.29], [0.15, 0.31], [0, 0.315]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.01, shape: [[0.24, 0.705], [0.22, 0.93], [-0.05, 0.955], [-0.3, 0.9], [-0.36, 0.72]], zone: cabin });

  // Upright oval lamps under one clear cover.
  b.cut({ ...nose, mat: 'Dark', depth: 0.025, shape: [[0.76, 0.19], [0.88, 0.19], [0.925, 0.3], [0.92, 0.48], [0.865, 0.62], [0.77, 0.635], [0.705, 0.52], [0.69, 0.32]] });
  for (const [x, y, r] of [[0.8, 0.515, 0.06], [0.815, 0.35, 0.072]]) {
    if (near) m.sticker({ ...nose, on: ['Dark'], mat: 'Steel', depth: 0.008, shape: disc(x, y, r) });
    m.sticker({ ...nose, on: ['Dark'], mat: 'Headlight', depth: 0.016, shape: disc(x, y, r * 0.74, near ? 10 : 6) });
  }
  b.louvres([0.69, 0.92], [1.6, 1.1], 7);
  b.louvres([0.69, 0.9], [-1.2, -1.6], 5);
  b.flanks({ gap: [[0.995, 0.1], [0.82, 0.1], [0.8, 0.32], [0.86, 0.5], [0.985, 0.5]], lines: [[[0.4, 0.08], [0.4, 0.52]], [[-0.62, 0.08], [-0.62, 0.57]]] });
  // Two openings in the splitter beside the nose.
  m.sticker({ axis: 1, on: ['Trim'], mat: 'Dark', depth: 0.004, shape: [[0.32, 1.94], [0.47, 1.94], [0.43, 1.7], [0.36, 1.7]], zone: (p) => p[1] < 0.2 && p[1] > 0.075 });
  const rear = { axis: 2 as const, from: -1 as const, zone: (p: P) => p[2] < -2.1 };
  // Two round lights on each side, and a blade between them and the pipes.
  for (const x of [0.67, 0.81]) m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.03, shape: disc(x, 0.405, 0.048, near ? 10 : 4) });
  if (near) m.plate('Trim', [[0.42, 0.3, -2.2], [0.42, 0.3, -2.3], [0.42, 0.47, -2.28], [0.42, 0.47, -2.2]], [0.014, 0, 0]);
  underside(m, detail, {
    splitter: [[0, 2.325], [0.9, 2.325], [0.98, 2.27], [0.985, 1.95]],
    plateMat: 'Trim',
    plate: [[-1.9, 1.075], [-2.325, 1.09], [-2.325, 0.34], [-2.05, 0.34], [-2.05, 0.62], [-2.12, 0.86], [-1.9, 0.92]],
    pylon: { x: 0.42, shape: [[-1.75, 0.58], [-2.1, 0.55], [-2.22, 1.0], [-2.0, 0.985]] },
  });

  const whole = m.mirrored();
  // An intake in the wing in front of each rear wheel.
  scoop(whole, { x: 0.71, z: -0.66, y: 0.655, w: 0.085, h: 0.18, length: 0.5 });
  if (near) {
    mirrors(whole, [0.68, 0.84, 0.72], [0.72, 0.6, 0.76]);
    pipes(whole, detail, [[0.15, 0.4, -2.3], [-0.15, 0.4, -2.3]]);
    const on = (z: number, up: number): P => [0.02, b.height(0, z) + up, z];
    whole.hexa('Trim', [on(0.93, 0), on(0.93, 0.014), on(0.905, 0.014), on(0.905, 0), on(0.5, 0), on(0.5, 0.014), on(0.48, 0.014), on(0.48, 0)].map(([x, y, z], i): P => [x + (i % 4 < 2 ? 0 : 0.012), y, z]));
  }
  return assemble(whole, detail, 'dark');
}
