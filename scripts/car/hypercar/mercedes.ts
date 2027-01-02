import type { Detail, Node, P, Pt } from '../mesh';
import { stroke } from '../class1/views';
import { Body, type BodySpec } from '../lmp900/body';
import { fin } from '../lmp1/chassis';
import { hump, mirrors, pipes } from '../lmp900/parts';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The early Mercedes Hypercar, after Sean Bull's number 77: the AMG One as a Le Mans prototype. A low nose that comes to a point
 * under the star, slim lamps that lie back along the wings, one wide low mouth, a bubble of a cabin, a waist drawn in between the
 * wheels, and a tall fin level with the roof that runs back to full-height end plates.
 */
const SPEC: BodySpec = {
  chassis: CHASSIS,
  lines: {
    side: [[2.36, 0.86], [2.26, 0.925], [2.1, 0.965], [1.9, 0.985], [1.12, 0.985], [1.08, 0.97], [1.02, 0.9], [0.8, 0.875], [0.3, 0.87], [-0.3, 0.885], [-0.8, 0.93], [-1.15, 0.975], [-1.3, 0.985], [-2.05, 0.985], [-2.25, 0.972], [-2.4, 0.95]],
    crestX: [[2.36, 0.74], [2.1, 0.8], [1.9, 0.82], [1.12, 0.82], [0.9, 0.78], [0.3, 0.75], [-0.4, 0.76], [-0.9, 0.8], [-1.3, 0.83], [-2.05, 0.83], [-2.4, 0.82]],
    crestY: [[2.36, 0.33], [2.32, 0.42], [2.24, 0.51], [2.12, 0.6], [1.98, 0.68], [1.85, 0.735], [1.68, 0.772], [1.5, 0.782], [1.3, 0.77], [1.12, 0.742], [0.95, 0.7], [0.7, 0.645], [0.35, 0.605], [0.0, 0.59], [-0.35, 0.595], [-0.7, 0.625], [-1.0, 0.685], [-1.27, 0.75], [-1.5, 0.782], [-1.75, 0.788], [-2.02, 0.77], [-2.2, 0.74], [-2.4, 0.7]],
    wingX: [[2.36, 0.56], [2.1, 0.6], [1.9, 0.625], [1.12, 0.63], [0.8, 0.66], [0.3, 0.67], [-0.4, 0.67], [-0.9, 0.655], [-1.27, 0.63], [-2.02, 0.63], [-2.4, 0.66]],
    footX: [[2.36, 0.48], [2.1, 0.53], [1.9, 0.56], [1.12, 0.575], [0.8, 0.6], [0.3, 0.61], [-0.4, 0.6], [-0.9, 0.58], [-1.27, 0.55], [-2.02, 0.55], [-2.4, 0.58]],
    valley: [[2.36, 0.24], [2.28, 0.28], [2.1, 0.345], [1.9, 0.4], [1.6, 0.455], [1.3, 0.5], [0.9, 0.535], [0.4, 0.555], [-0.2, 0.565], [-0.8, 0.57], [-1.3, 0.55], [-1.8, 0.5], [-2.4, 0.45]],
    baseX: [[2.36, 0.3], [2.1, 0.36], [1.9, 0.4], [1.5, 0.45], [1.2, 0.5], [0.8, 0.54], [0.3, 0.555], [-0.3, 0.52], [-0.9, 0.42], [-1.5, 0.3], [-2.0, 0.22], [-2.4, 0.18]],
    bodyX: [[2.36, 0.2], [2.1, 0.29], [1.9, 0.33], [1.5, 0.39], [1.2, 0.45], [0.8, 0.5], [0.3, 0.51], [-0.3, 0.46], [-0.9, 0.34], [-1.5, 0.21], [-2.0, 0.13], [-2.4, 0.1]],
    bodyY: [[2.36, 0.265], [2.28, 0.33], [2.1, 0.41], [1.9, 0.46], [1.6, 0.51], [1.35, 0.555], [1.1, 0.61], [0.8, 0.655], [0.3, 0.67], [-0.3, 0.66], [-0.9, 0.635], [-1.5, 0.59], [-2.0, 0.53], [-2.4, 0.47]],
    middle: [[2.36, 0.29], [2.28, 0.365], [2.1, 0.445], [1.9, 0.5], [1.65, 0.545], [1.48, 0.58], [1.36, 0.66], [1.22, 0.78], [1.04, 0.88], [0.82, 0.96], [0.55, 1.02], [0.29, 1.045], [0.0, 1.04], [-0.35, 0.985], [-0.75, 0.88], [-1.1, 0.79], [-1.5, 0.7], [-2.0, 0.6], [-2.4, 0.53]],
  },
  at: [2.36, 2.31, 2.22, 2.1, 1.98, 1.9, 1.1, 1.0, 0.9, 0.75, 0.55, 0.25, -0.1, -0.45, -0.75, -0.98, -1.12, -1.24, -2.04, -2.15, -2.28, -2.4],
  keep: [2.36, 2.22, 1.9, 1.1, 1.0, 0.55, -0.1, -0.98, -1.24, -2.04, -2.4],
  // The nose leads, the air runs in beside it, and the wings come forward again before the corners fall away.
  sweep: [[0, 0], [0.18, 0.015], [0.34, 0.09], [0.52, 0.14], [0.66, 0.07], [0.8, 0.05], [0.9, 0.12], [0.99, 0.22]],
  tailSweep: [[0, 0.0], [0.5, 0.0], [0.8, 0.02], [0.99, 0.07]],
  mat: (part, z) => (part === 'side' && z < 1.1 && z > 1.0 ? 'Dark' : undefined),
};

