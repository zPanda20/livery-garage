import type { Detail, Node, P, Pt } from '../mesh';
import { inside } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The NSX GT3 of the late 2010s, after Luke's pictures of the first car and its Evo. One body: only the badge says Honda or Acura.
 * Very low and wide: a V of a grille between two big corner intakes, lamps like slim blades that climb the wings, a scoop at the foot
 * of the windscreen, an intake behind each door under a pillar that runs on to the tail, slats over the engine, one thin line
 * of red light from lamp to lamp, and only black below it: slatted corners, two pipes and a tall diffuser with bright edges.
 */
const SPEC: GtSpec = {
  chassis: { ...CHASSIS, under: [[2, 0.11], [-1.74, 0.11], [-1.78, 0.14]] },
  lines: {
    sill: [[1.76, 0.95], [1.36, 0.985], [0.97, 0.975], [0.86, 0.93], [0.4, 0.925], [-0.4, 0.93], [-0.7, 0.96], [-0.95, 0.985], [-1.36, 0.992], [-1.78, 0.95]],
    belt: [[1.76, 0.955], [1.36, 0.992], [0.97, 0.975], [0.86, 0.915], [0.4, 0.895], [-0.2, 0.888], [-0.45, 0.905], [-0.7, 0.955], [-0.95, 0.985], [-1.36, 0.995], [-1.78, 0.965]],
    beltY: [[1.76, 0.42], [0.9, 0.47], [0.0, 0.5], [-0.8, 0.56], [-1.78, 0.55]],
    edge: [[1.76, 0.88], [1.36, 0.93], [0.97, 0.905], [0.6, 0.86], [0.0, 0.84], [-0.4, 0.848], [-0.7, 0.88], [-0.95, 0.91], [-1.36, 0.93], [-1.78, 0.885]],
    edgeY: [[1.76, 0.6], [1.6, 0.667], [1.36, 0.732], [1.0, 0.725], [0.5, 0.712], [0.0, 0.725], [-0.5, 0.765], [-0.95, 0.8], [-1.36, 0.808], [-1.78, 0.79]],
    crestX: [[1.76, 0.79], [1.36, 0.815], [0.9, 0.8], [0.3, 0.78], [-0.5, 0.79], [-1.36, 0.8], [-1.78, 0.77]],
    crestY: [[1.76, 0.655], [1.6, 0.717], [1.36, 0.782], [1.1, 0.785], [0.8, 0.765], [0.4, 0.755], [0.0, 0.768], [-0.5, 0.815], [-0.95, 0.858], [-1.36, 0.868], [-1.78, 0.848]],
    innerX: [[1.76, 0.56], [1.36, 0.62], [1.0, 0.7], [0.6, 0.74], [-0.3, 0.725], [-0.8, 0.68], [-1.3, 0.6], [-1.78, 0.52]],
    innerY: [[1.76, 0.628], [1.6, 0.67], [1.36, 0.73], [1.0, 0.775], [0.6, 0.775], [-0.3, 0.79], [-0.8, 0.835], [-1.3, 0.862], [-1.78, 0.856]],
    middle: [[1.76, 0.645], [1.6, 0.69], [1.36, 0.752], [1.15, 0.79], [0.9, 0.82], [-0.8, 0.85], [-1.3, 0.875], [-1.78, 0.868]],
  },
  at: [1.76, 0.96, 0.86, 0.55, 0.25, -0.05, -0.3, -0.45, -0.6, -0.78, -0.95, -1.78],
  keep: [1.76, 0.8, 0.3, -0.15, -0.65, -1.78],
  // A beak: the bonnet's edge hangs over the grille in the middle, and everything sweeps back hard to the corners.
  nose: [
    [[0, 0.11, 2.235], [0, 0.23, 2.275], [0, 0.33, 2.305], [0, 0.425, 2.305], [0, 0.478, 2.235]],
    [[0.25, 0.11, 2.215], [0.25, 0.23, 2.252], [0.25, 0.335, 2.27], [0.25, 0.432, 2.265], [0.24, 0.487, 2.2]],
    [[0.48, 0.11, 2.145], [0.49, 0.23, 2.175], [0.49, 0.34, 2.175], [0.48, 0.44, 2.155], [0.46, 0.497, 2.105]],
    [[0.7, 0.11, 2.045], [0.71, 0.23, 2.055], [0.71, 0.36, 2.03], [0.695, 0.465, 1.99], [0.655, 0.53, 1.94]],
    [[0.83, 0.11, 1.95], [0.845, 0.23, 1.95], [0.84, 0.38, 1.92], [0.82, 0.495, 1.885], [0.775, 0.572, 1.85]],
    [[0.915, 0.11, 1.855], [0.925, 0.25, 1.85], [0.92, 0.41, 1.835], [0.89, 0.53, 1.82], [0.84, 0.603, 1.805]],
  ],
  // The paint ends high, like a lifted lip, lowest where the slatted corners begin.
  tail: [
    [[0, 0.485, -2.165], [0, 0.57, -2.225], [0, 0.69, -2.222], [0, 0.785, -2.195], [0, 0.855, -2.215]],
    [[0.37, 0.485, -2.145], [0.37, 0.57, -2.202], [0.37, 0.69, -2.195], [0.37, 0.787, -2.162], [0.36, 0.855, -2.175]],
    [[0.57, 0.37, -2.07], [0.585, 0.54, -2.142], [0.585, 0.69, -2.125], [0.57, 0.795, -2.082], [0.54, 0.856, -2.08]],
    [[0.76, 0.24, -1.985], [0.785, 0.53, -2.045], [0.78, 0.69, -2.015], [0.755, 0.805, -1.97], [0.7, 0.856, -1.95]],
    [[0.89, 0.18, -1.875], [0.92, 0.5, -1.915], [0.91, 0.67, -1.9], [0.875, 0.8, -1.865], [0.81, 0.848, -1.855]],
  ],
  foot: [[0, 1.27], [0.27, 1.245], [0.51, 1.165], [0.67, 1.02], [0.738, 0.81]],
  roof: [
    [0.32, [0.695, 0.915], [0.56, 1.07], 1.112],
    [0.08, [0.7, 0.925], [0.56, 1.11], 1.152],
    [-0.2, [0.69, 0.93], [0.545, 1.12], 1.163],
    [-0.55, [0.655, 0.925], [0.515, 1.085], 1.128],
    [-0.95, [0.605, 0.905], [0.48, 1.0], 1.035],
    [-1.4, [0.54, 0.878], [0.445, 0.912], 0.935],
    [-1.78, [0.49, 0.862], [0.42, 0.868], 0.876],
  ],
  hidden: [0.7, -1.2],
  crisp: true,
};

