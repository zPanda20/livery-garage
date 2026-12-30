import type { Detail, Node, P, Pt } from '../mesh';
import { inside, joined } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Bentley Continental GT3 of 2013, after Luke's pictures: big and round, with an upright mesh grille that stands out ahead of two
 * round lamps on each side, a black lower face with a white tooth at each corner, a scoop on each side of the bonnet, one long bow of
 * a roof, strong haunches, an oval exhaust in the skirt, and a wing on two arms that climb out of the tail. The real car is taller:
 * above the sill it is lowered by a tenth to the class's height.
 */
const SPEC: GtSpec = {
  chassis: { ...CHASSIS, under: [[2, 0.11], [-1.76, 0.12], [-1.9, 0.15]] },
  lines: {
    sill: [[1.8, 0.945], [1.36, 0.975], [0.98, 0.97], [0.78, 0.925], [0.4, 0.92], [-0.55, 0.925], [-0.94, 0.985], [-1.36, 0.995], [-1.84, 0.975]],
    belt: [[1.8, 0.95], [1.36, 0.985], [0.98, 0.975], [0.78, 0.905], [0.3, 0.895], [-0.4, 0.897], [-0.62, 0.92], [-0.92, 0.985], [-1.36, 0.995], [-1.84, 0.975]],
    beltY: [[1.8, 0.45], [0.9, 0.52], [0.0, 0.52], [-0.8, 0.58], [-1.84, 0.55]],
    edge: [[1.8, 0.895], [1.36, 0.935], [0.95, 0.9], [0.7, 0.865], [0.0, 0.865], [-0.45, 0.87], [-0.9, 0.93], [-1.36, 0.95], [-1.84, 0.92]],
    edgeY: [[1.8, 0.645], [1.6, 0.705], [1.36, 0.742], [1.0, 0.758], [0.6, 0.758], [0.0, 0.76], [-0.5, 0.765], [-0.95, 0.785], [-1.36, 0.795], [-1.84, 0.745]],
    crestX: [[1.8, 0.79], [1.36, 0.82], [0.9, 0.81], [0.4, 0.815], [-0.5, 0.815], [-0.9, 0.835], [-1.36, 0.835], [-1.84, 0.79]],
    crestY: [[1.8, 0.715], [1.6, 0.768], [1.36, 0.8], [1.0, 0.815], [0.6, 0.822], [0.0, 0.818], [-0.5, 0.82], [-0.95, 0.835], [-1.36, 0.85], [-1.84, 0.815]],
    innerX: [[1.8, 0.52], [1.36, 0.58], [0.9, 0.7], [0.6, 0.75], [-0.5, 0.755], [-0.95, 0.73], [-1.4, 0.65], [-1.84, 0.54]],
    innerY: [[1.8, 0.752], [1.6, 0.783], [1.36, 0.81], [0.9, 0.845], [0.5, 0.85], [-0.5, 0.848], [-0.95, 0.865], [-1.4, 0.88], [-1.84, 0.86]],
    middle: [[1.8, 0.8], [1.6, 0.825], [1.36, 0.852], [0.95, 0.888], [0.5, 0.9], [-1.0, 0.89], [-1.5, 0.9], [-1.84, 0.89]],
  },
  at: [1.8, 0.95, 0.85, 0.75, 0.45, 0.0, -0.45, -0.65, -0.88, -1.84],
  keep: [1.8, 0.75, 0.3, -0.15, -0.6, -1.84],
  nose: [
    [[0, 0.11, 2.2], [0, 0.26, 2.235], [0, 0.43, 2.25], [0, 0.688, 2.205], [0, 0.745, 2.12]],
    [[0.345, 0.11, 2.175], [0.345, 0.26, 2.21], [0.345, 0.43, 2.228], [0.36, 0.672, 2.18], [0.345, 0.73, 2.09]],
    [[0.44, 0.11, 2.135], [0.445, 0.26, 2.165], [0.445, 0.45, 2.175], [0.445, 0.668, 2.13], [0.43, 0.722, 2.035]],
    [[0.66, 0.11, 2.01], [0.665, 0.26, 2.035], [0.665, 0.45, 2.04], [0.66, 0.668, 2.0], [0.635, 0.712, 1.93]],
    [[0.82, 0.11, 1.91], [0.83, 0.26, 1.925], [0.83, 0.45, 1.925], [0.82, 0.668, 1.89], [0.785, 0.71, 1.855]],
    [[0.91, 0.11, 1.835], [0.915, 0.26, 1.845], [0.915, 0.45, 1.845], [0.885, 0.64, 1.83], [0.85, 0.697, 1.82]],
  ],
  // A thin shelf runs round the bumper just above its lower edge.
  tail: [
    [[0, 0.33, -2.28], [0, 0.41, -2.3], [0, 0.6, -2.275], [0, 0.775, -2.23], [0, 0.865, -2.125]],
    [[0.4, 0.33, -2.262], [0.41, 0.41, -2.285], [0.43, 0.6, -2.255], [0.42, 0.77, -2.205], [0.4, 0.85, -2.09]],
    [[0.625, 0.325, -2.19], [0.63, 0.41, -2.21], [0.61, 0.6, -2.19], [0.58, 0.765, -2.13], [0.54, 0.82, -2.04]],
    [[0.84, 0.3, -2.055], [0.845, 0.4, -2.07], [0.84, 0.61, -2.045], [0.82, 0.755, -1.985], [0.75, 0.812, -1.95]],
    [[0.95, 0.15, -1.88], [0.96, 0.4, -1.905], [0.955, 0.6, -1.89], [0.92, 0.735, -1.875], [0.84, 0.796, -1.865]],
  ],
  foot: [[0, 1.02], [0.28, 0.99], [0.52, 0.92], [0.67, 0.82], [0.74, 0.66]],
  roof: [
    [0.13, [0.71, 0.97], [0.55, 1.115], 1.175],
    [-0.12, [0.72, 0.985], [0.57, 1.14], 1.205],
    [-0.45, [0.72, 0.99], [0.575, 1.15], 1.215],
    [-0.85, [0.71, 0.985], [0.56, 1.125], 1.195],
    [-1.2, [0.69, 0.965], [0.545, 1.07], 1.145],
    [-1.55, [0.64, 0.92], [0.52, 0.985], 1.05],
    [-1.95, [0.53, 0.855], [0.47, 0.872], 0.905],
  ],
  hidden: [0.4, -1.3],
};

