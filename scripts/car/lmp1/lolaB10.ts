import type { Detail, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from '../lmp900/body';
import { disc, hump, mirrors, scoop, tube } from '../lmp900/parts';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Lola B10/60 of 2010 and 2011, the coupe that independent teams could buy: a narrow nose like a wedge that starts at a small
 * blunt mouth and widens to the windscreen, a broad apron that runs down to the ground beside it, large egg-shaped lamps on big round
 * wings, a round dome of a cabin with two pipes on its roof, and a rear wing on two stalks. It has no fin.
 */
const TIP = 2.13;
const DUCT = 0.96;
const SPEC: BodySpec = {
  chassis: CHASSIS,
  lines: {
    side: [[2.28, 0.955], [2.0, 0.965], [1.0, 0.97], [0.6, 0.965], [0.1, 0.94], [-0.4, 0.93], [-0.8, 0.95], [-1.1, 0.97], [-1.9, 0.97], [-2.25, 0.96]],
    crestX: [[2.28, 0.8], [1.45, 0.8], [0.9, 0.8], [0.4, 0.785], [-0.4, 0.77], [-1.1, 0.8], [-2.25, 0.84]],
    crestY: [[2.28, 0.105], [2.2, 0.15], [2.1, 0.245], [2.0, 0.365], [1.9, 0.485], [1.78, 0.6], [1.63, 0.7], [1.45, 0.762], [1.25, 0.765], [1.0, 0.72], [0.7, 0.655], [0.4, 0.615], [0.0, 0.59], [-0.5, 0.575], [-0.85, 0.592], [-1.0, 0.632], [-1.15, 0.708], [-1.35, 0.773], [-1.55, 0.793], [-1.8, 0.77], [-2.05, 0.72], [-2.25, 0.675]],
    wingX: [[2.28, 0.6], [2.0, 0.6], [1.8, 0.625], [1.45, 0.645], [0.9, 0.645], [0.4, 0.62], [-0.4, 0.6], [-1.1, 0.638], [-1.9, 0.65], [-2.25, 0.68]],
    footX: [[2.28, 0.56], [1.8, 0.56], [1.45, 0.565], [1.0, 0.57], [0.4, 0.56], [-0.4, 0.55], [-1.1, 0.53], [-1.6, 0.5], [-2.25, 0.52]],
    valley: [[2.28, 0.088], [2.1, 0.142], [1.8, 0.245], [1.5, 0.342], [1.2, 0.415], [DUCT + 0.03, 0.445], [DUCT, 0.6], [0.6, 0.59], [0.0, 0.575], [-0.5, 0.56], [-0.9, 0.54], [-1.4, 0.475], [-1.9, 0.415], [-2.25, 0.385]],
    baseX: [[2.28, 0.13], [TIP, 0.155], [1.9, 0.21], [1.6, 0.29], [1.3, 0.38], [1.05, 0.455], [0.7, 0.5], [0.3, 0.5], [-0.1, 0.47], [-0.6, 0.39], [-1.1, 0.29], [-1.7, 0.2], [-2.25, 0.14]],
    bodyX: [[2.28, 0.115], [TIP, 0.135], [1.9, 0.19], [1.6, 0.262], [1.3, 0.35], [1.05, 0.42], [0.7, 0.462], [0.3, 0.462], [-0.1, 0.425], [-0.6, 0.315], [-1.1, 0.195], [-1.7, 0.11], [-2.25, 0.06]],
    bodyY: [[2.28, 0.09], [TIP + 0.03, 0.135], [TIP, 0.238], [1.9, 0.33], [1.6, 0.435], [1.3, 0.53], [1.1, 0.595], [0.8, 0.675], [0.4, 0.71], [0.0, 0.7], [-0.5, 0.66], [-1.1, 0.575], [-1.7, 0.47], [-2.25, 0.4]],
    middle: [[2.28, 0.091], [TIP + 0.03, 0.138], [TIP, 0.258], [1.9, 0.362], [1.6, 0.478], [1.33, 0.565], [1.22, 0.615], [1.08, 0.725], [0.92, 0.842], [0.74, 0.94], [0.54, 1.008], [0.32, 1.036], [0.1, 1.03], [-0.2, 0.985], [-0.6, 0.885], [-1.0, 0.765], [-1.4, 0.64], [-1.8, 0.52], [-2.25, 0.42]],
  },
  at: [2.28, 2.2, TIP + 0.03, TIP, 2.0, 1.92, 1.05, DUCT + 0.03, DUCT, 0.82, 0.66, 0.5, 0.34, 0.15, -0.05, -0.28, -0.5, -0.7, -0.88, -1.0, -1.125, -1.92, -2.08, -2.25],
  keep: [2.28, TIP + 0.03, TIP, 1.92, DUCT + 0.03, DUCT, 0.66, 0.34, -0.1, -0.88, -1.93, -2.25],
  sweep: [[0, 0], [0.6, 0.0], [0.8, 0.02], [0.95, 0.07]],
  tailSweep: [[0, 0], [0.5, 0], [0.96, 0.04]],
  // The small mouth in the tip of the nose, and the duct between front wing and cabin.
  mat: (part, z) => ((part === 'body' && z < TIP + 0.03 && z > TIP) || (part === 'valley' && z < DUCT + 0.03 && z > DUCT) ? 'Dark' : undefined),
};

export function lolaB10(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;

  // The windscreen bends far round the dome. The side window ends in a point behind the door's pillar.
  const cabin = (p: P) => p[1] > 0.6 && p[0] < 0.52 && p[2] < 1.3 && p[2] > -0.6;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.235], [0.2, 1.195], [0.35, 1.04], [0.425, 0.83], [0.385, 0.66], [0.22, 0.57], [0, 0.545]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.008, shape: [[0.76, 0.7], [0.64, 0.84], [0.47, 0.94], [0.22, 0.94], [-0.02, 0.82], [-0.12, 0.71]], zone: (p) => cabin(p) && p[0] > 0.25 });

  // The lamps: an egg under a clear cover, wide at the top, with two large round lights side by side over a small one.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.62 && p[0] > 0.56 };
  const egg = (q: number): Pt[] => ([[0.7, 0.2], [0.79, 0.175], [0.88, 0.215], [0.935, 0.34], [0.945, 0.49], [0.9, 0.6], [0.82, 0.645], [0.71, 0.635], [0.64, 0.55], [0.625, 0.4], [0.645, 0.27]] as Pt[]).map(([x, y]) => [0.785 + (x - 0.785) * q, 0.4 + (y - 0.4) * q]);
  b.cut({ ...lamp, mat: 'Dark', depth: 0.008, shape: egg(1) });
  if (near) m.sticker({ ...lamp, on: ['Dark'], mat: 'Rim', depth: 0.003, shape: egg(0.92) });
  for (const [x, y, r] of [[0.715, 0.455, 0.056], [0.852, 0.455, 0.056], [0.787, 0.29, 0.044]] as const) {
    if (near) m.sticker({ ...lamp, on: ['Rim'], mat: 'Steel', depth: 0.004, shape: disc(x, y, r + 0.013, 10) });
    m.sticker({ ...lamp, on: near ? ['Rim', 'Steel'] : ['Dark'], mat: 'Headlight', depth: 0.008, shape: disc(x, y, r, near ? 9 : 5) });
  }

  // Slats over the front wheels, and a black outlet in the apron on either side of the nose.
  b.louvres([0.665, 0.9], [1.58, 1.02], 9);
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.05, shape: [[0.4, 1.86], [0.53, 1.86], [0.53, 1.58], [0.46, 1.58]], zone: (p) => p[1] < 0.4 && p[2] > 1.4 });
  if (near) {
    // Two bent blades stand on each front corner.
    for (const [y, z] of [[0.14, 2.2], [0.27, 2.1]]) m.plate('Trim', [[0.9, y, z], [0.955, y + 0.01, z - 0.05], [0.966, y + 0.055, 1.9], [0.93, y + 0.055, 1.88]], [0, 0.011, 0]);
    // Shut lines of the door and the engine cover, the exhaust ahead of the rear wheel, and the filler behind the window.
    const flank = (p: P) => p[0] > 0.9;
    for (const [z0, z1] of [[0.6, 0.585], [-0.52, -0.535]]) m.sticker({ axis: 0, mat: 'Dark', depth: 0.003, shape: [[z0, 0.1], [z1, 0.1], [z1, 0.545], [z0, 0.545]], zone: flank });
    m.sticker({ axis: 0, mat: 'Steel', depth: 0.004, shape: disc(-0.92, 0.2, 0.062, 10, 1.25), zone: flank });
    m.sticker({ axis: 0, on: ['Steel'], mat: 'Dark', depth: 0.004, shape: disc(-0.92, 0.2, 0.045, 10, 1.25), zone: flank });
    for (const [mat, r, d] of [['Steel', 0.05, 0.004], ['Dark', 0.032, 0.007]] as const) m.sticker({ axis: 0, mat, depth: d, shape: disc(-0.27, 0.77, r, 10), zone: cabin });
    // A small scoop ahead of each rear wing.
    scoop(m, { x: 0.63, z: -0.78, y: 0.565, w: 0.08, h: 0.11, length: 0.34, sides: [1] });
  }

  // The back: each wing ends in a black box with a mesh in it and a red strip down its outer edge.
  const z = -2.225;
  m.hexa('Trim', [[0.6, 0.28, z], [0.95, 0.28, z], [0.95, 0.655, z], [0.67, 0.655, z], [0.6, 0.28, -2.285], [0.95, 0.28, -2.285], [0.95, 0.645, -2.265], [0.67, 0.645, -2.265]]);
  const back = { axis: 2 as const, from: -1 as const, on: ['Trim' as const], zone: (p: P) => p[2] < -2.25 };
  if (near) m.sticker({ ...back, mat: 'Dark', depth: 0.003, shape: [[0.645, 0.31], [0.895, 0.31], [0.895, 0.615], [0.69, 0.615]] });
  m.sticker({ ...back, mat: 'Taillight', depth: 0.004, shape: [[0.912, 0.35], [0.94, 0.35], [0.94, 0.63], [0.912, 0.63]] });
  // Low black plates beside the diffuser, and the edge of the deck.
  m.hexa('Trim', [[0.68, 0.065, -2.1], [0.972, 0.065, -2.1], [0.972, 0.2, -2.1], [0.68, 0.2, -2.1], [0.68, 0.065, -2.322], [0.972, 0.065, -2.322], [0.972, 0.285, -2.322], [0.68, 0.285, -2.322]]);
  m.hexa('Trim', [[0, 0.35, -2.2], [0.61, 0.35, -2.2], [0.61, 0.385, -2.2], [0, 0.42, -2.2], [0, 0.37, -2.32], [0.61, 0.37, -2.32], [0.61, 0.41, -2.32], [0, 0.435, -2.32]]);

  // From far away the tail is one black opening.
  if (!near) m.face('Dark', [[0, 0.09, -2.23], [0.72, 0.09, -2.23], [0.72, 0.36, -2.23], [0, 0.36, -2.23]], { dir: [0, 0, -1] });

  underside(m, detail, {
    splitter: [[0, 2.325], [0.6, 2.325], [0.965, 2.27], [0.972, 2.08]],
    plate: [[-1.955, 1.05], [-2.05, 1.09], [-2.325, 1.095], [-2.325, 0.76], [-2.05, 0.74], [-1.955, 0.8]],
  });
  // The two stalks of the rear wing.
  const stalk = [[-1.9, 0.44], [-2.06, 0.41], [-2.16, 0.945], [-2.0, 0.935]];
  if (near) m.plate('Trim', stalk.map(([a, y]): P => [0.16, y, a]), [0.022, 0, 0]);
  else for (const dir of [1, -1]) m.face('Trim', stalk.map(([a, y]): P => [0.17, y, a]), { dir: [dir, 0, 0] });

  const whole = m.mirrored();
  // Two round pipes side by side on the roof take the air, with a low fairing behind them.
  hump(whole, detail, [
    { z: 0.3, x: 0, foot: 0.095, shoulder: 0.07, base: 1.01, top: 1.078 },
    { z: 0.15, x: 0, foot: 0.095, shoulder: 0.07, base: 1.01, top: 1.08 },
    { z: -0.1, x: 0, foot: 0.08, shoulder: 0.045, base: 0.985, top: 1.05 },
    { z: -0.45, x: 0, foot: 0.045, shoulder: 0.02, base: 0.9, top: 0.94 },
  ]);
  const n = near ? 9 : 5;
  for (const s of [1, -1]) {
    const ring = (r: number, at: number): P[] => disc(s * 0.036, 1.063, r, n).map(([x, y]) => [x, y, at]);
    const [f, r] = [ring(0.034, 0.375), ring(0.034, 0.29)];
    f.forEach((p, k) => whole.face('Steel', [p, f[(k + 1) % n], r[(k + 1) % n], r[k]], { from: [s * 0.036, 1.063, 0.33] }));
    whole.face('Steel', f, { dir: [0, 0, 1] });
    whole.face('Dark', ring(0.025, 0.378), { dir: [0, 0, 1] });
  }
  if (near) {
    mirrors(whole, [0.8, 0.885, 0.98], [0.8, 0.68, 0.97]);
    const on = (at: number, up: number): P => [0.02, b.height(0, at) + up, at];
    whole.hexa('Trim', [on(1.2, 0), on(1.2, 0.014), on(1.175, 0.014), on(1.175, 0), on(0.76, 0), on(0.76, 0.014), on(0.74, 0.014), on(0.74, 0)].map(([x, y, at], i): P => [x + (i % 4 < 2 ? 0 : 0.012), y, at]));
    tube(whole, 'Trim', [[0, 1.05, -0.02], [0, 1.0995, -0.03]], [0.02, 0.04]);
  }
  return assemble(whole, detail, 'silver');
}
