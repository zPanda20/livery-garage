import type { Detail, Node, P, Pt } from '../mesh';
import { inside, joined } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Aston Martin V12 Vantage GT3 of 2012, after Luke's pictures. It is the sister of the GTE class's V8 Vantage and began as its
 * body, moved to this class's axles. Its own are the six openings in the bonnet, a grille without lamps, the big black vent behind
 * the front wheel with its slats, the clear lamps in a red frame, and a painted rear bumper with two meshes over tall slatted corners.
 * The class's Vantage of 2024 is another shape altogether.
 */
const SPEC: GtSpec = {
  chassis: { ...CHASSIS, under: [[2, 0.1], [-1.72, 0.12], [-1.78, 0.36], [-1.95, 0.37]] },
  lines: {
    sill: [[1.8, 0.94], [1.36, 0.97], [0.96, 0.965], [0.71, 0.93], [0.4, 0.905], [-0.56, 0.905], [-0.94, 0.965], [-1.36, 0.985], [-1.82, 0.965]],
    belt: [[1.8, 0.95], [1.36, 0.988], [0.96, 0.975], [0.71, 0.925], [0.4, 0.89], [0.0, 0.88], [-0.51, 0.885], [-0.88, 0.96], [-1.36, 0.993], [-1.82, 0.965]],
    beltY: [[1.8, 0.4], [0.91, 0.5], [0.0, 0.5], [-0.81, 0.55], [-1.82, 0.56]],
    edge: [[1.8, 0.895], [1.36, 0.935], [0.96, 0.915], [0.61, 0.865], [0.0, 0.84], [-0.51, 0.845], [-0.92, 0.915], [-1.36, 0.95], [-1.82, 0.905]],
    edgeY: [[1.8, 0.59], [1.62, 0.665], [1.36, 0.718], [1.02, 0.714], [0.51, 0.71], [0.0, 0.72], [-0.51, 0.73], [-0.92, 0.737], [-1.36, 0.755], [-1.82, 0.735]],
    crestX: [[1.8, 0.75], [1.36, 0.77], [0.92, 0.79], [0.41, 0.79], [-0.51, 0.785], [-0.92, 0.82], [-1.36, 0.815], [-1.82, 0.77]],
    crestY: [[1.8, 0.658], [1.62, 0.735], [1.36, 0.765], [1.02, 0.762], [0.51, 0.775], [0.0, 0.775], [-0.51, 0.785], [-0.92, 0.8], [-1.36, 0.815], [-1.82, 0.79]],
    innerX: [[1.8, 0.45], [1.36, 0.52], [0.92, 0.63], [0.41, 0.725], [-0.51, 0.73], [-0.92, 0.688], [-1.42, 0.61], [-1.82, 0.5]],
    innerY: [[1.8, 0.635], [1.62, 0.68], [1.36, 0.725], [0.92, 0.775], [0.41, 0.8], [-0.51, 0.815], [-0.92, 0.845], [-1.42, 0.87], [-1.82, 0.862]],
    middle: [[1.8, 0.66], [1.62, 0.705], [1.36, 0.76], [0.92, 0.828], [0.41, 0.86], [-1.02, 0.86], [-1.52, 0.88], [-1.82, 0.888]],
  },
  at: [1.8, 0.95, 0.85, 0.71, 0.46, -0.02, -0.51, -0.86, -1.82],
  keep: [1.8, 0.71, 0.3, -0.15, -0.61, -1.82],
  nose: [
    [[0, 0.1, 2.22], [0, 0.2, 2.26], [0, 0.36, 2.255], [0, 0.5, 2.205], [0, 0.585, 2.06]],
    [[0.24, 0.1, 2.21], [0.24, 0.2, 2.248], [0.24, 0.36, 2.24], [0.24, 0.495, 2.185], [0.22, 0.582, 2.04]],
    [[0.45, 0.1, 2.165], [0.45, 0.2, 2.198], [0.45, 0.36, 2.185], [0.44, 0.48, 2.13], [0.4, 0.563, 2.005]],
    [[0.65, 0.1, 2.08], [0.65, 0.2, 2.107], [0.65, 0.36, 2.09], [0.63, 0.472, 2.04], [0.58, 0.553, 1.95]],
    [[0.815, 0.1, 1.97], [0.82, 0.2, 1.988], [0.815, 0.36, 1.97], [0.795, 0.475, 1.935], [0.745, 0.56, 1.89]],
    [[0.9, 0.1, 1.87], [0.905, 0.2, 1.882], [0.905, 0.36, 1.87], [0.885, 0.485, 1.852], [0.845, 0.565, 1.835]],
  ],
  // The bumper's middle comes down to the diffuser as a frame. Outside of it the paint ends high, behind the wheels.
  tail: [
    [[0, 0.13, -2.12], [0, 0.52, -2.205], [0, 0.645, -2.235], [0, 0.8, -2.19], [0, 0.888, -2.22]],
    [[0.33, 0.13, -2.105], [0.33, 0.52, -2.185], [0.33, 0.645, -2.21], [0.33, 0.795, -2.16], [0.33, 0.878, -2.185]],
    [[0.645, 0.13, -2.03], [0.655, 0.52, -2.1], [0.61, 0.655, -2.125], [0.59, 0.78, -2.065], [0.57, 0.835, -2.065]],
    [[0.68, 0.45, -2.03], [0.77, 0.54, -2.04], [0.795, 0.66, -2.005], [0.775, 0.745, -1.955], [0.73, 0.788, -1.94]],
    [[0.915, 0.37, -1.88], [0.92, 0.49, -1.885], [0.905, 0.65, -1.885], [0.885, 0.71, -1.865], [0.845, 0.755, -1.855]],
  ],
  foot: [[0, 0.88], [0.26, 0.855], [0.49, 0.77], [0.64, 0.64], [0.725, 0.45]],
  roof: [
    [0.1, [0.69, 0.92], [0.57, 1.07], 1.155],
    [-0.13, [0.695, 0.95], [0.575, 1.11], 1.185],
    [-0.46, [0.69, 0.965], [0.565, 1.13], 1.2],
    [-0.81, [0.67, 0.96], [0.545, 1.115], 1.19],
    [-1.12, [0.64, 0.95], [0.525, 1.07], 1.143],
    [-1.47, [0.595, 0.915], [0.505, 0.98], 1.03],
    [-1.82, [0.49, 0.875], [0.425, 0.892], 0.908],
  ],
  hidden: [0.3, -1.22],
};

