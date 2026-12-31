import type { Detail, Node, P, Pt } from '../mesh';
import { inside, ribbon } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Cadillac ATS-V.R GT3 of 2015, after Luke's pictures: a folded coupe with a nose like an arrow, a shield of a grille over one
 * big mesh mouth, tall lamps that stand upright and climb the wings, a black ramp between two ridges on the bonnet, front wings
 * that end in an open gap ahead of the door, tall red lamps at the corners of an upright tail, and a wing on two thin bent arms.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  crisp: true,
  lines: {
    sill: [[1.76, 0.95], [1.36, 0.98], [0.95, 0.965], [0.7, 0.9], [0.4, 0.895], [-0.45, 0.905], [-0.8, 0.96], [-1.36, 0.985], [-1.78, 0.96]],
    belt: [[1.76, 0.955], [1.36, 0.985], [0.95, 0.97], [0.7, 0.895], [0.4, 0.888], [-0.45, 0.9], [-0.8, 0.965], [-1.36, 0.99], [-1.78, 0.965]],
    beltY: [[1.76, 0.47], [0.9, 0.56], [0.0, 0.62], [-0.8, 0.66], [-1.78, 0.6]],
    edge: [[1.76, 0.885], [1.36, 0.925], [0.95, 0.915], [0.7, 0.865], [0.0, 0.86], [-0.5, 0.865], [-0.9, 0.905], [-1.36, 0.92], [-1.78, 0.88]],
    edgeY: [[1.76, 0.62], [1.6, 0.68], [1.36, 0.735], [1.0, 0.765], [0.5, 0.79], [0.0, 0.81], [-0.5, 0.825], [-0.9, 0.835], [-1.36, 0.825], [-1.78, 0.79]],
    crestX: [[1.76, 0.8], [1.36, 0.82], [0.9, 0.8], [0.2, 0.79], [-0.5, 0.8], [-0.9, 0.825], [-1.36, 0.83], [-1.78, 0.79]],
    crestY: [[1.76, 0.7], [1.6, 0.752], [1.36, 0.808], [1.0, 0.832], [0.5, 0.848], [0.0, 0.868], [-0.5, 0.885], [-0.9, 0.9], [-1.36, 0.9], [-1.78, 0.874]],
    innerX: [[1.76, 0.52], [1.36, 0.57], [0.9, 0.67], [0.5, 0.73], [-0.5, 0.745], [-0.9, 0.735], [-1.4, 0.68], [-1.78, 0.64]],
    innerY: [[1.76, 0.71], [1.6, 0.742], [1.36, 0.785], [0.9, 0.846], [0.5, 0.875], [-0.5, 0.9], [-0.9, 0.915], [-1.4, 0.918], [-1.78, 0.908]],
    middle: [[1.76, 0.735], [1.6, 0.765], [1.36, 0.805], [0.9, 0.87], [0.5, 0.905], [-1.0, 0.92], [-1.5, 0.93], [-1.78, 0.925]],
  },
  at: [1.76, 0.95, 0.75, 0.6, 0.1, -0.4, -0.62, -0.85, -1.78],
  keep: [1.76, 0.65, 0.3, -0.1, -0.65, -1.78],
  // An arrow seen from above: the middle stands well ahead of the corners.
  nose: [
    [[0, 0.11, 2.235], [0, 0.375, 2.265], [0, 0.46, 2.27], [0, 0.63, 2.195], [0, 0.662, 2.13]],
    [[0.25, 0.11, 2.19], [0.25, 0.375, 2.215], [0.25, 0.47, 2.215], [0.25, 0.622, 2.135], [0.24, 0.658, 2.07]],
    [[0.51, 0.11, 2.095], [0.51, 0.375, 2.105], [0.51, 0.49, 2.09], [0.505, 0.61, 2.02], [0.47, 0.662, 1.955]],
    [[0.7, 0.11, 2.0], [0.7, 0.375, 2.01], [0.7, 0.465, 1.995], [0.68, 0.565, 1.935], [0.62, 0.655, 1.885]],
    [[0.845, 0.11, 1.92], [0.845, 0.375, 1.925], [0.84, 0.465, 1.91], [0.815, 0.555, 1.875], [0.77, 0.65, 1.84]],
    [[0.925, 0.11, 1.84], [0.93, 0.375, 1.84], [0.925, 0.465, 1.835], [0.905, 0.55, 1.825], [0.845, 0.64, 1.8]],
  ],
  // Upright, with a sharp lip on top and a bumper that stands out below.
  tail: [
    [[0, 0.3, -2.22], [0, 0.5, -2.3], [0, 0.585, -2.26], [0, 0.83, -2.225], [0, 0.93, -2.25]],
    [[0.33, 0.3, -2.21], [0.33, 0.5, -2.29], [0.33, 0.585, -2.25], [0.33, 0.83, -2.21], [0.33, 0.926, -2.232]],
    [[0.64, 0.26, -2.16], [0.65, 0.5, -2.24], [0.65, 0.585, -2.2], [0.64, 0.825, -2.13], [0.62, 0.912, -2.13]],
    [[0.82, 0.18, -2.08], [0.835, 0.49, -2.14], [0.825, 0.58, -2.1], [0.795, 0.8, -2.03], [0.755, 0.885, -2.0]],
    [[0.925, 0.15, -1.92], [0.93, 0.47, -1.94], [0.92, 0.59, -1.92], [0.89, 0.755, -1.9], [0.81, 0.855, -1.88]],
  ],
  foot: [[0, 0.99], [0.28, 0.975], [0.52, 0.92], [0.655, 0.83], [0.735, 0.7]],
  roof: [
    [0.16, [0.705, 0.98], [0.585, 1.145], 1.196],
    [-0.05, [0.718, 0.99], [0.605, 1.172], 1.23],
    [-0.4, [0.722, 0.995], [0.61, 1.178], 1.24],
    [-0.75, [0.715, 0.99], [0.595, 1.157], 1.224],
    [-1.1, [0.7, 0.98], [0.57, 1.105], 1.175],
    [-1.45, [0.665, 0.955], [0.545, 1.02], 1.09],
    [-1.9, [0.61, 0.92], [0.52, 0.925], 0.95],
  ],
  hidden: [0.5, -1.2],
};

