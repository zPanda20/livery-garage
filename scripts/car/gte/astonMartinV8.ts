import type { Detail, Mesh, Node, P, Pt } from '../mesh';
import { joined } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Aston Martin V8 Vantage GTE in its last form of 2016 and 2017, after Luke's pictures: the maker's grille with its dipped
 * shoulders and two round lamps in it, leaf-shaped headlamps, a small round cabin that falls into broad haunches, slim lamps that
 * wrap round the tail on either side of a dark panel, and a huge arched diffuser that hangs free below a high bumper.
 */
const SPEC: GtSpec = {
  // Behind the rear wheels the paint ends high up: the diffuser needs the room.
  chassis: { ...CHASSIS, under: [[2, 0.1], [-1.6, 0.1], [-1.7, 0.3], [-1.9, 0.33]] },
  lines: {
    sill: [[1.78, 0.93], [1.34, 0.965], [0.95, 0.965], [0.7, 0.93], [0.4, 0.905], [-0.55, 0.905], [-0.92, 0.965], [-1.34, 0.985], [-1.8, 0.955]],
    belt: [[1.78, 0.94], [1.34, 0.985], [0.95, 0.975], [0.7, 0.925], [0.4, 0.89], [0.0, 0.88], [-0.5, 0.885], [-0.86, 0.96], [-1.34, 0.993], [-1.8, 0.955]],
    beltY: [[1.78, 0.4], [0.9, 0.5], [0.0, 0.5], [-0.8, 0.55], [-1.8, 0.56]],
    edge: [[1.78, 0.885], [1.34, 0.93], [0.95, 0.915], [0.6, 0.865], [0.0, 0.84], [-0.5, 0.845], [-0.9, 0.915], [-1.34, 0.95], [-1.8, 0.905]],
    edgeY: [[1.78, 0.59], [1.6, 0.665], [1.34, 0.715], [1.0, 0.712], [0.5, 0.71], [0.0, 0.72], [-0.5, 0.73], [-0.9, 0.735], [-1.34, 0.752], [-1.8, 0.735]],
    crestX: [[1.78, 0.75], [1.34, 0.77], [0.9, 0.79], [0.4, 0.79], [-0.5, 0.785], [-0.9, 0.82], [-1.34, 0.815], [-1.8, 0.77]],
    crestY: [[1.78, 0.658], [1.6, 0.735], [1.34, 0.76], [1.0, 0.76], [0.5, 0.775], [0.0, 0.775], [-0.5, 0.785], [-0.9, 0.8], [-1.34, 0.815], [-1.8, 0.79]],
    innerX: [[1.78, 0.45], [1.34, 0.52], [0.9, 0.63], [0.4, 0.725], [-0.5, 0.73], [-0.9, 0.688], [-1.4, 0.61], [-1.8, 0.5]],
    innerY: [[1.78, 0.63], [1.6, 0.675], [1.34, 0.72], [0.9, 0.773], [0.4, 0.8], [-0.5, 0.815], [-0.9, 0.845], [-1.4, 0.87], [-1.8, 0.868]],
    middle: [[1.78, 0.655], [1.6, 0.7], [1.34, 0.755], [0.9, 0.825], [0.4, 0.86], [-1.0, 0.86], [-1.5, 0.88], [-1.8, 0.89]],
  },
  at: [1.78, 0.94, 0.84, 0.7, 0.45, -0.02, -0.5, -0.84, -1.8],
  keep: [1.78, 0.7, 0.3, -0.15, -0.6, -1.8],
  nose: [
    [[0, 0.1, 2.2], [0, 0.2, 2.24], [0, 0.36, 2.235], [0, 0.5, 2.185], [0, 0.58, 2.04]],
    [[0.24, 0.1, 2.19], [0.24, 0.2, 2.228], [0.24, 0.36, 2.22], [0.24, 0.495, 2.165], [0.22, 0.577, 2.02]],
    [[0.45, 0.1, 2.145], [0.45, 0.2, 2.178], [0.45, 0.36, 2.165], [0.44, 0.48, 2.11], [0.4, 0.558, 1.985]],
    [[0.65, 0.1, 2.06], [0.65, 0.2, 2.087], [0.65, 0.36, 2.07], [0.63, 0.472, 2.02], [0.58, 0.55, 1.93]],
    [[0.81, 0.1, 1.95], [0.815, 0.2, 1.968], [0.81, 0.36, 1.95], [0.79, 0.475, 1.915], [0.74, 0.56, 1.87]],
    [[0.895, 0.1, 1.85], [0.9, 0.2, 1.862], [0.9, 0.36, 1.85], [0.88, 0.485, 1.832], [0.84, 0.565, 1.815]],
  ],
  // The sharp crease under the lamps stands out furthest, and the lip hangs over the dark panel between them.
  tail: [
    [[0, 0.335, -2.12], [0, 0.49, -2.15], [0, 0.645, -2.2], [0, 0.8, -2.15], [0, 0.893, -2.18]],
    [[0.33, 0.335, -2.105], [0.33, 0.49, -2.13], [0.33, 0.645, -2.175], [0.33, 0.795, -2.12], [0.33, 0.885, -2.145]],
    [[0.58, 0.335, -2.05], [0.58, 0.485, -2.07], [0.58, 0.65, -2.1], [0.57, 0.78, -2.035], [0.56, 0.84, -2.035]],
    [[0.78, 0.33, -1.965], [0.78, 0.485, -1.975], [0.775, 0.655, -1.985], [0.76, 0.745, -1.925], [0.72, 0.785, -1.91]],
    [[0.91, 0.33, -1.86], [0.91, 0.485, -1.865], [0.9, 0.65, -1.865], [0.88, 0.71, -1.845], [0.84, 0.752, -1.835]],
  ],
  foot: [[0, 0.86], [0.26, 0.835], [0.49, 0.75], [0.64, 0.62], [0.725, 0.42]],
  roof: [
    [0.1, [0.69, 0.92], [0.57, 1.065], 1.15],
    [-0.13, [0.695, 0.95], [0.575, 1.105], 1.178],
    [-0.45, [0.69, 0.965], [0.565, 1.125], 1.192],
    [-0.8, [0.67, 0.96], [0.545, 1.11], 1.185],
    [-1.1, [0.64, 0.95], [0.525, 1.065], 1.138],
    [-1.45, [0.595, 0.915], [0.505, 0.98], 1.03],
    [-1.8, [0.49, 0.88], [0.425, 0.897], 0.912],
  ],
  hidden: [0.3, -1.2],
};

