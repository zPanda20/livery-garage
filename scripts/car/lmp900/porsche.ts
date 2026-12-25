import { stroke } from '../class1/views';
import type { Detail, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from './body';
import { assemble, driver, underside } from './chassis';
import { cockpit, disc, hump, mirrors, pipes, screen, tube } from './parts';

/**
 * The Porsche LMP2000 of 1999: a nose like a flat shovel that runs on under the wings, with two lamps behind a big clear
 * cover above a hole in each, sides that dip between the wheels, and one tall headrest on a broad engine cover.
 */
const SPEC: BodySpec = {
  round: 0.055,
  lines: {
    side: [[2.24, 0.93], [1.95, 0.97], [1.72, 0.985], [1.0, 0.985], [0.7, 0.97], [-0.7, 0.965], [-1.0, 0.985], [-1.75, 0.985], [-2.28, 0.95]],
    crestX: [[2.24, 0.83], [1.72, 0.81], [1.0, 0.81], [0.4, 0.83], [-0.5, 0.83], [-1.1, 0.8], [-2.28, 0.8]],
    crestY: [[2.24, 0.15], [2.12, 0.185], [2.04, 0.235], [1.96, 0.36], [1.86, 0.505], [1.72, 0.64], [1.55, 0.725], [1.32, 0.765], [1.05, 0.74], [0.75, 0.665], [0.35, 0.595], [-0.2, 0.555], [-0.6, 0.565], [-0.85, 0.66], [-1.08, 0.775], [-1.37, 0.815], [-1.6, 0.795], [-1.9, 0.69], [-2.28, 0.53]],
    wingX: [[2.24, 0.62], [1.72, 0.64], [1.0, 0.65], [0.4, 0.64], [-0.5, 0.65], [-1.1, 0.632], [-2.28, 0.63]],
    footX: [[2.24, 0.57], [1.72, 0.53], [1.2, 0.54], [0.4, 0.56], [-0.5, 0.56], [-1.1, 0.55], [-2.28, 0.55]],
    valley: [[2.24, 0.14], [1.9, 0.235], [1.5, 0.335], [1.1, 0.4], [0.97, 0.405], [0.93, 0.6], [0.5, 0.595], [-0.2, 0.56], [-0.6, 0.555], [-1.3, 0.56], [-2.28, 0.5]],
    baseX: [[2.24, 0.52], [1.9, 0.5], [1.5, 0.475], [1.0, 0.425], [0.4, 0.47], [-0.3, 0.47], [-1.2, 0.42], [-2.28, 0.34]],
    bodyX: [[2.24, 0.48], [1.9, 0.46], [1.5, 0.43], [1.0, 0.375], [0.4, 0.4], [-0.3, 0.37], [-1.2, 0.31], [-2.28, 0.24]],
    bodyY: [[2.24, 0.143], [1.9, 0.262], [1.5, 0.415], [1.1, 0.565], [0.8, 0.655], [0.4, 0.675], [-0.3, 0.69], [-0.7, 0.695], [-1.3, 0.665], [-1.8, 0.6], [-2.28, 0.52]],
    middle: [[2.24, 0.15], [1.9, 0.29], [1.5, 0.46], [1.1, 0.635], [0.85, 0.725], [0.65, 0.75], [0.0, 0.76], [-0.4, 0.82], [-0.8, 0.825], [-1.3, 0.76], [-1.8, 0.655], [-2.28, 0.55]],
  },
  at: [2.24, 2.17, 2.1, 2.04, 1.98, 1.91, 1.83, 1.745, 0.97, 0.93, 0.8, 0.6, 0.35, 0.05, -0.25, -0.5, -0.7, -0.86, -0.97, -1.77, -1.92, -2.08, -2.28],
  keep: [2.24, 2.05, 1.88, 0.97, 0.93, 0.35, -0.3, -0.7, -0.95, -1.9, -2.28],
  sweep: [[0, 0], [0.5, 0.01], [0.75, 0.04], [0.88, 0.1], [0.95, 0.17]],
  hem: [[2.3, 0.075], [-1.72, 0.075], [-2.28, 0.17]],
  mat: (part, z) => (part === 'valley' && z < 0.97 && z > 0.93 ? 'Dark' : undefined),
};

export function porsche(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  const nose = { axis: 2 as const, zone: (p: P) => p[2] > 1.55 };
  // Two lamps behind a clear cover that is as tall as the wing: the big one inside, the small one higher up outside. A hole under it.
  b.cut({ ...nose, mat: 'Dark', depth: 0.03, shape: [[0.63, 0.37], [0.68, 0.32], [0.89, 0.32], [0.945, 0.36], [0.96, 0.5], [0.945, 0.61], [0.9, 0.66], [0.82, 0.665], [0.73, 0.61], [0.655, 0.49]] });
  for (const [x, y, r] of [[0.745, 0.43, 0.084], [0.873, 0.545, 0.056]]) {
    if (near) m.sticker({ ...nose, on: ['Dark'], mat: 'Steel', depth: 0.01, shape: disc(x, y, r) });
    m.sticker({ ...nose, on: ['Dark'], mat: 'Headlight', depth: 0.02, shape: disc(x, y, r * 0.78, near ? 10 : 6) });
  }
  b.cut({ ...nose, mat: 'Dark', depth: 0.09, shape: [[0.68, 0.215], [0.71, 0.19], [0.88, 0.19], [0.92, 0.215], [0.92, 0.265], [0.88, 0.29], [0.72, 0.29], [0.68, 0.26]] });
  // A low, wide mouth between the floor and the shovel.
  b.cut({ ...nose, mat: 'Dark', depth: 0.05, shape: [[0, 0.08], [0.58, 0.08], [0.55, 0.115], [0, 0.12]] });
  // Shut lines from above: the hatch in the shovel, and where the front bodywork comes off.
  if (near) {
    const line = (p: Pt, q: Pt, zone: (p: P) => boolean) => m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: stroke(p, q, 0.008), zone });
    const shovel = (p: P) => p[2] > 1.2 && p[0] < 0.45;
    line([0.13, 2.17], [0.13, 1.98], shovel);
    line([0, 1.98], [0.134, 1.98], shovel);
    line([0.66, 0.79], [0.97, 0.79], (p) => p[1] > 0.5 && p[0] > 0.6);
    line([0.66, -0.78], [0.97, -0.78], (p) => p[1] > 0.5 && p[0] > 0.6);
  }
  // Behind the front wheel the side is hollow, over a sill that runs out towards the back.
  b.flanks({ gap: [[0.995, 0.1], [0.945, 0.1], [0.92, 0.3], [0.92, 0.54], [0.95, 0.6], [0.985, 0.54]], lines: [[[0.79, 0.08], [0.79, 0.62]], [[-0.78, 0.08], [-0.78, 0.6]]] });
  if (near) b.cut({ axis: 0, mat: 'Paint', wall: 'Paint', depth: 0.1, shape: [[0.75, 0.13], [0.75, 0.37], [0.55, 0.37], [0.2, 0.32], [-0.2, 0.24], [-0.6, 0.155], [-0.6, 0.13]], zone: (p) => p[0] > 0.9 });

  // The tail: each wing ends in a painted box with a tall lamp and a mesh, and a lip runs across the deck.
  const zr = -2.283;
  const box = (x: number, y: number): P => [x, y, zr];
  m.face('Paint', [box(0.62, 0.28), box(0.95, 0.28), box(0.95, 0.475), box(0.9, 0.51), box(0.8, 0.525), box(0.62, 0.51)], { dir: [0, 0, -1] });
  m.face('Paint', [box(0.62, 0.28), box(0.62, 0.51), [0.62, 0.51, -2.2], [0.62, 0.28, -2.2]], { dir: [-1, 0, 0] });
  const rear = { axis: 2 as const, from: -1 as const, zone: (p: P) => p[2] < -2.27 };
  b.cut({ ...rear, mat: 'Dark', depth: 0.04, shape: [[0.65, 0.31], [0.8, 0.31], [0.8, 0.45], [0.65, 0.46]] });
  for (const y of [0.378, 0.448]) m.sticker({ ...rear, mat: 'Taillight', depth: 0.008, shape: disc(0.87, y, 0.03, near ? 10 : 6) });
  underside(m, detail, {
    splitter: [[0, 2.325], [0.6, 2.315], [0.82, 2.27], [0.94, 2.17], [0.985, 2.02]],
    plate: [[-1.95, 1.06], [-2.325, 1.075], [-2.325, 0.93], [-1.95, 0.93]],
    pylon: { x: 0.34, shape: [[-1.62, 0.58], [-1.9, 0.56], [-2.24, 1.0], [-2.02, 0.985]] },
  });

  const whole = m.mirrored();
  const [x, z] = [-0.17, 0.3];
  const open: Pt[] = [[0.26, 0.68], [0.35, 0.55], [0.36, 0.12], [0.31, 0.04], [-0.31, 0.04], [-0.36, 0.12], [-0.35, 0.55], [-0.26, 0.68]];
  cockpit(whole, detail, open, (p) => p[1] > 0.55 && Math.abs(p[0]) < 0.42);
  // The headrest is tall and narrow, and falls in a step to the broad cover over the engine.
  hump(whole, detail, [
    { z: 0.05, x, foot: 0.17, shoulder: 0.105, base: 0.66, top: 1.088 },
    { z: -0.1, x, foot: 0.18, shoulder: 0.105, base: 0.66, top: 1.075 },
    { z: -0.2, x, foot: 0.2, shoulder: 0.11, base: 0.66, top: 1.0 },
    { z: -0.32, x: x * 0.9, foot: 0.23, shoulder: 0.14, base: 0.66, top: 0.935 },
    { z: -0.8, x: x * 0.6, foot: 0.24, shoulder: 0.14, base: 0.66, top: 0.9 },
    { z: -1.3, x: x * 0.3, foot: 0.22, shoulder: 0.12, base: 0.63, top: 0.8 },
    { z: -1.9, x: 0, foot: 0.17, shoulder: 0.09, base: 0.5, top: 0.61 },
  ]);
  driver(whole, detail, { x, y: 0.85, z });
  if (near) {
    const at = (px: number, pz: number): P => [px, b.height(px, pz) - 0.01, pz];
    screen(whole, [at(0.37, 0.3), at(0.36, 0.54), at(0.27, 0.68), at(0, 0.72), at(-0.27, 0.68), at(-0.36, 0.54), at(-0.37, 0.3)], 0.05);
    mirrors(whole, [0.82, 0.86, 0.78], [0.79, 0.67, 0.86]);
    pipes(whole, detail, [[0.2, 0.4, -2.3], [-0.2, 0.4, -2.3]], 0.05);
    tube(whole, 'Trim', [[0, 0.68, 0.96], [0, 0.98, 0.93]], [0.008, 0.008]);
  }
  return assemble(whole, detail, 'silver');
}
