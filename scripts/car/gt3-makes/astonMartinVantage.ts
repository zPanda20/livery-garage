import type { Detail, Node, P, Pt } from '../mesh';
import { joined } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Aston Martin Vantage GT3 of 2024, after Luke's pictures: one huge grille with a strut in each end, big lamps like pebbles
 * that lie on the front wings, two deep outlets in the bonnet, a line of light that runs round under a raised lip, slatted
 * corners behind the rear wheels, and a wide arched diffuser that hangs free under a smooth tail.
 */
const SPEC: GtSpec = {
  // Behind the rear wheels the paint ends high up: the diffuser needs the room.
  chassis: { ...CHASSIS, under: [[2, 0.11], [-1.7, 0.11], [-1.76, 0.27], [-1.9, 0.3]] },
  lines: {
    sill: [[1.76, 0.95], [1.36, 0.98], [0.95, 0.965], [0.7, 0.915], [0.4, 0.9], [-0.55, 0.9], [-0.92, 0.965], [-1.36, 0.993], [-1.78, 0.985]],
    belt: [[1.76, 0.955], [1.36, 0.993], [0.95, 0.98], [0.7, 0.915], [0.4, 0.885], [0.0, 0.88], [-0.5, 0.89], [-0.88, 0.965], [-1.36, 0.995], [-1.78, 0.985]],
    beltY: [[1.76, 0.42], [0.9, 0.5], [0.0, 0.5], [-0.8, 0.55], [-1.78, 0.56]],
    edge: [[1.76, 0.9], [1.36, 0.945], [0.95, 0.925], [0.6, 0.865], [0.0, 0.84], [-0.5, 0.85], [-0.9, 0.925], [-1.36, 0.955], [-1.78, 0.93]],
    edgeY: [[1.76, 0.625], [1.6, 0.69], [1.36, 0.735], [1.0, 0.75], [0.5, 0.755], [0.0, 0.765], [-0.5, 0.775], [-0.9, 0.785], [-1.36, 0.775], [-1.78, 0.745]],
    crestX: [[1.76, 0.75], [1.36, 0.78], [0.9, 0.8], [0.4, 0.79], [-0.5, 0.785], [-0.9, 0.82], [-1.36, 0.82], [-1.78, 0.78]],
    crestY: [[1.76, 0.69], [1.6, 0.755], [1.36, 0.79], [1.0, 0.8], [0.5, 0.815], [0.0, 0.815], [-0.5, 0.825], [-0.9, 0.84], [-1.36, 0.845], [-1.78, 0.79]],
    innerX: [[1.76, 0.46], [1.36, 0.53], [0.9, 0.64], [0.4, 0.725], [-0.5, 0.73], [-0.9, 0.69], [-1.4, 0.62], [-1.78, 0.52]],
    innerY: [[1.76, 0.66], [1.6, 0.698], [1.36, 0.737], [0.9, 0.797], [0.4, 0.835], [-0.5, 0.845], [-0.9, 0.865], [-1.4, 0.89], [-1.78, 0.865]],
    middle: [[1.76, 0.735], [1.6, 0.77], [1.36, 0.805], [0.9, 0.86], [0.4, 0.885], [-1.0, 0.885], [-1.5, 0.92], [-1.78, 0.925]],
  },
  at: [1.76, 0.95, 0.84, 0.7, 0.45, -0.02, -0.5, -0.84, -1.78],
  keep: [1.76, 0.7, 0.3, -0.15, -0.6, -1.78],
  nose: [
    [[0, 0.11, 2.245], [0, 0.2, 2.265], [0, 0.36, 2.26], [0, 0.52, 2.225], [0, 0.6, 2.1]],
    [[0.28, 0.11, 2.23], [0.28, 0.2, 2.25], [0.28, 0.36, 2.245], [0.28, 0.51, 2.2], [0.26, 0.59, 2.08]],
    [[0.5, 0.11, 2.185], [0.5, 0.2, 2.205], [0.5, 0.36, 2.19], [0.48, 0.48, 2.14], [0.44, 0.565, 2.03]],
    [[0.7, 0.11, 2.1], [0.7, 0.2, 2.118], [0.7, 0.36, 2.1], [0.67, 0.49, 2.045], [0.61, 0.57, 1.95]],
    [[0.84, 0.11, 1.985], [0.84, 0.2, 1.998], [0.835, 0.36, 1.975], [0.8, 0.5, 1.925], [0.74, 0.595, 1.85]],
    [[0.92, 0.11, 1.86], [0.925, 0.2, 1.87], [0.92, 0.36, 1.855], [0.895, 0.5, 1.83], [0.85, 0.6, 1.8]],
  ],
  // The lip over the line of light: high in the middle, low over the haunches.
  tail: [
    [[0, 0.33, -2.17], [0, 0.5, -2.2], [0, 0.68, -2.215], [0, 0.835, -2.19], [0, 0.885, -2.23]],
    [[0.34, 0.33, -2.155], [0.34, 0.5, -2.18], [0.34, 0.68, -2.19], [0.34, 0.825, -2.165], [0.34, 0.875, -2.2]],
    [[0.55, 0.33, -2.11], [0.55, 0.5, -2.13], [0.55, 0.65, -2.135], [0.54, 0.74, -2.1], [0.53, 0.795, -2.12]],
    [[0.75, 0.33, -2.03], [0.75, 0.5, -2.045], [0.745, 0.63, -2.04], [0.735, 0.705, -2.0], [0.72, 0.755, -2.0]],
    [[0.875, 0.33, -1.9], [0.88, 0.5, -1.905], [0.875, 0.63, -1.9], [0.865, 0.7, -1.88], [0.84, 0.745, -1.87]],
  ],
  foot: [[0, 0.8], [0.26, 0.78], [0.49, 0.72], [0.65, 0.61], [0.735, 0.44]],
  roof: [
    [0.02, [0.7, 0.96], [0.585, 1.105], 1.16],
    [-0.2, [0.705, 0.98], [0.585, 1.135], 1.19],
    [-0.5, [0.7, 0.99], [0.575, 1.14], 1.198],
    [-0.85, [0.68, 0.98], [0.55, 1.12], 1.178],
    [-1.15, [0.65, 0.965], [0.525, 1.07], 1.13],
    [-1.5, [0.6, 0.93], [0.5, 0.995], 1.04],
    [-1.78, [0.5, 0.9], [0.43, 0.925], 0.955],
  ],
  hidden: [0.3, -1.2],
};

