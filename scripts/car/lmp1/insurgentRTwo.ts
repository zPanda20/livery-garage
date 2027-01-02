import { normalOf, type Detail, type Node, type P, type Pt } from '../mesh';
import { Body, type BodySpec } from '../lmp900/body';
import { hump, mirrors, tube } from '../lmp900/parts';
import { assemble, CHASSIS, fin, underside } from './chassis';

/**
 * The Insurgent R-Two: the car that follows the R-One, after the Rebellion R13 of 2018 to 2020 (Luke's pictures show it as the
 * Alpine A480), with two things from the ByKolles of the same years (Luke): the upright square
 * shape of its headlights, with the R-One's lights inside, and its rear arches, round and high, without an air scoop. Nose, body and tail are the R13's: a slim tongue of a
 * nose between two deep black channels, tall square front wings, a sidepod that is cut away below, and tall wing plates.
 */
const FRONT = 2.24;
/** Where the floor of the channels beside the nose begins to climb. */
const RAMP = 1.93;
const SPEC: BodySpec = {
  chassis: CHASSIS,
  round: 0.075,
  lines: {
    side: [[FRONT, 0.93], [2.1, 0.955], [1.85, 0.97], [1.0, 0.97], [0.66, 0.965], [0.61, 0.955], [0.56, 0.79], [0.4, 0.795], [0.15, 0.83], [-0.15, 0.88], [-0.45, 0.93], [-0.8, 0.965], [-1.1, 0.97], [-1.9, 0.97], [-2.27, 0.96]],
    crestX: [[FRONT, 0.85], [1.45, 0.85], [1.0, 0.83], [0.66, 0.8], [0.56, 0.66], [0.2, 0.68], [-0.3, 0.73], [-0.8, 0.77], [-1.4, 0.78], [-2.27, 0.81]],
    crestY: [[FRONT, 0.3], [2.22, 0.5], [2.18, 0.625], [2.1, 0.715], [1.96, 0.775], [1.75, 0.808], [1.5, 0.82], [1.25, 0.815], [1.08, 0.79], [1.0, 0.75], [0.94, 0.58], [0.8, 0.55], [0.56, 0.535], [0.2, 0.525], [-0.2, 0.53], [-0.45, 0.57], [-0.62, 0.65], [-0.78, 0.74], [-0.95, 0.805], [-1.15, 0.845], [-1.4, 0.862], [-1.65, 0.852], [-1.9, 0.815], [-2.1, 0.76], [-2.27, 0.7]],
    wingX: [[FRONT, 0.655], [1.8, 0.65], [1.1, 0.645], [0.66, 0.61], [0.56, 0.56], [0.2, 0.58], [-0.4, 0.62], [-1.1, 0.64], [-2.27, 0.67]],
    footX: [[FRONT, 0.625], [1.8, 0.59], [1.45, 0.565], [0.9, 0.555], [0.5, 0.545], [-0.4, 0.56], [-1.1, 0.53], [-2.27, 0.46]],
    valley: [[FRONT, 0.085], [RAMP, 0.09], [1.6, 0.25], [1.3, 0.385], [1.05, 0.475], [0.8, 0.525], [0.3, 0.535], [-0.3, 0.535], [-0.9, 0.53], [-1.4, 0.48], [-1.9, 0.41], [-2.27, 0.37]],
    baseX: [[FRONT, 0.125], [2.0, 0.2], [1.6, 0.275], [1.2, 0.37], [0.8, 0.45], [0.4, 0.49], [0.0, 0.48], [-0.5, 0.41], [-1.1, 0.29], [-1.7, 0.2], [-2.27, 0.15]],
    bodyX: [[FRONT, 0.09], [2.0, 0.155], [1.6, 0.22], [1.2, 0.3], [0.9, 0.38], [0.6, 0.43], [0.3, 0.445], [0.0, 0.43], [-0.5, 0.33], [-1.1, 0.19], [-1.7, 0.1], [-2.27, 0.07]],
    bodyY: [[FRONT, 0.175], [2.18, 0.235], [2.0, 0.33], [1.7, 0.43], [1.4, 0.525], [1.1, 0.615], [0.8, 0.675], [0.4, 0.7], [0.0, 0.7], [-0.5, 0.68], [-1.1, 0.605], [-1.6, 0.51], [-2.27, 0.39]],
    middle: [[FRONT, 0.205], [2.18, 0.28], [2.0, 0.385], [1.7, 0.49], [1.4, 0.58], [1.16, 0.652], [1.03, 0.735], [0.88, 0.85], [0.71, 0.95], [0.53, 1.01], [0.33, 1.035], [0.05, 1.03], [-0.3, 0.975], [-0.7, 0.87], [-1.1, 0.735], [-1.5, 0.6], [-1.9, 0.475], [-2.27, 0.405]],
  },
  at: [FRONT, 2.22, 2.18, 2.1, 2.0, RAMP, 1.86, 1.03, 0.97, 0.94, 0.8, 0.66, 0.61, 0.56, 0.4, 0.28, 0.14, 0.0, -0.18, -0.36, -0.5, -0.62, -0.78, -0.95, -1.1, -1.92, -2.1, -2.27],
  keep: [FRONT, 2.18, 2.0, RAMP, 1.86, 1.03, 0.94, 0.61, 0.56, 0.2, -0.4, -0.78, -1.1, -1.93, -2.27],
  // The tip of the nose leads. The front wings stand a little behind it and are round at their outer corners.
  sweep: [[0, 0], [0.08, 0.012], [0.14, 0.07], [0.6, 0.11], [0.66, 0.09], [0.84, 0.085], [0.97, 0.2]],
  tailSweep: [[0, 0], [0.8, 0], [0.97, 0.05]],
  // The channels beside the nose are black up to the sidepods, and so are the open back of each front wing and the hollow behind it.
  mat: (part, z) => {
    if (part === 'valley' && z > 0.97) return z > RAMP ? 'Trim' : 'Dark';
    if (part === 'side' && z < 0.61 && z > 0.56) return 'Dark';
    return part === 'wing' && z < 1.0 && z > 0.94 ? 'Dark' : undefined;
  },
};