/** The wing's arms climb out of the ends of the black panel, stand behind the tail and lean forward: [z, y]. */
const ARM: Pt[][] = [
  [[-2.2, 0.52], [-2.27, 0.44], [-2.36, 0.6], [-2.37, 0.78], [-2.27, 0.8]],
  [[-2.27, 0.8], [-2.37, 0.78], [-2.3, 1.125], [-2.18, 1.115]],
];

export function bentleyContinental(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.815 && p[0] < 0.77;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // One bow of windows that runs out in a point over the haunch.
  b.glass({ ...side, shape: [[0.64, 0.848], [0.4, 0.94], [0.15, 1.035], [-0.1, 1.085], [-0.4, 1.103], [-0.68, 1.092], [-0.76, 0.862], [-0.2, 0.852]], zone: cabin });
  b.glass({ ...side, shape: [[-0.8, 0.868], [-0.725, 1.088], [-0.95, 1.06], [-1.15, 1.0], [-1.18, 0.975], [-1.08, 0.898]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -1.17], [0.47, -1.2], [0.5, -1.27], [0.49, -1.5], [0.44, -1.76], [0.38, -1.85], [0, -1.88]], zone: (p) => p[1] > 0.88 && p[0] < 0.57 });

  // The grille: upright, wider at the top, in a bright frame, with a mesh and a bar down its middle.
  const grille: Pt[] = [[0, 0.442], [0.285, 0.442], [0.31, 0.468], [0.335, 0.632], [0.312, 0.66], [0, 0.673]];
  if (near) m.sticker({ ...front, mat: 'Steel', depth: 0.006, shape: [[0, 0.427], [0.295, 0.427], [0.327, 0.46], [0.352, 0.64], [0.322, 0.674], [0, 0.687]] });
  m.sticker({ ...front, on: near ? ['Steel'] : ['Paint'], mat: 'Dark', depth: 0.003, shape: grille });
  if (near) {
    const mesh = (shape: Pt[], mat: 'Trim' | 'Steel' = 'Trim', depth = 0.004) => m.sticker({ ...front, zone: (p) => p[2] > 2.1, on: ['Dark'], mat, depth, shape });
    for (let k = 1; k < 7; k++) mesh([[k * 0.046 - 0.004, 0.446], [k * 0.046 + 0.004, 0.446], [k * 0.046 + 0.004, 0.65], [k * 0.046 - 0.004, 0.65]]);
    for (let k = 0; k < 5; k++) mesh([[0, 0.476 + k * 0.036], [0.313 + k * 0.005, 0.476 + k * 0.036], [0.313 + k * 0.005, 0.484 + k * 0.036], [0, 0.484 + k * 0.036]], 'Trim', 0.005);
    mesh([[0, 0.442], [0.007, 0.442], [0.007, 0.673], [0, 0.673]], 'Steel', 0.008);
  }

  // Two round lamps on each side: the big one beside the grille, the small one round the corner and a little higher.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.7 && p[1] > 0.42 };
  for (const [x, y, r, w] of [[0.545, 0.566, 0.094, 0.95], [0.752, 0.598, 0.062, 0.9]]) {
    if (near) m.sticker({ ...lamp, mat: 'Dark', depth: 0.003, shape: disc(x - r * 0.05, y, r * 1.12, 14, w) });
    m.sticker({ ...lamp, on: near ? ['Dark'] : ['Paint'], mat: near ? 'Steel' : 'Headlight', depth: 0.004, shape: disc(x, y, r, near ? 14 : 6, w) });
    if (near) {
      m.sticker({ ...lamp, on: ['Steel'], mat: 'Headlight', depth: 0.003, shape: disc(x + r * 0.12, y + r * 0.05, r * 0.6, 12, w) });
      m.sticker({ ...lamp, on: ['Headlight'], mat: 'Steel', depth: 0.003, shape: disc(x + r * 0.12, y + r * 0.05, r * 0.24, 8, w) });
    }
  }

  // The lower face is black from wheel to wheel under a painted chin: a frame with a slot, a mesh at each side, and the wide middle.
  joined(b, { ...front, zone: (p) => p[2] > 1.8, mat: 'Trim', depth: 0.012 }, [
    [[0, 0.112], [0.33, 0.112], [0.33, 0.355], [0, 0.352]],
    [[0.33, 0.112], [0.885, 0.112], [0.862, 0.235], [0.79, 0.335], [0.62, 0.385], [0.42, 0.378], [0.33, 0.355]],
  ], 0, [0.33]);
  if (near) {
    const deep = (shape: Pt[]) => m.sticker({ ...front, on: ['Trim'], mat: 'Dark', depth: 0.004, shape });
    deep([[0, 0.122], [0.33, 0.122], [0.33, 0.285], [0, 0.295]]);
    deep([[0.41, 0.315], [0.69, 0.27], [0.73, 0.28], [0.67, 0.322], [0.55, 0.345], [0.4, 0.355]]);
    deep([[0.42, 0.14], [0.77, 0.14], [0.75, 0.19], [0.7, 0.212], [0.42, 0.255]]);
  }

  // The middle of the splitter is raised, and drops to the rest of it in a step on each side.
  if (near) {
    m.plate('Trim', [[0, 0.19, 2.36], [0.31, 0.19, 2.335], [0.31, 0.19, 2.17], [0, 0.19, 2.2]], [0, 0.016, 0]);
    m.plate('Trim', [[0.305, 0.206, 2.335], [0.305, 0.206, 2.17], [0.4, 0.09, 2.13], [0.4, 0.09, 2.3]], [0.016, 0, 0]);
  }

  // A scoop on each side of the bonnet, and the shut line round the nose.
  const bonnet = (p: P) => p[2] > 0.6 && p[1] > 0.55 && p[0] < 0.8;
  b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.285, 1.7], [0.47, 1.72], [0.56, 1.5], [0.58, 1.15], [0.54, 1.15], [0.34, 1.5]], zone: bonnet });
  if (near) for (const [p, q] of [[[0, 1.98], [0.36, 1.95]], [[0.36, 1.95], [0.62, 1.62]], [[0.62, 1.62], [0.76, 0.78]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: bonnet });

  // The front wing ends in an upright black slit, and the oval of the exhaust sits low in the skirt.
  b.cut({ ...side, mat: 'Dark', depth: 0.03, shape: [[0.892, 0.25], [0.855, 0.25], [0.95, 0.69], [0.97, 0.735], [1.0, 0.7]], zone: flank });
  const oval = (w: number, h: number): Pt[] => disc(0, 0, 1, near ? 12 : 6).map(([x, y]): Pt => [-0.54 + x * w, 0.222 + y * h]);
  m.sticker({ ...side, mat: 'Steel', depth: 0.004, shape: oval(0.15, 0.046), zone: flank });
  m.sticker({ ...side, on: ['Steel'], mat: 'Dark', depth: 0.003, shape: oval(0.115, 0.034), zone: flank });
  if (near) {
    b.lines([[[0.65, 0.84], [0.97, 0.73]], [[0.79, 0.76], [0.8, 0.26]], [[0.8, 0.26], [0.72, 0.2]], [[0.72, 0.2], [-0.3, 0.2]], [[-0.3, 0.2], [-0.55, 0.38]], [[-0.55, 0.38], [-0.7, 0.84]]], (p) => p[0] > 0.75 && p[1] < 0.86);
    m.sticker({ ...side, mat: 'Trim', depth: 0.006, shape: [[-0.38, 0.712], [-0.6, 0.716], [-0.6, 0.74], [-0.38, 0.736]], zone: flank });
  }

  // The tail: large soft-cornered lamps in a dark rim, each with two ovals of light one above the other, and the black panel low in the middle.
  const back = { ...rear, zone: (p: P) => p[2] < -1.8 };
  b.cut({ ...back, mat: near ? 'Dark' : 'Taillight', depth: 0.006, shape: [[0.52, 0.592], [0.8, 0.604], [0.84, 0.64], [0.852, 0.705], [0.83, 0.755], [0.78, 0.77], [0.595, 0.776], [0.555, 0.752], [0.502, 0.622]] });
  if (near) {
    m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.004, shape: [[0.555, 0.7], [0.6, 0.692], [0.77, 0.692], [0.822, 0.704], [0.815, 0.73], [0.772, 0.749], [0.61, 0.755], [0.572, 0.738]] });
    m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.004, shape: [[0.53, 0.636], [0.555, 0.614], [0.775, 0.622], [0.815, 0.645], [0.818, 0.664], [0.77, 0.677], [0.585, 0.677], [0.542, 0.66]] });
    m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke([0.43, 0.576], [0.51, 0.76], 0.007) });
  }
  b.cut({ ...back, mat: 'Dark', depth: 0.02, shape: [[0, 0.44], [0.32, 0.44], [0.35, 0.455], [0.427, 0.576], [0, 0.576]] });
  if (near) inside(b, back, 'Trim', [[[0, 0.462], [0.29, 0.462], [0.345, 0.55], [0, 0.55]]], 0.006);
  // Behind the rear wheel the side is hollowed out round a crease, with an outlet for the air.
  m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: [[-1.885, 0.565], [-1.945, 0.565], [-1.93, 0.45], [-1.885, 0.41]], zone: flank });
  if (near) for (const [p, q] of [[[-1.98, 0.655], [-1.87, 0.645]], [[-1.87, 0.645], [-1.9, 0.56]]] as [Pt, Pt][]) m.sticker({ ...side, mat: 'Dark', depth: 0.003, shape: stroke(p, q, 0.01), zone: flank });

  b.mirror([0.905, 0.93, 0.33], [0.78, 0.84, 0.46]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.42, 2.335], [0.68, 2.23], [0.88, 2.06], [0.995, 1.86]],
    sill: [[0.94, 0.13], [-0.93, 0.13]],
    diffuser: { edge: [[0, 0.28, -2.29], [0.3, 0.28, -2.28], [0.6, 0.27, -2.22], [0.7, 0.23, -2.17], [0.735, 0.09, -2.15]], fins: [0.2, 0.5] },
    wing: { lift: 0.045, forward: 0.03, mat: 'Paint2', half: 0.95, support: { x: 0.375, shapes: ARM } },
    plate: { shape: [[-2.02, 1.045], [-2.02, 1.23], [-2.38, 1.24], [-2.38, 1.045]], mat: 'Paint2' },
  });
  return assemble(m.mirrored(), detail);
}