/** The wing's supports: a slim post from the deck, and a neck that goes over the blade's front edge. [z, y] */
const SUPPORT: Pt[][] = [
  [[-1.78, 0.86], [-1.93, 0.84], [-1.96, 1.09], [-1.88, 1.1]],
  [[-1.88, 1.1], [-1.96, 1.09], [-1.99, 1.125], [-1.93, 1.15]],
  [[-1.93, 1.15], [-1.99, 1.125], [-2.13, 1.125], [-2.16, 1.142], [-2.05, 1.165]],
];

export function astonMartinVantage(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.8 && p[0] < 0.76;
  const flank = (p: P) => p[0] > 0.74;

  b.windscreen();
  // The door's window, and the one behind it that ends in a point.
  b.glass({ ...side, shape: [[0.5, 0.85], [0.3, 0.955], [0.05, 1.045], [-0.2, 1.09], [-0.5, 1.095], [-0.72, 1.08], [-0.66, 0.868], [-0.2, 0.853]], zone: cabin });
  b.glass({ ...side, shape: [[-0.71, 0.885], [-0.77, 1.075], [-0.98, 1.035], [-1.24, 0.975], [-1.02, 0.91]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -1.13], [0.46, -1.16], [0.475, -1.24], [0.46, -1.48], [0.41, -1.7], [0.36, -1.745], [0, -1.76]], zone: (p) => p[1] > 0.9 && p[0] < 0.58 });

  // The grille: one opening from lamp to lamp, whose corners drop and run out wide.
  joined(b, { ...front, mat: 'Dark', depth: near ? 0.06 : 0.05 }, [
    [[0, 0.155], [0.3, 0.163], [0.3, 0.5], [0, 0.512]],
    [[0.3, 0.163], [0.45, 0.175], [0.45, 0.425], [0.3, 0.5]],
    [[0.45, 0.175], [0.655, 0.196], [0.675, 0.225], [0.64, 0.31], [0.57, 0.372], [0.45, 0.425]],
  ], 0, [0.3, 0.45]);
  const deep = { ...front, on: ['Dark' as const] };
  if (near) m.sticker({ ...deep, mat: 'Paint2', depth: 0.055, shape: [[0.485, 0.18], [0.522, 0.183], [0.455, 0.424], [0.418, 0.438]] });
  if (near) {
    // The intercooler's edge and a blade across the lower half.
    m.sticker({ ...deep, mat: 'Trim', depth: 0.03, shape: [[0, 0.405], [0.41, 0.4], [0.41, 0.43], [0, 0.437]] });
    m.sticker({ ...deep, mat: 'Trim', depth: 0.02, shape: [[0, 0.253], [0.45, 0.268], [0.45, 0.28], [0, 0.265]] });
    const frame: Pt[] = [[0, 0.519], [0.303, 0.507], [0.453, 0.432], [0.574, 0.379], [0.647, 0.314], [0.683, 0.225], [0.66, 0.189], [0.45, 0.167], [0.3, 0.155], [0, 0.147]];
    for (let i = 1; i < frame.length; i++) m.sticker({ ...front, mat: 'Paint2', on: ['Paint'], depth: 0.005, shape: stroke(frame[i - 1], frame[i], 0.016) });
  }

  // The lamps: big pebbles that lie on the wings, with two round lights each.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.55 && p[1] > 0.44 };
  b.cut({ ...lamp, mat: 'Dark', depth: 0.008, shape: near ? [[0.572, 0.512], [0.55, 0.553], [0.562, 0.6], [0.672, 0.685], [0.765, 0.728], [0.8, 0.728], [0.852, 0.703], [0.862, 0.64], [0.81, 0.557], [0.7, 0.518]] : [[0.572, 0.512], [0.555, 0.59], [0.672, 0.685], [0.8, 0.728], [0.862, 0.67], [0.78, 0.535]] });
  for (const [x, y, r] of [[0.645, 0.583, 0.05], [0.755, 0.638, 0.046]]) {
    if (near) m.sticker({ ...lamp, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: disc(x, y, r, 10) });
    m.sticker({ ...lamp, on: near ? ['Steel'] : ['Dark'], mat: 'Headlight', depth: 0.005, shape: disc(x, y, r * 0.76, near ? 10 : 4) });
  }

  // A slot like a claw in each front corner.
  b.cut({ ...front, zone: (p) => p[2] > 1.7, mat: 'Dark', depth: 0.03, shape: near ? [[0.79, 0.385], [0.815, 0.4], [0.862, 0.4], [0.888, 0.28], [0.893, 0.19], [0.878, 0.172], [0.852, 0.19], [0.81, 0.29]] : [[0.79, 0.395], [0.862, 0.4], [0.893, 0.18], [0.852, 0.18]] });

  // The bonnet: a deep outlet on each side with a black ramp in it, and five slats over the wheel.
  const from = { axis: 1 as const, zone: (p: P) => p[2] > 0.7 && p[1] > 0.5 && p[0] < 0.96 };
  b.cut({ ...from, mat: 'Dark', wall: 'Trim', depth: 0.045, shape: [[0.352, 1.17], [0.703, 0.93], [0.68, 1.17], [0.53, 1.55], [0.44, 1.6], [0.345, 1.45]] });
  if (near) {
    m.sticker({ ...from, on: ['Dark'], mat: 'Trim', depth: 0.012, shape: [[0.36, 1.2], [0.69, 1.0], [0.67, 1.17], [0.53, 1.53], [0.355, 1.53]] });
    for (let k = 0; k < 5; k++) {
      const z = 1.46 - k * 0.075;
      m.sticker({ ...from, on: ['Paint'], mat: 'Dark', depth: 0.004, shape: [[0.83, z + 0.02], [0.93, z], [0.93, z - 0.038], [0.83, z - 0.022]] });
    }
    // The tow strap's cover beside the lamp.
    m.sticker({ ...lamp, on: ['Paint'], mat: 'Trim', depth: 0.004, shape: [[0.475, 0.628], [0.5, 0.655], [0.535, 0.645], [0.51, 0.605]] });
  }

  // Behind the front wheel the flank is cut away, with a bright line round the arch and the exhaust at its foot.
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[0.99, 0.11], [0.66, 0.11], [0.7, 0.69], [0.99, 0.69]], zone: flank });
  if (near) {
    const inside = { ...side, on: ['Dark' as const], zone: flank };
    for (const [p, q] of [[[0.72, 0.672], [0.9, 0.672]], [[0.9, 0.68], [0.87, 0.34]], [[0.876, 0.34], [0.68, 0.33]]] as [Pt, Pt][]) m.sticker({ ...inside, mat: 'Paint2', depth: 0.012, shape: stroke(p, q, 0.014) });
    m.sticker({ ...inside, mat: 'Steel', depth: 0.03, shape: disc(0.735, 0.215, 0.052, 8) });
    m.sticker({ ...inside, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(0.735, 0.215, 0.038, 8) });
    // The door's handle.
    m.sticker({ ...side, on: ['Paint'], zone: flank, mat: 'Trim', depth: 0.003, shape: [[-0.4, 0.757], [-0.56, 0.76], [-0.55, 0.782], [-0.42, 0.779]] });
  }

  // The tail: a dark band under the lip that dips to the haunches, with a thin red line in it, and two at the ends.
  const back = { ...rear, zone: (c: P) => c[2] < -1.8 };
  const band: Pt[] = [[0, 0.822], [0.34, 0.812], ...(near ? [[0.44, 0.772] as Pt] : []), [0.54, 0.722], [0.62, 0.7], [0.865, 0.672]];
  const along = (mat: 'Dark' | 'Taillight', lift: number, w: number, first = 0) => {
    for (let i = first + 1; i < band.length; i++) {
      const [p, q] = [band[i - 1], band[i]];
      m.sticker({ ...back, mat, on: mat === 'Taillight' ? ['Dark'] : undefined, depth: 0.003, shape: [[p[0], p[1] + lift - w], [q[0], q[1] + lift - w], [q[0], q[1] + lift + w], [p[0], p[1] + lift + w]] });
    }
  };
  along('Dark', 0, 0.026);
  along('Taillight', near ? 0.01 : 0, 0.007);
  if (near) along('Taillight', -0.012, 0.005, 3);
  // Under it: the hollow for the rain light, the camera, and the black below the bumper that climbs to the corner.
  if (near) {
    b.cut({ ...back, mat: 'Paint', depth: 0.04, shape: [[0, 0.355], [0.27, 0.375], [0.37, 0.5], [0, 0.535]] });
    m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.022, shape: [[0, 0.395], [0.032, 0.395], [0.045, 0.505], [0, 0.51]] });
    m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.003, shape: [[0, 0.425], [0.012, 0.425], [0.018, 0.48], [0, 0.483]] });
    m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: disc(0, 0.62, 0.024, 6) });
    m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: disc(0.7, 0.585, 0.022, 6) });
  }
  if (near) for (const shape of [[[0.3, 0.32], [0.56, 0.32], [0.56, 0.385]], [[0.56, 0.32], [0.93, 0.32], [0.9, 0.46], [0.86, 0.465], [0.56, 0.385]]] as Pt[][]) m.sticker({ ...back, on: ['Paint'], mat: 'Trim', depth: 0.003, shape });
  // The slatted corner behind the rear wheel, and the bright line that runs down beside it to a black foot.
  if (near) b.cut({ ...back, zone: (c) => c[2] < -1.77 && c[0] > 0.84, mat: 'Dark', depth: 0.03, shape: [[0.892, 0.375], [0.962, 0.4], [0.955, 0.695], [0.885, 0.665]] });
  const line: P[] = [[0.882, 0.675, -1.9], [0.89, 0.45, -1.912], [0.81, 0.35, -2.0], [0.755, 0.26, -2.07], [0.74, 0.075, -2.1]];
  const hem: P[] = [[0.885, 0.675, -1.9], [0.93, 0.45, -1.86], [0.925, 0.35, -1.88], [0.885, 0.26, -1.9], [0.875, 0.075, -1.92]];
  for (let i = 1; i < line.length; i++) {
    const [p, q, s, t] = [line[i - 1], line[i], hem[i], hem[i - 1]];
    if (i > 1) m.face('Trim', [p, q, s, t], { dir: [0.4, 0.2, -1] });
    if (i > 2) m.face('Trim', [p, q, [q[0], q[1], -1.86], [p[0], p[1], -1.86]], { dir: [-1, 0, 0] });
    if (near) m.face('Paint2', [p, q, [q[0] + 0.017, q[1], q[2] + 0.002], [p[0] + 0.017, p[1], p[2] + 0.002]].map(([x, y, z]): P => [x, y, z - 0.006]), { dir: [0, 0, -1] });
  }
  if (near) for (let k = 0; k < 5; k++) {
    const y = 0.425 + k * 0.053;
    m.plate('Trim', [[0.888, y, -1.88], [0.958, y + 0.012, -1.8], [0.958, y + 0.03, -1.83], [0.888, y + 0.018, -1.905]], [0, 0.008, 0]);
  }

  // The mirrors stand upright on the wings: black, with a bright cap.
  if (near) {
    m.hexa('Trim', [[0.85, 0.79, 0.3], [0.875, 0.785, 0.3], [0.875, 0.785, 0.24], [0.85, 0.79, 0.24], [0.9, 0.875, 0.27], [0.92, 0.875, 0.27], [0.92, 0.875, 0.225], [0.9, 0.875, 0.225]]);
    const ring = (y: number, d: number, w: number): P[] => [[0.922 - w, y, 0.22], [0.922 - w * 0.8, y, 0.22 + d], [0.922 + w * 0.8, y, 0.22 + d], [0.922 + w, y, 0.22]];
    const [low, mid, top] = [ring(0.862, 0.06, 0.06), ring(0.9, 0.11, 0.077), ring(0.945, 0.07, 0.068)];
    const middle: P = [0.922, 0.9, 0.25];
    for (const [mat, a, c] of [['Trim', low, mid], ['Paint2', mid, top]] as const) for (let i = 1; i < 4; i++) m.face(mat, [a[i - 1], a[i], c[i], c[i - 1]], { from: middle });
    m.face('Trim', low, { dir: [0, -1, 0] });
    m.face('Paint2', top, { dir: [0, 1, 0] });
    m.face('Trim', [low[0], low[3], mid[3], top[3], top[0], mid[0]], { dir: [0, 0, -1] });
    m.face('Glass', [[0.866, 0.874, 0.218], [0.978, 0.874, 0.218], [0.984, 0.902, 0.218], [0.978, 0.934, 0.218], [0.866, 0.934, 0.218], [0.86, 0.902, 0.218]], { dir: [0, 0, -1] });
  }
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.45, 2.335], [0.75, 2.23], [0.93, 2.04], [0.99, 1.8]],
    sill: [[0.8, 0.13], [-0.1, 0.16], [-0.95, 0.25]],
    dives: [
      [[0.9, 0.325, 1.9], [0.945, 0.33, 1.86], [0.998, 0.392, 1.7], [0.94, 0.385, 1.7]],
      [[0.84, 0.165, 2.0], [0.925, 0.17, 1.95], [0.998, 0.24, 1.71], [0.92, 0.235, 1.71]],
    ],
    diffuser: { edge: [[0, 0.29, -2.29], [0.3, 0.288, -2.285], [0.55, 0.28, -2.27], [0.64, 0.255, -2.262], [0.67, 0.19, -2.258], [0.68, 0.09, -2.255]], fins: [0.13, 0.28, 0.45] },
    wing: { mat: 'Paint', forward: 0.06, half: 0.9, support: { x: 0.5, shapes: SUPPORT } },
    plate: { shape: [[-1.85, 0.98], [-1.83, 1.215], [-2.34, 1.225], [-2.34, 0.98]], mat: 'Trim', trim: 'Paint2' },
    edges: 'Paint2',
  });
  return assemble(m.mirrored(), detail);
}
