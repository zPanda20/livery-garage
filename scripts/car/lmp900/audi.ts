import type { Detail, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from './body';
import { assemble, driver, underside } from './chassis';
import { cockpit, disc, hump, mirrors, pipes, scoop, screen } from './parts';

/** The Audi R8 of 2000 to 2005: a broad, flat tongue of a nose between two ramps, with a lip over the intake, square lamps in tall wings, one hoop off the middle and a long, flat tail. */
const SPEC: BodySpec = {
  lines: {
    side: [[2.22, 0.93], [1.95, 0.975], [1.72, 0.985], [1.0, 0.985], [0.6, 0.965], [-0.8, 0.97], [-1.0, 0.985], [-1.75, 0.985], [-2.28, 0.965]],
    crestX: [[2.22, 0.8], [1.0, 0.8], [0.3, 0.79], [-0.6, 0.8], [-2.28, 0.8]],
    crestY: [[2.22, 0.25], [2.1, 0.41], [1.95, 0.555], [1.72, 0.685], [1.5, 0.742], [1.3, 0.75], [1.0, 0.71], [0.7, 0.64], [0.3, 0.59], [-0.4, 0.595], [-0.8, 0.68], [-1.1, 0.78], [-1.37, 0.805], [-1.6, 0.795], [-1.9, 0.735], [-2.28, 0.625]],
    wingX: [[2.22, 0.67], [1.7, 0.632], [1.0, 0.63], [0.3, 0.62], [-1.0, 0.632], [-1.75, 0.632], [-2.28, 0.64]],
    footX: [[2.22, 0.6], [1.7, 0.565], [1.0, 0.56], [0.3, 0.55], [-1.0, 0.56], [-1.75, 0.55], [-2.28, 0.5]],
    valley: [[2.22, 0.11], [1.9, 0.2], [1.5, 0.315], [1.05, 0.375], [0.87, 0.385], [0.83, 0.575], [0.3, 0.57], [-0.4, 0.57], [-0.9, 0.6], [-1.5, 0.61], [-2.28, 0.575]],
    baseX: [[2.22, 0.262], [1.6, 0.335], [1.0, 0.41], [0.6, 0.45], [0, 0.46], [-0.8, 0.42], [-2.28, 0.3]],
    bodyX: [[2.22, 0.24], [1.6, 0.31], [1.0, 0.375], [0.6, 0.42], [0, 0.42], [-0.6, 0.33], [-1.5, 0.25], [-2.28, 0.2]],
    bodyY: [[2.22, 0.278], [1.9, 0.376], [1.5, 0.495], [1.0, 0.61], [0.6, 0.65], [0, 0.63], [-0.6, 0.625], [-1.5, 0.62], [-2.28, 0.58]],
    middle: [[2.22, 0.298], [2.0, 0.372], [1.6, 0.5], [1.1, 0.655], [0.75, 0.73], [0, 0.74], [-0.6, 0.72], [-1.2, 0.68], [-2.28, 0.6]],
  },
  at: [2.22, 2.17, 2.1, 2.0, 1.88, 1.745, 0.98, 0.87, 0.83, 0.7, 0.5, 0.25, 0, -0.3, -0.6, -0.8, -0.93, -1.77, -1.95, -2.12, -2.28],
  keep: [2.22, 2.05, 1.8, 0.87, 0.83, 0.3, -0.5, -0.85, -1.9, -2.28],
  sweep: [[0, 0], [0.25, 0.01], [0.6, 0.03], [0.8, 0.06], [0.95, 0.16]],
  mat: (part, z) => (part === 'valley' && z < 0.87 && z > 0.83 ? 'Dark' : undefined),
};

/** The front edge of the nose: over the end of the body, round and down to a chin, and back underneath. */
function lip(b: Body) {
  const { m, near } = b;
  const chin = 0.172;
  /** Across, from the middle out: how far out, and how far forward the lip reaches there. */
  const across: Pt[] = near ? [[0, 0.09], [0.1248, 0.085], [0.2088, 0.058], [0.24, 0.014]] : [[0, 0.09], [0.24, 0.03]];
  const columns = across.map(([x, reach]): P[] => {
    const y = b.height(x, SPEC.at[0]);
    const z = SPEC.at[0] - x * 0.04; // The sweep of the nose.
    const h = y - chin;
    return [[x, y, z], ...(near ? [[x, y - h * 0.14, z + reach * 0.62] as P] : []), [x, y - h * 0.48, z + reach], [x, chin, z + reach * 0.72], [x, chin, z - 0.04]];
  });
  for (let i = 1; i < columns.length; i++)
    for (let k = 1; k < columns[i].length; k++) {
      const under = k === columns[i].length - 1;
      m.face(under ? 'Trim' : 'Paint', [columns[i - 1][k - 1], columns[i][k - 1], columns[i][k], columns[i - 1][k]], under ? { dir: [0, -1, 0] } : { from: [0, chin, SPEC.at[0] - 0.1] });
    }
  m.face('Paint', columns[columns.length - 1], { dir: [1, 0, 0] });
}

export function audi(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  const nose = { axis: 2 as const, zone: (p: P) => p[2] > 1.7 };
  // The flat middle of the nose ends in a rounded lip that hangs over a deep opening.
  b.cut({ ...nose, mat: 'Dark', wall: 'Dark', depth: 0.16, shape: [[0, 0.08], [0.225, 0.08], [0.215, 0.175], [0, 0.175]] });
  lip(b);
  // Square lamps behind clear covers in the wings.
  b.cut({ ...nose, mat: 'Dark', depth: 0.03, shape: [[0.675, 0.33], [0.925, 0.33], [0.94, 0.42], [0.915, 0.6], [0.72, 0.6], [0.66, 0.45]] });
  for (const [x, y, r] of [[0.845, 0.51, 0.062], [0.735, 0.475, 0.048]]) {
    if (near) m.sticker({ ...nose, on: ['Dark'], mat: 'Steel', depth: 0.008, shape: disc(x, y, r) });
    m.sticker({ ...nose, on: ['Dark'], mat: 'Headlight', depth: 0.016, shape: disc(x, y, r * 0.74, near ? 10 : 6) });
  }
  // A slot on each shoulder of the nose, louvres over the wheels, and the gap behind the front wheel.
  b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.27, 1.5], [0.31, 1.52], [0.35, 1.22], [0.33, 1.18]], zone: (p) => p[1] > 0.4 && p[0] < 0.42 });
  b.louvres([0.69, 0.9], [1.62, 1.12], 7);
  b.louvres([0.69, 0.9], [-1.18, -1.58], 5);
  b.flanks({ gap: [[0.995, 0.1], [0.9, 0.1], [0.86, 0.3], [0.86, 0.52], [0.93, 0.6], [0.985, 0.52]], lines: [[[0.5, 0.08], [0.5, 0.56]], [[-0.55, 0.08], [-0.55, 0.57]]] });
  if (near) for (const y of [0.24, 0.33, 0.42]) m.sticker({ axis: 0, mat: 'Dark', depth: 0.003, shape: disc(-0.72, y, 0.026, 8), zone: (p) => p[0] > 0.9 });
  // At the back each wing ends in a painted box with a mesh in it; between the boxes the car is open.
  const box = (x: number, y: number): P => [x, y, -2.283];
  m.face('Paint', [box(0.62, 0.3), box(0.962, 0.3), box(0.962, 0.54), box(0.62, 0.56)], { dir: [0, 0, -1] });
  m.face('Paint', [box(0.62, 0.3), box(0.62, 0.56), [0.62, 0.56, -2.2], [0.62, 0.3, -2.2]], { dir: [-1, 0, 0] });
  const rear = { axis: 2 as const, from: -1 as const, zone: (p: P) => p[2] < -2.27 };
  b.cut({ ...rear, mat: 'Dark', depth: 0.04, shape: [[0.66, 0.325], [0.925, 0.325], [0.925, 0.465], [0.66, 0.465]] });
  m.sticker({ ...rear, mat: 'Taillight', depth: 0.008, shape: [[0.68, 0.49], [0.9, 0.49], [0.9, 0.525], [0.68, 0.525]] });
  underside(m, detail, {
    splitter: [[0, 2.325], [0.5, 2.315], [0.8, 2.27], [0.93, 2.19], [0.985, 2.05]],
    plate: [[-1.95, 1.075], [-2.325, 1.075], [-2.325, 0.62], [-2.27, 0.45], [-2.0, 0.5], [-2.0, 0.72], [-2.12, 0.9], [-1.95, 0.93]],
    pylon: { x: 0.52, shape: [[-1.72, 0.6], [-2.05, 0.58], [-2.22, 1.0], [-2.0, 0.985]] },
  });

  const whole = m.mirrored();
  const [x, z] = [0.15, 0.28];
  const open: Pt[] = [[0.3, 0.72], [0.36, 0.55], [0.36, 0.1], [0.3, 0.02], [-0.3, 0.02], [-0.36, 0.1], [-0.36, 0.55], [-0.3, 0.72]];
  cockpit(whole, detail, open, (p) => p[1] > 0.55 && Math.abs(p[0]) < 0.42);
  hump(whole, detail, [
    { z: 0.03, x, foot: 0.19, shoulder: 0.1, base: 0.62, top: 1.085 },
    { z: -0.1, x, foot: 0.2, shoulder: 0.1, base: 0.62, top: 1.07 },
    { z: -0.22, x: x * 0.97, foot: 0.22, shoulder: 0.1, base: 0.61, top: 0.95 },
    { z: -0.6, x: x * 0.8, foot: 0.26, shoulder: 0.12, base: 0.6, top: 0.885 },
    { z: -1.15, x: x * 0.4, foot: 0.25, shoulder: 0.11, base: 0.59, top: 0.78 },
    { z: -1.7, x: 0, foot: 0.22, shoulder: 0.1, base: 0.58, top: 0.645 },
  ]);
  driver(whole, detail, { x, y: 0.83, z });
  // The engine's snorkel stands on the left.
  scoop(whole, { x: 0.68, z: -0.38, y: 0.6, w: 0.075, h: 0.21, length: 0.55, sides: [1] });
  if (near) {
    const y = (px: number, pz: number) => b.height(px, pz) - 0.01;
    screen(whole, [[0.37, 0.32], [0.37, 0.56], [0.25, 0.72], [0, 0.76], [-0.25, 0.72], [-0.37, 0.56], [-0.37, 0.32]].map(([px, pz]): P => [px, y(px, pz), pz]), 0.075);
    mirrors(whole, [0.5, 0.82, 0.78], [0.44, 0.6, 0.78]);
    pipes(whole, detail, [[0.17, 0.4, -2.29], [-0.17, 0.4, -2.29]]);
  }
  return assemble(whole, detail, 'silver');
}
