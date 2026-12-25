import type { Detail, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from './body';
import { assemble, driver, underside } from './chassis';
import { cockpit, disc, hump, mirrors, pipes, screen } from './parts';

/**
 * An Acura as it could have run in 2002: the face of the ARX-01 of 2007 (a pointed shield of a nose with fins under it, black
 * ducts on either side, lamps in wedges that taper outwards) on a body of the LMP900 years, with rounder, wider wings and one hoop.
 */
const SPEC: BodySpec = {
  round: 0.075,
  lines: {
    side: [[2.24, 0.95], [1.95, 0.98], [1.72, 0.988], [1.0, 0.988], [0.6, 0.955], [0, 0.945], [-0.7, 0.965], [-1.0, 0.988], [-1.75, 0.988], [-2.25, 0.955]],
    crestX: [[2.24, 0.82], [1.72, 0.8], [1.0, 0.79], [0.3, 0.8], [-0.6, 0.79], [-1.75, 0.8], [-2.25, 0.8]],
    crestY: [[2.24, 0.2], [2.16, 0.3], [2.05, 0.45], [1.9, 0.6], [1.74, 0.705], [1.55, 0.765], [1.35, 0.785], [1.1, 0.755], [0.8, 0.68], [0.45, 0.62], [0, 0.6], [-0.5, 0.61], [-0.8, 0.68], [-1.1, 0.8], [-1.35, 0.835], [-1.6, 0.815], [-1.85, 0.72], [-2.1, 0.585], [-2.25, 0.52]],
    wingX: [[2.24, 0.62], [1.9, 0.625], [1.0, 0.632], [0.3, 0.64], [-1.0, 0.632], [-1.75, 0.632], [-2.25, 0.64]],
    footX: [[2.24, 0.5], [2.0, 0.5], [1.7, 0.53], [1.0, 0.56], [0.3, 0.56], [-1.0, 0.56], [-1.75, 0.53], [-2.25, 0.54]],
    valley: [[2.24, 0.155], [2.0, 0.21], [1.6, 0.275], [1.05, 0.33], [0.95, 0.34], [0.9, 0.6], [0.4, 0.595], [-0.4, 0.58], [-0.9, 0.585], [-1.4, 0.565], [-1.9, 0.495], [-2.25, 0.455]],
    baseX: [[2.24, 0.16], [1.9, 0.235], [1.5, 0.315], [1.05, 0.4], [0.7, 0.46], [0, 0.46], [-0.8, 0.42], [-2.25, 0.3]],
    bodyX: [[2.24, 0.11], [1.9, 0.165], [1.5, 0.235], [1.05, 0.335], [0.7, 0.42], [0, 0.42], [-0.6, 0.33], [-1.5, 0.24], [-2.25, 0.2]],
    bodyY: [[2.24, 0.24], [1.9, 0.37], [1.5, 0.51], [1.05, 0.645], [0.7, 0.71], [0, 0.65], [-0.6, 0.625], [-1.4, 0.585], [-2.25, 0.465]],
    middle: [[2.24, 0.285], [2.0, 0.405], [1.6, 0.555], [1.2, 0.69], [0.9, 0.785], [0.75, 0.8], [0.55, 0.76], [0, 0.68], [-0.6, 0.65], [-1.4, 0.605], [-2.25, 0.475]],
  },
  at: [2.24, 2.18, 2.1, 1.99, 1.87, 1.745, 0.95, 0.9, 0.72, 0.5, 0.2, -0.2, -0.55, -0.78, -0.95, -1.77, -1.92, -2.09, -2.25],
  keep: [2.24, 2.12, 1.9, 0.95, 0.9, 0.3, -0.5, -0.85, -1.9, -2.25],
  sweep: [[0, 0], [0.15, 0.015], [0.5, 0.05], [0.8, 0.1], [0.95, 0.19]],
  tailSweep: [[0, 0.04], [0.35, 0.05], [0.55, 0], [1, 0]],
  // The ducts on either side of the nose.
  mat: (part, z) => (part === 'valley' && z < 0.95 && z > 0.9 ? 'Dark' : undefined),
};

export function acura(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  const nose = { axis: 2 as const, zone: (p: P) => p[2] > 1.7 };
  // The mouth is highest in the middle, under the point of the nose, and has upright fins in it.
  b.cut({ ...nose, mat: 'Dark', depth: 0.07, shape: [[0, 0.08], [0.64, 0.08], [0.56, 0.14], [0.22, 0.155], [0.12, 0.205], [0, 0.21]] });
  if (near) for (const [x, top] of [[0.08, 0.205], [0.2, 0.165], [0.36, 0.15]]) m.plate('Paint', [[x, 0.08, 2.232 - x * 0.09], [x, 0.08, 2.17 - x * 0.09], [x, top, 2.17 - x * 0.09], [x, top, 2.225 - x * 0.09]], [0.014, 0, 0]);
  // Lamps: a clear wedge, wide at the top and narrow at the outer bottom corner, with two round ones side by side.
  b.cut({ ...nose, mat: 'Dark', depth: 0.03, shape: [[0.85, 0.27], [0.935, 0.27], [0.96, 0.36], [0.955, 0.54], [0.9, 0.565], [0.68, 0.555], [0.655, 0.52], [0.72, 0.4]] });
  for (const [x, y, r] of [[0.89, 0.465, 0.056], [0.77, 0.475, 0.05]]) {
    if (near) m.sticker({ ...nose, on: ['Dark'], mat: 'Steel', depth: 0.008, shape: disc(x, y, r) });
    m.sticker({ ...nose, on: ['Dark'], mat: 'Headlight', depth: 0.016, shape: disc(x, y, r * 0.74, near ? 10 : 6) });
  }
  if (near) m.sticker({ ...nose, on: ['Dark'], mat: 'Steel', depth: 0.008, shape: [[0.86, 0.3], [0.92, 0.3], [0.93, 0.36], [0.82, 0.36]] });
  // A slim dark shield on the point of the nose carries the badge, so that it shows on any paint.
  m.sticker({ axis: 1, mat: 'Trim', depth: 0.004, shape: [[0, 2.17], [0.035, 2.15], [0.062, 2.02], [0.066, 1.88], [0.04, 1.8], [0, 1.78]], zone: (p) => p[2] > 1.7 && p[0] < 0.25 && p[1] > 0.3 });
  // Two small dive planes on each corner, and a slot beside the nose.
  if (near) for (const [y, d] of [[0.2, 0], [0.33, -0.09]]) m.plate('Trim', [[0.93, y, 2.05 + d], [0.992, y + 0.01, 2.02 + d], [0.992, y + 0.075, 1.8 + d], [0.96, y + 0.075, 1.8 + d]], [0, 0.012, 0]);
  b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.33, 1.78], [0.47, 1.83], [0.49, 1.76], [0.36, 1.7]], zone: (p) => p[1] < 0.4 && p[1] > 0.15 });
  b.louvres([0.67, 0.93], [1.64, 1.08], 9);
  b.louvres([0.69, 0.92], [-1.16, -1.5], 4);
  // Behind the front wheel the side is open, with slats across.
  b.flanks({ gap: [[0.995, 0.1], [0.72, 0.1], [0.78, 0.34], [0.9, 0.55], [0.985, 0.6]], lines: [[[0.42, 0.08], [0.42, 0.54]], [[-0.62, 0.08], [-0.62, 0.55]]] });
  if (near) for (const y of [0.2, 0.3, 0.4]) m.plate('Paint', [[0.93, y, 0.99], [0.97, y, 0.99], [0.965, y + 0.02, 0.78 + (y - 0.2) * 0.4], [0.93, y + 0.02, 0.78 + (y - 0.2) * 0.4]], [0, 0.014, 0]);
  if (near) b.cut({ axis: 0, mat: 'Dark', depth: 0.04, shape: [[-0.87, 0.36], [-0.87, 0.5], [-0.7, 0.44], [-0.7, 0.42]], zone: (p) => p[0] > 0.9 });
  // At the back each wing ends in an arch with mesh in it.
  const end = (x: number, y: number): P => [x, y, -2.253];
  m.face('Paint', [end(0.6, 0.29), end(0.953, 0.29), end(0.953, 0.43), end(0.8, 0.51), end(0.6, 0.48)], { dir: [0, 0, -1] });
  m.face('Paint', [end(0.6, 0.29), end(0.6, 0.48), [0.6, 0.48, -2.15], [0.6, 0.29, -2.15]], { dir: [-1, 0, 0] });
  const rear = { axis: 2 as const, from: -1 as const, zone: (p: P) => p[2] < -2.24 };
  b.cut({ ...rear, mat: 'Dark', depth: 0.05, shape: [[0.64, 0.31], [0.92, 0.31], [0.92, 0.4], [0.87, 0.445], [0.8, 0.465], [0.7, 0.45], [0.64, 0.4]] });
  // Upright lamps close to the middle, and a wide grille beside them.
  m.hexa('Trim', [[0.24, 0.35, -2.22], [0.57, 0.35, -2.22], [0.57, 0.35, -2.12], [0.24, 0.35, -2.12], [0.24, 0.42, -2.22], [0.57, 0.42, -2.22], [0.57, 0.42, -2.12], [0.24, 0.42, -2.12]]);
  m.hexa('Taillight', [[0.12, 0.3, -2.25], [0.2, 0.3, -2.25], [0.2, 0.3, -2.12], [0.12, 0.3, -2.12], [0.12, 0.43, -2.25], [0.2, 0.43, -2.25], [0.2, 0.43, -2.12], [0.12, 0.43, -2.12]]);
  underside(m, detail, {
    splitter: [[0, 2.325], [0.5, 2.3], [0.8, 2.24], [0.93, 2.16], [0.985, 2.0]],
    plate: [[-1.95, 1.07], [-2.325, 1.085], [-2.325, 0.76], [-2.27, 0.67], [-2.13, 0.67], [-1.98, 0.88]],
    pylon: { x: 0.3, shape: [[-1.86, 0.5], [-2.08, 0.47], [-2.24, 1.01], [-2.03, 0.985]] },
  });

  const whole = m.mirrored();
  // The driver sits on the right, as in the ARX-01.
  const [x, z] = [-0.17, 0.28];
  const open: Pt[] = [[0.33, 0.68], [0.38, 0.55], [0.38, 0.1], [0.34, 0.02], [-0.34, 0.02], [-0.38, 0.1], [-0.38, 0.55], [-0.33, 0.68]];
  cockpit(whole, detail, open, (p) => p[1] > 0.55 && Math.abs(p[0]) < 0.45);
  // One hoop, on a fairing that swells and runs out in a long point. The engine's snorkel, lower, stands beside it.
  hump(whole, detail, [
    { z: 0.03, x, foot: 0.2, shoulder: 0.1, base: 0.62, top: 1.087 },
    { z: -0.12, x, foot: 0.23, shoulder: 0.1, base: 0.62, top: 1.06 },
    { z: -0.3, x: x * 0.95, foot: 0.27, shoulder: 0.13, base: 0.61, top: 0.95 },
    { z: -0.65, x: x * 0.75, foot: 0.33, shoulder: 0.17, base: 0.6, top: 0.89 },
    { z: -1.1, x: x * 0.4, foot: 0.33, shoulder: 0.15, base: 0.58, top: 0.79 },
    { z: -1.95, x: 0, foot: 0.16, shoulder: 0.07, base: 0.45, top: 0.52 },
  ]);
  hump(whole, detail, [
    { z: 0.0, x: 0.17, foot: 0.13, shoulder: 0.085, base: 0.65, top: 0.955 },
    { z: -0.16, x: 0.17, foot: 0.17, shoulder: 0.095, base: 0.62, top: 0.95 },
    { z: -0.4, x: 0.15, foot: 0.2, shoulder: 0.1, base: 0.6, top: 0.89 },
    { z: -1.0, x: 0.06, foot: 0.2, shoulder: 0.08, base: 0.58, top: 0.78 },
  ]);
  driver(whole, detail, { x, y: 0.84, z });
  if (near) {
    const at = (px: number, pz: number): P => [px, b.height(px, pz) - 0.01, pz];
    screen(whole, [at(0.39, 0.4), at(0.39, 0.56), at(0.3, 0.7), at(0, 0.73), at(-0.3, 0.7), at(-0.39, 0.56), at(-0.39, 0.4)], 0.06);
    // The mirrors stand on the wings.
    mirrors(whole, [0.74, 0.88, 0.86], [0.7, 0.67, 0.86]);
    pipes(whole, detail, [[0.41, 0.385, -2.25], [-0.41, 0.385, -2.25]], 0.04);
  }
  return assemble(whole, detail, 'silver');
}