/** One arm of the wing: thin, and bent backwards like a bow. */
const ARM: Pt[][] = [
  [[-1.99, 0.9], [-2.03, 0.9], [-2.09, 1.0], [-2.055, 1.0]],
  [[-2.055, 1.0], [-2.09, 1.0], [-2.125, 1.11], [-2.085, 1.11]],
];

export function cadillacATSV(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.85 && p[0] < 0.8;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // One long bow of side windows, parted by a slim dark pillar.
  b.glass({ ...side, shape: [[0.5, 0.905], [0.2, 1.05], [0.02, 1.105], [-0.2, 1.138], [-0.46, 1.143], [-0.5, 0.925], [-0.1, 0.912]], zone: cabin });
  b.glass({ ...side, shape: [[-0.54, 0.928], [-0.51, 1.14], [-0.74, 1.117], [-0.96, 1.068], [-1.2, 0.975], [-1.16, 0.95]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -0.92], [0.46, -0.98], [0.5, -1.06], [0.485, -1.62], [0.44, -1.76], [0, -1.8]], zone: (p) => p[1] > 0.93 && p[0] < 0.6 });

  // The grille: a shield, wide and low, in a bright frame that is thickest along the top.
  const nose = { ...front, zone: (p: P) => p[2] > 1.75 };
  const shield: Pt[] = [[0, 0.452], [0.425, 0.498], [0.505, 0.606], [0.49, 0.63], [0, 0.64]];
  m.sticker({ ...nose, on: ['Paint'], mat: 'Steel', depth: 0.007, shape: shield });
  m.sticker({ ...nose, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: [[0, 0.467], [0.415, 0.511], [0.476, 0.602], [0, 0.614]] });
  // The mouth below it: one opening as wide as the grille, wider at its foot.
  b.cut({ ...nose, mat: 'Dark', depth: 0.03, shape: [[0, 0.135], [0.505, 0.135], [0.405, 0.38], [0, 0.395]] });
  if (near) {
    for (const [p, q] of [[[0, 0.545], [0.44, 0.555]], [[0.13, 0.485], [0.13, 0.61]], [[0.23, 0.494], [0.23, 0.608]], [[0.33, 0.505], [0.33, 0.606]]] as [Pt, Pt][]) m.sticker({ ...nose, on: ['Dark'], zone: (c) => c[1] > 0.42 && c[2] > 1.9, mat: 'Trim', depth: 0.003, shape: stroke(p, q, 0.008) });
    inside(b, front, 'Trim', [[[0.008, 0.15], [0.16, 0.15], [0.16, 0.255], [0.008, 0.255]], [[0.008, 0.27], [0.16, 0.27], [0.16, 0.375], [0.008, 0.375]], [[0.175, 0.15], [0.32, 0.15], [0.32, 0.255], [0.175, 0.255]], [[0.175, 0.27], [0.32, 0.27], [0.32, 0.365], [0.175, 0.365]], [[0.335, 0.15], [0.455, 0.15], [0.42, 0.255], [0.335, 0.255]]], 0.01);
  }

  // The lamps stand upright, from the bumper's crease to the crest of the wing, with a blade of light down the outer edge.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.38 && p[1] > 0.42 };
  const tall: Pt[] = [[0.575, 0.452], [0.792, 0.462], [0.808, 0.62], [0.8, 0.785], [0.735, 0.758], [0.635, 0.655]];
  b.cut({ ...lamp, mat: 'Dark', depth: 0.008, shape: near ? tall : [tall[0], tall[1], tall[3], tall[5]] });
  for (const shape of [[[0.752, 0.468], [0.784, 0.47], [0.8, 0.62], [0.768, 0.62]], [[0.768, 0.62], [0.8, 0.62], [0.793, 0.774], [0.766, 0.763]]] as Pt[][]) m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.005, shape });
  if (near) for (const [x, y, r] of [[0.668, 0.51, 0.045], [0.7, 0.61, 0.04]]) {
    m.sticker({ ...lamp, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: disc(x, y, r * 1.3, 8) });
    m.sticker({ ...lamp, on: ['Steel'], mat: 'Headlight', depth: 0.003, shape: disc(x, y, r * 0.8, 8) });
  }
  if (near) {
    // A small round lamp low in each corner, and the crease under the headlamps.
    const corner = { ...front, zone: (p: P) => p[2] > 1.7 && p[1] < 0.45 };
    m.sticker({ ...corner, mat: 'Dark', depth: 0.003, shape: disc(0.68, 0.27, 0.042, 8) });
    m.sticker({ ...corner, on: ['Dark'], mat: 'Headlight', depth: 0.003, shape: disc(0.68, 0.27, 0.03, 8) });
    for (const shape of ribbon([[0.55, 0.43], [0.78, 0.437], [0.92, 0.45]], 0.008)) m.sticker({ ...front, zone: (p) => p[2] > 1.7 && p[1] < 0.47, mat: 'Dark', depth: 0.003, shape });
  }

  // On the bonnet a black ramp climbs to the windscreen between two painted ridges.
  const at = (x: number, z: number, up: number): P => [x, b.height(x, z) + up, z];
  const [z0, z1] = [1.78, 1.04];
  const [x0, x1] = [0.27, 0.375];
  m.face('Dark', [at(0, z0, 0.003), at(x0, z0, 0.003), at(x1, z1, 0.022), at(0, z1, 0.022)], { dir: [0, 1, 0] });
  m.face('Paint', [at(x0, z0, 0.003), at(x0 + 0.05, z0 - 0.05, 0.004), at(x1 + 0.03, z1, 0.07), at(x1, z1, 0.07)], { dir: [0, 1, 0] });
  m.face('Paint', [at(x0 + 0.05, z0 - 0.05, 0.004), at(x1 + 0.09, z1, -0.004), at(x1 + 0.03, z1, 0.07)], { dir: [1, 0.6, 0] });
  if (near) {
    m.face('Paint', [at(x0, z0, 0.003), at(x1, z1, 0.07), at(x1, z1, 0.01)], { dir: [-1, 0, 0] });
    m.face('Paint', [at(x1, z1, -0.004), at(x1, z1, 0.07), at(x1 + 0.03, z1, 0.07), at(x1 + 0.09, z1, -0.004)], { dir: [0, 0, -1] });
    m.face('Dark', [at(0, z1, -0.004), at(0, z1, 0.022), at(x1, z1, 0.022), at(x1, z1, -0.004)], { dir: [0, 0, -1] });
    for (const x of [0.13]) m.plate('Trim', [at(x, z0 - 0.12, 0.006), at(x, z1, 0.022), at(x, z1, 0.05), at(x, z1 + 0.16, 0.044)], [0.01, 0, 0]);
    // The bonnet's own fold, from the grille's corner to the pillar.
    for (const [p, q] of [[[0.52, 1.95], [0.56, 1.5]], [[0.56, 1.5], [0.7, 0.86]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: (p) => p[2] > 0.5 && p[1] > 0.5 && p[0] < 0.8 });
  }

  // The front wing ends in the air: a tall gap between it and the door, with two slats.
  b.cut({ ...side, mat: 'Dark', depth: 0.09, shape: [[0.93, 0.17], [0.905, 0.6], [0.83, 0.735], [0.7, 0.735], [0.66, 0.17]], zone: flank });
  if (near) for (const y of [0.33, 0.5]) inside(b, side, 'Trim', [[[0.9, y], [0.69, y + 0.02], [0.69, y + 0.045], [0.9, y + 0.025]]], 0.045);
  // A narrow opening leans ahead of the rear wheel.
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.6, 0.75], [-0.71, 0.76], [-0.82, 0.4], [-0.73, 0.4]], zone: flank });
  // The skirt, with the exhaust in a bare plate at its rear end.
  const box = (z: number): P[] => [[0.8, 0.09, z], [0.985, 0.09, z], [0.955, 0.25, z], [0.8, 0.265, z]];
  m.hexa('Paint', [...box(0.62), ...box(-0.92)]);
  if (near) {
    const skirt = { ...side, zone: (p: P) => p[0] > 0.93 && p[1] < 0.27 };
    m.sticker({ ...skirt, mat: 'Steel', depth: 0.004, shape: [[-0.66, 0.1], [-0.72, 0.245], [-0.915, 0.245], [-0.915, 0.1]] });
    m.sticker({ ...skirt, on: ['Steel'], mat: 'Dark', depth: 0.003, shape: disc(-0.82, 0.172, 0.05, 10) });
    b.lines([[[0.52, 0.86], [0.56, 0.3]], [[0.56, 0.3], [-0.42, 0.3]], [[-0.42, 0.3], [-0.55, 0.5]], [[-0.55, 0.5], [-0.5, 0.87]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.003, shape: [[-0.28, 0.745], [-0.47, 0.755], [-0.47, 0.785], [-0.28, 0.775]], zone: flank });
  }

  // Tall red lamps on the very corners, wrapped round to the side.
  const back = { ...rear, zone: (p: P) => p[2] < -1.8 && p[1] > 0.15 };
  const red: Pt[] = [[0.64, 0.582], [0.822, 0.582], [0.775, 0.868], [0.668, 0.872]];
  m.sticker({ ...back, on: ['Paint'], mat: 'Taillight', depth: 0.006, shape: red });
  m.sticker({ ...side, on: ['Paint'], mat: 'Taillight', depth: 0.006, shape: [[-2.12, 0.582], [-2.045, 0.582], [-1.955, 0.852], [-2.04, 0.868]], zone: (p) => p[0] > 0.74 && p[2] < -1.93 });
  // Between them a black panel under the badge, with a recess for the plate, and the third brake light under the lip.
  m.sticker({ ...back, on: ['Paint'], mat: 'Trim', depth: 0.004, shape: [[0, 0.605], [0.615, 0.605], [0.63, 0.745], [0, 0.745]] });
  if (near) {
    m.sticker({ ...back, on: ['Taillight'], mat: 'Dark', depth: 0.002, shape: [[0.705, 0.6], [0.713, 0.6], [0.72, 0.855], [0.712, 0.855]] });
    m.sticker({ ...back, on: ['Trim'], mat: 'Dark', depth: 0.003, shape: [[0, 0.62], [0.2, 0.62], [0.2, 0.73], [0, 0.73]] });
    m.sticker({ ...back, on: ['Trim'], mat: 'Dark', depth: 0.003, shape: stroke([0.27, 0.605], [0.33, 0.745], 0.014) });
    m.sticker({ ...back, on: ['Paint'], mat: 'Taillight', depth: 0.004, shape: [[0, 0.872], [0.3, 0.87], [0.31, 0.892], [0, 0.894]] });
    // A thin lip along the edge of the boot.
    m.plate('Trim', [[0, 0.935, -2.255], [0.34, 0.931, -2.237], [0.63, 0.917, -2.135], [0.62, 0.921, -2.08], [0.33, 0.933, -2.18], [0, 0.937, -2.2]], [0, 0.012, 0]);
  }
  // The bumper: an upright slot in each corner beside a wide black arch.
  b.cut({ ...back, mat: 'Dark', depth: 0.04, shape: [[0.72, 0.2], [0.8, 0.2], [0.79, 0.44], [0.7, 0.44]] });
  b.cut({ ...back, mat: 'Dark', depth: 0.05, shape: [[0, 0.302], [0.61, 0.262], [0.6, 0.33], [0.54, 0.365], [0, 0.385]] });

  b.mirror([0.9, 0.955, 0.42], [0.76, 0.86, 0.55]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.5, 2.25], [0.82, 2.06], [0.96, 1.94], [0.99, 1.8]],
    sill: [[0.62, 0.1], [-0.93, 0.1]],
    dives: [
      [[0.86, 0.32, 1.93], [0.925, 0.315, 1.87], [0.997, 0.385, 1.73], [0.92, 0.38, 1.75]],
      [[0.85, 0.19, 1.95], [0.925, 0.185, 1.88], [0.998, 0.265, 1.72], [0.92, 0.26, 1.75]],
    ],
    diffuser: { edge: [[0, 0.265, -2.3], [0.4, 0.262, -2.29], [0.58, 0.245, -2.27], [0.66, 0.2, -2.25], [0.69, 0.08, -2.24]], fins: [0.1, 0.27, 0.44] },
    wing: { lift: 0.045, half: 0.95, support: { x: 0.44, shapes: ARM } },
    plate: { shape: [[-1.95, 1.2], [-1.98, 1.24], [-2.41, 1.24], [-2.41, 1.19], [-2.25, 1.03], [-2.12, 1.03]], mat: 'Paint2' },
  });
  return assemble(m.mirrored(), detail);
}
