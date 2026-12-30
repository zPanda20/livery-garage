import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Lamborghini Gallardo GT3 of the early 2010s, after Luke's pictures: the later nose of the Gulf car (a sharp bonnet edge over
 * two big openings, each with a black triangle above it and a painted bar between them) and the back of the black Blancpain cars:
 * a band of mesh from lamp to lamp with two oval pipes in it. One flat wedge, lower than every other car of its class.
 */
const SPEC: GtSpec = {
  chassis: { ...CHASSIS, under: [[2, 0.11], [-1.74, 0.11], [-1.78, 0.14]] },
  lines: {
    sill: [[1.76, 0.945], [1.36, 0.98], [0.97, 0.97], [0.8, 0.93], [0.4, 0.92], [-0.5, 0.93], [-0.95, 0.975], [-1.36, 0.985], [-1.78, 0.91]],
    belt: [[1.76, 0.95], [1.36, 0.988], [0.97, 0.965], [0.7, 0.915], [0.0, 0.9], [-0.5, 0.915], [-0.93, 0.97], [-1.36, 0.993], [-1.78, 0.95]],
    beltY: [[1.76, 0.4], [0.9, 0.46], [0.0, 0.5], [-0.8, 0.56], [-1.78, 0.55]],
    edge: [[1.76, 0.875], [1.36, 0.925], [0.97, 0.895], [0.5, 0.85], [0.0, 0.838], [-0.5, 0.855], [-0.93, 0.905], [-1.36, 0.925], [-1.78, 0.87]],
    edgeY: [[1.76, 0.575], [1.6, 0.655], [1.36, 0.725], [1.0, 0.725], [0.5, 0.715], [0.0, 0.725], [-0.5, 0.76], [-0.93, 0.795], [-1.36, 0.8], [-1.78, 0.775]],
    crestX: [[1.76, 0.76], [1.36, 0.8], [0.9, 0.79], [0.3, 0.77], [-0.5, 0.785], [-1.36, 0.79], [-1.78, 0.75]],
    crestY: [[1.76, 0.612], [1.6, 0.69], [1.36, 0.763], [1.0, 0.77], [0.5, 0.757], [0.0, 0.765], [-0.5, 0.805], [-0.93, 0.845], [-1.36, 0.85], [-1.78, 0.825]],
    innerX: [[1.76, 0.55], [1.36, 0.6], [0.95, 0.69], [0.5, 0.735], [-0.3, 0.725], [-0.8, 0.68], [-1.3, 0.6], [-1.78, 0.52]],
    innerY: [[1.76, 0.592], [1.6, 0.648], [1.36, 0.725], [0.95, 0.785], [0.5, 0.775], [-0.3, 0.79], [-0.8, 0.83], [-1.3, 0.85], [-1.78, 0.835]],
    middle: [[1.76, 0.612], [1.6, 0.668], [1.36, 0.748], [1.15, 0.805], [0.9, 0.835], [-0.8, 0.85], [-1.3, 0.86], [-1.78, 0.842]],
  },
  at: [1.76, 0.95, 0.8, 0.55, 0.3, 0.0, -0.3, -0.5, -0.62, -0.8, -0.95, -1.78],
  keep: [1.76, 0.7, 0.3, -0.15, -0.65, -1.78],
  // Low and sharp: the bonnet's edge hangs over the openings, and climbs a little to the corners.
  nose: [
    [[0, 0.11, 2.25], [0, 0.17, 2.262], [0, 0.238, 2.285], [0, 0.28, 2.335], [0, 0.4, 2.265]],
    [[0.24, 0.11, 2.235], [0.24, 0.17, 2.247], [0.24, 0.243, 2.262], [0.24, 0.29, 2.308], [0.23, 0.402, 2.238]],
    [[0.48, 0.11, 2.185], [0.48, 0.17, 2.2], [0.48, 0.275, 2.205], [0.475, 0.342, 2.232], [0.45, 0.42, 2.16]],
    [[0.7, 0.11, 2.085], [0.7, 0.17, 2.1], [0.705, 0.285, 2.085], [0.69, 0.375, 2.085], [0.655, 0.455, 2.035]],
    [[0.83, 0.11, 1.985], [0.835, 0.17, 1.995], [0.835, 0.3, 1.965], [0.815, 0.4, 1.945], [0.755, 0.49, 1.93]],
    [[0.915, 0.11, 1.87], [0.92, 0.19, 1.875], [0.915, 0.34, 1.86], [0.885, 0.455, 1.845], [0.815, 0.54, 1.84]],
  ],
  // Cut off under a sharp edge: the lamps and the mesh lean in, and the bumper comes out below them.
  tail: [
    [[0, 0.17, -2.16], [0, 0.28, -2.27], [0, 0.575, -2.255], [0, 0.705, -2.205], [0, 0.825, -2.19]],
    [[0.39, 0.17, -2.145], [0.4, 0.28, -2.255], [0.4, 0.575, -2.235], [0.4, 0.705, -2.185], [0.395, 0.825, -2.17]],
    [[0.61, 0.17, -2.09], [0.64, 0.28, -2.195], [0.645, 0.575, -2.17], [0.635, 0.705, -2.125], [0.6, 0.825, -2.11]],
    [[0.755, 0.165, -1.99], [0.81, 0.28, -2.08], [0.81, 0.575, -2.055], [0.79, 0.705, -2.02], [0.73, 0.822, -2.01]],
    [[0.845, 0.15, -1.88], [0.9, 0.29, -1.945], [0.905, 0.575, -1.94], [0.87, 0.7, -1.92], [0.79, 0.81, -1.91]],
  ],
  foot: [[0, 1.2], [0.27, 1.18], [0.51, 1.09], [0.665, 0.93], [0.732, 0.69]],
  roof: [
    [0.36, [0.69, 0.93], [0.565, 1.022], 1.066],
    [0.1, [0.692, 0.94], [0.565, 1.06], 1.1],
    [-0.2, [0.683, 0.94], [0.55, 1.068], 1.108],
    [-0.55, [0.655, 0.928], [0.525, 1.036], 1.076],
    [-0.95, [0.61, 0.905], [0.495, 0.974], 1.008],
    [-1.4, [0.55, 0.868], [0.46, 0.906], 0.926],
    [-1.78, [0.5, 0.838], [0.43, 0.848], 0.858],
  ],
  hidden: [0.6, -1.2],
  crisp: true,
};

