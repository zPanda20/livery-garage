import type { Detail, Node, P, Pt } from '../mesh';
import { inside } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Jaguar XKR GT3 of about 2010, after Luke's pictures of the blue car with gold wheels: a long round bonnet, a small oval grille
 * over a wide mesh mouth, big almond lamps, wide boxed wings that end in a step before a door that lies far in, a bright upright
 * gill, one bow from the windscreen to a short tail, and tail lamps that taper outwards from a round light.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  lines: {
    sill: [[1.76, 0.95], [1.36, 0.985], [0.95, 0.985], [0.62, 0.955], [0.54, 0.845], [-0.4, 0.835], [-0.72, 0.86], [-0.92, 0.985], [-1.36, 0.992], [-1.78, 0.965]],
    belt: [[1.76, 0.95], [1.36, 0.992], [0.95, 0.988], [0.62, 0.965], [0.54, 0.86], [0.0, 0.85], [-0.4, 0.852], [-0.72, 0.875], [-0.92, 0.985], [-1.36, 0.995], [-1.78, 0.965]],
    beltY: [[1.76, 0.42], [0.9, 0.5], [0.0, 0.55], [-0.8, 0.58], [-1.78, 0.5]],
    edge: [[1.76, 0.88], [1.36, 0.94], [0.95, 0.93], [0.62, 0.905], [0.54, 0.86], [0.0, 0.842], [-0.45, 0.846], [-0.75, 0.862], [-0.95, 0.915], [-1.36, 0.93], [-1.78, 0.885]],
    edgeY: [[1.76, 0.6], [1.6, 0.675], [1.36, 0.732], [1.0, 0.742], [0.5, 0.735], [0.0, 0.75], [-0.5, 0.77], [-0.9, 0.785], [-1.36, 0.785], [-1.78, 0.7]],
    crestX: [[1.76, 0.745], [1.36, 0.8], [0.9, 0.805], [0.2, 0.805], [-0.5, 0.805], [-0.9, 0.815], [-1.36, 0.795], [-1.78, 0.7]],
    crestY: [[1.76, 0.715], [1.6, 0.76], [1.36, 0.8], [1.0, 0.812], [0.5, 0.81], [0.0, 0.822], [-0.5, 0.845], [-0.9, 0.873], [-1.36, 0.885], [-1.6, 0.87], [-1.78, 0.84]],
    innerX: [[1.76, 0.42], [1.36, 0.5], [0.9, 0.62], [0.3, 0.75], [-0.5, 0.755], [-0.9, 0.73], [-1.4, 0.64], [-1.78, 0.53]],
    innerY: [[1.76, 0.722], [1.6, 0.758], [1.36, 0.793], [0.9, 0.832], [0.3, 0.852], [-0.5, 0.87], [-0.9, 0.895], [-1.4, 0.925], [-1.78, 0.905]],
    middle: [[1.76, 0.758], [1.6, 0.798], [1.36, 0.838], [0.9, 0.882], [0.5, 0.898], [-1.0, 0.91], [-1.5, 0.95], [-1.78, 0.935]],
  },
  at: [1.76, 0.95, 0.63, 0.54, 0.1, -0.35, -0.72, -0.88, -1.78],
  keep: [1.76, 0.63, 0.5, -0.1, -0.65, -1.78],
  // Round from every side, and upright between the mouth and the grille.
  nose: [
    [[0, 0.11, 2.265], [0, 0.25, 2.3], [0, 0.43, 2.305], [0, 0.565, 2.255], [0, 0.625, 2.13]],
    [[0.25, 0.11, 2.25], [0.25, 0.25, 2.282], [0.25, 0.43, 2.285], [0.25, 0.56, 2.235], [0.24, 0.62, 2.115]],
    [[0.48, 0.11, 2.19], [0.49, 0.25, 2.215], [0.48, 0.42, 2.21], [0.47, 0.545, 2.165], [0.44, 0.61, 2.075]],
    [[0.68, 0.11, 2.08], [0.69, 0.25, 2.095], [0.68, 0.42, 2.085], [0.66, 0.54, 2.045], [0.61, 0.615, 1.985]],
    [[0.82, 0.11, 1.965], [0.83, 0.25, 1.975], [0.82, 0.42, 1.965], [0.8, 0.54, 1.93], [0.745, 0.63, 1.89]],
    [[0.91, 0.11, 1.85], [0.915, 0.25, 1.855], [0.91, 0.42, 1.845], [0.885, 0.535, 1.825], [0.835, 0.63, 1.805]],
  ],
  // The lid ends in a soft lip, the panel under it leans in, and the bumper stands out again.
  tail: [
    [[0, 0.27, -2.2], [0, 0.43, -2.285], [0, 0.56, -2.285], [0, 0.8, -2.235], [0, 0.915, -2.245]],
    [[0.31, 0.27, -2.19], [0.31, 0.43, -2.27], [0.31, 0.56, -2.268], [0.31, 0.79, -2.215], [0.31, 0.905, -2.215]],
    [[0.56, 0.25, -2.13], [0.56, 0.42, -2.205], [0.56, 0.56, -2.195], [0.555, 0.74, -2.12], [0.52, 0.857, -2.1]],
    [[0.77, 0.2, -2.01], [0.775, 0.41, -2.06], [0.77, 0.54, -2.045], [0.745, 0.69, -1.97], [0.68, 0.8, -1.93]],
    [[0.9, 0.18, -1.87], [0.91, 0.41, -1.9], [0.905, 0.53, -1.89], [0.87, 0.66, -1.86], [0.79, 0.765, -1.84]],
  ],
  foot: [[0, 0.8], [0.27, 0.785], [0.51, 0.72], [0.68, 0.62], [0.765, 0.47]],
  roof: [
    [0.0, [0.705, 0.98], [0.565, 1.12], 1.19],
    [-0.2, [0.72, 0.99], [0.58, 1.15], 1.23],
    [-0.5, [0.725, 1.0], [0.58, 1.155], 1.238],
    [-0.8, [0.715, 1.0], [0.565, 1.13], 1.212],
    [-1.12, [0.68, 0.99], [0.54, 1.075], 1.15],
    [-1.45, [0.615, 0.965], [0.505, 1.0], 1.055],
    [-1.76, [0.54, 0.925], [0.45, 0.935], 0.962],
  ],
  hidden: [0.35, -1.2],
};

