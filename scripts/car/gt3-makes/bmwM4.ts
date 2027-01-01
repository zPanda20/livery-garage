import type { Detail, Mat, Node, P, Pt } from '../mesh';
import { inside, joined } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The BMW M4 GT3 of the early 2020s, after Luke's pictures, measured on them: two tall kidneys that stand ahead of the nose and
 * reach down to the splitter, slim lamps that run out in a spike, a bent slot with a light in each corner of the bumper, two deep
 * openings in the bonnet with a floor that climbs out of them, an open gap behind the front wheel, a coupe's long falling roof
 * with a lip on a short boot, lamps like an L that lies down over a dark bumper, and a wing on two tall swan's necks.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  lines: {
    sill: [[1.76, 0.95], [1.36, 0.97], [0.95, 0.97], [0.82, 0.965], [0.58, 0.835], [0, 0.815], [-0.5, 0.83], [-0.72, 0.9], [-0.95, 0.97], [-1.36, 0.985], [-1.78, 0.96]],
    belt: [[1.76, 0.965], [1.36, 0.995], [0.95, 0.99], [0.82, 0.985], [0.58, 0.885], [0, 0.872], [-0.5, 0.885], [-0.72, 0.945], [-0.95, 0.985], [-1.36, 0.995], [-1.78, 0.975]],
    beltY: [[1.76, 0.5], [0.9, 0.6], [0.5, 0.64], [-0.5, 0.63], [-0.9, 0.62], [-1.78, 0.6]],
    edge: [[1.76, 0.9], [1.36, 0.94], [0.95, 0.93], [0.82, 0.92], [0.55, 0.825], [0, 0.8], [-0.5, 0.81], [-0.72, 0.87], [-0.95, 0.925], [-1.36, 0.945], [-1.78, 0.9]],
    edgeY: [[1.76, 0.69], [1.36, 0.75], [1.0, 0.765], [0.5, 0.78], [0, 0.79], [-0.5, 0.8], [-0.9, 0.815], [-1.36, 0.825], [-1.78, 0.81]],
    crestX: [[1.76, 0.78], [1.36, 0.83], [0.9, 0.83], [0.5, 0.78], [0, 0.755], [-0.5, 0.765], [-0.9, 0.83], [-1.36, 0.84], [-1.78, 0.78]],
    crestY: [[1.76, 0.745], [1.36, 0.83], [1.0, 0.845], [0.5, 0.85], [0, 0.855], [-0.5, 0.865], [-0.9, 0.89], [-1.36, 0.905], [-1.78, 0.875]],
    innerX: [[1.76, 0.52], [1.36, 0.6], [0.9, 0.66], [0.4, 0.7], [-0.5, 0.71], [-0.9, 0.7], [-1.4, 0.66], [-1.78, 0.61]],
    innerY: [[1.76, 0.76], [1.36, 0.825], [0.9, 0.862], [0.4, 0.885], [-0.5, 0.895], [-0.9, 0.91], [-1.4, 0.935], [-1.78, 0.935]],
    middle: [[1.76, 0.785], [1.36, 0.85], [0.9, 0.885], [0.4, 0.9], [-1.0, 0.92], [-1.5, 0.96], [-1.78, 0.985]],
  },
  at: [1.76, 0.95, 0.82, 0.6, 0.2, -0.3, -0.5, -0.72, -0.9, -1.78],
  keep: [1.76, 0.82, 0.6, -0.5, -1.78],
  // The second point of each column is where the paint ends and the black lip begins.
  // The kidneys stand ahead of the bumper on a muzzle. Beside it the face falls back into a channel, and the corners come forward again.
  nose: [
    [[0, 0.11, 2.25], [0, 0.195, 2.295], [0, 0.4, 2.345], [0, 0.635, 2.285], [0, 0.7, 2.19]],
    [[0.2, 0.11, 2.25], [0.2, 0.195, 2.295], [0.2, 0.4, 2.345], [0.2, 0.64, 2.28], [0.2, 0.7, 2.18]],
    [[0.345, 0.11, 2.22], [0.345, 0.195, 2.255], [0.375, 0.42, 2.31], [0.35, 0.635, 2.25], [0.335, 0.697, 2.14]],
    [[0.43, 0.11, 2.19], [0.42, 0.2, 2.16], [0.445, 0.44, 2.155], [0.435, 0.59, 2.17], [0.42, 0.685, 2.08]],
    [[0.6, 0.11, 2.15], [0.6, 0.215, 2.18], [0.6, 0.505, 2.175], [0.6, 0.585, 2.06], [0.57, 0.69, 1.97]],
    [[0.79, 0.11, 2.06], [0.8, 0.235, 2.095], [0.795, 0.515, 2.065], [0.78, 0.61, 1.93], [0.73, 0.71, 1.86]],
    [[0.925, 0.11, 1.9], [0.945, 0.26, 1.92], [0.935, 0.525, 1.895], [0.9, 0.65, 1.815], [0.84, 0.725, 1.795]],
  ],
  // The third point of each column is the foot of the paint, above the dark bumper.
  tail: [
    [[0, 0.27, -2.24], [0, 0.42, -2.3], [0, 0.535, -2.29], [0, 0.76, -2.265], [0, 0.955, -2.3]],
    [[0.4, 0.27, -2.22], [0.4, 0.42, -2.28], [0.4, 0.545, -2.27], [0.4, 0.75, -2.25], [0.38, 0.94, -2.275]],
    [[0.58, 0.27, -2.18], [0.58, 0.42, -2.235], [0.585, 0.65, -2.22], [0.58, 0.745, -2.215], [0.55, 0.9, -2.21]],
    [[0.76, 0.26, -2.08], [0.77, 0.42, -2.125], [0.77, 0.635, -2.11], [0.765, 0.72, -2.1], [0.73, 0.845, -2.07]],
    [[0.9, 0.22, -1.94], [0.92, 0.4, -1.975], [0.92, 0.6, -1.965], [0.905, 0.71, -1.95], [0.86, 0.825, -1.92]],
  ],
  foot: [[0, 1.0], [0.28, 0.97], [0.48, 0.89], [0.61, 0.77], [0.68, 0.64]],
  roof: [
    [0.06, [0.705, 0.92], [0.5, 1.165], 1.208],
    [-0.3, [0.715, 0.925], [0.51, 1.19], 1.238],
    [-0.7, [0.715, 0.935], [0.505, 1.17], 1.222],
    [-1.1, [0.7, 0.945], [0.49, 1.115], 1.165],
    [-1.45, [0.67, 0.95], [0.475, 1.05], 1.085],
    [-1.78, [0.615, 0.945], [0.45, 0.975], 0.995],
  ],
  hidden: [0.6, -1.5],
  crisp: true,
};