/** On each side two thin bars carry the wing: [z, y]. */
const BARS: Pt[][] = [
  [[-1.87, 0.86], [-1.9, 0.86], [-1.955, 1.095], [-1.925, 1.095]],
  [[-1.96, 0.86], [-1.99, 0.86], [-2.12, 1.095], [-2.09, 1.095]],
];

export function astonMartinV12(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.785 && p[0] < 0.74;
  const flank = (p: P) => p[0] > 0.74;

  b.windscreen();
  // The door's window, and the one behind it that ends in a point.
  b.glass({ ...side, shape: [[0.43, 0.807], [0.17, 0.96], [-0.04, 1.045], [-0.27, 1.09], [-0.5, 1.095], [-0.7, 1.08], [-0.62, 0.84], [-0.2, 0.812]], zone: cabin });
  b.glass({ ...side, shape: [[-0.67, 0.875], [-0.745, 1.072], [-0.95, 1.045], [-1.14, 0.985], [-1.02, 0.9]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -1.05], [0.48, -1.09], [0.495, -1.17], [0.475, -1.47], [0.42, -1.74], [0.36, -1.795], [0, -1.81]], zone: (p) => p[1] > 0.89 && p[0] < 0.56 });

  // The grille: tall in the middle, with shoulders that dip to the ends. It is one black hole, without the GTE car's lamps.
  joined(b, { ...front, mat: 'Dark', depth: 0.05 }, [
    [[0, 0.3], [0.36, 0.302], [0.36, 0.448], [0.31, 0.486], [0.2, 0.495], [0, 0.498]],
    [[0.36, 0.302], [0.42, 0.304], [0.42, 0.418], [0.36, 0.448]],
    [[0.42, 0.304], [0.462, 0.308], [0.5, 0.336], [0.517, 0.37], [0.5, 0.4], [0.42, 0.418]],
  ], 0, [0.36, 0.42]);
  // The mouth: an arch that ends in black corners, each behind a strut that bends down and in.
  b.cut({ ...front, mat: 'Dark', depth: 0.07, shape: [[0, 0.112], [0.62, 0.112], [0.602, 0.142], [0.57, 0.186], [0.53, 0.218], [0.48, 0.234], [0, 0.236]] });
  inside(b, front, 'Paint', [[[0.468, 0.234], [0.498, 0.23], [0.45, 0.165], [0.42, 0.172]], [[0.42, 0.172], [0.45, 0.165], [0.4, 0.113], [0.355, 0.113]]], 0.066);
  if (near) {
    const frame: Pt[] = [[0, 0.504], [0.2, 0.501], [0.314, 0.492], [0.364, 0.454], [0.421, 0.424], [0.503, 0.406], [0.523, 0.371], [0.505, 0.332], [0.465, 0.302], [0, 0.294]];
    for (let i = 1; i < frame.length; i++) m.sticker({ ...front, mat: 'Paint2', on: ['Paint'], depth: 0.004, shape: stroke(frame[i - 1], frame[i], 0.012) });
  }

  // Leaf-shaped lamps that climb outwards along the wing, with two round lights.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.7 && p[1] > 0.44 };
  b.cut({ ...lamp, mat: 'Dark', depth: 0.008, shape: [[0.42, 0.482], [0.44, 0.525], [0.51, 0.572], [0.61, 0.608], [0.71, 0.622], [0.782, 0.612], [0.79, 0.575], [0.745, 0.518], [0.64, 0.478], [0.5, 0.466]] });
  for (const [x, y] of [[0.535, 0.522], [0.662, 0.548]]) {
    if (near) m.sticker({ ...lamp, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: disc(x, y, 0.042, 10) });
    m.sticker({ ...lamp, on: near ? ['Steel'] : ['Dark'], mat: 'Headlight', depth: 0.005, shape: disc(x, y, 0.034, near ? 10 : 6) });
  }

  // The bonnet's six openings: two across the middle, and two beside them on each side.
  const bonnet = (p: P) => p[2] > 0.7 && p[1] > 0.5 && p[0] < 0.75;
  const hole = { axis: 1 as const, zone: bonnet, mat: 'Dark' as const, wall: 'Dark' as const, depth: 0.035 };
  b.cut({ ...hole, shape: [[0, 1.76], [0.14, 1.75], [0.17, 1.58], [0, 1.58]] });
  b.cut({ ...hole, shape: [[0, 1.35], [0.19, 1.34], [0.21, 1.18], [0, 1.18]] });
  b.cut({ ...hole, shape: [[0.265, 1.7], [0.375, 1.7], [0.44, 1.43], [0.29, 1.43]] });
  b.cut({ ...hole, shape: [[0.3, 1.34], [0.43, 1.34], [0.56, 0.96], [0.34, 0.96]] });
  if (near) for (const [p, q] of [[[0.36, 2.1], [0.5, 1.94]], [[0.5, 1.94], [0.66, 1.64]], [[0.66, 1.64], [0.7, 0.8]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: (p) => p[1] > 0.45 && p[2] > 0.5 });

  // Behind the front wheel a black vent runs from the wing down to the sill, cut into the front of the door, with upright slats.
  joined(b, { ...side, mat: 'Trim', depth: near ? 0.045 : 0.004, zone: flank }, [
    [[0.985, 0.655], [0.555, 0.655], [0.555, 0.46], [0.905, 0.46]],
    [[0.905, 0.46], [0.555, 0.46], [0.555, 0.112], [0.6, 0.112], [0.785, 0.25]],
  ], 1, [0.46]);
  if (near) for (const z of [0.61, 0.665, 0.72, 0.775]) m.sticker({ ...side, on: ['Trim'], mat: 'Dark', depth: 0.004, shape: [[z, 0.31], [z, 0.5], [z + 0.03, 0.5], [z + 0.03, 0.31]], zone: flank });

  // The tail: a red frame round a clear lamp on each side, which wraps round the corner.
  b.cut({ ...rear, mat: near ? 'Dark' : 'Taillight', depth: 0.006, shape: [[0.335, 0.668], [0.79, 0.668], [0.8, 0.7], [0.765, 0.752], [0.64, 0.79], [0.375, 0.806]] });
  if (near) {
    m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.004, shape: [[0.345, 0.675], [0.782, 0.675], [0.79, 0.7], [0.758, 0.746], [0.636, 0.782], [0.382, 0.798]] });
    m.sticker({ ...rear, on: ['Taillight'], mat: 'Steel', depth: 0.003, shape: [[0.362, 0.711], [0.72, 0.711], [0.732, 0.724], [0.72, 0.738], [0.62, 0.755], [0.374, 0.761]] });
    m.sticker({ ...rear, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke([0, 0.668], [0.34, 0.668], 0.008) });
    m.sticker({ ...rear, on: ['Paint'], mat: 'Taillight', depth: 0.004, shape: [[0, 0.852], [0.105, 0.852], [0.105, 0.868], [0, 0.868]] });
  }
  // The bumper: a mesh on each side, and under it one black opening whose corners are filled with slats.
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0.335, 0.447], [0.318, 0.478], [0.338, 0.512], [0.52, 0.512], [0.632, 0.482], [0.632, 0.428], [0.6, 0.428]] });
  b.cut({ ...rear, mat: 'Dark', depth: near ? 0.07 : 0.01, shape: [[0, 0.13], [0.615, 0.13], [0.6, 0.34], [0.57, 0.395], [0.53, 0.418], [0, 0.424]] });
  if (near) {
    inside(b, rear, 'Trim', [0.18, 0.225, 0.27, 0.315, 0.36].map((y): Pt[] => [[0.31, y], [0.6, y], [0.6, y + 0.012], [0.3, y + 0.012]]), 0.02);
    inside(b, rear, 'Trim', [[[0.27, 0.131], [0.3, 0.131], [0.285, 0.42], [0.255, 0.42]], [[0, 0.131], [0.27, 0.131], [0.255, 0.23], [0, 0.23]]], 0.05);
    inside(b, rear, 'Steel', [0.27, 0.295, 0.32, 0.345].map((y): Pt[] => [[0, y], [0.2, y], [0.2, y + 0.006], [0, y + 0.006]]), 0.03);
    inside(b, rear, 'Trim', [[[0.34, 0.47], [0.62, 0.462], [0.62, 0.468], [0.34, 0.476]]], 0.008);
    b.lines([[[0.55, 0.77], [0.555, 0.66]], [[-0.64, 0.82], [-0.63, 0.6]], [[-0.63, 0.6], [-0.45, 0.28]]], flank);
    m.sticker({ ...side, mat: 'Trim', depth: 0.005, shape: [[-0.31, 0.715], [-0.48, 0.72], [-0.48, 0.742], [-0.31, 0.737]], zone: flank });
  }

  // Beside the frame, behind the wheels, there is only the black box of the diffuser.
  for (const t of m.tris) if (t.mat === 'Paint' && t.p.every((p) => p[2] < -1.9 && p[0] > 0.64 && p[1] < 0.53) && t.p.some((p) => p[1] < 0.3)) t.mat = 'Trim';
  m.face('Trim', [[0.67, 0.12, -1.74], [0.67, 0.12, -2.03], [0.68, 0.46, -2.03], [0.68, 0.46, -1.74]], { dir: [1, 0, 0] });

  b.mirror([0.905, 0.915, 0.27], [0.765, 0.795, 0.38]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.42, 2.335], [0.7, 2.25], [0.88, 2.1], [0.985, 1.88]],
    sill: [[0.545, 0.225], [-0.95, 0.262]],
    diffuser: { edge: [[0, 0.13, -2.24], [0.28, 0.13, -2.23], [0.45, 0.128, -2.2], [0.62, 0.125, -2.15], [0.635, 0.075, -2.14]], fins: [0.28, 0.45] },
    wing: { lift: 0.04, forward: 0.04, mat: 'Paint2', half: 0.95, support: { x: 0.33, shapes: BARS } },
    plate: { shape: [[-1.94, 1.04], [-1.94, 1.23], [-2.38, 1.24], [-2.39, 1.04]], mat: 'Paint2' },
  });
  // The pipe comes out of the board along the sill.
  if (near) {
    const sill = { ...side, zone: (p: P) => p[0] > 0.92 };
    m.sticker({ ...sill, on: ['Trim'], mat: 'Steel', depth: 0.004, shape: disc(-0.11, 0.15, 0.042, 10) });
    m.sticker({ ...sill, on: ['Steel'], mat: 'Dark', depth: 0.003, shape: disc(-0.11, 0.15, 0.034, 8) });
  }
  return assemble(m.mirrored(), detail, 'silver');
}
