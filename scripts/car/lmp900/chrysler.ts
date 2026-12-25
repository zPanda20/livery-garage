import type { Detail, Mesh, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from './body';
import { assemble, driver, underside } from './chassis';
import { cockpit, disc, hump, mirrors, pipes } from './parts';

/**
 * The Chrysler LMP of 2001, built by Dallara and run by Oreca: a teardrop of a nose that hangs between two ramps, big egg-shaped lamp
 * covers with an air duct under each, a thin tall airbox behind the driver with a black pod on either side, and wings that sweep
 * down to a pointed tail.
 */
const SPEC: BodySpec = {
  round: 0.06,
  lines: {
    side: [[2.1, 0.92], [1.9, 0.965], [1.72, 0.985], [1.0, 0.985], [0.6, 0.955], [-0.6, 0.955], [-1.0, 0.985], [-1.75, 0.985], [-2.29, 0.975]],
    crestX: [[2.1, 0.8], [1.7, 0.8], [1.0, 0.81], [0.4, 0.8], [-0.7, 0.8], [-1.4, 0.8], [-1.9, 0.8], [-2.29, 0.86]],
    crestY: [[2.1, 0.21], [2.05, 0.36], [1.95, 0.52], [1.8, 0.65], [1.6, 0.735], [1.4, 0.765], [1.2, 0.752], [0.95, 0.68], [0.6, 0.585], [0.2, 0.555], [-0.4, 0.565], [-0.75, 0.66], [-1.05, 0.79], [-1.35, 0.835], [-1.6, 0.8], [-1.9, 0.655], [-2.12, 0.51], [-2.29, 0.46]],
    wingX: [[2.1, 0.69], [1.7, 0.632], [1.0, 0.625], [0.3, 0.62], [-0.7, 0.625], [-1.0, 0.625], [-1.75, 0.63], [-2.29, 0.66]],
    footX: [[2.1, 0.67], [1.7, 0.57], [1.0, 0.52], [0.3, 0.54], [-1.0, 0.53], [-1.75, 0.5], [-2.29, 0.46]],
    valley: [[2.1, 0.085], [1.8, 0.115], [1.4, 0.2], [1.02, 0.29], [0.87, 0.32], [0.83, 0.54], [0.3, 0.555], [-0.5, 0.57], [-1.0, 0.56], [-1.4, 0.48], [-1.8, 0.425], [-2.29, 0.405]],
    baseX: [[2.1, 0.13], [2.0, 0.225], [1.85, 0.29], [1.6, 0.345], [1.2, 0.39], [0.8, 0.43], [0.4, 0.46], [-0.5, 0.47], [-1.0, 0.4], [-1.6, 0.28], [-2.29, 0.2]],
    bodyX: [[2.1, 0.105], [2.0, 0.2], [1.85, 0.275], [1.6, 0.34], [1.2, 0.39], [0.8, 0.42], [0.4, 0.43], [-0.5, 0.4], [-1.0, 0.3], [-1.6, 0.17], [-2.29, 0.12]],
    bodyY: [[2.1, 0.115], [1.9, 0.225], [1.6, 0.37], [1.2, 0.505], [0.8, 0.595], [0.4, 0.625], [-0.5, 0.63], [-1.0, 0.6], [-1.6, 0.505], [-2.29, 0.415]],
    middle: [[2.1, 0.15], [2.07, 0.215], [2.0, 0.3], [1.8, 0.425], [1.5, 0.555], [1.15, 0.655], [0.8, 0.71], [0.4, 0.725], [-0.5, 0.71], [-1.0, 0.66], [-1.6, 0.55], [-2.29, 0.43]],
  },
  at: [2.1, 2.06, 2.0, 1.93, 1.84, 1.745, 0.98, 0.87, 0.83, 0.7, 0.5, 0.25, 0, -0.3, -0.55, -0.75, -0.93, -1.77, -1.9, -2.03, -2.16, -2.29],
  keep: [2.1, 1.98, 1.8, 0.87, 0.83, 0.3, -0.5, -0.8, -1.9, -2.12, -2.29],
  sweep: [[0, -0.08], [0.1, -0.055], [0.2, 0.005], [0.6, 0.04], [0.72, 0], [0.82, 0.015], [0.95, 0.12]],
  tailSweep: [[0, 0.13], [0.45, 0.1], [0.75, 0.04], [0.98, 0]],
  hem: [[2.3, 0.075], [-1.0, 0.075], [-1.7, 0.2], [-2.29, 0.37]],
  mat: (part, z) => (part === 'valley' && z < 0.87 && z > 0.83 ? 'Dark' : undefined),
};

/** The black pod beside the airbox: a round mouth to the front, drawn out to a point at the back. Rows of [z, height of the middle, radius]. */
function pod(m: Mesh, detail: Detail, x: number, rows: [z: number, y: number, r: number][]) {
  const n = detail === 'near' ? 8 : 5;
  const line = detail === 'near' ? rows : rows.filter((_, i) => i % 2 === 0);
  const ring = ([z, y, r]: [number, number, number]): P[] => Array.from({ length: n }, (_, k): P => [x + r * 1.05 * Math.cos((2 * Math.PI * k) / n), y + r * Math.sin((2 * Math.PI * k) / n), z]);
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [ring(line[i - 1]), ring(line[i])];
    for (let k = 0; k < n; k++) m.face('Trim', [a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]], { from: [x, (line[i - 1][1] + line[i][1]) / 2, (line[i - 1][0] + line[i][0]) / 2] });
  }
  const [[z, y, r]] = line;
  m.face('Trim', ring(line[0]), { dir: [0, 0, 1] });
  m.face('Dark', ring([z + 0.004, y, r * 0.76]), { dir: [0, 0, 1] });
}

