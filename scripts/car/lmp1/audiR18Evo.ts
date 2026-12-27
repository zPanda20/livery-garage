import { type Detail, type Node, type P, type Pt } from '../mesh';
import { Body, type BodySpec } from '../lmp900/body';
import { disc, tube } from '../lmp900/parts';
import { assemble, CHASSIS, fin, underside } from './chassis';

/**
 * The Audi R18 of 2016, here called R18 Evo: a thin beam of a nose that stands on two struts, blunt front wings with square
 * lamps that stand apart from it, a tunnel between them, a narrow upright cabin, an air intake in the front of each rear wing,
 * and pointed end plates.
 */
const SPEC: BodySpec = {
  chassis: CHASSIS,
  lines: {
    side: [[2.2, 0.945], [2.05, 0.965], [1.8, 0.97], [0.62, 0.97], [0.45, 0.95], [0.4, 0.94], [0.34, 0.76], [0.05, 0.75], [-0.3, 0.84], [-0.7, 0.93], [-1.12, 0.97], [-1.9, 0.97], [-2.24, 0.955]],
    crestX: [[2.2, 0.8], [1.8, 0.81], [1.0, 0.82], [0.5, 0.8], [0.3, 0.69], [0.0, 0.68], [-0.3, 0.74], [-0.7, 0.79], [-1.5, 0.81], [-2.24, 0.82]],
    crestY: [[2.2, 0.485], [2.13, 0.555], [2.02, 0.615], [1.9, 0.66], [1.75, 0.71], [1.6, 0.748], [1.42, 0.77], [1.2, 0.76], [1.0, 0.725], [0.75, 0.66], [0.5, 0.575], [0.34, 0.5], [0.1, 0.44], [-0.12, 0.44], [-0.36, 0.49], [-0.4, 0.655], [-0.6, 0.71], [-0.9, 0.75], [-1.3, 0.768], [-1.6, 0.762], [-1.85, 0.72], [-2.05, 0.665], [-2.24, 0.605]],
    wingX: [[2.2, 0.62], [1.9, 0.62], [1.45, 0.638], [1.0, 0.65], [0.5, 0.65], [0.3, 0.56], [0.0, 0.55], [-0.36, 0.58], [-0.9, 0.638], [-2.24, 0.642]],
    footX: [[2.2, 0.575], [1.9, 0.56], [1.45, 0.57], [1.0, 0.58], [0.5, 0.57], [0.3, 0.52], [0.0, 0.5], [-0.36, 0.53], [-0.9, 0.56], [-2.24, 0.56]],
    valley: [[2.2, 0.25], [2.05, 0.265], [1.9, 0.285], [1.7, 0.305], [1.63, 0.32], [1.54, 0.44], [1.3, 0.505], [1.0, 0.52], [0.5, 0.49], [0.1, 0.425], [-0.2, 0.425], [-0.6, 0.47], [-1.0, 0.485], [-1.6, 0.46], [-2.24, 0.4]],
    baseX: [[2.2, 0.15], [1.9, 0.155], [1.6, 0.18], [1.3, 0.26], [1.0, 0.36], [0.7, 0.415], [0.3, 0.43], [-0.2, 0.425], [-0.6, 0.4], [-1.0, 0.32], [-1.6, 0.18], [-2.24, 0.06]],
    bodyX: [[2.2, 0.135], [1.9, 0.14], [1.6, 0.155], [1.3, 0.21], [1.05, 0.305], [0.8, 0.355], [0.5, 0.35], [0.1, 0.345], [-0.3, 0.325], [-0.7, 0.265], [-1.1, 0.18], [-1.6, 0.09], [-2.24, 0.035]],
    bodyY: [[2.2, 0.375], [1.9, 0.455], [1.6, 0.525], [1.3, 0.58], [1.08, 0.615], [0.9, 0.685], [0.72, 0.79], [0.5, 0.88], [0.2, 0.9], [-0.3, 0.865], [-0.7, 0.77], [-1.1, 0.65], [-1.6, 0.54], [-2.24, 0.43]],
    middle: [[2.2, 0.38], [1.9, 0.46], [1.6, 0.535], [1.3, 0.592], [1.1, 0.625], [1.0, 0.68], [0.85, 0.79], [0.7, 0.89], [0.56, 0.965], [0.4, 1.0], [0.15, 1.005], [-0.2, 0.985], [-0.5, 0.925], [-0.85, 0.81], [-1.2, 0.69], [-1.6, 0.575], [-2.24, 0.44]],
  },
  at: [2.2, 2.17, 2.09, 1.98, 1.88, 1.06, 1.0, 0.88, 0.74, 0.62, 0.5, 0.4, 0.34, 0.2, 0.02, -0.18, -0.36, -0.4, -0.52, -0.68, -0.86, -1.02, -1.125, -1.92, -2.06, -2.24],
  keep: [2.2, 2.1, 1.88, 1.02, 0.72, 0.5, 0.34, 0.0, -0.36, -0.4, -0.85, -1.92, -2.24],
  // The nose reaches as far forward as the lamps; the plane between them stands back.
  sweep: [[0, 0], [0.14, 0.015], [0.155, 0.05], [0.4, 0.13], [0.57, 0.1], [0.62, 0.02], [0.8, 0], [0.945, 0.08]],
  mat: (part, z) =>
    z === 2.2 && (part === 'body' || part === 'valley') ? 'Dark'
    : part === 'side' && z < 0.4 && z > 0.34 ? 'Dark'
    : (part === 'wing' || part === 'side') && z < -0.36 && z > -0.4 ? 'Paint'
    : part === 'body' && z > 1.88 ? 'Paint2'
    : undefined,
};

