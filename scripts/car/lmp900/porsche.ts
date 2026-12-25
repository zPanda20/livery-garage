import { stroke } from '../class1/views';
import type { Detail, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from './body';
import { assemble, driver, underside } from './chassis';
import { cockpit, disc, hump, mirrors, pipes, tube } from './parts';

/**
 * The Porsche LMP2000 of 1999: a nose like a flat shovel that runs on under the wings, a bump in the middle and a
 * second one in front of the driver, sides that dip between the wheels, and a high spine behind the headrest. The lamps are a
 * 911 GT3 R's.
 */
const SPEC: BodySpec = {
  round: 0.055,
  lines: {
    side: [[2.24, 0.93], [1.95, 0.97], [1.72, 0.985], [1.0, 0.985], [0.7, 0.97], [-0.7, 0.965], [-1.0, 0.985], [-1.75, 0.985], [-2.28, 0.95]],
    crestX: [[2.24, 0.83], [1.72, 0.81], [1.0, 0.81], [0.4, 0.83], [-0.5, 0.83], [-1.1, 0.8], [-2.28, 0.8]],
    crestY: [[2.24, 0.15], [2.12, 0.185], [2.04, 0.235], [1.96, 0.36], [1.86, 0.505], [1.72, 0.64], [1.55, 0.735], [1.32, 0.775], [1.05, 0.75], [0.75, 0.665], [0.35, 0.595], [-0.2, 0.555], [-0.6, 0.565], [-0.85, 0.67], [-1.08, 0.785], [-1.37, 0.82], [-1.7, 0.8], [-1.8, 0.765], [-1.88, 0.62], [-1.96, 0.485], [-2.08, 0.45], [-2.28, 0.53]],
    wingX: [[2.24, 0.62], [1.72, 0.64], [1.0, 0.65], [0.4, 0.64], [-0.5, 0.65], [-1.1, 0.632], [-2.28, 0.63]],
    footX: [[2.24, 0.57], [1.72, 0.53], [1.2, 0.56], [0.95, 0.57], [0.4, 0.56], [-0.5, 0.56], [-1.1, 0.55], [-2.28, 0.55]],
    valley: [[2.24, 0.14], [1.9, 0.235], [1.5, 0.325], [1.1, 0.375], [0.97, 0.38], [0.93, 0.6], [0.5, 0.595], [-0.2, 0.56], [-0.6, 0.555], [-1.3, 0.56], [-1.68, 0.54], [-1.92, 0.445], [-2.08, 0.425], [-2.28, 0.475]],
    baseX: [[2.24, 0.52], [1.9, 0.5], [1.5, 0.475], [1.0, 0.425], [0.4, 0.47], [-0.3, 0.47], [-1.2, 0.42], [-2.28, 0.34]],
    bodyX: [[2.24, 0.48], [1.9, 0.46], [1.5, 0.42], [1.2, 0.395], [1.0, 0.385], [0.4, 0.4], [-0.3, 0.37], [-1.2, 0.31], [-2.28, 0.24]],
    bodyY: [[2.24, 0.143], [1.9, 0.24], [1.6, 0.335], [1.48, 0.385], [1.3, 0.505], [1.14, 0.605], [1.0, 0.65], [0.75, 0.67], [0.3, 0.66], [-0.4, 0.645], [-1.3, 0.61], [-1.68, 0.56], [-1.92, 0.455], [-2.08, 0.43], [-2.28, 0.477]],
    middle: [[2.24, 0.15], [1.9, 0.255], [1.6, 0.355], [1.48, 0.41], [1.3, 0.54], [1.14, 0.65], [1.0, 0.7], [0.7, 0.72], [0.0, 0.7], [-0.4, 0.68], [-1.3, 0.635], [-1.68, 0.575], [-1.92, 0.46], [-2.08, 0.435], [-2.28, 0.48]],
  },
  at: [2.24, 2.14, 2.05, 1.98, 1.91, 1.83, 1.745, 0.97, 0.93, 0.8, 0.6, 0.35, -0.05, -0.45, -0.7, -0.86, -0.97, -1.77, -1.82, -1.88, -1.94, -2.02, -2.14, -2.28],
  keep: [2.24, 2.05, 1.88, 0.97, 0.93, 0.35, -0.5, -0.95, -1.8, -1.93, -2.08, -2.28],
  sweep: [[0, 0], [0.5, 0.01], [0.75, 0.04], [0.88, 0.1], [0.95, 0.17]],
  hem: [[2.3, 0.075], [-1.76, 0.09], [-1.95, 0.26], [-2.28, 0.31]],
  mat: (part, z) => (part === 'valley' && z < 0.97 && z > 0.93 ? 'Dark' : undefined),
};

export function porsche(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  const nose = { axis: 2 as const, zone: (p: P) => p[2] > 1.55 };
  // The lamps are those of a 911 GT3 R (Luke's choice): an upright oval with a black rim, and four points of light round a lens. A hole under it.
  const oval = (rx: number, ry: number, n: number): Pt[] => disc(0, 0, 1, n).map(([u, v]): Pt => [0.803 + u * rx - v * 0.018, 0.482 + v * ry]);
  b.cut({ ...nose, mat: 'Dark', depth: 0.025, shape: oval(0.138, 0.172, near ? 14 : 8) });
  if (near) {
    m.sticker({ ...nose, on: ['Dark'], mat: 'Steel', depth: 0.008, shape: oval(0.119, 0.152, 14) });
    m.sticker({ ...nose, on: ['Steel'], mat: 'Rim', depth: 0.004, shape: oval(0.105, 0.138, 14) });
    m.sticker({ ...nose, on: ['Rim'], mat: 'Steel', depth: 0.004, shape: disc(0.803, 0.482, 0.03, 8) });
  }
  for (const [u, v] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) m.sticker({ ...nose, on: ['Dark', 'Rim'], mat: 'Headlight', depth: 0.016, shape: disc(0.803 + u * 0.058 - v * 0.007, 0.482 + v * 0.07, 0.036, near ? 8 : 4) });
  b.cut({ ...nose, mat: 'Dark', depth: 0.09, shape: [[0.68, 0.215], [0.71, 0.19], [0.88, 0.19], [0.92, 0.215], [0.92, 0.265], [0.88, 0.29], [0.72, 0.29], [0.68, 0.26]] });
  // A low, wide mouth between the floor and the shovel.
  b.cut({ ...nose, mat: 'Dark', depth: 0.05, shape: [[0, 0.08], [0.58, 0.08], [0.55, 0.115], [0, 0.12]] });
  b.louvres([0.7, 0.92], [1.3, 0.98], 5);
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

  // The tail: the wings end upright, and a wide tray runs out behind them with its corners turned up. Under it the car is open.
  const zr = -2.283;
  const box = (x: number, y: number): P => [x, y, zr];
  m.face('Paint', [box(0.72, 0.31), box(0.95, 0.31), box(0.95, 0.475), box(0.8, 0.52), box(0.72, 0.5)], { dir: [0, 0, -1] });
  if (near) m.face('Paint', [box(0.72, 0.31), box(0.72, 0.5), [0.72, 0.5, -2.2], [0.72, 0.31, -2.2]], { dir: [-1, 0, 0] });
  m.sticker({ axis: 2, from: -1, zone: (p) => p[2] < -2.27, mat: 'Taillight', depth: 0.008, shape: [[0.75, 0.375], [0.925, 0.375], [0.925, 0.425], [0.75, 0.425]] });
  underside(m, detail, {
    splitter: [[0, 2.325], [0.6, 2.315], [0.82, 2.27], [0.94, 2.17], [0.985, 2.02]],
    plate: [[-1.95, 1.06], [-2.325, 1.075], [-2.325, 0.93], [-1.95, 0.93]],
    pylon: { x: 0.34, shape: [[-1.68, 0.54], [-1.95, 0.42], [-2.22, 1.0], [-2.0, 0.985]] },
  });

  const whole = m.mirrored();
  const [x, z] = [-0.17, 0.3];
  const open: Pt[] = [[0.26, 0.68], [0.35, 0.55], [0.36, 0.12], [0.31, 0.04], [-0.31, 0.04], [-0.36, 0.12], [-0.35, 0.55], [-0.26, 0.68]];
  cockpit(whole, detail, open, (p) => p[1] > 0.55 && Math.abs(p[0]) < 0.42);
  // The bump in front of the driver, off the middle: it grows out of the bump of the nose.
  hump(whole, detail, [
    { z: 1.42, x: x * 0.92, foot: 0.14, shoulder: 0.07, base: 0.36, top: 0.445 },
    { z: 1.2, x: x * 0.92, foot: 0.2, shoulder: 0.1, base: 0.52, top: 0.65 },
    { z: 1.02, x: x * 0.92, foot: 0.225, shoulder: 0.13, base: 0.59, top: 0.77 },
    { z: 0.85, x: x * 0.92, foot: 0.235, shoulder: 0.15, base: 0.62, top: 0.825 },
    { z: 0.69, x: x * 0.92, foot: 0.24, shoulder: 0.155, base: 0.62, top: 0.835 },
  ]);
  // The headrest is tall and narrow, and runs on as a high spine over the engine, on the same side.
  hump(whole, detail, [
    { z: 0.05, x, foot: 0.17, shoulder: 0.1, base: 0.62, top: 1.088 },
    { z: -0.09, x, foot: 0.185, shoulder: 0.1, base: 0.62, top: 1.075 },
    { z: -0.2, x, foot: 0.225, shoulder: 0.105, base: 0.61, top: 1.0 },
    { z: -0.38, x, foot: 0.265, shoulder: 0.13, base: 0.6, top: 0.96 },
    { z: -0.8, x: x * 0.95, foot: 0.275, shoulder: 0.13, base: 0.59, top: 0.92 },
    { z: -1.25, x: x * 0.85, foot: 0.215, shoulder: 0.1, base: 0.56, top: 0.81 },
    { z: -1.74, x: x * 0.7, foot: 0.12, shoulder: 0.05, base: 0.42, top: 0.55 },
  ]);
  driver(whole, detail, { x, y: 0.85, z });
  if (near) {
    // Two round holes in the roll hoop, over the helmet.
    for (const d of [1, -1]) for (const [mat, q, dz] of [['Steel', 0.036, 0.008], ['Dark', 0.027, 0.012]] as const) whole.face(mat, disc(x + d * 0.04, 0.985, q, 8).map(([u, v]): P => [u, v, z - 0.25 + dz]), { dir: [0, 0, 1] });
    mirrors(whole, [0.82, 0.86, 0.78], [0.79, 0.67, 0.86]);
    pipes(whole, detail, [[0.17, 0.368, -2.3], [-0.17, 0.368, -2.3]]);
    tube(whole, 'Trim', [[0.06, 0.66, 0.96], [0.06, 0.98, 0.93]], [0.008, 0.008]);
  }
  if (near) whole.face('Taillight', disc(0, 0.368, 0.035).map(([u, v]): P => [u, v, -2.27]), { dir: [0, 0, -1] });
  return assemble(whole, detail, 'silver');
}