/** The wing's posts: bent like a knee, back and then up to the blade. [z, y] */
const POST: Pt[][] = [
  [[-1.72, 0.87], [-1.9, 0.86], [-2.04, 0.97], [-1.96, 1.0]],
  [[-1.96, 1.0], [-2.04, 0.97], [-2.24, 1.08], [-2.06, 1.07]],
];

export function nsx(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.77 && p[0] < 0.76;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // The door's window, and behind it a black panel with slots and the filler cap that runs out in a point.
  b.glass({ ...side, shape: [[0.68, 0.79], [0.44, 0.93], [0.2, 1.03], [-0.02, 1.068], [-0.24, 1.066], [-0.26, 0.8]], zone: cabin });
  b.cut({ ...side, mat: 'Dark', depth: 0.006, shape: [[-0.27, 0.8], [-0.25, 1.065], [-0.52, 1.03], [-0.78, 0.955], [-1.02, 0.88], [-0.62, 0.82]], zone: cabin });
  if (near) {
    for (const z of [-0.33, -0.39, -0.45, -0.51]) m.sticker({ ...side, on: ['Dark'], mat: 'Trim', depth: 0.012, shape: [[z + 0.012, 0.86], [z - 0.022, 0.86], [z - 0.002, 0.985], [z + 0.032, 0.985]], zone: cabin });
    m.sticker({ ...side, on: ['Dark'], mat: 'Steel', depth: 0.006, shape: disc(-0.68, 0.915, 0.036, 8), zone: cabin });
  }

  // The grille: a V with its point down, in a frame that is a second V below it. Under that the mouth, which narrows to the splitter.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: near ? [[0, 0.25], [0.17, 0.277], [0.335, 0.33], [0.385, 0.372], [0.432, 0.43], [0, 0.402]] : [[0, 0.25], [0.335, 0.33], [0.432, 0.43], [0, 0.402]] });
  if (near) {
    inside(b, front, 'Trim', [[[0, 0.267], [0.165, 0.293], [0.32, 0.343], [0.395, 0.414], [0, 0.39]]], 0.018);
    m.sticker({ ...front, on: ['Paint'], mat: 'Trim', depth: 0.006, shape: [[0, 0.405], [0.43, 0.43], [0.46, 0.462], [0, 0.432]] });
  }
  b.cut({ ...front, mat: 'Dark', depth: 0.04, shape: [[0, 0.112], [0.232, 0.112], [0.365, 0.272], [0.34, 0.283], [0, 0.212]] });
  if (near) inside(b, front, 'Trim', [[[0, 0.125], [0.222, 0.125], [0.328, 0.258], [0, 0.192]]], 0.012);
  // The big intakes in the corners: wide at the top outside, and down to a point beside the mouth.
  b.cut({ ...front, mat: 'Dark', depth: 0.07, zone: (p) => p[2] > 1.7, shape: near ? [[0.385, 0.165], [0.6, 0.183], [0.74, 0.215], [0.79, 0.3], [0.79, 0.4], [0.65, 0.375], [0.5, 0.3]] : [[0.385, 0.165], [0.74, 0.215], [0.79, 0.4], [0.62, 0.365]] });
  if (near) inside(b, { ...front, zone: (p: P) => p[2] > 1.6 }, 'Trim', [[[0.44, 0.187], [0.6, 0.2], [0.72, 0.23], [0.765, 0.3], [0.765, 0.382], [0.655, 0.355], [0.52, 0.285]]], 0.018);

  // The lamps: slim blades that climb the wings, a row of square lights over one bright line.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.55 && p[1] > 0.36 };
  b.cut({ ...lamp, mat: 'Dark', depth: 0.008, shape: [[0.478, 0.42], [0.78, 0.455], [0.868, 0.505], [0.895, 0.575], [0.8, 0.553], [0.56, 0.482]] });
  if (near) {
    m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.004, shape: [[0.5, 0.427], [0.775, 0.463], [0.772, 0.476], [0.51, 0.439]] });
    for (let i = 0; i < 5; i++) {
      const x = 0.577 + i * 0.049;
      const y = 0.4535 + i * 0.0062;
      m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.003, shape: [[x, y], [x + 0.036, y + 0.005], [x + 0.038, y + 0.034 + i * 0.006], [x + 0.002, y + 0.024 + i * 0.006]] });
    }
    m.sticker({ ...lamp, on: ['Dark'], mat: 'Steel', depth: 0.003, shape: [[0.825, 0.495], [0.855, 0.51], [0.872, 0.558], [0.83, 0.548]] });
  } else m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.004, shape: [[0.5, 0.427], [0.775, 0.465], [0.79, 0.53], [0.57, 0.475]] });

  // The bonnet: a painted ramp that sinks into a black scoop at the windscreen, and a long slatted leaf on each side.
  const bonnet = (p: P) => p[2] > 0.75 && p[1] > 0.4 && p[0] < 0.88;
  if (near) b.cut({ axis: 1, mat: 'Paint', wall: 'Paint', depth: 0.028, shape: [[0, 1.5], [0.25, 1.46], [0.37, 1.34], [0.4, 1.18], [0, 1.24]], zone: bonnet });
  m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0, 1.35], [0.36, 1.285], [0.395, 1.19], [0, 1.265]], zone: bonnet });
  b.cut({ axis: 1, mat: 'Dark', depth: 0.02, shape: [[0.51, 1.8], [0.63, 1.63], [0.705, 1.42], [0.7, 1.33], [0.62, 1.36], [0.545, 1.56]], zone: bonnet });
  if (near) {
    for (let i = 0; i < 5; i++) {
      const z = 1.66 - i * 0.068;
      m.sticker({ axis: 1, on: ['Dark'], mat: 'Paint', depth: 0.016, shape: [[0.51 + i * 0.02, z], [0.72, z - 0.045], [0.72, z - 0.075], [0.51 + i * 0.02, z - 0.03]], zone: bonnet });
    }
    // Slats on top of the front wheels.
    for (const z of [1.5, 1.43, 1.36, 1.29]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.8, z], [0.91, z], [0.91, z - 0.032], [0.8, z - 0.032]], zone: (p) => p[1] > 0.65 });
    for (const [p, q] of [[[0.46, 2.1], [0.6, 1.62]], [[0.6, 1.62], [0.735, 0.95]]] as [Pt, Pt][]) m.sticker({ axis: 1, on: ['Paint'], mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: bonnet });
  }

  // Slats over the engine, with a painted spine between them.
  const deck = (p: P) => p[1] > 0.84 && p[0] < 0.52;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.03, shape: [[0.045, -0.5], [0.43, -0.55], [0.36, -1.55], [0.045, -1.6]], zone: deck });
  if (near) {
    const roofAt = (z: number) => SPEC.roof.reduce((y, [a, , , h], i, all) => (i && z <= all[i - 1][0] && z >= a ? h + ((all[i - 1][3] - h) * (z - a)) / (all[i - 1][0] - a) : y), 0.9);
    for (const z of [-0.6, -0.76, -0.92, -1.08, -1.24, -1.4]) {
      const [y0, y1] = [roofAt(z) + 0.004, roofAt(z - 0.09) - 0.012];
      m.plate('Trim', [[0.045, y0, z], [0.405, y0 - 0.034, z], [0.395, y1 - 0.03, z - 0.09], [0.045, y1, z - 0.09]], [0, 0.01, 0]);
    }
  }

  // The flank: behind the door the haunch stands out, and the black intake lies in between, from the pillar to the sill.
  b.cut({ ...side, mat: 'Dark', depth: 0.07, shape: [[-0.56, 0.76], [-0.3, 0.37], [-0.31, 0.28], [-0.4, 0.28], [-0.82, 0.785]], zone: flank });
  m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.7, -0.5], [0.83, -0.56], [0.83, -0.76], [0.69, -0.95]], zone: (p) => p[1] > 0.7 });
  b.cut({ ...side, mat: 'Dark', depth: 0.04, shape: [[0.97, 0.16], [0.875, 0.16], [0.865, 0.55], [0.96, 0.64]], zone: flank });
  if (near) {
    b.lines([[[0.66, 0.2], [0.68, 0.7]], [[-0.24, 0.2], [-0.33, 0.66]], [[0.66, 0.2], [-0.24, 0.2]], [[-0.33, 0.66], [-0.46, 0.75]]]);
    // The crease that falls from the intake to the front of the door.
    m.sticker({ ...side, mat: 'Dark', depth: 0.003, shape: [[-0.3, 0.455], [0.4, 0.335], [0.4, 0.328], [-0.29, 0.435]], zone: flank });
    m.sticker({ ...side, mat: 'Trim', depth: 0.005, shape: [[-0.17, 0.645], [-0.36, 0.655], [-0.36, 0.675], [-0.17, 0.665]], zone: flank });
  }

  // The back: a thin line of light under the lid that folds round the end of each lamp.
  const back = { ...rear, zone: (p: P) => p[2] < -1.8 && p[1] > 0.14 };
  b.cut({ ...back, mat: 'Dark', depth: 0.008, shape: [[0.35, 0.78], [0.425, 0.685], [0.8, 0.708], [0.868, 0.75], [0.862, 0.812], [0.33, 0.812]] });
  m.sticker({ ...back, on: ['Paint'], mat: 'Taillight', depth: 0.006, shape: [[0, 0.79], [0.34, 0.79], [0.34, 0.811], [0, 0.813]] });
  if (near) for (const shape of [[[0.32, 0.786], [0.82, 0.783], [0.862, 0.812], [0.32, 0.811]], [[0.82, 0.783], [0.795, 0.738], [0.86, 0.752], [0.862, 0.812]], [[0.42, 0.69], [0.8, 0.71], [0.86, 0.752], [0.795, 0.744], [0.4, 0.716]]] as Pt[][]) m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.007, shape });
  else m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.006, shape: [[0.42, 0.7], [0.8, 0.712], [0.86, 0.755], [0.855, 0.808], [0.36, 0.808]] });
  // The corners are open and slatted, from under the lamps to the ground.
  b.cut({ ...back, mat: 'Dark', depth: 0.03, shape: [[0.62, 0.2], [0.885, 0.2], [0.895, 0.57], [0.64, 0.495]] });
  if (near) for (const y of [0.26, 0.31, 0.36, 0.41, 0.46]) m.sticker({ ...back, on: ['Dark'], mat: 'Trim', depth: 0.022, shape: [[0.635, y], [0.88, y + 0.012], [0.88, y + 0.034], [0.635, y + 0.018]] });
  if (near) {
    // Below the paint: a black panel with the two pipes and a rain light, set in.
    m.face('Trim', [[0, 0.32, -2.05], [0.56, 0.32, -2.02], [0.56, 0.42, -2.04], [0.37, 0.5, -2.09], [0, 0.5, -2.1]], { dir: [0, 0, -1] });
    m.sticker({ axis: 2, from: -1, on: ['Trim'], mat: 'Taillight', depth: 0.01, shape: [[0, 0.4], [0.05, 0.4], [0.05, 0.44], [0, 0.44]], zone: (p) => p[2] < -2 && p[2] > -2.11 });
    m.sticker({ axis: 2, from: -1, on: ['Trim'], mat: 'Steel', depth: 0.1, shape: disc(0.38, 0.385, 0.045, 10), zone: (p) => p[2] < -2 && p[2] > -2.11 });
    m.sticker({ axis: 2, from: -1, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(0.38, 0.385, 0.036, 10), zone: (p) => p[2] < -2 });
  }

  // The mirrors are in the car's own colour. So far they are all there is in the second one.
  b.mirror([0.9, 0.87, 0.72], [0.745, 0.765, 0.7]);
  for (const t of m.tris) if (t.mat === 'Paint2') t.mat = 'Paint';
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.4, 2.33], [0.7, 2.23], [0.9, 2.05], [0.998, 1.8]],
    sill: [[0.93, 0.125], [-0.93, 0.125]],
    dives: [[[0.74, 0.17, 2.05], [0.86, 0.175, 1.96], [0.998, 0.4, 1.74], [0.91, 0.42, 1.76]]],
    diffuser: { edge: [[0, 0.285, -2.3], [0.3, 0.285, -2.295], [0.62, 0.283, -2.27], [0.755, 0.2, -2.23], [0.765, 0.075, -2.225]], fins: [0.19, 0.36, 0.52] },
    wing: { half: 0.94, mat: 'Paint', support: { x: 0.5, shapes: POST } },
    plate: { shape: [[-2.0, 1.17], [-2.42, 1.185], [-2.42, 1.06], [-2.34, 1.0], [-2.02, 1.02]], mat: 'Paint2' },
    edges: 'Paint2',
  });
  return assemble(m.mirrored(), detail, 'silver');
}
