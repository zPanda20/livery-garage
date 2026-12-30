import type { Detail, Node, P, Pt } from '../mesh';
import { joined } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The first Audi R8 LMS, of the early 2010s, after Luke's pictures of the plainer cars: the big single frame with a net of bars,
 * long lamps over black ducts beside it, a round cabin far forward, the dark blade behind each door with the intake in its front
 * edge, slats over the engine, mesh under the rear lamps and a high wing on two posts.
 */
const SPEC: GtSpec = {
  chassis: { ...CHASSIS, under: [[2, 0.11], [-1.74, 0.11], [-1.78, 0.14]] },
  lines: {
    sill: [[1.76, 0.94], [1.36, 0.978], [0.97, 0.97], [0.82, 0.925], [0.4, 0.915], [-0.5, 0.92], [-0.95, 0.975], [-1.36, 0.985], [-1.78, 0.95]],
    belt: [[1.76, 0.95], [1.36, 0.99], [0.97, 0.965], [0.75, 0.905], [0.0, 0.885], [-0.5, 0.905], [-0.93, 0.97], [-1.36, 0.995], [-1.78, 0.962]],
    beltY: [[1.76, 0.42], [0.9, 0.5], [0.0, 0.54], [-0.8, 0.6], [-1.78, 0.58]],
    edge: [[1.76, 0.88], [1.36, 0.925], [0.97, 0.895], [0.6, 0.85], [0.0, 0.838], [-0.5, 0.858], [-0.93, 0.91], [-1.36, 0.93], [-1.78, 0.885]],
    edgeY: [[1.76, 0.612], [1.6, 0.68], [1.36, 0.735], [1.0, 0.745], [0.5, 0.735], [0.0, 0.745], [-0.5, 0.79], [-0.93, 0.835], [-1.36, 0.838], [-1.78, 0.79]],
    crestX: [[1.76, 0.76], [1.36, 0.795], [0.9, 0.8], [0.4, 0.79], [-0.5, 0.79], [-0.93, 0.8], [-1.36, 0.79], [-1.78, 0.74]],
    crestY: [[1.76, 0.668], [1.6, 0.74], [1.36, 0.798], [1.0, 0.808], [0.5, 0.795], [0.0, 0.805], [-0.5, 0.85], [-0.93, 0.9], [-1.36, 0.905], [-1.78, 0.868]],
    innerX: [[1.76, 0.5], [1.36, 0.56], [0.95, 0.69], [0.5, 0.75], [-0.3, 0.745], [-0.8, 0.7], [-1.3, 0.6], [-1.78, 0.5]],
    innerY: [[1.76, 0.67], [1.6, 0.708], [1.36, 0.752], [0.95, 0.805], [0.5, 0.81], [-0.3, 0.83], [-0.8, 0.875], [-1.3, 0.91], [-1.78, 0.895]],
    middle: [[1.76, 0.692], [1.6, 0.728], [1.36, 0.778], [1.1, 0.822], [0.9, 0.84], [-0.8, 0.88], [-1.3, 0.925], [-1.78, 0.912]],
  },
  at: [1.76, 0.95, 0.8, 0.55, 0.3, 0.0, -0.3, -0.5, -0.68, -0.84, -0.95, -1.78],
  keep: [1.76, 0.7, 0.3, -0.15, -0.65, -1.78],
  nose: [
    [[0, 0.11, 2.27], [0, 0.18, 2.3], [0, 0.34, 2.31], [0, 0.485, 2.285], [0, 0.575, 2.17]],
    [[0.26, 0.11, 2.255], [0.26, 0.18, 2.285], [0.26, 0.34, 2.293], [0.26, 0.485, 2.265], [0.25, 0.575, 2.145]],
    [[0.44, 0.11, 2.195], [0.44, 0.18, 2.222], [0.44, 0.34, 2.222], [0.43, 0.47, 2.18], [0.4, 0.575, 2.075]],
    [[0.62, 0.11, 2.105], [0.62, 0.18, 2.125], [0.62, 0.34, 2.112], [0.61, 0.47, 2.055], [0.57, 0.575, 1.965]],
    [[0.78, 0.11, 1.99], [0.785, 0.18, 2.005], [0.785, 0.35, 1.978], [0.77, 0.49, 1.93], [0.71, 0.595, 1.875]],
    [[0.905, 0.11, 1.87], [0.91, 0.2, 1.878], [0.905, 0.38, 1.86], [0.88, 0.51, 1.84], [0.82, 0.605, 1.825]],
  ],
  tail: [
    [[0, 0.2, -2.21], [0, 0.4, -2.265], [0, 0.56, -2.275], [0, 0.72, -2.235], [0, 0.89, -2.215]],
    [[0.4, 0.2, -2.195], [0.4, 0.4, -2.25], [0.4, 0.56, -2.26], [0.4, 0.72, -2.22], [0.4, 0.888, -2.2]],
    [[0.62, 0.2, -2.125], [0.62, 0.4, -2.18], [0.625, 0.56, -2.19], [0.615, 0.72, -2.15], [0.59, 0.878, -2.12]],
    [[0.8, 0.18, -2.0], [0.81, 0.4, -2.045], [0.815, 0.57, -2.05], [0.8, 0.71, -2.02], [0.74, 0.852, -1.98]],
    [[0.895, 0.15, -1.89], [0.915, 0.4, -1.915], [0.915, 0.58, -1.915], [0.885, 0.71, -1.905], [0.81, 0.822, -1.88]],
  ],
  // A round cabin far forward: one bow from the foot of the screen to the tail.
  foot: [[0, 1.2], [0.27, 1.18], [0.51, 1.1], [0.67, 0.95], [0.75, 0.74]],
  roof: [
    [0.42, [0.708, 0.95], [0.565, 1.08], 1.122],
    [0.18, [0.715, 0.97], [0.59, 1.135], 1.18],
    [-0.1, [0.712, 0.98], [0.59, 1.155], 1.203],
    [-0.45, [0.69, 0.98], [0.565, 1.135], 1.182],
    [-0.85, [0.65, 0.965], [0.525, 1.06], 1.1],
    [-1.35, [0.575, 0.925], [0.47, 0.965], 0.99],
    [-1.78, [0.5, 0.893], [0.42, 0.902], 0.915],
  ],
  hidden: [0.6, -1.2],
};

