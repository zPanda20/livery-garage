import { type Detail, type Node, type P, type Pt } from '../mesh';
import { Body, type BodySpec } from '../lmp900/body';
import { disc, hump, mirrors, tube } from '../lmp900/parts';
import { assemble, CHASSIS, fin, underside } from './chassis';

/**
 * The Audi R18 of 2011: a broad shovel of a nose over a black gap, tall lamps that lean with the wings and are full of light, a
 * drop of a cabin with pointed side windows, hollow flanks, and a fin like a wall from the scoop on its roof to the wing.
 */
const SPEC: BodySpec = {
  chassis: CHASSIS,
  lines: {
    side: [[2.14, 0.935], [2.0, 0.955], [1.8, 0.97], [1.0, 0.97], [0.62, 0.955], [0.57, 0.95], [0.5, 0.815], [0.1, 0.81], [-0.45, 0.85], [-0.85, 0.94], [-1.1, 0.97], [-1.9, 0.97], [-2.24, 0.955]],
    crestX: [[2.14, 0.8], [1.8, 0.8], [1.45, 0.8], [0.9, 0.8], [0.55, 0.75], [0.1, 0.72], [-0.6, 0.77], [-1.1, 0.79], [-2.24, 0.8]],
    crestY: [[2.14, 0.17], [2.08, 0.32], [1.99, 0.46], [1.87, 0.6], [1.74, 0.695], [1.6, 0.755], [1.42, 0.785], [1.2, 0.77], [0.9, 0.7], [0.62, 0.62], [0.5, 0.585], [0.15, 0.52], [-0.2, 0.515], [-0.5, 0.565], [-0.8, 0.665], [-1.1, 0.755], [-1.45, 0.79], [-1.75, 0.77], [-2.0, 0.705], [-2.24, 0.62]],
    wingX: [[2.14, 0.66], [1.8, 0.645], [1.45, 0.64], [0.9, 0.64], [0.5, 0.66], [-0.4, 0.66], [-1.1, 0.638], [-2.24, 0.64]],
    footX: [[2.14, 0.63], [1.8, 0.6], [1.45, 0.585], [0.9, 0.6], [0.5, 0.63], [-0.4, 0.62], [-1.1, 0.57], [-2.24, 0.55]],
    valley: [[2.14, 0.185], [1.9, 0.25], [1.6, 0.34], [1.2, 0.45], [0.9, 0.51], [0.5, 0.525], [0.0, 0.5], [-0.5, 0.52], [-1.0, 0.55], [-1.5, 0.535], [-2.24, 0.44]],
    baseX: [[2.14, 0.31], [1.6, 0.345], [1.2, 0.385], [0.9, 0.43], [0.5, 0.475], [0.1, 0.485], [-0.4, 0.45], [-1.0, 0.35], [-1.7, 0.25], [-2.24, 0.18]],
    bodyX: [[2.14, 0.285], [1.6, 0.315], [1.2, 0.35], [0.9, 0.4], [0.5, 0.445], [0.1, 0.45], [-0.4, 0.4], [-1.0, 0.27], [-1.7, 0.15], [-2.24, 0.1]],
    bodyY: [[2.14, 0.225], [1.9, 0.315], [1.6, 0.41], [1.2, 0.52], [0.95, 0.585], [0.6, 0.665], [0.3, 0.7], [-0.1, 0.7], [-0.6, 0.665], [-1.1, 0.62], [-1.6, 0.575], [-2.24, 0.475]],
    middle: [[2.14, 0.24], [1.9, 0.335], [1.6, 0.435], [1.2, 0.55], [1.0, 0.6], [0.9, 0.655], [0.72, 0.785], [0.54, 0.895], [0.36, 0.965], [0.18, 0.99], [-0.05, 0.98], [-0.35, 0.92], [-0.75, 0.81], [-1.15, 0.7], [-1.6, 0.605], [-2.24, 0.49]],
  },
  at: [2.14, 2.09, 2.01, 1.91, 1.06, 0.98, 0.9, 0.78, 0.62, 0.57, 0.5, 0.36, 0.2, 0.02, -0.2, -0.42, -0.62, -0.82, -1.0, -1.125, -1.93, -2.08, -2.24],
  keep: [2.14, 2.02, 1.88, 1.0, 0.9, 0.62, 0.5, 0.2, -0.2, -0.6, -1.0, -1.95, -2.24],
  // The nose stands back behind the lamps and hangs over the splitter.
  sweep: [[0, 0.03], [0.32, 0.05], [0.63, 0.1], [0.68, 0.0], [0.8, 0], [0.94, 0.09]],
  mat: (part, z) => (z === 2.14 ? (part === 'body' || part === 'valley' ? 'Dark' : undefined) : part === 'body' && z > 0.99 ? 'Paint2' : part === 'side' && z < 0.57 && z > 0.5 ? 'Dark' : undefined),
};

