import type { Detail, Node, P, Pt } from '../mesh';
import { inside } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The first Nissan GT-R GT3, of 2012, after Luke's pictures and above all the plain blue number 35: tall and boxy, an upright nose
 * with one square black mouth under a bright V, slanted lamps that climb the wings, one scoop on a bonnet that is otherwise plain,
 * flat sides, the kinked rear pillar and four round lamps. A later, lower and sleeker one is planned: keep this one square.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  crisp: true,
  lines: {
    sill: [[1.76, 0.955], [1.36, 0.98], [0.95, 0.965], [0.6, 0.92], [-0.45, 0.92], [-0.8, 0.955], [-1.36, 0.985], [-1.78, 0.96]],
    belt: [[1.76, 0.96], [1.36, 0.985], [0.95, 0.97], [0.6, 0.918], [0.0, 0.912], [-0.45, 0.918], [-0.8, 0.96], [-1.36, 0.99], [-1.78, 0.965]],
    beltY: [[1.76, 0.44], [0.9, 0.54], [0.0, 0.58], [-0.8, 0.62], [-1.78, 0.56]],
    edge: [[1.76, 0.905], [1.36, 0.935], [0.95, 0.925], [0.6, 0.885], [0.0, 0.87], [-0.5, 0.875], [-0.9, 0.91], [-1.36, 0.93], [-1.78, 0.905]],
    edgeY: [[1.76, 0.63], [1.6, 0.69], [1.36, 0.74], [1.0, 0.755], [0.5, 0.76], [0.0, 0.775], [-0.5, 0.79], [-0.9, 0.805], [-1.36, 0.805], [-1.78, 0.775]],
    crestX: [[1.76, 0.8], [1.36, 0.83], [0.9, 0.83], [0.2, 0.82], [-0.5, 0.82], [-0.9, 0.835], [-1.36, 0.835], [-1.78, 0.8]],
    crestY: [[1.76, 0.7], [1.6, 0.752], [1.36, 0.8], [1.0, 0.82], [0.5, 0.822], [0.0, 0.832], [-0.5, 0.85], [-0.9, 0.87], [-1.36, 0.88], [-1.78, 0.862]],
    innerX: [[1.76, 0.55], [1.36, 0.6], [0.9, 0.67], [0.35, 0.755], [-0.5, 0.765], [-0.9, 0.74], [-1.4, 0.66], [-1.78, 0.58]],
    innerY: [[1.76, 0.69], [1.6, 0.728], [1.36, 0.775], [0.9, 0.828], [0.35, 0.85], [-0.5, 0.868], [-0.9, 0.888], [-1.4, 0.905], [-1.78, 0.898]],
    middle: [[1.76, 0.73], [1.6, 0.765], [1.36, 0.808], [0.9, 0.862], [0.5, 0.885], [-1.0, 0.9], [-1.5, 0.925], [-1.78, 0.915]],
  },
  at: [1.76, 0.95, 0.75, 0.6, 0.1, -0.4, -0.62, -0.85, -1.78],
  keep: [1.76, 0.65, 0.3, -0.1, -0.65, -1.78],
  // Flat and upright from the ground to the edge of the bonnet, with square corners.
  nose: [
    [[0, 0.11, 2.285], [0, 0.26, 2.295], [0, 0.42, 2.295], [0, 0.565, 2.27], [0, 0.615, 2.16]],
    [[0.27, 0.11, 2.272], [0.27, 0.26, 2.282], [0.27, 0.42, 2.28], [0.27, 0.558, 2.25], [0.26, 0.609, 2.14]],
    [[0.5, 0.11, 2.23], [0.51, 0.26, 2.24], [0.51, 0.42, 2.232], [0.49, 0.545, 2.195], [0.46, 0.605, 2.09]],
    [[0.7, 0.11, 2.13], [0.71, 0.26, 2.135], [0.71, 0.42, 2.12], [0.69, 0.53, 2.07], [0.64, 0.61, 1.99]],
    [[0.84, 0.11, 2.0], [0.85, 0.26, 2.0], [0.85, 0.42, 1.985], [0.83, 0.525, 1.945], [0.775, 0.625, 1.885]],
    [[0.925, 0.11, 1.865], [0.935, 0.26, 1.865], [0.93, 0.43, 1.855], [0.91, 0.53, 1.835], [0.855, 0.625, 1.81]],
  ],
  // A square tail that is nearly flat across, with a lip along the lid.
  tail: [
    [[0, 0.3, -2.2], [0, 0.44, -2.285], [0, 0.6, -2.275], [0, 0.8, -2.2], [0, 0.888, -2.225]],
    [[0.33, 0.3, -2.19], [0.33, 0.44, -2.275], [0.33, 0.6, -2.262], [0.33, 0.8, -2.19], [0.33, 0.884, -2.212]],
    [[0.62, 0.27, -2.15], [0.63, 0.44, -2.225], [0.63, 0.6, -2.212], [0.62, 0.79, -2.145], [0.59, 0.872, -2.15]],
    [[0.82, 0.2, -2.05], [0.83, 0.43, -2.095], [0.83, 0.59, -2.085], [0.805, 0.765, -2.03], [0.745, 0.85, -2.02]],
    [[0.925, 0.15, -1.9], [0.93, 0.42, -1.915], [0.93, 0.58, -1.91], [0.9, 0.74, -1.89], [0.825, 0.832, -1.88]],
  ],
  foot: [[0, 0.8], [0.28, 0.79], [0.54, 0.74], [0.69, 0.66], [0.765, 0.54]],
  roof: [
    [0.02, [0.725, 0.975], [0.605, 1.135], 1.2],
    [-0.18, [0.735, 0.985], [0.62, 1.165], 1.234],
    [-0.5, [0.74, 0.99], [0.62, 1.17], 1.24],
    [-0.8, [0.735, 0.99], [0.605, 1.145], 1.215],
    [-1.08, [0.72, 0.985], [0.585, 1.09], 1.155],
    [-1.4, [0.665, 0.96], [0.555, 1.005], 1.06],
    [-1.74, [0.6, 0.918], [0.5, 0.925], 0.955],
  ],
  hidden: [0.35, -1.2],
};