/** The lamp from the front, [x, y]: upright, with its outer edge a little higher. */
const LAMP: Pt[] = [[0.705, 0.335], [0.905, 0.335], [0.93, 0.37], [0.938, 0.665], [0.91, 0.71], [0.72, 0.705], [0.69, 0.67], [0.685, 0.37]];

export function insurgentRTwo(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  for (const t of m.tris) {
    if (t.mat !== 'Paint') continue;
    const n = normalOf(t.p);
    const flat = n[0] / Math.hypot(...n);
    const [x, y, z] = [0, 1, 2].map((k) => (t.p[0][k] + t.p[1][k] + t.p[2][k]) / 3);
    // The inner walls of the front wings and the flanks of the nose are black: only the tongue on top is paint.
    if (z > 1.0 && x > 0.5 && x < 0.67 && flat < -0.5) t.mat = 'Dark';
    else if (z > 1.12 && x < 0.5 && flat > 0.45 && y < b.line.bodyY(z) - 0.01) t.mat = 'Dark';
    // What carries the tip of the nose, down to the floor, is black too.
    else if (z > 1.9 && x < 0.3 && t.p.some((p) => p[1] < 0.14)) t.mat = 'Trim';
  }

  // The windscreen, and a side window that runs out in a point behind the door.
  const cabin = (p: P) => p[1] > 0.61 && p[0] < 0.49 && p[2] < 1.25 && p[2] > -0.6;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.155], [0.19, 1.125], [0.32, 0.98], [0.385, 0.8], [0.345, 0.66], [0.2, 0.575], [0, 0.55]], zone: cabin });
  if (near) m.sticker({ axis: 0, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: [[0.73, 0.71], [0.6, 0.86], [0.46, 0.955], [0.1, 0.955], [-0.26, 0.86], [-0.46, 0.72]], zone: (p) => cabin(p) && p[0] > 0.2 });
  m.sticker({ axis: 0, on: ['Paint'], mat: 'Glass', depth: 0.006, shape: [[0.69, 0.73], [0.57, 0.855], [0.44, 0.935], [0.11, 0.935], [-0.22, 0.85], [-0.38, 0.74]], zone: (p) => cabin(p) && p[0] > 0.2 });

  // The lamps: the ByKolles's upright square window (Luke), with the R-One's lights in it, so that the two Insurgents belong
  // together: a bright inner frame, one big square light and a row of three small ones over it.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.7 && p[0] > 0.6 };
  b.cut({ ...lamp, mat: 'Dark', depth: 0.012, shape: LAMP });
  if (near) m.sticker({ ...lamp, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: [[0.715, 0.351], [0.897, 0.351], [0.915, 0.377], [0.922, 0.658], [0.902, 0.693], [0.727, 0.689], [0.706, 0.662], [0.701, 0.377]] });
  m.sticker({ ...lamp, on: [near ? 'Steel' : 'Dark'], mat: 'Headlight', depth: 0.005, shape: [[0.732, 0.385], [0.885, 0.385], [0.903, 0.415], [0.905, 0.545], [0.885, 0.578], [0.735, 0.578], [0.718, 0.545], [0.716, 0.412]] });
  if (near) for (const x of [0.757, 0.812, 0.867]) m.sticker({ ...lamp, on: ['Steel'], mat: 'Headlight', depth: 0.005, shape: [[x - 0.019, 0.615], [x + 0.019, 0.615], [x + 0.02, 0.657], [x - 0.018, 0.659]] });

  // The open top over each front wheel, and slats beside the cabin.
  b.cut({ axis: 1, mat: 'Dark', depth: near ? 0.03 : 0.004, shape: [[0.69, 1.64], [0.91, 1.64], [0.91, 1.26], [0.69, 1.26]], zone: (p) => p[1] > 0.6 });
  if (near) for (let i = 0; i < 5; i++) m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.5, 0.2 - i * 0.075], [0.63, 0.16 - i * 0.075], [0.63, 0.12 - i * 0.075], [0.5, 0.16 - i * 0.075]], zone: (p) => p[1] < 0.62 && p[1] > 0.45 });

  // The sidepod is cut away below, from the hollow behind the front wing to the middle of the door.
  b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.09, shape: [[0.56, 0.08], [0.56, 0.43], [0.42, 0.37], [-0.5, 0.08]], zone: (p) => p[0] > 0.7 && p[2] < 0.57 });

  if (near) {
    // Two vanes stand in each channel, and a winglet wraps round each front corner under the lamp.
    for (const x of [0.3, 0.47]) m.plate('Trim', [[x, 0.066, 2.2], [x, 0.26, 2.06], [x, 0.3, 1.8], [x, 0.066, 1.8]], [0.013, 0, 0]);
    m.plate('Trim', [[0.72, 0.29, 2.215], [0.9, 0.29, 2.165], [0.972, 0.325, 1.9], [0.93, 0.31, 1.93]], [0, 0.012, 0]);
    m.plate('Trim', [[0.86, 0.12, 2.28], [0.972, 0.125, 2.19], [0.972, 0.16, 1.9], [0.93, 0.14, 1.95]], [0, 0.012, 0]);
  }

  // The back: a black panel with slats in each corner, and the block with the badge.
  const z = -2.255;
  m.face('Trim', [[0.58, 0.29, z], [0.93, 0.29, z], [0.93, 0.63, z], [0.68, 0.63, z], [0.58, 0.45, z]], { dir: [0, 0, -1] });
  if (near) for (const [y, x] of [[0.36, 0.6], [0.43, 0.61], [0.5, 0.63], [0.57, 0.66]]) m.plate('Dark', [[x, y, z], [0.925, y, z], [0.925, y, z - 0.05], [x, y, z - 0.05]], [0, 0.014, 0]);
  if (near) m.hexa('Trim', [[0, 0.33, -2.2], [0.2, 0.33, -2.2], [0.2, 0.37, -2.2], [0, 0.395, -2.2], [0, 0.265, -2.31], [0.12, 0.265, -2.31], [0.12, 0.36, -2.31], [0, 0.375, -2.31]]);
  // A strip of red light runs up the rear edge of each wing plate.
  const strip: P[] = [[0.889, 0.5, -2.296], [0.889, 0.5, -2.323], [0.889, 1.06, -2.323], [0.889, 1.06, -2.296]];
  if (near) m.plate('Taillight', strip, [0.007, 0, 0]);
  else m.face('Taillight', strip, { dir: [1, 0, 0] });
  // From far away the tail is one black opening.
  if (!near) m.face('Dark', [[0, 0.09, -2.25], [0.72, 0.09, -2.25], [0.72, 0.36, -2.25], [0, 0.36, -2.25]], { dir: [0, 0, -1] });

  underside(m, detail, {
    splitter: [[0, 2.325], [0.3, 2.31], [0.62, 2.28], [0.86, 2.3], [0.96, 2.25], [0.972, 2.08]],
    plate: [[-1.93, 1.098], [-2.325, 1.098], [-2.325, 0.44], [-2.14, 0.44], [-1.96, 0.72]],
    plateMat: 'Paint',
  });

  const whole = m.mirrored();
  // The flat mouth of the intake on the roof, and the fin: level to the wing, with its last corner cut off.
  hump(whole, detail, [
    { z: 0.5, x: 0, foot: 0.19, shoulder: 0.17, base: 1.01, top: 1.085 },
    { z: 0.34, x: 0, foot: 0.18, shoulder: 0.15, base: 1.02, top: 1.096 },
    { z: 0.0, x: 0, foot: 0.12, shoulder: 0.08, base: 1.0, top: 1.098 },
    { z: -0.45, x: 0, foot: 0.05, shoulder: 0.02, base: 0.92, top: 1.098 },
  ]);
  fin(whole, detail, [[-0.3, 0.93, 1.098], [-0.9, 0.77, 1.098], [-1.55, 0.55, 1.098], [-1.78, 0.48, 1.098], [-1.95, 0.44, 0.95]], 'Paint');
  // The swan's neck (Luke): a black arm from the top of the fin over the cut corner, down onto the wing.
  fin(whole, detail, [[-1.72, 1.045, 1.098], [-1.9, 1.045, 1.098], [-2.0, 1.04, 1.09], [-2.07, 0.953, 1.06], [-2.1, 0.953, 1.0]], 'Trim');
  if (near) {
    mirrors(whole, [0.66, 0.925, 1.0], [0.66, 0.76, 1.03]);
    const on = (at: number, up: number): P => [0.02, b.height(0, at) + up, at];
    whole.hexa('Trim', [on(1.13, 0), on(1.13, 0.014), on(1.105, 0.014), on(1.105, 0), on(0.7, 0), on(0.7, 0.014), on(0.68, 0.014), on(0.68, 0)].map(([x, y, at], i): P => [x + (i % 4 < 2 ? 0 : 0.012), y, at]));
    tube(whole, 'Trim', [[0, 1.08, 0.05], [0, 1.0995, 0.04]], [0.03, 0.05]);
  }
  return assemble(whole, detail, 'painted');
}