/** The wing's brackets: a long foot on the deck, and a post that leans back to the blade. [z, y] */
const BRACKET: Pt[][] = [
  [[-1.78, 0.845], [-2.16, 0.82], [-2.18, 0.845], [-1.86, 0.905]],
  [[-1.98, 0.87], [-2.1, 0.85], [-2.21, 1.11], [-2.08, 1.08]],
];

export function lamborghiniGallardo(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.77 && p[0] < 0.75;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // The door's window with a small corner ahead of it, and the one behind that runs out in a point.
  if (near) b.glass({ ...side, shape: [[0.68, 0.795], [0.5, 0.915], [0.44, 0.795]], zone: cabin });
  b.glass({ ...side, shape: near ? [[0.41, 0.795], [0.47, 0.925], [0.25, 1.0], [0.05, 1.035], [-0.2, 1.038], [-0.32, 0.81]] : [[0.66, 0.795], [0.25, 1.0], [-0.2, 1.038], [-0.32, 0.81]], zone: cabin });
  b.glass({ ...side, shape: [[-0.37, 0.825], [-0.26, 1.032], [-0.48, 1.0], [-0.72, 0.935], [-0.95, 0.868]], zone: cabin });

  // The mouth: a low black part in the middle, and a big opening on each side that runs up under the bonnet's edge.
  b.cut({ ...front, mat: 'Dark', depth: 0.06, shape: [[0, 0.112], [0.215, 0.112], [0.155, 0.22], [0, 0.22]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.07, shape: [[0.2, 0.278], [0.232, 0.222], [0.4, 0.152], [0.705, 0.157], [0.468, 0.33]] });
  // Above it a black triangle in the corner. The bar between them is paint.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.498, 0.34], [0.722, 0.18], [0.732, 0.29], [0.698, 0.372]] });

  // Under the openings a lip in the second colour stands out. It climbs beside the mouth and runs on above it, under the bonnet's edge.
  if (near) for (const shape of [[[0.4, 0.112], [0.77, 0.112], [0.735, 0.154], [0.4, 0.15]], [[0.217, 0.112], [0.4, 0.112], [0.4, 0.15], [0.229, 0.22]], [[0.155, 0.222], [0.217, 0.112], [0.229, 0.22], [0.197, 0.275]], [[0, 0.222], [0.155, 0.222], [0.197, 0.275], [0, 0.271]]] as Pt[][]) m.sticker({ ...front, on: ['Paint'], mat: 'Paint2', depth: 0.012, shape });

  // Lamps like a kite that lie on the wings: dark glass with a light in the tip and one below.
  const wing = { axis: 1 as const, zone: (p: P) => p[2] > 1.5 && p[1] > 0.4 };
  b.cut({ ...wing, mat: 'Dark', depth: 0.006, shape: [[0.507, 2.1], [0.752, 1.965], [0.768, 1.68], [0.607, 1.762]] });
  if (near) m.sticker({ ...wing, on: ['Dark'], mat: 'Rim', depth: 0.003, shape: [[0.532, 2.068], [0.738, 1.953], [0.752, 1.704], [0.62, 1.774]] });
  for (const [x, z] of [[0.636, 1.95], [0.69, 1.82]]) {
    if (near) m.sticker({ ...wing, on: ['Rim'], mat: 'Steel', depth: 0.002, shape: disc(x, z, 0.056, 10) });
    m.sticker({ ...wing, on: near ? ['Steel'] : ['Dark'], mat: 'Headlight', depth: 0.004, shape: disc(x, z, 0.04, near ? 8 : 6) });
  }
  if (near) {
    // The bonnet's edge runs from the lamps to the windscreen, and an oval duct stands near its corner.
    const bonnet = (p: P) => p[2] > 0.85 && p[1] > 0.4 && p[0] < 0.76;
    for (const [p, q] of [[[0.607, 1.762], [0.69, 1.05]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: bonnet });
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.52, 1.34], [0.555, 1.35], [0.59, 1.31], [0.585, 1.25], [0.55, 1.235], [0.52, 1.28]], zone: bonnet });
  }

  // The flat scoop on the roof, and slats over the engine.
  const deck = (p: P) => p[1] > 0.84 && p[0] < 0.52;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.03, shape: [[0, -0.62], [0.42, -0.66], [0.36, -1.62], [0, -1.66]], zone: deck });
  if (near) {
    const roofAt = (z: number) => SPEC.roof.reduce((y, [a, , , h], i, all) => (i && z <= all[i - 1][0] && z >= a ? h + ((all[i - 1][3] - h) * (z - a)) / (all[i - 1][0] - a) : y), 0.9);
    for (const z of [-0.76, -0.95, -1.14, -1.33, -1.52]) {
      const [y0, y1] = [roofAt(z) + 0.006, roofAt(z - 0.12) - 0.012];
      m.plate('Paint', [[0, y0, z], [0.405, y0 - 0.034, z], [0.385, y1 - 0.03, z - 0.12], [0, y1, z - 0.12]], [0, 0.01, 0]);
    }
    m.hexa('Paint', [[0, 1.075, 0.26], [0.155, 1.07, 0.26], [0.145, 1.115, 0.22], [0, 1.12, 0.22], [0, 1.09, -0.2], [0.12, 1.085, -0.2], [0.11, 1.112, -0.2], [0, 1.115, -0.2]]);
    m.face('Dark', [[0, 1.08, 0.264], [0.142, 1.077, 0.264], [0.134, 1.11, 0.228], [0, 1.114, 0.228]], { dir: [0, 0.3, 1] });
  }

  // The flank: a black intake that leans back behind the door, a slot on the haunch beside the window, and a gap behind the front wheel.
  b.cut({ ...side, mat: 'Dark', depth: 0.06, shape: [[-0.5, 0.66], [-0.4, 0.3], [-0.55, 0.3], [-0.76, 0.665]], zone: flank });
  b.cut({ ...side, mat: 'Dark', depth: 0.04, shape: [[0.965, 0.2], [0.89, 0.2], [0.86, 0.5], [0.95, 0.6]], zone: flank });
  m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.69, -0.62], [0.75, -0.68], [0.69, -1.0], [0.66, -0.98]], zone: (p) => p[1] > 0.78 });
  if (near) {
    b.lines([[[0.64, 0.2], [0.58, 0.7]], [[-0.33, 0.2], [-0.42, 0.7]], [[0.64, 0.2], [-0.33, 0.2]], [[-0.5, 0.68], [-0.95, 0.7]]]);
    // The blade that climbs from the sill to the foot of the intake.
    m.sticker({ ...side, mat: 'Dark', depth: 0.003, shape: [[0.4, 0.215], [-0.36, 0.33], [-0.38, 0.305], [0.4, 0.2]], zone: flank });
    m.sticker({ ...side, mat: 'Trim', depth: 0.005, shape: [[-0.24, 0.66], [-0.36, 0.665], [-0.36, 0.688], [-0.24, 0.683]], zone: flank });
  }

  // The back: a slanted lamp in each corner, a band of mesh right across below them with a pipe on each side, and the bumper.
  const back = { ...rear, zone: (p: P) => p[2] < -1.85 };
  b.cut({ ...back, mat: 'Dark', depth: 0.025, shape: [[0, 0.6], [0.805, 0.595], [0.82, 0.707], [0, 0.715]] });
  b.cut({ ...back, mat: 'Dark', depth: 0.008, shape: [[0.405, 0.716], [0.795, 0.709], [0.785, 0.813], [0.425, 0.822]] });
  m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: near ? 0.008 : 0.006, shape: [[0.416, 0.725], [0.782, 0.718], [0.772, 0.805], [0.433, 0.814]] });
  if (near) {
    m.sticker({ ...back, on: ['Taillight'], mat: 'Accent', depth: 0.003, shape: [[0.416, 0.725], [0.782, 0.718], [0.778, 0.746], [0.422, 0.754]] });
    const oval = (r: number): Pt[] => disc(0.34, 0.66, r, 12).map(([x, y]): Pt => [0.34 + (x - 0.34) * 0.75, y]);
    m.sticker({ ...back, on: ['Dark'], mat: 'Steel', depth: 0.05, shape: oval(0.05) });
    m.sticker({ ...back, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: oval(0.035) });
    m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.012, shape: [[0, 0.638], [0.046, 0.638], [0.046, 0.68], [0, 0.68]] });
  }
  // The bumper: a hollow in the middle and a meshed opening in each corner.
  b.cut({ ...back, mat: 'Dark', depth: 0.03, shape: [[0.5, 0.31], [0.8, 0.31], [0.74, 0.44], [0.46, 0.45]] });
  b.cut({ ...back, mat: near ? 'Paint' : 'Dark', depth: 0.03, shape: [[0, 0.3], [0.36, 0.3], [0.4, 0.45], [0, 0.45]] });
  if (near) m.sticker({ ...back, mat: 'Dark', depth: 0.003, shape: [[0, 0.452], [0.4, 0.452], [0.41, 0.468], [0, 0.468]] });

  // The bumper's lip: a thin ledge of paint that runs round to the wheels.
  if (near) {
    const lip: P[] = [[0, 0.272, -2.31], [0.4, 0.272, -2.295], [0.65, 0.272, -2.23], [0.835, 0.274, -2.1], [0.925, 0.28, -1.93]];
    const root: P[] = [[0, 0.3, -2.24], [0.39, 0.3, -2.225], [0.62, 0.3, -2.17], [0.79, 0.3, -2.05], [0.88, 0.305, -1.92]];
    for (let i = 1; i < lip.length; i++) {
      m.face('Paint', [root[i - 1], root[i], lip[i], lip[i - 1]], { dir: [0, 1, -0.3] });
      m.face('Trim', [[root[i - 1][0], 0.24, root[i - 1][2]], [root[i][0], 0.24, root[i][2]], lip[i], lip[i - 1]], { dir: [0, -1, -0.3] });
    }
  }

  b.mirror([0.9, 0.865, 0.62], [0.735, 0.765, 0.58]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.5, 2.32], [0.75, 2.22], [0.92, 2.04], [0.995, 1.78]],
    sill: [[0.93, 0.13], [-0.93, 0.13]],
    dives: [
      [[0.8, 0.2, 2.06], [0.9, 0.21, 1.98], [0.998, 0.4, 1.77], [0.92, 0.41, 1.78]],
      [[0.88, 0.36, 1.94], [0.93, 0.365, 1.9], [0.996, 0.52, 1.75], [0.91, 0.53, 1.76]],
    ],
    diffuser: { edge: [[0, 0.165, -2.29], [0.34, 0.165, -2.285], [0.6, 0.163, -2.26], [0.64, 0.15, -2.25], [0.65, 0.075, -2.245]], fins: [0.2, 0.42] },
    wing: { lift: 0.025, half: 0.94, support: { x: 0.4, shapes: BRACKET } },
    plate: { shape: [[-1.9, 0.96], [-1.96, 1.12], [-2.38, 1.235], [-2.415, 1.23], [-2.33, 1.03]], mat: 'Paint2' },
  });
  return assemble(m.mirrored(), detail);
}