/** The wing's posts: a broad foot on the tail, slim in the middle, and an arm under the blade. [z, y] */
const POST: Pt[][] = [
  [[-1.86, 0.87], [-2.06, 0.86], [-2.08, 0.98], [-2.0, 0.99]],
  [[-2.0, 0.99], [-2.08, 0.98], [-2.27, 1.13], [-2.05, 1.09]],
];

export function audiR8(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.8 && p[0] < 0.76;
  const flank = (p: P) => p[0] > 0.78;

  b.windscreen();
  // One short, round side window.
  b.glass({ ...side, shape: near ? [[0.67, 0.83], [0.42, 0.992], [0.15, 1.092], [-0.12, 1.115], [-0.3, 1.108], [-0.42, 0.85]] : [[0.67, 0.83], [0.33, 1.035], [-0.12, 1.115], [-0.3, 1.108], [-0.42, 0.85]], zone: cabin });

  // The dark blade: from the roof down behind the window, over the shoulder and down to the sill. The intake is in its front edge.
  m.sticker({ ...side, mat: 'Paint2', depth: 0.004, shape: [[-0.34, 1.104], [-0.46, 0.855], [-0.88, 0.89], [-0.74, 0.985]], zone: cabin });
  m.sticker({ ...side, mat: 'Paint2', depth: 0.004, shape: [[-0.47, 0.84], [-0.45, 0.7], [-0.83, 0.7], [-0.88, 0.885]], zone: (p) => p[0] > 0.66 && p[1] < 0.9 });
  m.sticker({ ...side, mat: 'Paint2', depth: 0.004, shape: [[-0.45, 0.7], [-0.44, 0.33], [-0.5, 0.29], [-0.72, 0.25], [-0.8, 0.4], [-0.83, 0.7]], zone: flank });
  b.cut({ ...side, on: ['Paint', 'Paint2'], mat: 'Dark', depth: 0.05, shape: [[-0.44, 0.69], [-0.36, 0.315], [-0.5, 0.29], [-0.56, 0.66]], zone: flank });

  // The single frame: tall, a little wider at the top, with round corners. In it a net of thin bright bars.
  const frame: Pt[] = [[0, 0.183], [0.26, 0.183], [0.298, 0.212], [0.362, 0.43], [0.345, 0.482], [0.305, 0.496], [0, 0.5]];
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: frame });
  if (near) {
    for (let i = 1; i < frame.length; i++) m.sticker({ ...front, on: ['Paint'], mat: 'Steel', depth: 0.004, shape: stroke(frame[i - 1], frame[i], 0.02) });
    for (const y of [0.245, 0.31, 0.375, 0.44]) m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: 0.035, shape: [[0, y], [0.35, y], [0.35, y + 0.007], [0, y + 0.007]] });
    for (const x of [0.055, 0.135, 0.215]) m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: 0.036, shape: [[x, 0.186], [x + 0.006, 0.186], [x * 1.12 + 0.006, 0.494], [x * 1.12, 0.494]] });
  }
  // A thin slot between the frame and the splitter.
  m.sticker({ ...front, mat: 'Dark', depth: 0.004, shape: [[0, 0.118], [0.42, 0.118], [0.34, 0.152], [0, 0.156]] });

  // Beside it, on each side, a black duct with slats, and over it a long lamp that climbs to the wing.
  const face = { ...front, zone: (p: P) => p[2] > 1.7 };
  joined(b, { ...face, mat: 'Dark', depth: near ? 0.045 : 0.04 }, [
    [[0.362, 0.235], [0.385, 0.205], [0.6, 0.205], [0.6, 0.45], [0.42, 0.44]],
    [[0.6, 0.205], [0.745, 0.222], [0.79, 0.26], [0.83, 0.475], [0.6, 0.45]],
  ], 0, [0.6]);
  if (near) for (const [y, x0] of [[0.28, 0.385], [0.355, 0.405]]) m.sticker({ ...face, on: ['Dark'], mat: 'Trim', depth: 0.036, shape: [[x0, y], [0.81, y + 0.025], [0.81, y + 0.042], [x0, y + 0.016]] });
  // The lamp: clear glass in a black edge, tall at the wing, with a bowed top that falls to a blunt end beside the frame.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.65 };
  if (near) m.sticker({ ...lamp, on: ['Paint', 'Dark'], mat: 'Dark', depth: 0.006, shape: [[0.442, 0.428], [0.52, 0.414], [0.83, 0.466], [0.862, 0.505], [0.858, 0.584], [0.58, 0.557], [0.437, 0.486]] });
  m.sticker({ ...lamp, on: near ? ['Dark'] : ['Paint'], mat: near ? 'Steel' : 'Headlight', depth: 0.004, shape: [[0.456, 0.436], [0.525, 0.424], [0.824, 0.476], [0.848, 0.508], [0.844, 0.572], [0.583, 0.546], [0.453, 0.48]] });
  if (near) {
    // A row of lights along the lower edge, and above it a dark housing with two round ones.
    m.sticker({ ...lamp, on: ['Steel'], mat: 'Headlight', depth: 0.004, shape: [[0.525, 0.425], [0.822, 0.477], [0.83, 0.491], [0.525, 0.441]] });
    m.sticker({ ...lamp, on: ['Steel'], mat: 'Rim', depth: 0.003, shape: [[0.57, 0.468], [0.815, 0.502], [0.832, 0.556], [0.61, 0.535]] });
    for (const [x, y, r] of [[0.772, 0.522, 0.026], [0.672, 0.508, 0.022]]) m.sticker({ ...lamp, on: ['Rim'], mat: 'Headlight', depth: 0.004, shape: disc(x, y, r, 8) });
  }

  // The bonnet: its own panel with a slot along the front, two small ducts, and a dark vent at each corner of the windscreen.
  const bonnet = (p: P) => p[2] > 0.85 && p[1] > 0.5 && p[0] < 0.78;
  if (near) {
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [[0, 1.735], [0.4, 1.7], [0.43, 1.665], [0, 1.705]], zone: bonnet });
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.31, 1.97], [0.36, 1.965], [0.4, 1.89], [0.37, 1.865], [0.33, 1.9]], zone: bonnet });
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.7, 1.3], [0.78, 1.17], [0.7, 1.09]], zone: (p) => p[2] > 0.9 && p[1] > 0.7 });
  }

  // Slats over the engine, in the bow of the cabin.
  const deck = (p: P) => p[1] > 0.88 && p[0] < 0.56;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.03, shape: [[0, -0.6], [0.47, -0.64], [0.38, -1.6], [0, -1.66]], zone: deck });
  if (near) {
    const roofAt = (z: number) => SPEC.roof.reduce((y, [a, , , h], i, all) => (i && z <= all[i - 1][0] && z >= a ? h + ((all[i - 1][3] - h) * (z - a)) / (all[i - 1][0] - a) : y), 0.9);
    for (const z of [-0.7, -0.88, -1.06, -1.24, -1.42]) {
      const half = 0.45 - (-0.68 - z) * 0.09;
      const [y0, y1] = [roofAt(z) + 0.004, roofAt(z - 0.1) - 0.006];
      m.plate('Paint', [[0, y0, z], [half, y0 - 0.034, z], [half - 0.01, y1 - 0.03, z - 0.1], [0, y1, z - 0.1]], [0, 0.008, 0]);
    }
  }

  // The gap behind the front wheel, the doors, and the crease along the shoulder.
  b.cut({ ...side, mat: 'Dark', depth: 0.04, shape: [[0.965, 0.2], [0.89, 0.2], [0.87, 0.5], [0.95, 0.6]], zone: flank });
  if (near) {
    b.lines([[[0.72, 0.22], [0.66, 0.74]], [[-0.37, 0.24], [-0.42, 0.73]], [[0.72, 0.22], [-0.37, 0.24]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.005, shape: [[-0.28, 0.7], [-0.41, 0.705], [-0.41, 0.728], [-0.28, 0.723]], zone: flank });
  }

  // The back: lamps that run round the corners, mesh with slats under each, and a dark lower half.
  const back = { ...rear, zone: (p: P) => p[2] < -1.82 };
  // Each lamp is nearly as tall at its outer end as at its inner one, and falls a little on its way round the corner.
  for (const shape of [[[0.472, 0.706], [0.7, 0.7], [0.7, 0.822], [0.508, 0.828]], [[0.7, 0.7], [0.91, 0.66], [0.9, 0.765], [0.7, 0.822]]] as Pt[][]) m.sticker({ ...back, mat: 'Dark', depth: 0.005, shape });
  const lit = { ...back, on: ['Dark' as const], mat: near ? ('Accent' as const) : ('Taillight' as const), depth: 0.004 };
  m.sticker({ ...lit, shape: [[0.488, 0.716], [0.7, 0.71], [0.7, 0.812], [0.518, 0.818]] });
  m.sticker({ ...lit, shape: [[0.7, 0.71], [0.872, 0.677], [0.866, 0.766], [0.7, 0.812]] });
  if (near) {
    // Two rings of light, and a clear strip at the outer end.
    for (const [x, y] of [[0.655, 0.763], [0.795, 0.739]]) {
      m.sticker({ ...back, on: ['Accent'], mat: 'Taillight', depth: 0.003, shape: [[x - 0.06, y - 0.031], [x + 0.054, y - 0.041], [x + 0.054, y + 0.029], [x - 0.052, y + 0.039]] });
      m.sticker({ ...back, on: ['Taillight'], mat: 'Accent', depth: 0.002, shape: [[x - 0.04, y - 0.013], [x + 0.036, y - 0.02], [x + 0.036, y + 0.014], [x - 0.036, y + 0.02]] });
    }
    m.sticker({ ...back, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: [[0.872, 0.677], [0.903, 0.671], [0.895, 0.757], [0.866, 0.766]] });
  }
  b.cut({ ...back, mat: 'Dark', depth: 0.04, shape: [[0.47, 0.5], [0.785, 0.5], [0.865, 0.652], [0.48, 0.685]] });
  if (near) for (const y of [0.55, 0.61]) m.sticker({ ...back, on: ['Dark'], mat: 'Trim', depth: 0.03, shape: [[0.475, y], [0.83, y - 0.004], [0.83, y + 0.012], [0.475, y + 0.018]] });
  // The gill in the corner behind the rear wheel.
  m.sticker({ ...back, zone: (p) => p[2] < -1.77 && p[0] > 0.8, mat: 'Dark', depth: 0.004, shape: [[0.852, 0.622], [0.93, 0.605], [0.93, 0.33], [0.88, 0.32]] });
  // The bumper is open below: black, with a round pipe on each side.
  b.cut({ ...back, mat: 'Dark', depth: 0.05, shape: [[0, 0.205], [0.77, 0.205], [0.62, 0.4], [0, 0.415]] });
  if (near) {
    m.sticker({ ...back, on: ['Dark'], mat: 'Steel', depth: 0.07, shape: disc(0.54, 0.325, 0.056, 8) });
    m.sticker({ ...back, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(0.54, 0.325, 0.044, 8) });
    m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.02, shape: [[0, 0.32], [0.05, 0.32], [0.05, 0.36], [0, 0.36]] });
    m.sticker({ ...back, mat: 'Dark', depth: 0.003, shape: stroke([0, 0.47], [0.44, 0.48], 0.01) });
    m.sticker({ ...back, mat: 'Dark', depth: 0.003, shape: stroke([0, 0.7], [0.45, 0.692], 0.008) });
    // The lip with the brake light under it.
    m.plate('Paint', [[0, 0.9, -1.98], [0.4, 0.896, -1.97], [0.42, 0.905, -2.235], [0, 0.915, -2.25]], [0, 0.012, 0]);
    m.face('Taillight', [[0, 0.868, -2.224], [0.2, 0.866, -2.218], [0.2, 0.884, -2.218], [0, 0.886, -2.224]], { dir: [0, 0, -1] });
  }

  b.mirror([0.9, 0.9, 0.62], [0.755, 0.79, 0.62]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.45, 2.325], [0.72, 2.21], [0.9, 2.04], [0.99, 1.78]],
    sill: [[0.93, 0.13], [-0.93, 0.13]],
    dives: [[[0.78, 0.2, 2.03], [0.87, 0.21, 1.97], [0.998, 0.35, 1.77], [0.92, 0.355, 1.77]]],
    diffuser: { edge: [[0, 0.21, -2.29], [0.35, 0.21, -2.28], [0.6, 0.2, -2.22], [0.66, 0.17, -2.2], [0.67, 0.075, -2.19]], fins: [0.2, 0.45] },
    wing: { lift: 0.035, half: 0.93, support: { x: 0.46, shapes: POST } },
    plate: { shape: [[-1.95, 1.02], [-1.95, 1.155], [-2.41, 1.238], [-2.41, 1.075]], mat: 'Paint2' },
  });
  return assemble(m.mirrored(), detail);
}