export function audiR18(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  // The windscreen wraps round the front of the drop; the side window runs to a point behind and ahead.
  const cabin = (p: P) => p[1] > 0.61 && p[0] < 0.47 && p[2] < 1.0 && p[2] > -0.5;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 0.945], [0.2, 0.925], [0.345, 0.85], [0.39, 0.74], [0.35, 0.56], [0.2, 0.48], [0, 0.465]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.008, shape: [[0.57, 0.715], [0.42, 0.84], [0.24, 0.905], [0.06, 0.88], [-0.12, 0.715]], zone: cabin });

  // The lamps: a tall leaning cover, dark, with two columns of light behind it.
  const nose = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 && p[0] > 0.6 };
  b.cut({ ...nose, mat: 'Dark', depth: 0.012, shape: [[0.775, 0.215], [0.885, 0.225], [0.925, 0.5], [0.9, 0.655], [0.76, 0.69], [0.715, 0.44]] });
  const lamps: Pt[][] = near
    ? [[[0.805, 0.245], [0.868, 0.25], [0.88, 0.335], [0.795, 0.335]], [[0.793, 0.35], [0.883, 0.35], [0.895, 0.435], [0.783, 0.435]], [[0.782, 0.45], [0.897, 0.45], [0.908, 0.535], [0.785, 0.54]], [[0.787, 0.555], [0.905, 0.55], [0.888, 0.64], [0.797, 0.66]]]
    : [[[0.8, 0.25], [0.87, 0.25], [0.905, 0.5], [0.885, 0.64], [0.79, 0.66], [0.78, 0.45]]];
  for (const shape of lamps) m.sticker({ ...nose, on: ['Dark'], mat: 'Headlight', depth: 0.006, shape });
  if (near) for (const y of [0.415, 0.5, 0.585]) m.sticker({ ...nose, on: ['Dark'], mat: 'Steel', depth: 0.006, shape: [[0.735, y - 0.03], [0.768, y - 0.03], [0.774, y + 0.03], [0.745, y + 0.03]] });

  // The black hollow behind the front wheel, the gap ahead of the rear one, and the door.
  const flank = (p: P) => p[0] > 0.8;
  b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.09, shape: [[1.07, 0.1], [1.07, 0.36], [0.66, 0.33], [0.6, 0.1]], zone: flank });
  if (near) m.sticker({ axis: 0, mat: 'Trim', depth: 0.004, shape: [[0.5, 0.45], [0.22, 0.45], [-0.32, 0.1], [0.12, 0.1]], zone: (p) => p[0] > 0.75 });
  // The round exhaust behind the door.
  if (near) for (const [mat, r, d] of [['Steel', 0.042, 0.004], ['Dark', 0.026, 0.007]] as const) m.sticker({ axis: 0, mat, depth: d, shape: disc(-0.27, 0.665, r, 9), zone: (p) => p[0] < 0.6 && p[1] > 0.45 });
  b.louvres([0.69, 0.9], [1.6, 1.3], 4);
  b.louvres([0.69, 0.9], [-1.4, -1.7], 4);

  // The end of each rear wing: black, with an upright strip of red light.
  const rear = { axis: 2 as const, from: -1 as const, zone: (p: P) => p[2] < -2.1 };
  m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.05, shape: [[0.885, 0.34], [0.915, 0.34], [0.905, 0.52], [0.875, 0.52]] });
  m.sticker({ axis: 0, mat: 'Trim', depth: 0.004, shape: [[-1.88, 0.08], [-1.9, 0.5], [-2.24, 0.48], [-2.24, 0.08]], zone: (p) => p[0] > 0.9 });

  underside(m, detail, {
    splitter: [[0, 2.29], [0.3, 2.3], [0.72, 2.325], [0.93, 2.28], [0.965, 2.16]],
    plate: [[-1.95, 1.045], [-2.315, 1.055], [-2.325, 0.62], [-2.19, 0.54], [-2.02, 0.6]],
    wall: [[-1.95, 0.06], [-2.3, 0.07], [-2.3, 0.31], [-1.95, 0.31]],
  });
  // The low black wing under the tail.
  if (near) m.hexa('Trim', [[0, 0.14, -2.27], [0.9, 0.14, -2.27], [0.9, 0.245, -2.27], [0, 0.245, -2.27], [0, 0.145, -2.318], [0.9, 0.145, -2.318], [0.9, 0.255, -2.318], [0, 0.255, -2.318]]);
  // The lip of the nose, over the gap: two stays hold the splitter.
  if (near) {
    m.plate('Paint2', [[0, 0.213, 2.14], [0.29, 0.198, 2.12], [0.29, 0.198, 2.02], [0, 0.213, 2.02]], [0, 0.014, 0]);
    m.plate('Steel', [[0.2, 0.06, 2.17], [0.2, 0.06, 2.12], [0.2, 0.21, 2.09], [0.2, 0.21, 2.12]], [0.014, 0, 0]);
    // The little wing outside each lamp.
    m.plate('Paint2', [[0.8, 0.2, 2.26], [0.95, 0.205, 2.22], [0.97, 0.225, 2.02], [0.86, 0.205, 2.08]], [0, 0.012, 0]);
  }

  const whole = m.mirrored();
  // The scoop on the roof, and the fin behind it.
  hump(whole, detail, [
    { z: 0.36, x: 0, foot: 0.105, shoulder: 0.09, base: 0.94, top: 1.085 },
    { z: 0.24, x: 0, foot: 0.105, shoulder: 0.088, base: 0.96, top: 1.09 },
    { z: 0.0, x: 0, foot: 0.09, shoulder: 0.06, base: 0.95, top: 1.09 },
    { z: -0.35, x: 0, foot: 0.05, shoulder: 0.02, base: 0.88, top: 1.09 },
  ], 'Paint2');
  fin(whole, detail, [[-0.2, 0.86, 1.09], [-0.8, 0.72, 1.09], [-1.5, 0.55, 1.085], [-1.9, 0.52, 1.08], [-1.945, 0.52, 1.045]]);
  if (near) {
    mirrors(whole, [0.76, 0.915, 1.1], [0.76, 0.74, 1.12]);
    const on = (z: number, up: number): P => [0.02, b.height(0, z) + up, z];
    whole.hexa('Trim', [on(0.93, 0), on(0.93, 0.014), on(0.905, 0.014), on(0.905, 0), on(0.5, 0), on(0.5, 0.014), on(0.48, 0.014), on(0.48, 0)].map(([x, y, z], i): P => [x + (i % 4 < 2 ? 0 : 0.012), y, z]));
    tube(whole, 'Trim', [[0, 1.08, -0.1], [0, 1.099, -0.11]], [0.03, 0.05]);
  }
  return assemble(whole, detail, 'silver');
}