export function nissanGTR(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.83 && p[0] < 0.8;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // The door's window, and a wedge behind it that ends at the kinked pillar.
  b.glass({ ...side, shape: [[0.4, 0.872], [0.14, 1.03], [-0.04, 1.1], [-0.25, 1.13], [-0.56, 1.13], [-0.6, 0.905], [-0.1, 0.882]], zone: cabin });
  b.glass({ ...side, shape: [[-0.68, 0.91], [-0.645, 1.122], [-0.8, 1.098], [-0.93, 1.06], [-1.06, 0.955], [-1.04, 0.925]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -0.96], [0.47, -1.0], [0.51, -1.08], [0.47, -1.6], [0.42, -1.68], [0, -1.7]], zone: (p) => p[1] > 0.93 && p[0] < 0.61 });

  // One black opening from the edge of the bonnet to the ground, with the bright V of the grille in it and the radiator below.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0, 0.112], [0.485, 0.112], [0.51, 0.4], [0.495, 0.44], [0.385, 0.53], [0, 0.545]] });
  if (near) {
    inside(b, front, 'Trim', [[[0, 0.355], [0.485, 0.355], [0.495, 0.4], [0.475, 0.44], [0.315, 0.44], [0, 0.44]]], 0.035);
    inside(b, front, 'Trim', [[[0.02, 0.135], [0.2, 0.135], [0.2, 0.33], [0.02, 0.33]], [[0.22, 0.135], [0.38, 0.135], [0.38, 0.33], [0.22, 0.33]]], 0.012);
  }
  for (const shape of [[[0, 0.437], [0.31, 0.443], [0.312, 0.458], [0, 0.452]], [[0.302, 0.443], [0.318, 0.441], [0.4, 0.51], [0.384, 0.516]]] as Pt[][]) m.sticker({ ...front, on: ['Dark', 'Trim'], mat: 'Steel', depth: near ? 0.045 : 0.008, shape });

  // The lamps: a straight foot, and a long slant up the wing.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.42 && p[1] > 0.47 };
  b.cut({ ...lamp, mat: 'Dark', depth: 0.008, shape: near ? [[0.553, 0.572], [0.572, 0.52], [0.76, 0.538], [0.795, 0.59], [0.825, 0.73], [0.8, 0.752], [0.68, 0.712], [0.6, 0.638]] : [[0.555, 0.545], [0.76, 0.535], [0.82, 0.74], [0.64, 0.68]] });
  if (near) {
    m.sticker({ ...lamp, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: [[0.568, 0.572], [0.584, 0.532], [0.752, 0.548], [0.783, 0.596], [0.812, 0.725], [0.795, 0.738], [0.69, 0.702], [0.612, 0.632]] });
    for (const [x, y, r] of [[0.635, 0.578, 0.034], [0.72, 0.61, 0.042]]) {
      m.sticker({ ...lamp, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(x, y, r * 1.22, 8) });
      m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.004, shape: disc(x, y, r, 8) });
    }
  } else m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.004, shape: [[0.58, 0.555], [0.75, 0.548], [0.8, 0.72], [0.65, 0.67]] });
  if (near) {
    // The thin side light behind each lamp, and two creases in each corner.
    m.sticker({ ...side, mat: 'Steel', depth: 0.004, shape: [[1.9, 0.535], [1.74, 0.55], [1.75, 0.565], [1.9, 0.56]], zone: (p) => p[0] > 0.8 });
    for (const y of [0.27, 0.33]) m.sticker({ ...front, zone: (p) => p[2] > 1.8, mat: 'Dark', depth: 0.003, shape: [[0.7, y], [0.905, y + 0.03], [0.905, y + 0.04], [0.7, y + 0.012]] });
  }

  // The bonnet is plain but for one scoop, open to the front.
  const bonnet = (p: P) => p[2] > 0.5 && p[1] > 0.5 && p[0] < 0.8;
  const at = (x: number, z: number, up: number): P => [x, b.height(x, z) + up, z];
  const [mouth, end] = [1.56, 1.02];
  m.face('Paint', [at(0, mouth, 0.045), at(0.3, mouth, 0.04), at(0.26, end, 0.002), at(0, end, 0.002)], { dir: [0, 1, 0] });
  m.face('Paint', [at(0.3, mouth, 0.04), at(0.34, mouth - 0.04, -0.01), at(0.3, end, -0.01), at(0.26, end, 0.002)], { dir: [1, 0.6, 0] });
  m.face('Dark', [at(0, mouth, -0.012), at(0.33, mouth, -0.012), at(0.3, mouth, 0.034), at(0, mouth, 0.039)], { dir: [0, 0, 1] });
  if (near) {
    m.face('Paint', [at(0, mouth, 0.039), at(0.3, mouth, 0.034), at(0.3, mouth, 0.04), at(0, mouth, 0.045)], { dir: [0, 0, 1] });
    m.tri('Paint', at(0.3, mouth, 0.04), at(0.34, mouth - 0.04, -0.01), at(0.33, mouth, -0.012), { dir: [1, 0, 1] });
    for (const [p, q] of [[[0, 2.12], [0.45, 2.05]], [[0.45, 2.05], [0.62, 1.8]], [[0.62, 1.8], [0.72, 0.8]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: bonnet });
  }

  // The flanks: flat, with one slanted slit behind the front wheel and one square intake ahead of the rear one.
  m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: [[0.6, 0.69], [0.7, 0.3], [0.67, 0.3], [0.56, 0.69]], zone: flank });
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.68, 0.61], [-0.85, 0.62], [-0.84, 0.42], [-0.7, 0.42]], zone: flank });
  // The skirt is a black box with the exhaust in the middle.
  const box = (z: number): P[] => [[0.8, 0.09, z], [0.985, 0.09, z], [0.97, 0.22, z], [0.8, 0.235, z]];
  m.hexa('Trim', [...box(0.92), ...box(-0.92)]);
  if (near) {
    const skirt = { ...side, zone: (p: P) => p[0] > 0.93 && p[1] < 0.24 };
    m.sticker({ ...skirt, on: ['Trim'], mat: 'Steel', depth: 0.004, shape: [[0.09, 0.1], [0.09, 0.21], [-0.12, 0.21], [-0.12, 0.1]] });
    m.sticker({ ...skirt, on: ['Steel'], mat: 'Dark', depth: 0.003, shape: disc(-0.01, 0.155, 0.044, 8) });
    b.lines([[[0.46, 0.8], [0.42, 0.3]], [[0.42, 0.3], [-0.5, 0.3]], [[-0.5, 0.3], [-0.6, 0.45]], [[-0.6, 0.45], [-0.6, 0.84]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.003, shape: [[-0.4, 0.735], [-0.57, 0.742], [-0.57, 0.757], [-0.4, 0.75]], zone: flank });
  }

  // Four round lamps, the outer ones larger.
  const back = { ...rear, zone: (p: P) => p[2] < -1.8 && p[1] > 0.15 };
  for (const [x, y, r] of [[0.69, 0.75, 0.092], [0.472, 0.738, 0.072]]) {
    m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.004, shape: disc(x, y, r * 1.12, near ? 12 : 6) });
    m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.006, shape: disc(x, y, r, near ? 12 : 6) });
    if (near) {
      m.sticker({ ...back, on: ['Taillight'], mat: 'Dark', depth: 0.002, shape: disc(x, y, r * 0.48, 8) });
      m.sticker({ ...back, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: disc(x, y, r * 0.38, 8) });
    }
  }
  if (near) for (const [p, q] of [[[0, 0.6], [0.31, 0.6]], [[0.31, 0.6], [0.36, 0.8]], [[0.36, 0.8], [0.4, 0.86]]] as [Pt, Pt][]) m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke(p, q, 0.009) });
  // The plate's hollow, and a black foot that leaves only the corners painted.
  b.cut({ ...back, mat: 'Dark', wall: 'Paint', depth: 0.02, shape: [[0, 0.46], [0.24, 0.46], [0.28, 0.565], [0, 0.565]] });
  b.cut({ ...back, mat: 'Dark', depth: 0.05, shape: [[0, 0.302], [0.6, 0.275], [0.55, 0.36], [0.46, 0.4], [0, 0.41]] });

  b.mirror([0.905, 0.935, 0.32], [0.78, 0.84, 0.42]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.55, 2.33], [0.8, 2.2], [0.93, 2.03], [0.99, 1.8]],
    sill: [[0.93, 0.1], [-0.93, 0.1]],
    diffuser: { edge: [[0, 0.24, -2.3], [0.5, 0.24, -2.29], [0.62, 0.2, -2.27], [0.7, 0.12, -2.24], [0.71, 0.07, -2.24]], fins: [0.13, 0.3, 0.47] },
    // The wing stands on two broad upright plates.
    wing: { lift: 0.045, mat: 'Paint2', half: 0.95, support: { x: 0.24, shapes: [[[-1.96, 0.88], [-2.12, 0.87], [-2.16, 1.11], [-2.03, 1.1]]] } },
    plate: { shape: [[-1.95, 1.05], [-1.94, 1.24], [-2.42, 1.24], [-2.4, 1.08], [-2.3, 1.05]], mat: 'Paint2' },
  });
  return assemble(m.mirrored(), detail);
}