export function chrysler(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  const nose = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 && p[0] > 0.6 };
  // Two round lamps behind an egg-shaped clear cover, the big one on the inside, and the mouth of an air duct below.
  b.cut({ ...nose, mat: 'Dark', depth: 0.03, shape: [[0.71, 0.33], [0.77, 0.302], [0.84, 0.3], [0.9, 0.33], [0.937, 0.41], [0.94, 0.5], [0.915, 0.585], [0.865, 0.64], [0.79, 0.655], [0.715, 0.61], [0.67, 0.525], [0.668, 0.41]] });
  for (const [x, y, r] of [[0.752, 0.455, 0.072], [0.878, 0.47, 0.051]]) {
    if (near) m.sticker({ ...nose, on: ['Dark'], mat: 'Steel', depth: 0.008, shape: disc(x, y, r) });
    m.sticker({ ...nose, on: ['Dark'], mat: 'Headlight', depth: 0.016, shape: disc(x, y, r * 0.76, near ? 10 : 6) });
  }
  b.cut({ ...nose, mat: 'Dark', depth: 0.06, shape: [[0.8, 0.12], [0.86, 0.15], [0.89, 0.215], [0.875, 0.262], [0.75, 0.262], [0.735, 0.215], [0.755, 0.15]] });
  b.louvres([0.7, 0.9], [1.58, 1.16], 7);
  b.louvres([0.7, 0.9], [-1.2, -1.55], 5);
  // The door panel stands proud of the rear half of the flank: the air from the front wheels leaves through the slot behind it.
  b.flanks({ gap: [[-0.02, 0.1], [-0.13, 0.1], [-0.2, 0.3], [-0.2, 0.47], [-0.09, 0.47], [-0.06, 0.3]], lines: [[[0.72, 0.08], [0.72, 0.53]], [[-0.8, 0.08], [-0.62, 0.55]]] });
  // The painted lip on the splitter, as wide as the car.
  const lip: Pt[] = [[0, 2.318], [0.62, 2.318], [0.64, 2.29], [0.965, 2.29], [0.98, 1.8], [0, 1.8]];
  m.face('Paint2', lip.map(([x, z]): P => [x, 0.071, z]), { dir: [0, 1, 0] });

  // The tail: a dark opening right across, with a red lamp at each side of it.
  const rear = { axis: 2 as const, from: -1 as const, zone: (p: P) => p[2] < -2.05 };
  m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.03, shape: [[0.7, 0.33], [0.86, 0.33], [0.86, 0.378], [0.7, 0.378]] });
  underside(m, detail, {
    splitter: [[0, 2.325], [0.62, 2.325], [0.645, 2.297], [0.975, 2.297], [0.985, 2.05]],
    plate: [[-1.94, 1.075], [-2.325, 1.085], [-2.325, 0.925], [-1.94, 0.925]],
    pylon: { x: 0.14, shape: [[-1.8, 0.48], [-2.08, 0.42], [-2.2, 1.005], [-2.0, 0.985]] },
  });

  const whole = m.mirrored();
  // The driver sits on the right.
  const [x, z] = [-0.2, 0.27];
  const open: Pt[] = [[0.33, 0.6], [0.38, 0.48], [0.38, 0.08], [0.32, 0.03], [-0.32, 0.03], [-0.38, 0.08], [-0.38, 0.48], [-0.33, 0.6]];
  cockpit(whole, detail, open, (p) => p[1] > 0.56 && Math.abs(p[0]) < 0.44);
  // The airbox: a thin blade, nearly upright, over a low spine.
  hump(whole, detail, [
    { z: 0.05, x, foot: 0.18, shoulder: 0.075, base: 0.61, top: 1.085 },
    { z: -0.03, x, foot: 0.178, shoulder: 0.074, base: 0.61, top: 1.087 },
    { z: -0.1, x, foot: 0.175, shoulder: 0.07, base: 0.61, top: 1.08 },
    { z: -0.17, x, foot: 0.17, shoulder: 0.07, base: 0.61, top: 0.9 },
    { z: -0.42, x: x * 0.85, foot: 0.17, shoulder: 0.08, base: 0.6, top: 0.81 },
    { z: -0.95, x: x * 0.5, foot: 0.16, shoulder: 0.07, base: 0.58, top: 0.695 },
  ]);
  for (const s of [1, -1]) pod(whole, detail, s * 0.4, [[-0.02, 0.775, 0.07], [-0.08, 0.78, 0.08], [-0.32, 0.765, 0.074], [-0.55, 0.71, 0.05], [-0.82, 0.62, 0.015]]);
  // The hood in front of the driver keeps the wind off, so there is no glass.
  hump(whole, detail, [
    { z: 0.95, x: x * 0.95, foot: 0.05, shoulder: 0.02, base: 0.62, top: 0.665 },
    { z: 0.82, x, foot: 0.13, shoulder: 0.07, base: 0.6, top: 0.765 },
    { z: 0.68, x, foot: 0.17, shoulder: 0.11, base: 0.6, top: 0.815 },
    { z: 0.56, x, foot: 0.18, shoulder: 0.125, base: 0.6, top: 0.83 },
  ], 'Paint2');
  driver(whole, detail, { x, y: 0.835, z });
  if (near) {
    mirrors(whole, [0.47, 0.885, 0.62], [0.41, 0.63, 0.7]);
    pipes(whole, detail, [[0.62, 0.16, -2.31], [-0.62, 0.16, -2.31]]);
  }
  return assemble(whole, detail, 'silver');
}
