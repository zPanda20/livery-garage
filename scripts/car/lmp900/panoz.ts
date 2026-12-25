import type { Detail, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from './body';
import { assemble, driver, underside } from './chassis';
import { cockpit, disc, hoop, hump, mirrors, screen } from './parts';

/**
 * The Panoz LMP-1 Roadster-S: the engine sits in front of the driver. So there is a long, high bonnet, the cockpit is almost
 * on the rear axle, and the sides are tall and flat. The body stops well short of its big splitter.
 */
const SPEC: BodySpec = {
  round: 0.045,
  lines: {
    side: [[2.08, 0.94], [1.72, 0.985], [1.0, 0.985], [0.7, 0.965], [-0.8, 0.965], [-1.0, 0.985], [-1.75, 0.985], [-2.2, 0.93]],
    crestX: [[2.08, 0.8], [1.0, 0.81], [0, 0.82], [-1.37, 0.81], [-2.2, 0.77]],
    crestY: [[2.08, 0.3], [2.03, 0.46], [1.94, 0.61], [1.8, 0.705], [1.6, 0.752], [1.37, 0.765], [1.0, 0.752], [0.4, 0.728], [-0.5, 0.728], [-0.95, 0.76], [-1.37, 0.79], [-1.65, 0.775], [-1.95, 0.7], [-2.2, 0.6]],
    wingX: [[2.08, 0.6], [1.72, 0.61], [1.0, 0.63], [0.4, 0.66], [-0.8, 0.66], [-1.1, 0.632], [-1.75, 0.63], [-2.2, 0.6]],
    footX: [[2.08, 0.56], [1.72, 0.55], [1.0, 0.56], [0.4, 0.58], [-0.8, 0.6], [-1.1, 0.56], [-1.75, 0.55], [-2.2, 0.52]],
    valley: [[2.08, 0.215], [1.8, 0.25], [1.4, 0.33], [1.02, 0.4], [0.98, 0.665], [0.5, 0.69], [-0.5, 0.695], [-1.0, 0.68], [-1.3, 0.6], [-1.7, 0.53], [-2.2, 0.47]],
    baseX: [[2.08, 0.24], [1.7, 0.31], [1.3, 0.39], [1.0, 0.45], [0.5, 0.5], [-0.6, 0.5], [-1.1, 0.42], [-2.2, 0.3]],
    bodyX: [[2.08, 0.2], [1.7, 0.29], [1.3, 0.375], [1.0, 0.43], [0.5, 0.47], [-0.6, 0.46], [-1.1, 0.36], [-2.2, 0.2]],
    bodyY: [[2.08, 0.27], [1.9, 0.38], [1.6, 0.52], [1.3, 0.62], [1.0, 0.69], [0.5, 0.715], [-0.6, 0.72], [-1.2, 0.66], [-2.2, 0.5]],
    middle: [[2.08, 0.33], [1.95, 0.48], [1.75, 0.6], [1.45, 0.715], [1.0, 0.8], [0.4, 0.83], [-0.3, 0.815], [-0.6, 0.8], [-1.2, 0.74], [-1.7, 0.63], [-2.2, 0.52]],
  },
  at: [2.08, 2.055, 2.01, 1.94, 1.85, 1.745, 1.0, 0.95, 0.75, 0.4, 0, -0.4, -0.7, -0.9, -1.77, -1.92, -2.06, -2.2],
  keep: [2.08, 1.98, 1.8, 1.0, 0.95, 0.2, -0.6, -0.9, -1.95, -2.2],
  sweep: [[0, -0.03], [0.2, 0], [0.55, 0.05], [0.8, 0.06], [0.95, 0.14]],
  hem: [[2.3, 0.075], [-1.0, 0.075], [-1.7, 0.16], [-2.2, 0.32]],
  mat: (part, z) => (part === 'valley' && z < 1.02 && z > 0.94 ? 'Dark' : undefined),
};

export function panoz(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  const nose = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 };
  // The mouth low in the middle, and two round lamps one above the other in a tall dark pocket.
  b.cut({ ...nose, mat: 'Dark', depth: 0.06, shape: [[0, 0.08], [0.22, 0.08], [0.17, 0.2], [0, 0.215]] });
  b.cut({ ...nose, mat: 'Dark', depth: 0.03, shape: [[0.7, 0.33], [0.84, 0.33], [0.895, 0.4], [0.895, 0.6], [0.83, 0.67], [0.71, 0.67], [0.655, 0.6], [0.655, 0.4]] });
  for (const y of [0.415, 0.565]) {
    if (near) m.sticker({ ...nose, on: ['Dark'], mat: 'Steel', depth: 0.01, shape: disc(0.775, y, 0.073) });
    m.sticker({ ...nose, on: ['Dark'], mat: 'Headlight', depth: 0.02, shape: disc(0.775, y, 0.056, near ? 10 : 6) });
  }
  b.louvres([0.69, 0.92], [1.66, 1.0], 9);
  b.louvres([0.7, 0.9], [-1.15, -1.55], 5);
  b.flanks({ gap: [[0.995, 0.1], [0.93, 0.1], [0.9, 0.3], [0.9, 0.6], [0.94, 0.68], [0.99, 0.6]], intake: [[-0.86, 0.12], [-0.6, 0.12], [-0.74, 0.27], [-0.86, 0.27]], lines: [[[0.62, 0.08], [0.62, 0.66]], [[-0.42, 0.08], [-0.42, 0.66]], [[0.62, 0.3], [-0.42, 0.3]]] });
  // Long outlets on either side of the bonnet's spine, for the engine under it.
  b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.2, 1.12], [0.34, 1.05], [0.36, 0.72], [0.24, 0.72]], zone: (p) => p[1] > 0.55 && p[0] < 0.48 });

  // The blade that turns the air away beside each lamp, and the bar across the tail with the rear lights.
  if (near) m.plate('Trim', [[0.955, 0.2, 2.06], [0.955, 0.225, 1.77], [0.995, 0.25, 1.77], [0.995, 0.215, 2.0]], [0, 0.014, 0]);
  m.hexa('Paint2', [[0, 0.585, -2.24], [0.93, 0.585, -2.24], [0.93, 0.585, -2.275], [0, 0.585, -2.275], [0, 0.66, -2.24], [0.93, 0.66, -2.24], [0.93, 0.66, -2.275], [0, 0.66, -2.275]]);
  m.face('Taillight', disc(0.8, 0.622, 0.031, near ? 8 : 4).map(([x, y]): P => [x, y, -2.279]), { dir: [0, 0, -1] });
  underside(m, detail, {
    splitter: [[0, 2.3], [0.2, 2.325], [0.9, 2.325], [0.97, 2.28], [0.985, 2.12]],
    plate: [[-1.93, 1.075], [-2.325, 1.09], [-2.325, 0.8], [-2.2, 0.84], [-1.93, 0.93]],
    pylon: { x: 0.4, shape: [[-1.95, 0.5], [-2.28, 0.3], [-2.28, 1.0], [-1.98, 0.985]] },
  });

  const whole = m.mirrored();
  const [x, z] = [0.2, -0.84];
  const open: Pt[] = [[0.34, -0.42], [0.42, -0.56], [0.42, -0.98], [0.36, -1.06], [-0.36, -1.06], [-0.42, -0.98], [-0.42, -0.56], [-0.34, -0.42]];
  cockpit(whole, detail, open, (p) => p[1] > 0.6 && Math.abs(p[0]) < 0.49);
  hoop(whole, detail, { x, z: -1.09, half: 0.15, base: 0.66, top: 1.085, d: 0.09 });
  hump(whole, detail, [
    { z: -1.1, x, foot: 0.22, shoulder: 0.13, base: 0.6, top: 0.95 },
    { z: -1.25, x, foot: 0.23, shoulder: 0.13, base: 0.58, top: 0.93 },
    { z: -1.55, x, foot: 0.22, shoulder: 0.11, base: 0.52, top: 0.82 },
    { z: -1.95, x: x * 0.9, foot: 0.18, shoulder: 0.09, base: 0.48, top: 0.62 },
  ]);
  driver(whole, detail, { x, y: 0.885, z });
  if (near) {
    const at = (px: number, pz: number): P => [px, b.height(px, pz) - 0.01, pz];
    screen(whole, [at(0.43, -0.74), at(0.43, -0.57), at(0.35, -0.42), at(0, -0.4), at(-0.35, -0.42), at(-0.43, -0.57), at(-0.43, -0.74)], 0.06);
    mirrors(whole, [0.76, 0.84, 0.02], [0.76, 0.71, 0.02]);
  }
  return assemble(whole, detail, 'silver');
}