/** The wing's supports: one foot that splits into two arms, [z, y]. */
const SUPPORT: Pt[][] = [
  [[-1.86, 0.85], [-2.0, 0.85], [-2.02, 0.945], [-1.9, 0.945]],
  [[-1.9, 0.945], [-1.95, 0.945], [-2.07, 1.115], [-2.01, 1.115]],
  [[-1.96, 0.945], [-2.02, 0.945], [-2.25, 1.1], [-2.25, 1.12], [-2.18, 1.12]],
];

/** The diffuser's rear edge, an arch: [x, y, z] from the middle outwards. */
const ARCH: P[] = [[0, 0.3, -2.4], [0.3, 0.292, -2.4], [0.46, 0.262, -2.385], [0.58, 0.205, -2.36], [0.66, 0.145, -2.335], [0.685, 0.075, -2.32]];

/** A tray that climbs from the rear axle and hangs free under the tail, with upright fins and a bright edge. */
function diffuser(m: Mesh, detail: Detail): void {
  const near = detail === 'near';
  const arch = near ? ARCH : ARCH.filter((_, i) => i !== 1 && i !== 3);
  const start = arch.map(([x, y]): P => [x, 0.07 + (y - 0.07) * 0.2, -1.66]);
  for (let i = 1; i < arch.length; i++) {
    const [a, b, c, d] = [start[i - 1], start[i], arch[i], arch[i - 1]];
    const up = (p: P): P => [p[0] + (p[1] < 0.1 ? 0.012 : 0), p[1] + 0.016, p[2]];
    m.face('Dark', [a, b, c, d], { dir: [-0.3, -1, -0.4] });
    m.face('Trim', [a, b, c, d].map(up), { dir: [0.6, 1, 0.1] });
    // The edge.
    m.face('Paint2', [d, c, up(c), up(d)], { dir: [0, 0, -1] });
  }
  const height = (x: number): number => {
    const i = ARCH.findIndex((p) => p[0] >= x);
    const [p, q] = [ARCH[i - 1], ARCH[i]];
    return p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0]);
  };
  if (near) for (const x of [0.1, 0.3, 0.49]) m.plate('Trim', [[x, 0.06, -1.7], [x, 0.075, -2.3], [x, height(x), -2.375], [x, 0.09, -1.7]], [0.012, 0, 0]);
}