export function mercedes(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;

  // The windscreen runs round into the side windows, under a dark roof.
  const cabin = (p: P) => p[1] > 0.6 && p[0] < 0.56 && p[2] < 1.5 && p[2] > -1.0;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.4], [0.2, 1.36], [0.34, 1.22], [0.42, 1.0], [0.4, 0.74], [0.25, 0.6], [0, 0.57]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.008, shape: [[0.92, 0.72], [0.7, 0.86], [0.42, 0.93], [0.1, 0.925], [-0.25, 0.84], [-0.52, 0.715]], zone: cabin });

  // The face. One wide, low mouth under the point of the nose, with a bright blade across it.
  const face = (p: P) => p[2] > 2.0;
  b.cut({ axis: 2, mat: 'Dark', depth: 0.05, shape: [[0, 0.085], [0.5, 0.085], [0.62, 0.12], [0.66, 0.19], [0.4, 0.215], [0, 0.2]], zone: (p) => face(p) && p[0] < 0.7 });
  if (near) m.sticker({ axis: 2, mat: 'Steel', on: ['Dark'], depth: 0.012, shape: [[0, 0.138], [0.56, 0.146], [0.56, 0.158], [0, 0.152]], zone: face });
  // An opening low in each corner.
  b.cut({ axis: 2, mat: 'Dark', depth: 0.04, shape: [[0.72, 0.1], [0.9, 0.1], [0.93, 0.2], [0.86, 0.27], [0.74, 0.22]], zone: face });
  // The lamps lie back along the wings, slim, with a line of light on their outer edge and three points in front.
  const lamp = { axis: 1 as const, zone: (p: P) => p[1] > 0.38 && p[2] > 1.8 };
  b.cut({ ...lamp, mat: 'Dark', depth: 0.006, shape: [[0.62, 2.2], [0.74, 2.17], [0.9, 2.0], [0.945, 1.86], [0.9, 1.84], [0.72, 1.98], [0.6, 2.13]] });
  m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.004, shape: [[0.79, 2.105], [0.9, 1.99], [0.935, 1.875], [0.91, 1.87], [0.87, 1.97], [0.77, 2.08]] });
  if (near) for (const [x, z] of [[0.65, 2.155], [0.7, 2.11], [0.75, 2.055]]) m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.004, shape: [[x - 0.02, z - 0.012], [x + 0.016, z - 0.03], [x + 0.03, z], [x - 0.006, z + 0.018]] });

  if (near) {
    // Slats over the front wheels, and the outlets in the deck beside the engine.
    b.louvres([0.68, 0.9], [1.68, 1.3], 4);
    b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.28, -1.5], [0.5, -1.45], [0.5, -1.85], [0.24, -1.9]], zone: (p) => p[1] > 0.4 && p[0] < 0.56 });
    // The shut lines of the door.
    for (const [from, to] of [[[0.72, 0.12], [0.8, 0.56]], [[-0.55, 0.12], [-0.62, 0.58]]] as [Pt, Pt][]) m.sticker({ axis: 0, mat: 'Dark', depth: 0.003, shape: stroke(from, to, 0.008), zone: (p) => p[0] > 0.8 });
  }
  // The flank is hollow below, from the mouth of the sidepod behind the front wheel to the rear one, under a shoulder that stays whole.
  b.cut({ axis: 0, mat: 'Dark', wall: 'Paint', depth: 0.07, shape: [[0.98, 0.1], [0.98, 0.33], [0.3, 0.3], [-0.75, 0.2], [-1.05, 0.1]], zone: (p) => p[0] > 0.84 && p[2] < 1.0 });
  // The black slot behind the rear wheel.
  b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.06, shape: [[-2.07, 0.1], [-2.1, 0.44], [-2.3, 0.4], [-2.36, 0.1]], zone: (p) => p[0] > 0.9 });

  // The tail: three slanted lamps on each side of a black panel.
  for (let i = 0; i < 3; i++) {
    const x = 0.4 + i * 0.17;
    const at = (dx: number, y: number, z: number): P => [x + dx + (y - 0.5) * 0.45, y, z];
    m.hexa('Taillight', [at(0, 0.5, -2.33), at(0.11, 0.5, -2.33), at(0.11, 0.6, -2.33), at(0, 0.6, -2.33), at(0, 0.5, -2.385), at(0.11, 0.5, -2.385), at(0.11, 0.6, -2.385), at(0, 0.6, -2.385)]);
  }

  underside(m, detail, {
    splitter: [[0, 2.45], [0.4, 2.44], [0.75, 2.38], [0.93, 2.28], [0.99, 2.1]],
    plates: [
      [[-2.2, 1.11], [-2.45, 1.11], [-2.45, 0.42], [-2.2, 0.5], [-2.08, 0.66], [-2.065, 0.82], [-2.11, 1.0]],
    ],
    wall: [[-2.05, 0.06], [-2.41, 0.07], [-2.41, 0.33], [-2.05, 0.33]],
  });
  // A strip of red light up the end of each plate, on both of its faces.
  if (near) for (const [x0, x1] of [[0.892, 0.9], [0.918, 0.926]]) m.hexa('Taillight', [[x0, 0.5, -2.39], [x1, 0.5, -2.39], [x1, 1.0, -2.39], [x0, 1.0, -2.39], [x0, 0.5, -2.448], [x1, 0.5, -2.448], [x1, 1.0, -2.448], [x0, 1.0, -2.448]]);

  // The box in the middle of the tail that carries the badge.
  m.hexa('Trim', [[0, 0.15, -2.33], [0.1, 0.15, -2.33], [0.1, 0.3, -2.33], [0, 0.3, -2.33], [0, 0.15, -2.44], [0.09, 0.15, -2.44], [0.09, 0.3, -2.44], [0, 0.3, -2.44]]);

  const whole = m.mirrored();
  // The scoop on the roof, which runs on as the fin.
  hump(whole, detail, [
    { z: 0.5, x: 0, foot: 0.13, shoulder: 0.11, base: 0.98, top: 1.12 },
    { z: 0.3, x: 0, foot: 0.13, shoulder: 0.1, base: 1.0, top: 1.13 },
    { z: -0.1, x: 0, foot: 0.11, shoulder: 0.07, base: 0.98, top: 1.135 },
    { z: -0.5, x: 0, foot: 0.07, shoulder: 0.03, base: 0.9, top: 1.135 },
    { z: -0.85, x: 0, foot: 0.03, shoulder: 0.012, base: 0.82, top: 1.135 },
  ], 'Paint2');
  fin(whole, detail, [[-0.7, 0.86, 1.135], [-1.3, 0.72, 1.135], [-1.98, 0.58, 1.13], [-2.06, 0.56, 1.09], [-2.1, 0.55, 0.9], [-2.16, 0.55, 0.86]], 'Paint2', 0.013);
  pipes(whole, detail, [[0, 0.42, -2.39]], 0.075);
  if (near) {
    pipes(whole, detail, [[0.12, 0.5, -2.385], [-0.12, 0.5, -2.385]], 0.03);
    mirrors(whole, [0.8, 0.86, 1.02], [0.78, 0.7, 1.06]);
  }
  return assemble(whole, detail);
}