/** The wing's supports, [z, y]: they climb off the boot ahead of the blade and hold it from above. */
const NECK: Pt[][] = [
  [[-1.8, 0.92], [-2.04, 0.92], [-1.95, 1.04], [-1.865, 1.04]],
  [[-1.865, 1.04], [-1.915, 1.04], [-1.965, 1.165], [-1.9, 1.2]],
  [[-1.9, 1.2], [-1.965, 1.165], [-2.18, 1.165], [-2.14, 1.215], [-1.98, 1.239]],
  [[-2.02, 1.09], [-2.18, 1.1], [-2.18, 1.165], [-2.02, 1.165]],
];

export function bmwM4(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  // The black lip under the nose and the dark bumper behind: the skin's own rows, in another colour.
  const below = (row: P[][], i: number, edge: number) => (x: number) => {
    const k = row.findIndex((c) => c[i][0] >= x - 1e-6);
    return k < 0 ? edge : k === 0 ? row[0][i][1] : row[k - 1][i][1] + ((row[k][i][1] - row[k - 1][i][1]) * (x - row[k - 1][i][0])) / (row[k][i][0] - row[k - 1][i][0]);
  };
  const [lip, bumper] = [below(SPEC.nose, 1, 0.266), below(SPEC.tail, 2, 0.572)];
  for (const t of m.tris) {
    if (t.mat !== 'Paint') continue;
    if (t.p.every((p) => p[2] > 1.72 && p[1] <= lip(p[0]) + 0.004)) t.mat = 'Trim';
    if (t.p.every((p) => p[2] < -1.73 && p[1] <= bumper(p[0]) + 0.004)) t.mat = 'Paint2';
  }

  const cabin = (p: P) => p[1] > 0.84 && p[0] < 0.78;
  const flank = (p: P) => p[0] > 0.8;
  b.windscreen();
  // The side windows in one dark bow, with the pillar behind the door hidden in it. Its rear end leans forward at the foot, as on every BMW.
  b.glass({ ...side, shape: [[0.52, 0.905], [0.2, 1.105], [-0.1, 1.155], [-0.58, 1.157], [-0.85, 1.132], [-1.12, 1.078], [-1.34, 1.005], [-1.24, 0.965], [-0.64, 0.928]], zone: cabin });
  if (near) m.sticker({ ...side, on: ['Glass'], mat: 'Trim', depth: 0.004, shape: [[-0.63, 0.93], [-0.57, 1.155], [-0.61, 1.155], [-0.67, 0.93]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -1.02], [0.44, -1.07], [0.46, -1.4], [0.435, -1.775], [0, -1.775]], zone: (p) => p[1] > 0.97 && p[0] < 0.6 });

  m.sticker({ axis: 1, mat: 'Glass', depth: 0.003, shape: [[0, -1.77], [0.45, -1.77], [0.53, -1.96], [0.46, -2.01], [0, -2.03]], zone: (p) => p[1] > 0.88 });

  // The kidneys: tall, upright, widest in the middle and narrow at the foot, with a bar across.
  b.cut({ ...front, mat: 'Dark', depth: 0.1, shape: [[0.022, 0.2], [0.215, 0.2], [0.27, 0.245], [0.322, 0.35], [0.346, 0.47], [0.332, 0.565], [0.3, 0.612], [0.25, 0.632], [0.022, 0.63]] });
  if (near) inside(b, front, 'Trim', [[[0.022, 0.39], [0.33, 0.39], [0.338, 0.425], [0.022, 0.425]]], 0.07);
  if (near) inside(b, front, 'Trim', [0.48, 0.535, 0.585].map((y): Pt[] => [[0.022, y], [0.325, y], [0.325, y + 0.01], [0.022, y + 0.01]]), 0.03);
  // Beside their foot a black opening, and in each corner a slot that bends down, with a light in it.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.385, 0.2], [0.58, 0.215], [0.535, 0.335], [0.4, 0.335]] });
  joined(b, { ...front, mat: 'Dark', depth: 0.05 }, [[[0.62, 0.44], [0.665, 0.402], [0.78, 0.402], [0.888, 0.402], [0.872, 0.492], [0.665, 0.487]], [[0.78, 0.402], [0.835, 0.272], [0.885, 0.285], [0.888, 0.402]]], 1, [0.402]);
  inside(b, front, 'Headlight', [[[0.74, 0.43], [0.86, 0.425], [0.853, 0.47], [0.73, 0.465]], ...(near ? [[[0.835, 0.33], [0.86, 0.33], [0.866, 0.4], [0.835, 0.4]] as Pt[]] : [])], 0.012);

  // The lamps: slim, pointed at both ends, with two hooks of light side by side.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 && p[1] > 0.45 };
  b.cut({ ...lamp, mat: 'Dark', depth: 0.028, shape: [[0.4, 0.58], [0.455, 0.54], [0.63, 0.545], [0.8, 0.572], [0.88, 0.64], [0.938, 0.7], [0.77, 0.7]] });
  if (near) m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: [[1.86, 0.632], [1.66, 0.695], [1.86, 0.7]], zone: (p) => p[0] > 0.8 && p[2] > 1.6 });
  for (const hook of [[[0.8, 0.662], [0.775, 0.588], [0.652, 0.566], [0.635, 0.615]], [[0.628, 0.6], [0.605, 0.562], [0.475, 0.555]]] as Pt[][])
    for (let i = near ? 1 : hook.length - 1; i < hook.length; i++) m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.003, shape: stroke(hook[i - 1], hook[i], 0.017) });
  if (near) for (const shape of [[[0.685, 0.61], [0.755, 0.62], [0.765, 0.665], [0.69, 0.645]], [[0.535, 0.585], [0.59, 0.59], [0.6, 0.615], [0.54, 0.605]]] as Pt[][]) m.sticker({ ...lamp, on: ['Dark'], mat: 'Steel', depth: 0.002, shape });

  // Two openings in the bonnet. Their painted floor climbs out of them towards the windscreen.
  const bonnet = (p: P) => p[2] > 0.6 && p[1] > 0.5 && p[0] < 0.79;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.07, shape: [[0.22, 1.75], [0.46, 1.77], [0.63, 1.67], [0.64, 1.4], [0.29, 1.12], [0.2, 1.0]], zone: bonnet });
  if (near) {
    const on = (x: number, z: number, down: number): P => [x, b.height(x, z) - down, z];
    m.face('Paint', [on(0.628, 1.405, 0.004), on(0.29, 1.12, 0.002), on(0.34, 1.43, 0.05), on(0.59, 1.52, 0.05)], { dir: [0, 1, 0] });
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: disc(0.44, 1.93, 0.032, 8, 1.4), zone: bonnet });
  }

  // Behind the front wheel the wing stands open ahead of the door, and a slot ahead of the rear one.
  b.cut({ ...side, mat: 'Dark', depth: 0.06, shape: [[0.835, 0.735], [0.62, 0.785], [0.585, 0.2], [0.79, 0.2]], zone: (p) => p[0] > 0.78 });
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.63, 0.45], [-0.6, 0.66], [-0.66, 0.69], [-0.79, 0.69], [-0.82, 0.47], [-0.77, 0.45]], zone: flank });

  // The tail lamps: an L that lies down, its foot at the corner and its thin arm towards the badge.
  const back = { ...rear, zone: (p: P) => p[2] < -1.8 };
  b.cut({ ...back, mat: 'Dark', depth: 0.006, shape: [[0.25, 0.757], [0.36, 0.722], [0.6, 0.698], [0.815, 0.672], [0.868, 0.71], [0.88, 0.812], [0.6, 0.802]] });
  for (const shape of [[[0.74, 0.69], [0.812, 0.681], [0.859, 0.715], [0.868, 0.804], [0.77, 0.801]], [[0.58, 0.709], [0.74, 0.69], [0.755, 0.749], [0.58, 0.762]], ...(near ? [[[0.3, 0.747], [0.58, 0.709], [0.58, 0.738], [0.3, 0.758]]] : [])] as Pt[][])
    m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.005, shape });
  b.cut({ ...back, mat: 'Dark', depth: 0.05, shape: [[0, 0.27], [0.66, 0.27], [0.66, 0.33], [0.56, 0.405], [0, 0.405]] });
  if (near) b.cut({ ...back, mat: 'Dark', depth: 0.03, shape: [[0.8, 0.33], [0.855, 0.33], [0.855, 0.57], [0.8, 0.59]] });
  if (near) {
    const slats = { axis: 1 as const, zone: (p: P) => p[1] > 0.6 };
    for (const z of [1.5, 1.44, 1.38, 1.32, 1.26, 1.2]) m.sticker({ ...slats, mat: 'Dark', depth: 0.003, shape: [[0.69, z + 0.03], [0.825, z - 0.004], [0.825, z - 0.026], [0.69, z + 0.008]] });
    for (const y of [0.34, 0.48, 0.62]) m.sticker({ ...side, on: ['Dark'], mat: 'Trim', depth: 0.012, shape: [[0.82, y - 0.02], [0.82, y + 0.01], [0.6, y + 0.05], [0.6, y + 0.02]], zone: flank });
    m.sticker({ ...side, mat: 'Steel', depth: 0.008, shape: disc(0.5, 0.17, 0.042, 10, 1.2), zone: flank });
    m.sticker({ ...side, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(0.5, 0.17, 0.032, 10, 1.2), zone: flank });
    // The slatted corners of the rear window.
    for (const z of [-1.2, -1.27, -1.34, -1.41]) m.sticker({ axis: 1, on: ['Glass'], mat: 'Trim', depth: 0.004, shape: [[0.28, z], [0.5, z - 0.03], [0.5, z - 0.062], [0.28, z - 0.032]], zone: (p) => p[1] > 0.97 });
    // The lid's shut line, its lamp, and the two covers in it.
    m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: [[0, 0.745], [0.1, 0.745], [0.1, 0.765], [0, 0.765]] });
    m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: disc(0.42, 0.63, 0.032, 8) });
    m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke([0.57, 0.805], [0.56, 0.89], 0.007) });
    b.lines([[[0.53, 0.25], [0.53, 0.82]], [[0.53, 0.25], [-0.5, 0.25]], [[-0.5, 0.25], [-0.68, 0.45]], [[-0.68, 0.45], [-0.72, 0.84]]]);
  }

  // The lip on the boot.
  const lipAt = (x: number, y: number, z: number): P => [x, y, z];
  if (near) m.hexa('Paint', [lipAt(0, 0.95, -2.05), lipAt(0.3, 0.94, -2.05), lipAt(0.3, 0.95, -2.05), lipAt(0, 0.965, -2.05), lipAt(0, 0.935, -2.295), lipAt(0.34, 0.92, -2.275), lipAt(0.3, 0.965, -2.315), lipAt(0, 0.975, -2.33)] as P[]);

  b.mirror([0.9, 0.935, 0.34], [0.72, 0.89, 0.44]);
  b.wiper();
  const dark: Mat = 'Paint2';
  underside(m, detail, {
    splitter: [[0, 2.36], [0.45, 2.345], [0.75, 2.27], [0.93, 2.1], [0.99, 1.8]],
    sill: [[0.94, 0.19], [-0.6, 0.235], [-0.93, 0.3]],
    diffuser: { edge: [[0, 0.25, -2.29], [0.35, 0.25, -2.28], [0.58, 0.245, -2.25], [0.7, 0.24, -2.2], [0.715, 0.075, -2.2]], fins: [0.2, 0.4, 0.6] },
    wing: { lift: 0.03, mat: 'Paint', half: 0.93, support: { x: 0.57, shapes: NECK } },
    plate: { shape: [[-1.98, 1.222], [-2.42, 1.228], [-2.42, 1.1], [-2.3, 0.985], [-2.12, 0.985], [-1.98, 1.075]], mat: dark },
  });
  return assemble(m.mirrored(), detail, 'dark');
}
