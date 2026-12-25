import type { Detail, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from './body';
import { assemble, driver, underside } from './chassis';
import { cockpit, disc, hoop, hump, mirrors, pipes, scoop, screen } from './parts';

/**
 * The BMW V12 LMR of 1999: a nose that starts as narrow as its two kidneys and widens to the whole cockpit, a hollow with an
 * air duct on either side of it, round wings with wide twin lamps, and a hoop to the right of the middle with a long, smooth dome behind it.
 */
const SPEC: BodySpec = {
  round: 0.1,
  lines: {
    side: [[2.28, 0.9], [1.95, 0.965], [1.72, 0.985], [1.0, 0.985], [0.6, 0.97], [-0.8, 0.97], [-1.0, 0.985], [-1.6, 0.985], [-2.1, 0.955]],
    crestX: [[2.28, 0.74], [1.72, 0.79], [1.0, 0.78], [0.5, 0.82], [-0.5, 0.82], [-1.0, 0.8], [-2.1, 0.8]],
    crestY: [[2.28, 0.24], [2.23, 0.34], [2.12, 0.46], [1.98, 0.57], [1.8, 0.675], [1.6, 0.748], [1.4, 0.775], [1.2, 0.765], [0.9, 0.71], [0.6, 0.665], [0.3, 0.655], [-0.5, 0.655], [-0.8, 0.7], [-1.05, 0.79], [-1.3, 0.835], [-1.5, 0.82], [-1.7, 0.755], [-2.1, 0.55]],
    wingX: [[2.28, 0.58], [1.72, 0.62], [1.0, 0.62], [0.5, 0.66], [-0.5, 0.68], [-1.0, 0.632], [-1.75, 0.632], [-2.1, 0.64]],
    footX: [[2.28, 0.5], [1.72, 0.55], [1.2, 0.55], [1.0, 0.57], [0.5, 0.58], [-0.5, 0.6], [-1.0, 0.56], [-1.75, 0.53], [-2.1, 0.53]],
    valley: [[2.28, 0.165], [2.2, 0.225], [2.1, 0.275], [1.8, 0.395], [1.45, 0.52], [1.2, 0.58], [1.123, 0.59], [1.067, 0.685], [0.8, 0.67], [0.6, 0.66], [-0.6, 0.65], [-1.2, 0.625], [-1.6, 0.57], [-2.1, 0.49]],
    baseX: [[2.28, 0.21], [2.0, 0.29], [1.6, 0.375], [1.1, 0.45], [0.7, 0.48], [-0.5, 0.47], [-2.1, 0.4]],
    bodyX: [[2.28, 0.17], [2.0, 0.215], [1.6, 0.29], [1.1, 0.375], [0.7, 0.42], [0, 0.42], [-2.1, 0.3]],
    bodyY: [[2.28, 0.175], [2.235, 0.25], [2.1, 0.305], [1.8, 0.412], [1.45, 0.54], [1.1, 0.655], [0.75, 0.7], [0.1, 0.68], [-0.6, 0.66], [-1.2, 0.635], [-1.6, 0.58], [-2.1, 0.5]],
    middle: [[2.28, 0.19], [2.235, 0.265], [2.1, 0.317], [1.8, 0.421], [1.45, 0.548], [1.1, 0.663], [0.8, 0.708], [0.6, 0.708], [0.1, 0.69], [-0.6, 0.665], [-1.2, 0.64], [-1.6, 0.585], [-2.1, 0.505]],
  },
  at: [2.28, 2.245, 2.18, 2.09, 1.97, 1.745, 1.0, 0.8, 0.6, 0, -0.65, -0.82, -0.97, -1.77, -1.94, -2.1],
  keep: [2.28, 2.22, 2.05, 1.85, 0.8, -0.5, -0.8, -1.9, -2.1],
  sweep: [[0, 0], [0.25, 0.01], [0.55, 0.05], [0.75, 0.13], [0.9, 0.27], [1, 0.36]],
  tailSweep: [[0, 0.1], [0.45, 0.08], [0.62, 0], [1, 0]],
  hem: [[2.3, 0.075], [-1.2, 0.075], [-1.7, 0.33], [-2.1, 0.4]],
  // The ducts: the step at the end of each hollow.
  mat: (part, z) => (part === 'valley' && z < 1.12 && z > 1.06 ? 'Dark' : undefined),
};

export function bmw(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  const nose = { axis: 2 as const, zone: (p: P) => p[2] > 1.7 };
  // The kidneys: two tall openings with a metal edge and upright bars. On either side a long slot under the nose.
  const kidney = (g: number): Pt[] => [[0.05 + g, 0.1 + g], [0.105 - g, 0.1 + g], [0.13 - g, 0.125 + g], [0.142 - g, 0.21], [0.128 - g, 0.28 - g], [0.1 - g, 0.298 - g], [0.045 + g, 0.298 - g], [0.018 + g, 0.28 - g], [0.012 + g, 0.21], [0.02 + g, 0.125 + g]];
  if (near) m.sticker({ ...nose, mat: 'Rim', depth: 0.008, shape: kidney(0) });
  b.cut({ ...nose, on: ['Rim', 'Paint'], mat: 'Dark', depth: 0.03, shape: kidney(near ? 0.011 : 0) });
  if (near) for (const x of [0.045, 0.066, 0.088, 0.109]) m.sticker({ ...nose, on: ['Dark'], mat: 'Trim', depth: 0.012, shape: [[x - 0.004, 0.112], [x + 0.004, 0.112], [x + 0.004, 0.286], [x - 0.004, 0.286]] });
  b.cut({ ...nose, on: ['Paint'], mat: 'Dark', depth: 0.06, shape: [[0.22, 0.075], [0.74, 0.075], [0.66, 0.138], [0.28, 0.138]] });
  // Wide lamps behind a clear cover that follows the corner: two round ones side by side, and an amber light between them.
  b.cut({ ...nose, mat: 'Dark', depth: 0.03, shape: [[0.7, 0.35], [0.93, 0.335], [0.965, 0.38], [0.965, 0.47], [0.93, 0.505], [0.76, 0.515], [0.69, 0.49], [0.665, 0.42]] });
  for (const [x, y, r] of [[0.745, 0.437, 0.056], [0.885, 0.425, 0.06]]) {
    if (near) m.sticker({ ...nose, on: ['Dark'], mat: 'Steel', depth: 0.008, shape: disc(x, y, r) });
    m.sticker({ ...nose, on: ['Dark'], mat: 'Headlight', depth: 0.016, shape: disc(x, y, r * 0.74, near ? 10 : 6) });
  }
  // Two long slots across the top of each rear wing.
  if (near) for (const z of [-1.5, -1.56]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [[0.67, z - 0.012], [0.93, z - 0.012], [0.93, z + 0.012], [0.67, z + 0.012]], zone: (p) => p[1] > 0.6 });
  // The side is cut away low behind the front wheel, and has two wedge-shaped inlets in front of the rear one.
  const flank = { axis: 0 as const, zone: (p: P) => p[0] > 0.9 };
  b.cut({ ...flank, mat: 'Dark', wall: 'Dark', depth: 0.08, shape: [[0.86, 0.08], [0.86, 0.33], [0.5, 0.33], [0.24, 0.25], [0.06, 0.13], [0.02, 0.08]] });
  if (near) for (const y of [0.24, 0.47]) b.cut({ ...flank, mat: 'Dark', depth: 0.03, shape: [[-0.76, y - 0.045], [-0.76, y + 0.045], [-0.7, y + 0.04], [-0.52, y + 0.004], [-0.52, y - 0.004], [-0.7, y - 0.04]] });
  b.flanks({ lines: [[[0.86, 0.34], [-0.95, 0.34]], [[0.72, 0.34], [0.72, 0.6]], [[-0.3, 0.08], [-0.3, 0.57]]] });
  // At the back each wing ends in a painted corner with a wide lamp that wraps round it; between them a black edge.
  const end = (x: number, y: number): P => [x, y, -2.103];
  m.face('Paint', [end(0.62, 0.34), end(0.953, 0.34), end(0.953, 0.45), end(0.8, 0.53), end(0.62, 0.5)], { dir: [0, 0, -1] });
  m.face('Paint', [end(0.62, 0.34), end(0.62, 0.5), [0.62, 0.5, -1.98], [0.62, 0.34, -1.98]], { dir: [-1, 0, 0] });
  m.sticker({ axis: 2, from: -1, mat: 'Taillight', depth: 0.008, shape: [[0.73, 0.385], [0.95, 0.375], [0.95, 0.455], [0.88, 0.49], [0.75, 0.49], [0.7, 0.44]], zone: (p) => p[2] < -2.09 });
  if (near) m.sticker({ axis: 0, mat: 'Taillight', depth: 0.006, shape: [[-1.97, 0.44], [-2.1, 0.375], [-2.1, 0.455], [-2.0, 0.47]], zone: (p) => p[0] > 0.9 });
  m.face('Trim', [[0, 0.51, -2.1], [0.45, 0.503, -2.02], [0.6, 0.495, -2.1], [0.6, 0.485, -2.13], [0.45, 0.493, -2.055], [0, 0.5, -2.035]], { dir: [0, 1, -0.1] });
  // The body is shorter than the floor: a black shelf closes the gap to the diffuser.
  const shelf = near ? -2.06 : -2.3;
  m.face('Trim', [[0, 0.32, -1.9], [0.9, 0.32, -1.9], [0.9, 0.32, shelf], [0, 0.32, shelf]], { dir: [0, 1, 0] });
  underside(m, detail, {
    splitter: [[0, 2.325], [0.5, 2.3], [0.72, 2.22], [0.88, 2.07], [0.97, 1.88]],
    plate: [[-1.95, 1.02], [-2.325, 1.09], [-2.325, 0.86], [-2.22, 0.74], [-2.05, 0.8]],
    plateMat: 'Trim',
    pylon: { x: 0.67, shape: [[-1.98, 0.46], [-2.1, 0.33], [-2.22, 0.33], [-2.27, 0.62], [-2.27, 1.01], [-2.05, 0.99]] },
  });

  const whole = m.mirrored();
  const [x, z] = [-0.16, 0.3];
  const open: Pt[] = [[0.36, 0.72], [0.4, 0.6], [0.4, 0.06], [0.36, 0.02], [-0.36, 0.02], [-0.4, 0.06], [-0.4, 0.6], [-0.36, 0.72]];
  cockpit(whole, detail, open, (p) => p[1] > 0.55 && Math.abs(p[0]) < 0.46);
  // The hoop, a padded headrest in it, and the dome that runs out between the rear wheels.
  hoop(whole, detail, { x, z: 0.02, half: 0.15, base: 0.66, top: 1.085, w: 0.04, d: 0.13, mat: 'Paint' });
  hump(whole, detail, [
    { z: -0.1, x, foot: 0.3, shoulder: 0.13, base: 0.61, top: 1.05 },
    { z: -0.32, x, foot: 0.34, shoulder: 0.2, base: 0.61, top: 0.945 },
    { z: -0.65, x: x * 0.95, foot: 0.35, shoulder: 0.23, base: 0.6, top: 0.91 },
    { z: -0.95, x: x * 0.85, foot: 0.33, shoulder: 0.21, base: 0.59, top: 0.86 },
    { z: -1.25, x: x * 0.7, foot: 0.27, shoulder: 0.17, base: 0.57, top: 0.765 },
    { z: -1.6, x: x * 0.5, foot: 0.13, shoulder: 0.08, base: 0.54, top: 0.6 },
  ]);
  driver(whole, detail, { x, y: 0.85, z });
  // The intake stands on the right of the cockpit, and one more lamp sits in the nose in front of the driver.
  scoop(whole, { x: 0.7, z: 0.42, y: 0.65, w: 0.085, h: 0.1, length: 0.42, sides: [-1] });
  const lamp = { axis: 1 as const, zone: (p: P) => p[1] > 0.5 && Math.abs(p[0]) < 0.4 };
  whole.sticker({ ...lamp, mat: 'Dark', depth: 0.003, shape: disc(x, 1.12, 0.14, 10, 0.45) });
  whole.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.006, shape: disc(x, 1.13, 0.052, near ? 8 : 5) });
  if (near) {
    const at = (px: number, pz: number): P => [px, b.height(px, pz) - 0.01, pz];
    screen(whole, [at(0.41, 0.5), at(0.41, 0.62), at(0.34, 0.74), at(0, 0.77), at(-0.34, 0.74), at(-0.41, 0.62), at(-0.41, 0.5)], 0.045);
    mirrors(whole, [0.43, 0.95, 0.62], [0.43, 0.68, 0.62]);
    pipes(whole, detail, [[0.3, 0.38, -2.1], [0.41, 0.38, -2.1], [-0.3, 0.38, -2.1], [-0.41, 0.38, -2.1]], 0.036);
  }
  return assemble(whole, detail, 'dark');
}