/** The wing's brackets, like an N: [z, y]. */
const BRACKET: Pt[][] = [
  [[-1.87, 0.9], [-1.91, 0.9], [-2.01, 1.1], [-1.97, 1.11]],
  [[-1.87, 0.9], [-2.14, 0.89], [-2.14, 0.92], [-1.88, 0.93]],
  [[-2.1, 0.9], [-2.14, 0.89], [-2.03, 1.1], [-1.99, 1.11]],
  [[-2.1, 0.9], [-2.145, 0.89], [-2.25, 1.12], [-2.2, 1.12]],
];

export function jaguarXKR(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.84 && p[0] < 0.79;
  const flank = (p: P) => p[0] > 0.78;

  b.windscreen();
  // One long bow of side windows, split by an upright pillar, that ends in a round tip over the rear wheel.
  b.glass({ ...side, shape: [[0.4, 0.875], [0.13, 1.02], [-0.08, 1.09], [-0.3, 1.118], [-0.64, 1.115], [-0.68, 0.9], [-0.1, 0.88]], zone: cabin });
  b.glass({ ...side, shape: [[-0.72, 0.905], [-0.68, 1.112], [-0.92, 1.08], [-1.14, 1.025], [-1.21, 0.99], [-1.19, 0.96], [-1.05, 0.925]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -0.98], [0.42, -1.02], [0.47, -1.1], [0.43, -1.6], [0.36, -1.7], [0, -1.73]], zone: (p) => p[1] > 0.94 && p[0] < 0.58 });

  // The grille: a wide oval, with a bar across it on either side of the badge.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: near ? [[0, 0.395], [0.24, 0.4], [0.37, 0.425], [0.425, 0.465], [0.43, 0.5], [0.39, 0.53], [0.25, 0.548], [0, 0.555]] : [[0, 0.395], [0.34, 0.41], [0.43, 0.48], [0.36, 0.54], [0, 0.555]] });
  if (near) inside(b, front, 'Trim', [[[0, 0.397], [0.215, 0.4], [0.215, 0.549], [0, 0.553]], [[0.275, 0.41], [0.365, 0.428], [0.415, 0.468], [0.42, 0.498], [0.38, 0.527], [0.275, 0.541]]], 0.012);
  if (near) inside(b, front, 'Paint', [[[0.215, 0.4], [0.275, 0.408], [0.275, 0.543], [0.215, 0.549]]], 0.03);
  // The mouth: mesh from the ground up, wider at the foot.
  b.cut({ ...front, mat: 'Dark', depth: 0.03, shape: [[0, 0.112], [0.49, 0.112], [0.455, 0.265], [0.42, 0.3], [0, 0.315]] });
  if (near) inside(b, front, 'Trim', [[[0, 0.125], [0.47, 0.125], [0.44, 0.26], [0.41, 0.285], [0, 0.3]]], 0.012);
  // A mesh duct in each corner.
  const corner = { ...front, zone: (p: P) => p[2] > 1.85 };
  b.cut({ ...corner, mat: 'Dark', depth: 0.04, shape: [[0.6, 0.205], [0.572, 0.345], [0.735, 0.362], [0.69, 0.215]] });

  // The lamps: big almonds, with a round light at each end.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 && p[1] > 0.5 };
  const almond: Pt[] = near ? [[0.468, 0.605], [0.49, 0.57], [0.55, 0.552], [0.66, 0.556], [0.77, 0.59], [0.84, 0.66], [0.805, 0.703], [0.7, 0.718], [0.585, 0.695], [0.5, 0.65]] : [[0.468, 0.605], [0.55, 0.552], [0.77, 0.59], [0.83, 0.68], [0.7, 0.718], [0.54, 0.675]];
  b.cut({ ...lamp, mat: 'Dark', depth: 0.008, shape: almond });
  if (near) {
    m.sticker({ ...lamp, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: almond.map(([x, y]): Pt => [0.655 + (x - 0.655) * 0.95, 0.635 + (y - 0.635) * 0.91]) });
    for (const [x, y, r] of [[0.6, 0.62, 0.046], [0.72, 0.645, 0.032]]) {
      m.sticker({ ...lamp, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(x, y, r * 1.22, 8) });
      m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.004, shape: disc(x, y, r, 8) });
    }
  } else m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.004, shape: almond.map(([x, y]): Pt => [0.655 + (x - 0.655) * 0.8, 0.635 + (y - 0.635) * 0.7]) });

  // The bonnet: a wide vent on each side of the middle, and its shut line.
  const bonnet = (p: P) => p[2] > 0.5 && p[1] > 0.5 && p[0] < 0.8;
  b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.07, 1.63], [0.3, 1.52], [0.37, 1.38], [0.34, 1.3], [0.07, 1.42]], zone: bonnet });
  if (near) {
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.55, 1.68], [0.6, 1.69], [0.63, 1.6], [0.58, 1.58]], zone: bonnet });
    for (const [p, q] of [[[0, 1.95], [0.34, 1.9]], [[0.34, 1.9], [0.5, 1.7]], [[0.5, 1.7], [0.71, 0.85]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: bonnet });
  }

  // The bright gill at the end of the front wing, and the door behind the step.
  m.sticker({ ...side, mat: 'Dark', depth: 0.003, shape: [[0.74, 0.3], [0.62, 0.3], [0.62, 0.68], [0.71, 0.68]], zone: flank });
  m.sticker({ ...side, on: ['Dark'], mat: 'Steel', depth: 0.012, shape: [[0.7, 0.32], [0.645, 0.32], [0.635, 0.66], [0.68, 0.66]], zone: flank });
  // The skirt is a box of its own, with a shelf on top and the exhaust at its end.
  const box = (z: number, x: number): P[] => [[0.8, 0.112, z], [x, 0.112, z], [x - 0.008, 0.262, z], [0.8, 0.285, z]];
  m.hexa('Paint', [...box(0.93, 0.975), ...box(-0.93, 0.975)]);
  if (near) {
    m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: disc(-0.82, 0.19, 0.056, 8), zone: (p) => p[0] > 0.93 });
    m.sticker({ ...side, on: ['Dark'], mat: 'Steel', depth: 0.02, shape: disc(-0.82, 0.19, 0.047, 8), zone: (p) => p[0] > 0.93 });
    m.sticker({ ...side, on: ['Steel'], mat: 'Dark', depth: 0.003, shape: disc(-0.82, 0.19, 0.035, 8), zone: (p) => p[0] > 0.93 });
    b.lines([[[0.5, 0.79], [0.47, 0.34]], [[0.47, 0.34], [-0.45, 0.35]], [[-0.45, 0.35], [-0.66, 0.5]], [[-0.66, 0.5], [-0.68, 0.82]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.003, shape: [[-0.46, 0.665], [-0.62, 0.675], [-0.62, 0.69], [-0.46, 0.68]], zone: flank });
  }

  // The tail lamps: a round light in the lid, and a wedge beside it that runs out to a point.
  const back = { ...rear, zone: (p: P) => p[2] < -1.8 && p[1] > 0.2 };
  b.cut({ ...back, mat: 'Dark', depth: 0.006, shape: [[0.34, 0.76], [0.358, 0.808], [0.42, 0.835], [0.53, 0.842], [0.64, 0.803], [0.775, 0.688], [0.41, 0.69], [0.358, 0.712]] });
  m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: near ? 0.008 : 0.005, shape: [[0.472, 0.697], [0.758, 0.695], [0.632, 0.8], [0.5, 0.835]] });
  if (near) {
    m.sticker({ ...back, on: ['Taillight'], mat: 'Steel', depth: 0.003, shape: [[0.503, 0.765], [0.668, 0.765], [0.628, 0.8], [0.518, 0.83]] });
    m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.008, shape: disc(0.41, 0.762, 0.064, 10) });
    m.sticker({ ...back, on: ['Taillight'], mat: 'Steel', depth: 0.003, shape: disc(0.41, 0.762, 0.036, 8) });
  }
  // The bright strip over the plate's hollow, the brake light in the lip, and the lid's shut line.
  m.sticker({ ...back, on: ['Paint'], mat: 'Steel', depth: 0.006, shape: [[0, 0.785], [0.335, 0.785], [0.335, 0.81], [0, 0.815]] });
  if (near) {
    m.sticker({ ...back, on: ['Paint'], mat: 'Taillight', depth: 0.005, shape: [[0, 0.885], [0.19, 0.885], [0.17, 0.9], [0, 0.908]] });
    for (const [p, q] of [[[0, 0.567], [0.31, 0.572]], [[0.31, 0.572], [0.4, 0.61]], [[0.4, 0.61], [0.46, 0.7]], [[0, 0.615], [0.24, 0.62]], [[0.24, 0.62], [0.27, 0.77]]] as [Pt, Pt][]) m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke(p, q, 0.009) });
  }
  // An upright slit where the wide wing meets the bumper, and three mesh openings over the diffuser.
  b.cut({ ...back, mat: 'Dark', depth: 0.025, shape: [[0.79, 0.655], [0.828, 0.65], [0.8, 0.44], [0.765, 0.41]] });
  b.cut({ ...back, mat: 'Dark', depth: 0.05, shape: [[0, 0.272], [0.5, 0.258], [0.455, 0.37], [0.4, 0.402], [0, 0.41]] });
  if (near) inside(b, back, 'Trim', [[[0, 0.285], [0.12, 0.285], [0.12, 0.395], [0, 0.398]], [[0.155, 0.285], [0.45, 0.28], [0.43, 0.36], [0.39, 0.388], [0.155, 0.395]]], 0.012);

  b.mirror([0.905, 0.955, 0.19], [0.77, 0.86, 0.33]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.45, 2.33], [0.7, 2.21], [0.88, 2.04], [0.985, 1.82]],
    sill: [[0.94, 0.115], [-0.93, 0.115]],
    dives: [[[0.8, 0.225, 1.99], [0.88, 0.225, 1.91], [0.998, 0.35, 1.71], [0.9, 0.35, 1.72]]],
    diffuser: { edge: [[0, 0.2, -2.3], [0.38, 0.2, -2.29], [0.5, 0.19, -2.26], [0.56, 0.12, -2.24], [0.57, 0.08, -2.24]], fins: [0.1, 0.28, 0.46] },
    wing: { lift: 0.03, mat: 'Paint', half: 0.95, support: { x: 0.345, shapes: BRACKET } },
    plate: { shape: [[-2.0, 1.08], [-1.98, 1.16], [-2.06, 1.2], [-2.4, 1.24], [-2.42, 1.22], [-2.36, 1.1], [-2.2, 1.06]], mat: 'Paint2' },
  });
  return assemble(m.mirrored(), detail, 'silver');
}
