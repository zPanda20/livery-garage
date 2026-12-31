import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Porsche 911 GT3 R (991) of 2019, after Luke's pictures of the green and white car: the late 2010s step after the 997
 * (`porsche997.ts`). One tall mouth across the whole nose, one wide outlet in the bonnet, slats over the front wheels, a slanted
 * intake in a very wide haunch, slim lamps under an open black tail, and a wing on two latticed supports.
 */
const SPEC: GtSpec = {
  chassis: { ...CHASSIS, under: [[2, 0.11], [-1.74, 0.11], [-1.8, 0.13], [-1.9, 0.2]] },
  lines: {
    sill: [[1.8, 0.95], [1.36, 0.98], [0.97, 0.97], [0.8, 0.93], [0.5, 0.925], [-0.5, 0.925], [-0.9, 0.975], [-1.36, 0.99], [-1.84, 0.965]],
    belt: [[1.8, 0.96], [1.36, 0.985], [0.97, 0.965], [0.75, 0.9], [0.4, 0.872], [0.0, 0.872], [-0.4, 0.895], [-0.7, 0.95], [-0.95, 0.982], [-1.36, 0.995], [-1.84, 0.975]],
    beltY: [[1.8, 0.44], [0.9, 0.52], [0.0, 0.58], [-0.8, 0.6], [-1.84, 0.56]],
    edge: [[1.8, 0.89], [1.36, 0.93], [0.97, 0.905], [0.6, 0.852], [0.0, 0.84], [-0.4, 0.86], [-0.7, 0.9], [-0.95, 0.928], [-1.36, 0.94], [-1.84, 0.915]],
    edgeY: [[1.8, 0.66], [1.6, 0.708], [1.36, 0.74], [1, 0.742], [0.6, 0.715], [0.3, 0.705], [0, 0.705], [-0.5, 0.725], [-0.9, 0.765], [-1.36, 0.785], [-1.6, 0.765], [-1.84, 0.7]],
    crestX: [[1.8, 0.75], [1.36, 0.775], [0.9, 0.785], [0.4, 0.8], [-0.4, 0.8], [-0.8, 0.8], [-1.36, 0.8], [-1.84, 0.77]],
    crestY: [[1.8, 0.742], [1.6, 0.785], [1.36, 0.806], [1, 0.806], [0.6, 0.775], [0.3, 0.753], [0, 0.75], [-0.5, 0.768], [-0.9, 0.822], [-1.36, 0.85], [-1.6, 0.835], [-1.84, 0.79]],
    innerX: [[1.8, 0.47], [1.36, 0.53], [0.9, 0.66], [0.5, 0.755], [-0.4, 0.76], [-0.9, 0.7], [-1.4, 0.6], [-1.84, 0.52]],
    innerY: [[1.8, 0.672], [1.6, 0.72], [1.36, 0.76], [0.9, 0.8], [0.5, 0.775], [-0.4, 0.772], [-0.9, 0.845], [-1.4, 0.862], [-1.84, 0.815]],
    middle: [[1.8, 0.695], [1.6, 0.752], [1.36, 0.803], [0.9, 0.862], [0.5, 0.87], [-1, 0.86], [-1.5, 0.872], [-1.84, 0.836]],
  },
  at: [1.8, 0.95, 0.8, 0.5, 0.0, -0.4, -0.7, -0.88, -1.84],
  keep: [1.8, 0.8, 0.3, -0.15, -0.8, -1.84],
  // The nose rolls over in one soft curve above the mouth.
  nose: [
    [[0, 0.11, 2.2], [0, 0.27, 2.235], [0, 0.43, 2.245], [0, 0.53, 2.2], [0, 0.605, 2.07]],
    [[0.24, 0.11, 2.19], [0.24, 0.27, 2.225], [0.24, 0.43, 2.235], [0.24, 0.53, 2.188], [0.22, 0.607, 2.055]],
    [[0.46, 0.11, 2.15], [0.46, 0.27, 2.182], [0.46, 0.43, 2.19], [0.45, 0.532, 2.14], [0.41, 0.612, 2.02]],
    [[0.66, 0.11, 2.07], [0.665, 0.27, 2.1], [0.66, 0.43, 2.1], [0.64, 0.532, 2.06], [0.58, 0.63, 1.97]],
    [[0.82, 0.11, 1.965], [0.83, 0.27, 1.99], [0.82, 0.43, 1.985], [0.79, 0.54, 1.955], [0.72, 0.685, 1.89]],
    [[0.91, 0.11, 1.86], [0.925, 0.27, 1.875], [0.915, 0.43, 1.87], [0.88, 0.55, 1.86], [0.815, 0.705, 1.835]],
  ],
  // The tail: hollow under the lip, then a band that bulges, and corners that are nearly as wide as the haunches.
  tail: [
    [[0, 0.25, -2.2], [0, 0.46, -2.275], [0, 0.6, -2.28], [0, 0.71, -2.2], [0, 0.8, -2.1]],
    [[0.38, 0.25, -2.19], [0.38, 0.46, -2.262], [0.38, 0.6, -2.265], [0.38, 0.71, -2.19], [0.37, 0.795, -2.09]],
    [[0.62, 0.245, -2.15], [0.63, 0.46, -2.205], [0.63, 0.6, -2.2], [0.61, 0.715, -2.13], [0.57, 0.78, -2.04]],
    [[0.81, 0.235, -2.06], [0.83, 0.46, -2.1], [0.825, 0.6, -2.09], [0.8, 0.705, -2.03], [0.73, 0.77, -1.96]],
    [[0.925, 0.22, -1.94], [0.945, 0.46, -1.965], [0.935, 0.6, -1.95], [0.895, 0.695, -1.92], [0.82, 0.77, -1.89]],
  ],
  foot: [[0, 0.95], [0.27, 0.93], [0.5, 0.855], [0.65, 0.745], [0.74, 0.58]],
  roof: [
    [0.13, [0.705, 0.965], [0.58, 1.125], 1.178],
    [-0.05, [0.71, 0.98], [0.585, 1.152], 1.201],
    [-0.3, [0.7, 0.985], [0.575, 1.155], 1.206],
    [-0.7, [0.66, 0.975], [0.545, 1.12], 1.172],
    [-1.1, [0.595, 0.955], [0.5, 1.045], 1.096],
    [-1.48, [0.52, 0.915], [0.44, 0.958], 0.995],
    [-1.84, [0.43, 0.84], [0.37, 0.85], 0.875],
  ],
  hidden: [0.45, -1.2],
};