export function audiR18Evo(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  // A tall round windscreen, and a small upright window in the door.
  const cabin = (p: P) => p[1] > 0.6 && p[0] < 0.5 && p[2] < 1.1 && p[2] > -0.3;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.06], [0.2, 1.045], [0.315, 0.96], [0.36, 0.82], [0.355, 0.67], [0.25, 0.58], [0, 0.565]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.008, shape: [[0.66, 0.66], [0.6, 0.79], [0.44, 0.855], [0.08, 0.86], [0.04, 0.68]], zone: cabin });
  if (near) m.sticker({ axis: 0, on: ['Glass'], mat: 'Dark', depth: 0.004, shape: [[0.47, 0.64], [0.47, 0.88], [0.43, 0.88], [0.43, 0.64]], zone: cabin });

  // The lamps: a square cover on the blunt front of the wing. The light goes along its top and down its inner end.
  const nose = { axis: 2 as const, zone: (p: P) => p[2] > 1.9 && p[0] > 0.6 };
  b.cut({ ...nose, mat: 'Dark', depth: 0.012, shape: [[0.628, 0.115], [0.9, 0.115], [0.925, 0.3], [0.932, 0.46], [0.82, 0.48], [0.622, 0.455]] });
  const light: Pt[][] = near
    ? [[[0.76, 0.36], [0.905, 0.375], [0.913, 0.445], [0.765, 0.452]], [[0.643, 0.355], [0.745, 0.358], [0.75, 0.45], [0.642, 0.44]], [[0.645, 0.255], [0.695, 0.235], [0.72, 0.29], [0.718, 0.345], [0.645, 0.342]]]
    : [[[0.643, 0.355], [0.905, 0.375], [0.913, 0.445], [0.642, 0.44]], [[0.645, 0.255], [0.695, 0.235], [0.72, 0.355], [0.645, 0.355]]];
  for (const shape of light) m.sticker({ ...nose, on: ['Dark'], mat: 'Headlight', depth: 0.006, shape });

  // The opening behind the plane between the nose and each front wing.
  const tunnel = { axis: 1 as const, zone: (p: P) => p[1] < 0.42 && p[1] > 0.24 && p[2] > 1.5 && p[0] > 0.15 && p[0] < 0.57 };
  b.cut({ ...tunnel, mat: 'Dark', wall: 'Dark', depth: 0.16, shape: [[0.19, 1.87], [0.545, 1.89], [0.545, 1.66], [0.2, 1.64]] });
  // Over the wheel the wing is open.
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.03, shape: [[0.67, 1.63], [0.9, 1.63], [0.9, 1.3], [0.67, 1.3]], zone: (p) => p[1] > 0.69 && p[2] > 1.2 && p[2] < 1.75 });
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.025, shape: [[0.7, -1.4], [0.86, -1.4], [0.86, -1.64], [0.7, -1.64]], zone: (p) => p[1] > 0.69 && p[2] < -1.2 && p[2] > -1.75 });

  // The intake in the front of the rear wing, two slanted blades in the hollow flank, and the round exhaust.
  const intake = (p: P) => p[2] < -0.34 && p[2] > -0.43;
  m.sticker({ axis: 2, mat: 'Dark', depth: 0.006, shape: [[0.63, 0.53], [0.75, 0.515], [0.785, 0.565], [0.755, 0.635], [0.65, 0.635], [0.615, 0.585]], zone: intake });
  if (near) for (const z of [0.18, -0.1]) m.plate('Paint2', [[0.77, 0.4, z + 0.12], [0.77, 0.4, z + 0.04], [0.955, 0.07, z - 0.17], [0.955, 0.07, z - 0.05]], [0.012, 0.006, 0]);
  if (near) for (const [mat, r, d] of [['Steel', 0.045, 0.004], ['Dark', 0.028, 0.007]] as const) m.sticker({ axis: 0, mat, depth: d, shape: disc(-0.3, 0.68, r, 9), zone: (p) => p[0] < 0.5 && p[0] > 0.15 && p[1] > 0.45 && p[2] > -0.8 });
  // The dark low part of the panel behind the front wheel.
  b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.06, shape: [[1.07, 0.1], [1.07, 0.3], [0.98, 0.26], [0.92, 0.1]], zone: (p) => p[0] > 0.9 });

  // The end of each rear wing: black, with an upright strip of red light.
  const rear = { axis: 2 as const, from: -1 as const, zone: (p: P) => p[2] < -2.1 };
  m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.05, shape: [[0.9, 0.33], [0.925, 0.33], [0.925, 0.53], [0.9, 0.53]] });
  m.sticker({ axis: 0, mat: 'Trim', depth: 0.004, shape: [[-1.885, 0.08], [-1.87, 0.62], [-2.0, 0.6], [-2.24, 0.56], [-2.24, 0.08]], zone: (p) => p[0] > 0.9 });

  underside(m, detail, {
    splitter: [[0, 2.325], [0.9, 2.325], [0.965, 2.26], [0.965, 1.95]],
    plate: [[-1.94, 0.965], [-2.325, 1.095], [-2.318, 0.8], [-2.09, 0.64], [-1.94, 0.58]],
    plateMat: 'Trim',
    wall: [[-1.93, 0.06], [-2.31, 0.07], [-2.31, 0.22], [-1.93, 0.12]],
  });
  if (near) {
    // The foot of the tail: a coloured wedge outside the diffuser, and the black wing across it.
    m.plate('Paint2', [[0.963, 0.08, -1.92], [0.963, 0.08, -2.32], [0.963, 0.235, -2.32]], [0.0115, 0, 0]);
    m.hexa('Trim', [[0, 0.17, -2.25], [0.9, 0.17, -2.25], [0.9, 0.2, -2.25], [0, 0.2, -2.25], [0, 0.23, -2.315], [0.9, 0.23, -2.315], [0.9, 0.26, -2.315], [0, 0.26, -2.315]]);
    // The nose stands on two struts, with a mesh in its tip.
    m.plate('Paint2', [[0.115, 0.06, 2.24], [0.115, 0.06, 2.1], [0.115, 0.38, 2.1], [0.115, 0.365, 2.195]], [0.018, 0, 0]);
    m.plate('Paint2', [[0, 0.35, 2.2], [0.133, 0.345, 2.186], [0.133, 0.345, 2.08], [0, 0.35, 2.08]], [0, 0.026, 0]);
    // The plane between the nose and each lamp has a thin edge.
    m.plate('Paint', [[0.145, 0.232, 2.16], [0.36, 0.232, 2.09], [0.36, 0.232, 2.0], [0.145, 0.232, 2.0]], [0, 0.02, 0]);
    m.plate('Paint', [[0.36, 0.232, 2.09], [0.58, 0.232, 2.11], [0.58, 0.232, 2.0], [0.36, 0.232, 2.0]], [0, 0.02, 0]);
    // The mirrors sit low, on the back of the front wings.
    {
      const x = 0.74;
      const pod = (z: number, w: number, foot: number, top: number): P[] => [[x - w, foot, z], [x + w, foot, z], [x + w, top, z], [x - w, top, z]];
      m.hexa('Paint2', [...pod(0.98, 0.045, 0.675, 0.75), ...pod(0.76, 0.085, 0.615, 0.795)]);
      m.face('Dark', pod(0.757, 0.075, 0.7, 0.785), { dir: [0, 0, -1] });
    }
  }

  const whole = m.mirrored();
  // The scoop, a flat letterbox that starts over the windscreen, and the fin that runs on from it.
  const box = (z: number, w: number, y0: number, y1: number): P[] => [[-w, y0, z], [w, y0, z], [w, y1, z], [-w, y1, z]];
  whole.hexa('Paint2', [...box(0.52, 0.07, 1.018, 1.08), ...box(-0.05, 0.062, 0.98, 1.088)]);
  whole.hexa('Paint2', [...box(-0.05, 0.062, 0.98, 1.088), ...box(-0.6, 0.012, 0.86, 1.09)]);
  whole.face('Dark', box(0.523, 0.056, 1.03, 1.069), { dir: [0, 0, 1] });
  fin(whole, detail, [[-0.55, 0.84, 1.09], [-1.0, 0.7, 1.088], [-1.6, 0.52, 1.085], [-1.72, 0.66, 1.082], [-1.9, 0.72, 1.07], [-1.965, 0.9, 1.04]]);
  if (near) {
    const on = (x: number, z: number, up: number): P => [x, b.height(x, z) + up, z];
    whole.hexa('Trim', [on(0.03, 1.02, 0), on(0.03, 1.02, 0.014), on(0.055, 1.02, 0.014), on(0.055, 1.02, 0), on(-0.06, 0.7, 0), on(-0.06, 0.7, 0.014), on(-0.045, 0.7, 0.014), on(-0.045, 0.7, 0)]);
    tube(whole, 'Trim', [[0, 1.075, 0.36], [0, 1.099, 0.34]], [0.02, 0.05]);
  }
  return assemble(whole, detail, 'dark');
}
