import type { Detail, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from './body';
import { assemble, driver, underside } from './chassis';
import { cockpit, disc, hoop, hump, mirrors, pipes, screen } from './parts';

/**
 * The Cadillac Northstar LMP-02 of 2002: two big lamps one above the other in a tall black pocket, a broad bonnet with a dark
 * band down to the crest, flat sides that climb to the rear wheels, a fin of an intake on each haunch, and blades of red
 * light down to a low, square tail.
 */
const SPEC: BodySpec = {
  round: 0.06,
  lines: {
    side: [[2.2, 0.93], [1.95, 0.965], [1.74, 0.985], [1.0, 0.985], [0.6, 0.97], [-0.8, 0.975], [-1.0, 0.985], [-1.75, 0.985], [-2.28, 0.965]],
    crestX: [[2.2, 0.81], [1.0, 0.82], [0.7, 0.86], [0.2, 0.89], [-0.6, 0.87], [-1.0, 0.84], [-1.6, 0.86], [-2.28, 0.87]],
    crestY: [[2.2, 0.24], [2.13, 0.39], [2.03, 0.545], [1.9, 0.66], [1.72, 0.735], [1.5, 0.772], [1.3, 0.77], [1.0, 0.715], [0.72, 0.638], [0.45, 0.62], [-0.3, 0.705], [-0.8, 0.775], [-1.15, 0.812], [-1.4, 0.81], [-1.6, 0.765], [-1.8, 0.665], [-2.0, 0.55], [-2.12, 0.505], [-2.28, 0.49]],
    wingX: [[2.2, 0.67], [1.7, 0.635], [1.0, 0.64], [0.6, 0.66], [0, 0.66], [-0.8, 0.64], [-2.28, 0.64]],
    footX: [[2.2, 0.61], [1.7, 0.56], [1.0, 0.55], [0.6, 0.56], [0, 0.56], [-1.0, 0.47], [-2.28, 0.45]],
    valley: [[2.2, 0.092], [1.95, 0.165], [1.6, 0.285], [1.25, 0.4], [0.9, 0.51], [0.6, 0.57], [0, 0.6], [-0.8, 0.62], [-1.3, 0.58], [-1.8, 0.51], [-2.05, 0.478], [-2.28, 0.465]],
    baseX: [[2.2, 0.48], [1.7, 0.49], [1.2, 0.5], [0.6, 0.5], [0, 0.49], [-0.8, 0.4], [-1.6, 0.32], [-2.28, 0.3]],
    bodyX: [[2.2, 0.41], [1.7, 0.43], [1.2, 0.445], [0.6, 0.44], [0, 0.44], [-0.8, 0.33], [-1.6, 0.25], [-2.28, 0.22]],
    bodyY: [[2.2, 0.145], [1.95, 0.265], [1.6, 0.4], [1.2, 0.535], [0.9, 0.61], [0.6, 0.645], [0, 0.65], [-0.8, 0.65], [-1.6, 0.58], [-2.05, 0.485], [-2.28, 0.47]],
    middle: [[2.2, 0.225], [2.1, 0.305], [1.9, 0.42], [1.6, 0.55], [1.2, 0.675], [0.85, 0.735], [0, 0.74], [-0.7, 0.72], [-1.3, 0.65], [-1.8, 0.54], [-2.05, 0.49], [-2.28, 0.475]],
  },
  at: [2.2, 2.16, 2.1, 2.03, 1.95, 1.85, 1.745, 0.98, 0.84, 0.66, 0.45, 0.15, -0.15, -0.45, -0.75, -0.93, -1.77, -1.88, -2.0, -2.1, -2.28],
  keep: [2.2, 2.05, 1.85, 0.4, -1.88, -2.06, -2.28],
  sweep: [[0, -0.03], [0.2, -0.01], [0.6, 0.03], [0.8, 0.06], [0.95, 0.17]],
  hem: [[2.3, 0.075], [-1.7, 0.075], [-1.76, 0.2], [-2.28, 0.27]],
};

export function cadillac(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  const nose = { axis: 2 as const, zone: (p: P) => p[2] > 1.7 };
  // The dark band: narrow at the mouth, as wide as the cockpit at the screen.
  m.inlay({ axis: 1, mat: 'Paint2', depth: 0, shape: [[0, 2.4], [0.155, 2.4], [0.18, 2.0], [0.4, 0.85], [0.4, 0.6], [0, 0.6]], zone: (p) => p[1] > 0.1 && p[0] < 0.42 });
  b.cut({ ...nose, mat: 'Dark', depth: 0.06, shape: [[0, 0.08], [0.15, 0.08], [0.13, 0.185], [0, 0.2]] });

  // Two big round lamps one above the other, the upper one further in, and a small amber one over them.
  b.cut({ ...nose, mat: 'Dark', depth: 0.03, shape: near ? [[0.735, 0.185], [0.9, 0.185], [0.935, 0.3], [0.9, 0.6], [0.86, 0.645], [0.685, 0.645], [0.665, 0.6], [0.69, 0.3]] : [[0.72, 0.185], [0.92, 0.185], [0.88, 0.64], [0.67, 0.64]] });
  for (const [x, y, r] of [[0.79, 0.475, 0.083], [0.815, 0.29, 0.078]]) {
    if (near) m.sticker({ ...nose, on: ['Dark'], mat: 'Steel', depth: 0.01, shape: disc(x, y, r, 12) });
    m.sticker({ ...nose, on: ['Dark'], mat: 'Headlight', depth: 0.02, shape: disc(x, y, r * 0.76, near ? 12 : 5) });
  }
  if (near) m.sticker({ ...nose, on: ['Dark'], mat: 'Accent', depth: 0.012, shape: disc(0.72, 0.595, 0.024, 6) });
  // The blade beside each lamp, and the bars over the wheel.
  m.hexa('Trim', [[0.9, 0.2, 2.13], [0.985, 0.17, 2.06], [0.985, 0.185, 2.06], [0.9, 0.215, 2.13], [0.93, 0.36, 1.77], [0.993, 0.36, 1.77], [0.993, 0.375, 1.77], [0.93, 0.375, 1.77]]);
  if (near)
    for (let i = 0; i < 9; i++) {
      const z = 1.68 - i * 0.07;
      const at = (x: number, dz: number, up: number): P => [x, b.height(x, z + dz) + up, z + dz];
      m.hexa('Paint', [at(0.69, 0.017, -0.01), at(0.9, 0.017, -0.01), at(0.9, -0.02, -0.01), at(0.69, -0.02, -0.01), at(0.7, 0.008, 0.02), at(0.885, 0.008, 0.02), at(0.885, -0.02, 0.016), at(0.7, -0.02, 0.016)]);
    }
  b.louvres([0.69, 0.9], [1.68, 1.05], 9);

  // The sides: the gap behind the front wheel's panel, and the shut line up to the shoulder.
  b.flanks({ gap: [[0.56, 0.1], [0.5, 0.1], [0.4, 0.56], [0.54, 0.56]], lines: [[[-0.55, 0.08], [-0.62, 0.62]], [[-0.62, 0.62], [-0.2, 0.56]]] });
  if (near) for (const y of [0.17, 0.28, 0.39]) m.sticker({ axis: 0, mat: 'Dark', depth: 0.003, shape: disc(-0.86, y, 0.024, 8), zone: (p) => p[0] > 0.9 });

  // A tall fin of an intake on each haunch.
  const fin: [z: number, x: number, w: number, top: number, base: number][] = [[-0.42, 0.62, 0.075, 0.955, 0.6], [-0.7, 0.62, 0.08, 0.95, 0.6], [-1.05, 0.61, 0.066, 0.89, 0.6], [-1.5, 0.6, 0.04, 0.74, 0.56]];
  const ring = ([z, x, w, top, base]: (typeof fin)[number]): P[] => {
    const lean = z === fin[0][0] ? 0.07 : 0;
    const h = top - base;
    const half: Pt[] = near ? [[1.35, 0], [1, 0.55], [0.55, 0.95]] : [[1.35, 0], [0.85, 0.75]];
    const on = (s: number) => half.map(([a, t]): P => [x + s * w * a, base + h * t, z - lean * t]);
    return [...on(1), [x, top, z - lean], ...on(-1).reverse()];
  };
  const rows = near ? fin : [fin[0], fin[3]];
  for (let i = 1; i < rows.length; i++) {
    const [p, q] = [ring(rows[i - 1]), ring(rows[i])];
    for (let k = 1; k < p.length; k++) m.face('Paint', [p[k - 1], q[k - 1], q[k], p[k]], { from: [0.61, 0.6, (rows[i][0] + rows[i - 1][0]) / 2] });
  }
  const mouth = ring(fin[0]);
  m.face('Paint', mouth, { dir: [0, 0, 1] });
  m.face('Dark', mouth.map(([x, y, z]): P => [0.62 + (x - 0.62) * 0.8, 0.6 + (y - 0.6) * 0.93, z + 0.006]), { dir: [0, 0, 1] });

  // The tail lights: long red blades down the edge of the haunch, over a square box with a mesh in it.
  if (near) m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.865, -1.55], [0.99, -1.55], [0.99, -2.07], [0.865, -2.07]], zone: (p) => p[1] > 0.45 && p[2] < -1.5 });
  m.sticker({ axis: 1, mat: 'Taillight', depth: 0.009, shape: [[0.88, -1.58], [0.98, -1.58], [0.98, -2.05], [0.88, -2.05]], zone: (p) => p[1] > 0.45 && p[2] < -1.5 });
  const box = (x: number, y: number, z = -2.284): P => [x, y, z];
  m.face('Paint', [box(0.64, 0.27), box(0.965, 0.27), box(0.965, 0.445), box(0.64, 0.445)], { dir: [0, 0, -1] });
  m.face('Paint', [box(0.64, 0.27), box(0.64, 0.445), box(0.64, 0.445, -2.2), box(0.64, 0.27, -2.2)], { dir: [-1, 0, 0] });
  m.face('Dark', [box(0.665, 0.29, -2.288), box(0.94, 0.29, -2.288), box(0.94, 0.425, -2.288), box(0.665, 0.425, -2.288)], { dir: [0, 0, -1] });
  underside(m, detail, {
    splitter: [[0, 2.325], [0.8, 2.325], [0.95, 2.28], [0.985, 2.05]],
    plate: [[-1.93, 1.075], [-2.325, 1.075], [-2.325, 0.86], [-1.93, 0.88]],
    pylon: { x: 0.12, shape: [[-1.86, 0.46], [-2.1, 0.44], [-2.26, 1.01], [-2.05, 0.985]] },
  });

  const whole = m.mirrored();
  // The driver sits on the right.
  const [x, z] = [-0.17, 0.2];
  const open: Pt[] = [[0.3, 0.66], [0.38, 0.5], [0.38, 0.02], [0.32, -0.06], [-0.32, -0.06], [-0.38, 0.02], [-0.38, 0.5], [-0.3, 0.66]];
  cockpit(whole, detail, open, (p) => p[1] > 0.58 && Math.abs(p[0]) < 0.44);
  hoop(whole, detail, { x, z: -0.06, half: 0.15, base: 0.66, top: 1.085, w: 0.05, d: 0.13, lean: 0.12 });
  hump(whole, detail, [
    { z: -0.09, x, foot: 0.22, shoulder: 0.13, base: 0.64, top: 0.93 },
    { z: -0.3, x, foot: 0.25, shoulder: 0.12, base: 0.63, top: 0.925 },
    { z: -0.65, x: x * 0.8, foot: 0.27, shoulder: 0.11, base: 0.62, top: 0.87 },
    { z: -1.15, x: x * 0.45, foot: 0.25, shoulder: 0.1, base: 0.58, top: 0.76 },
    { z: -1.75, x: 0, foot: 0.18, shoulder: 0.08, base: 0.5, top: 0.575 },
  ], 'Paint2');
  driver(whole, detail, { x, y: 0.835, z });
  if (near) {
    const at = (px: number, pz: number): P => [px, b.height(px, pz) - 0.01, pz];
    screen(whole, [at(0.39, 0.3), at(0.39, 0.52), at(0.31, 0.68), at(0, 0.72), at(-0.31, 0.68), at(-0.39, 0.52), at(-0.39, 0.3)], 0.07);
    mirrors(whole, [0.52, 0.86, 0.74], [0.47, 0.62, 0.74]);
    pipes(whole, detail, [[0.5, 0.36, -2.29], [-0.5, 0.36, -2.29]], 0.05);
  }
  return assemble(whole, detail, 'silver');
}