/** A straight bar seen from the left, from [z, y] to [z, y]. */
const bar = ([a, b]: Pt, [c, d]: Pt, wide = 0.036): Pt[] => {
  const n = Math.hypot(c - a, d - b);
  const [u, v] = [((d - b) / n) * wide * 0.5, (-(c - a) / n) * wide * 0.5];
  return [[a + u, b + v], [c + u, d + v], [c - u, d - v], [a - u, b - v]];
};
/** The wing's latticed supports: two leaning posts, a third between them, and a brace. */
const LATTICE: Pt[][] = [
  bar([-2.16, 0.79], [-2.35, 1.12], 0.042),
  bar([-1.9, 0.85], [-2.12, 1.075]),
  bar([-2.08, 0.82], [-2.12, 1.075], 0.026),
  bar([-2.26, 0.96], [-2.12, 1.075], 0.026),
];

export function porsche991(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.735 && p[0] < 0.79;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  b.glass({ ...side, shape: [[0.53, 0.778], [0.18, 1.06], [-0.02, 1.112], [-0.36, 1.12], [-0.44, 0.79], [0.0, 0.775]], zone: cabin });
  b.glass({ ...side, shape: [[-0.465, 0.793], [-0.385, 1.118], [-0.74, 1.078], [-1.1, 0.985], [-1.33, 0.902], [-1.2, 0.873], [-0.8, 0.818]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -0.76], [0.42, -0.8], [0.45, -0.9], [0.38, -1.6], [0, -1.66]], zone: (p) => p[1] > 0.87 && p[0] < 0.54 });

  // One tall mouth from corner to corner, with two leaning struts deep in it, and a thin blade across the top of each outer part.
  b.cut({ ...front, mat: 'Dark', depth: 0.07, shape: [[0, 0.13], [0.76, 0.14], [0.815, 0.2], [0.805, 0.33], [0.73, 0.392], [0.48, 0.41], [0, 0.412]] });
  m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: near ? 0.05 : 0.004, shape: [[0.43, 0.12], [0.49, 0.12], [0.535, 0.42], [0.475, 0.42]], zone: (p) => p[1] < 0.42 && p[2] > 1.9 });
  if (near) m.sticker({ ...front, on: ['Dark'], mat: 'Paint', depth: 0.055, shape: [[0.54, 0.348], [0.8, 0.335], [0.775, 0.36], [0.54, 0.37]], zone: (p) => p[1] < 0.42 && p[2] > 1.85 });
  // An upright slot at the corner, ahead of the wheel.
  if (near) b.cut({ ...front, mat: 'Dark', depth: 0.03, shape: [[0.855, 0.15], [0.905, 0.15], [0.9, 0.4], [0.865, 0.42]] });

  // Big oval lamps, far out on the wings: dark glass with a ring in the middle and four bright points round it.
  const [lx, ly, r] = [0.71, 0.62, 0.13];
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 };
  b.cut({ ...lamp, mat: 'Dark', depth: 0.008, shape: disc(lx, ly, r, near ? 16 : 8, 0.92) });
  if (near) {
    m.sticker({ ...lamp, on: ['Dark'], mat: 'Glass', depth: 0.01, shape: disc(lx, ly, r - 0.01, 16, 0.92) });
    m.sticker({ ...lamp, on: ['Glass'], mat: 'Steel', depth: 0.003, shape: disc(lx, ly, 0.046, 10, 0.92) });
    m.sticker({ ...lamp, on: ['Steel'], mat: 'Headlight', depth: 0.003, shape: disc(lx, ly, 0.032, 8, 0.92) });
    for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.sticker({ ...lamp, on: ['Glass'], mat: 'Headlight', depth: 0.004, shape: disc(lx + i * 0.056, ly + j * 0.062, 0.027, 6) });
  } else m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.006, shape: disc(lx, ly, 0.095, 8, 0.92) });

  // The bonnet: one wide outlet that the big mouth feeds, behind a raised lip.
  const bonnet = (p: P) => p[2] > 0.95 && p[1] > 0.55 && p[0] < 0.72;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.05, shape: [[0, 1.83], [0.29, 1.79], [0.43, 1.6], [0.4, 1.575], [0, 1.64]], zone: bonnet });
  if (near) {
    const y = (x: number, z: number) => b.height(x, z);
    const lip: Pt[] = [[0, 1.835], [0.295, 1.795], [0.438, 1.6]];
    for (let i = 1; i < lip.length; i++) {
      const [[x0, z0], [x1, z1]] = [lip[i - 1], lip[i]];
      const [h0, h1] = [i === 2 ? 0.02 : 0.024, i === 2 ? 0 : 0.02];
      const at = (x: number, z: number, h: number): P => [x, y(x, z) + h, z];
      m.face('Paint', [at(x0, z0 + 0.05, 0), at(x1 + (i === 2 ? 0 : 0.03), z1 + 0.05, 0), at(x1, z1, h1), at(x0, z0, h0)], { dir: [0, 1, 0.4] });
      m.face('Dark', [at(x0, z0, h0), at(x1, z1, h1), at(x1, z1, -0.01), at(x0, z0, -0.01)], { dir: [0, 0, -1] });
    }
    for (const [p, q] of [[[0.43, 1.57], [0.5, 1.3]], [[0.5, 1.3], [0.66, 0.92]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: bonnet });
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: disc(0.3, 2.0, 0.035, 8, 0.6), zone: (p) => p[1] > 0.45 });
  }

  // Slats over the front wheels.
  if (near) for (let i = 0; i < 5; i++) {
    const z = 1.5 - i * 0.072;
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.6, z + 0.012], [0.83, z - 0.018], [0.83, z - 0.044], [0.6, z - 0.014]], zone: (p) => p[1] > 0.7 && p[0] < 0.88 });
  } else m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.64, 1.46], [0.8, 1.46], [0.8, 1.22], [0.64, 1.22]], zone: (p) => p[1] > 0.7 });

  // The flank: open behind the front wheel, and a slanted intake in the haunch.
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[0.96, 0.12], [0.96, 0.42], [0.9, 0.4], [0.79, 0.2], [0.79, 0.12]], zone: (p) => p[0] > 0.78 });
  b.cut({ ...side, mat: 'Dark', depth: 0.04, shape: [[-0.86, 0.762], [-0.98, 0.752], [-1.0, 0.725], [-0.89, 0.585], [-0.78, 0.5], [-0.745, 0.512], [-0.775, 0.65]], zone: flank });
  // The tyre's air leaves through a slit behind the rear wheel.
  if (near) b.cut({ ...side, mat: 'Dark', depth: 0.03, shape: [[-1.725, 0.62], [-1.765, 0.5], [-1.8, 0.5], [-1.79, 0.655], [-1.75, 0.665]], zone: flank });

  // The tail: slim lamps that taper round the corners, and between them an open black slot under the lip.
  const back = { ...rear, zone: (p: P) => p[2] < -1.84 };
  b.cut({ ...back, mat: 'Dark', depth: 0.04, shape: [[0, 0.645], [0.4, 0.638], [0.4, 0.775], [0, 0.785]] });
  b.cut({ ...back, mat: 'Dark', depth: 0.008, shape: [[0.405, 0.65], [0.68, 0.648], [0.91, 0.676], [0.895, 0.688], [0.7, 0.716], [0.405, 0.73]] });
  m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: near ? 0.01 : 0.006, shape: [[0.415, 0.692], [0.68, 0.682], [0.9, 0.681], [0.7, 0.71], [0.415, 0.723]] });
  if (near) m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.006, shape: [[0.415, 0.659], [0.66, 0.657], [0.79, 0.67], [0.415, 0.674]] });

  // The bumper: a big meshed opening in each corner, a painted panel in the middle over the exhaust.
  b.cut({ ...back, mat: 'Dark', depth: 0.05, shape: [[0.42, 0.26], [0.86, 0.25], [0.9, 0.3], [0.9, 0.46], [0.84, 0.5], [0.52, 0.475], [0.42, 0.4]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.05, shape: [[0, 0.255], [0.23, 0.255], [0.17, 0.36], [0, 0.36]] });
  if (near) {
    for (const y of [0.37]) m.sticker({ ...back, on: ['Dark'], mat: 'Trim', depth: 0.02, shape: [[0.43, y], [0.89, y], [0.89, y + 0.008], [0.43, y + 0.008]] });
    m.sticker({ ...rear, on: ['Dark'], mat: 'Steel', depth: 0.07, shape: disc(0.056, 0.305, 0.044, 10) });
    m.sticker({ ...rear, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(0.056, 0.305, 0.034, 10) });
    m.sticker({ ...rear, mat: 'Dark', depth: 0.003, shape: stroke([0, 0.49], [0.36, 0.49], 0.007) });
    m.sticker({ ...rear, mat: 'Dark', depth: 0.003, shape: stroke([0.36, 0.49], [0.42, 0.41], 0.007) });
    b.lines([[[0.74, 0.2], [0.69, 0.72]], [[-0.46, 0.22], [-0.62, 0.52]], [[-0.62, 0.52], [-0.47, 0.775]], [[0.74, 0.2], [-0.46, 0.22]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.006, shape: [[-0.3, 0.66], [-0.47, 0.665], [-0.47, 0.692], [-0.3, 0.687]], zone: flank });
  }
  // The lip of the tail: a black spoiler that arches over the slot.
  const lip: P[] = [[0, 0.866, -1.82], [0.44, 0.845, -1.81], [0.5, 0.832, -2.18], [0, 0.862, -2.27]];
  if (near) {
    m.plate('Trim', lip, [0, 0.014, 0]);
    m.face('Trim', [[0.44, 0.845, -1.81], [0.5, 0.832, -2.18], [0.68, 0.775, -2.03], [0.66, 0.79, -1.84]], { dir: [0.4, 1, 0] });
    m.face('Trim', [[0, 0.8, -2.1], [0.5, 0.785, -2.06], [0.5, 0.832, -2.18], [0, 0.862, -2.27]], { dir: [0, -0.5, -1] });
    m.face('Trim', [[0.5, 0.785, -2.06], [0.68, 0.77, -2.0], [0.68, 0.775, -2.03], [0.5, 0.832, -2.18]], { dir: [0.3, 0, -1] });
  } else m.face('Trim', lip, { dir: [0, 1, 0.3] });

  b.mirror([0.885, 0.89, 0.42], [0.765, 0.775, 0.46]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.46, 2.33], [0.74, 2.22], [0.92, 2.03], [0.99, 1.82]],
    sill: [[0.8, 0.13], [-0.93, 0.13]],
    dives: [[[0.8, 0.17, 2.03], [0.87, 0.175, 1.98], [0.985, 0.27, 1.8], [0.91, 0.275, 1.78]]],
    // A flat tray that reaches far out, with deep fins under it.
    diffuser: { edge: [[0, 0.215, -2.3], [0.3, 0.215, -2.295], [0.6, 0.21, -2.27], [0.82, 0.2, -2.17], [0.83, 0.12, -2.16]], fins: [0.14, 0.38, 0.62] },
    wing: { lift: 0.005, mat: 'Paint2', half: 0.95, support: { x: 0.53, shapes: LATTICE } },
    plate: { shape: [[-1.98, 1.03], [-1.98, 1.16], [-2.03, 1.2], [-2.42, 1.215], [-2.41, 1.02]], mat: 'Paint2' },
  });
  const whole = m.mirrored();
  // The driver's round intake stands on the right of the bonnet only.
  if (near) {
    whole.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: disc(-0.27, 1.38, 0.06, 10), zone: (p) => p[1] > 0.7 && p[2] > 1 });
    whole.sticker({ axis: 1, on: ['Dark'], mat: 'Steel', depth: 0.003, shape: disc(-0.27, 1.38, 0.044, 8), zone: (p) => p[1] > 0.7 && p[2] > 1 });
  }
  return assemble(whole, detail, 'dark');
}