export function astonMartinV8(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.785 && p[0] < 0.74;
  const flank = (p: P) => p[0] > 0.74;

  b.windscreen();
  // The door's window, and the one behind it that ends in a point.
  b.glass({ ...side, shape: [[0.41, 0.805], [0.15, 0.94], [-0.06, 1.03], [-0.28, 1.082], [-0.5, 1.088], [-0.67, 1.075], [-0.58, 0.835], [-0.2, 0.812]], zone: cabin });
  b.glass({ ...side, shape: [[-0.63, 0.88], [-0.72, 1.068], [-0.95, 1.035], [-1.17, 0.968], [-1.02, 0.9]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -1.1], [0.46, -1.13], [0.475, -1.2], [0.46, -1.45], [0.4, -1.72], [0.35, -1.765], [0, -1.78]], zone: (p) => p[1] > 0.895 && p[0] < 0.56 });

  // The grille: tall in the middle, with shoulders that dip to the ends, and two big round lamps in its mesh.
  joined(b, { ...front, mat: 'Dark', depth: 0.05 }, [
    [[0, 0.292], [0.35, 0.295], [0.35, 0.448], [0.305, 0.486], [0, 0.504]],
    [[0.35, 0.295], [0.42, 0.297], [0.42, 0.416], [0.35, 0.448]],
    [[0.42, 0.297], [0.463, 0.299], [0.512, 0.323], [0.529, 0.362], [0.51, 0.395], [0.42, 0.416]],
  ], 0, [0.35, 0.42]);
  const mouth: Pt[] = [[0, 0.115], [0.62, 0.115], [0.572, 0.182], [0.505, 0.222], [0, 0.238]];
  b.cut({ ...front, mat: 'Dark', depth: 0.07, shape: mouth });

  // Leaf-shaped lamps that climb outwards along the wing, with two round lights.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.7 && p[1] > 0.44 };
  b.cut({ ...lamp, mat: 'Dark', depth: 0.008, shape: [[0.433, 0.483], [0.45, 0.522], [0.53, 0.562], [0.63, 0.595], [0.74, 0.612], [0.795, 0.606], [0.79, 0.572], [0.74, 0.53], [0.63, 0.493], [0.51, 0.476]] });
  for (const [x, y] of [[0.602, 0.531], [0.705, 0.552]]) {
    if (near) m.sticker({ ...lamp, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: disc(x, y, 0.039, 10) });
    m.sticker({ ...lamp, on: near ? ['Steel'] : ['Dark'], mat: 'Headlight', depth: 0.005, shape: disc(x, y, 0.031, near ? 10 : 6) });
  }
  const deep = { ...front, on: ['Dark' as const] };
  const spot = disc(0.087, 0.386, 0.066, near ? 12 : 8);
  if (near) {
    m.sticker({ ...deep, mat: 'Steel', depth: 0.045, shape: spot });
    m.sticker({ ...front, on: ['Steel'], mat: 'Headlight', depth: 0.004, shape: disc(0.087, 0.386, 0.055, 10), zone: (p) => p[2] > 2.1 });
    // One bar behind the lamps, and the bright frame.
    m.sticker({ ...deep, mat: 'Trim', depth: 0.02, shape: [[0.16, 0.36], [0.5, 0.36], [0.5, 0.369], [0.16, 0.369]] });
    const frame: Pt[] = [[0, 0.509], [0.308, 0.491], [0.353, 0.453], [0.421, 0.421], [0.513, 0.4], [0.535, 0.363], [0.516, 0.319], [0.465, 0.294], [0, 0.287]];
    const edge: Pt[] = [[0, 0.109], [0.632, 0.109], [0.577, 0.187], [0.507, 0.228]];
    for (const line of [frame, edge]) for (let i = 1; i < line.length; i++) m.sticker({ ...front, mat: 'Paint2', on: ['Paint'], depth: 0.004, shape: stroke(line[i - 1], line[i], 0.012) });
  } else m.sticker({ ...deep, mat: 'Headlight', depth: 0.006, shape: spot });
  // The struts that stand in the ends of the mouth.
  m.sticker({ ...deep, mat: 'Paint2', depth: near ? 0.066 : 0.006, shape: [[0.395, 0.116], [0.43, 0.116], [0.512, 0.218], [0.47, 0.222]] });

  // The bonnet: a wide outlet behind a bright lip, a vent on each side of it, and a small round hole at each front corner.
  const bonnet = (p: P) => p[2] > 0.8 && p[1] > 0.5 && p[0] < 0.75;
  const from = { axis: 1 as const, zone: bonnet };
  b.cut({ ...from, mat: 'Dark', wall: 'Dark', depth: 0.045, shape: [[0, 1.45], [0.22, 1.45], [0.19, 1.1], [0, 1.1]] });
  b.cut({ ...from, mat: 'Dark', wall: 'Dark', depth: 0.03, shape: [[0.47, 1.12], [0.6, 1.1], [0.62, 1.24], [0.56, 1.33], [0.46, 1.24]] });
  if (near) {
    for (const z of [1.36, 1.2]) m.plate('Trim', [[0, b.height(0, z) - 0.035, z + 0.04], [0.2, b.height(0.2, z) - 0.035, z + 0.04], [0.195, b.height(0.195, z) - 0.006, z - 0.03], [0, b.height(0, z) - 0.006, z - 0.03]], [0, 0.006, 0]);
    for (const [p, q] of [[[0, 1.46], [0.23, 1.46]], [[0.23, 1.466], [0.198, 1.1]]] as [Pt, Pt][]) m.sticker({ ...from, mat: 'Paint2', on: ['Paint'], depth: 0.004, shape: stroke(p, q, 0.014) });
    m.sticker({ ...from, mat: 'Dark', depth: 0.003, shape: disc(0.305, 1.975, 0.036, 10) });
    for (const [p, q] of [[[0.36, 2.09], [0.5, 1.92]], [[0.5, 1.92], [0.66, 1.62]], [[0.66, 1.62], [0.68, 1.1]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: (p) => p[1] > 0.45 && p[2] > 0.5 });
  }

  // The front wing is cut away behind the wheel, and an oval intake sits on the shoulder behind the window.
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[0.98, 0.1], [0.75, 0.1], [0.755, 0.205], [0.8, 0.33], [0.9, 0.44], [0.98, 0.46]], zone: flank });
  m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: disc(-0.92, 0.79, 0.047, near ? 10 : 6, 1.7), zone: (p) => p[0] > 0.6 && p[0] < 0.93 && p[1] > 0.7 });

  // The tail: slim lamps that wrap round the corners, each with a hook of light, and a dark panel for the badge between them.
  b.cut({ ...rear, mat: 'Trim', depth: near ? 0.008 : 0.004, shape: [[0, 0.647], [0.34, 0.658], [0.378, 0.797], [0, 0.8]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.008, shape: [[0.345, 0.658], [0.55, 0.66], [0.765, 0.664], [0.812, 0.7], [0.772, 0.747], [0.67, 0.772], [0.52, 0.788], [0.383, 0.795]] });
  const light = (mat: 'Taillight' | 'Steel', shape: Pt[]) => m.sticker({ ...rear, on: ['Dark'], mat, depth: near ? 0.006 : 0.004, shape });
  light('Taillight', [[0.405, 0.787], [0.4, 0.762], [0.52, 0.758], [0.52, 0.782]]);
  light('Taillight', [[0.52, 0.782], [0.52, 0.758], [0.71, 0.738], [0.755, 0.747], [0.67, 0.766]]);
  light('Taillight', [[0.71, 0.738], [0.755, 0.747], [0.797, 0.703], [0.755, 0.703]]);
  if (near) light('Steel', [[0.365, 0.675], [0.755, 0.678], [0.79, 0.695], [0.755, 0.697], [0.367, 0.692]]);
  // The panel in the bumper, which some of the real cars painted in their second colour, with the rain light in it.
  b.cut({ ...rear, mat: 'Paint2', depth: near ? 0.012 : 0.004, shape: [[0, 0.335], [0.665, 0.335], [0.645, 0.425], [0.6, 0.473], [0, 0.487]] });
  if (near) {
    m.sticker({ ...rear, on: ['Paint2'], mat: 'Dark', depth: 0.003, shape: [[0, 0.418], [0.045, 0.418], [0.045, 0.474], [0, 0.474]] });
    m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.002, shape: [[0, 0.426], [0.036, 0.426], [0.036, 0.466], [0, 0.466]], zone: (p) => p[2] < -2.05 && p[1] < 0.5 });
    b.lines([[[0.5, 0.76], [0.6, 0.6]], [[0.6, 0.6], [0.5, 0.24]], [[-0.62, 0.76], [-0.72, 0.6]], [[-0.72, 0.6], [-0.62, 0.24]]], flank);
    m.sticker({ ...side, mat: 'Trim', depth: 0.006, shape: [[-0.37, 0.692], [-0.55, 0.7], [-0.55, 0.722], [-0.37, 0.714]], zone: flank });
    // Two blades on each corner of the nose.
    for (const y of [0.2, 0.31]) m.plate('Trim', [[0.8, y, 1.97], [0.88, y + 0.005, 1.965], [0.965, y + 0.05, 1.83], [0.98, y + 0.085, 1.755], [0.9, y + 0.085, 1.755]], [0, 0.012, 0]);
  }
  b.mirror([0.905, 0.915, 0.27], [0.765, 0.795, 0.36]);
  b.wiper();
  diffuser(m, detail);
  const before = new Set(m.tris);
  underside(m, detail, {
    splitter: [[0, 2.36], [0.42, 2.335], [0.7, 2.24], [0.88, 2.09], [0.985, 1.87]],
    wing: { lift: 0.12, forward: 0.03, half: 0.89, support: { x: 0.32, shapes: SUPPORT } },
    plate: [[-2.01, 1.035], [-2.01, 1.182], [-2.39, 1.187], [-2.39, 1.035]],
    sill: [[0.77, 0.205], [-0.345, 0.228], [-0.95, 0.258]],
    ownDiffuser: true,
  });
  // The wing has the body's colour, so that the second one is left for the mirrors and the thin edges.
  for (const t of m.tris) if (!before.has(t) && t.mat === 'Paint2') t.mat = 'Paint';
  // The pipe comes out of the blade along the sill.
  if (near) {
    const sill = { ...side, zone: (p: P) => p[0] > 0.975 };
    m.sticker({ ...sill, on: ['Trim'], mat: 'Steel', depth: 0.004, shape: disc(-0.2, 0.135, 0.042, 10) });
    m.sticker({ ...sill, on: ['Steel'], mat: 'Dark', depth: 0.003, shape: disc(-0.2, 0.135, 0.034, 8) });
  }
  return assemble(m.mirrored(), detail, 'dark');
}
