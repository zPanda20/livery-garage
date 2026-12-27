import { curve, type Line } from '../lmp900/body';
import { Mesh, type Detail, type Node, type P, type Pt } from '../mesh';
import { LATE_2010S } from './eras';
import { across, assemble, blade, box, driver, halo, loft, rod, sheet, suspension, upright, type Span } from './parts';

/**
 * The late 2010s single seater: an invented car, its lines measured in Luke's pictures of 2018 and 2019. Real size, 5.6 m long and
 * 2 m wide: a broad flat nose with a thumb at its tip, a wide wing of stacked flaps, a halo, rows of black boards and slats ahead of
 * undercut sidepods, a long floor, and a fin that runs into a low rear wing. Lines are [z, value], front to rear.
 */
const lines = <K extends string>(l: Record<K, Line>) => Object.fromEntries(Object.entries<Line>(l).map(([k, v]) => [k, curve(v)])) as Record<K, (z: number) => number>;
const [tub, cover, pod] = [
  lines({
    top: [[2.68, 0.275], [2.5, 0.335], [2.12, 0.475], [1.8, 0.6], [1.55, 0.68], [1.35, 0.717], [1.08, 0.735], [0.8, 0.742], [0.5, 0.74], [0.3, 0.765], [0.1, 0.785], [-0.18, 0.8]],
    bottom: [[2.68, 0.2], [2.4, 0.245], [2, 0.355], [1.6, 0.405], [1.2, 0.36], [0.8, 0.22], [0.5, 0.09], [-0.18, 0.08]],
    /** Half the width at the hard edge between the side and the flat top, and at the bottom as a part of it. */
    wide: [[2.68, 0.158], [2.2, 0.165], [1.7, 0.18], [1.2, 0.212], [0.8, 0.245], [0.4, 0.29], [-0.18, 0.31]],
    foot: [[2.68, 0.97], [2, 0.85], [1.4, 0.72], [0.8, 0.7], [-0.18, 0.95]],
  }),
  lines({
    top: [[-0.16, 1.06], [-0.35, 1.068], [-0.7, 1.045], [-1, 0.965], [-1.3, 0.85], [-1.6, 0.73], [-1.9, 0.63], [-2.2, 0.55]],
    /** Half the width of the ridge on top, and at the neck above the shoulders. */
    ridge: [[-0.16, 0.06], [-0.5, 0.045], [-1, 0.026], [-2.2, 0.022]],
    neck: [[-0.16, 0.115], [-0.5, 0.135], [-1, 0.13], [-1.5, 0.1], [-2.2, 0.06]],
    neckY: [[-0.16, 0.9], [-0.5, 0.88], [-1, 0.79], [-1.5, 0.64], [-2.2, 0.46]],
    shoulder: [[-0.16, 0.3], [-0.6, 0.31], [-1, 0.27], [-1.5, 0.18], [-2.2, 0.09]],
    shoulderY: [[-0.16, 0.77], [-0.6, 0.74], [-1, 0.67], [-1.5, 0.54], [-2.2, 0.38]],
  }),
  lines({
    /** Half the width at the widest, which is high up, and at the foot. Between the two the side falls away. */
    out: [[0.16, 0.69], [-0.1, 0.72], [-0.45, 0.72], [-0.8, 0.66], [-1.1, 0.545], [-1.4, 0.4], [-1.7, 0.27], [-2.05, 0.17]],
    foot: [[0.16, 0.36], [-0.3, 0.45], [-0.7, 0.49], [-1.05, 0.44], [-1.4, 0.32], [-1.7, 0.22], [-2.05, 0.14]],
    top: [[0.16, 0.655], [-0.2, 0.672], [-0.6, 0.65], [-1, 0.59], [-1.4, 0.52], [-2.05, 0.44]],
    bottom: [[0.16, 0.1], [-1.2, 0.1], [-1.6, 0.13], [-2.05, 0.2]],
  }),
];

/** The middle of the helmet. */
const SEAT = { x: 0, y: 0.77, z: 0.1 };

function tubRow(z: number): P[] {
  const [top, low, wide, foot] = [tub.top(z), tub.bottom(z), tub.wide(z), tub.foot(z)];
  const h = top - low;
  return across(z, [[0, low], [wide * foot, low], [wide, low + h * 0.62], [wide * 0.985, top - Math.min(0.045, h * 0.28)], [wide * 0.86, top - 0.006], [0, top]]);
}
function coverRow(z: number): P[] {
  const [top, ridge, neck, neckY, shoulder, shoulderY] = [cover.top(z), cover.ridge(z), cover.neck(z), cover.neckY(z), cover.shoulder(z), cover.shoulderY(z)];
  return across(z, [[shoulder * 1.04, shoulderY - 0.17], [shoulder, shoulderY - 0.02], [shoulder * 0.86, shoulderY], [neck + (shoulder - neck) * 0.25, shoulderY + (neckY - shoulderY) * 0.45], [neck, neckY], [ridge + (neck - ridge) * 0.6, neckY + (top - neckY) * 0.65], [ridge, top - 0.015], [0, top]]);
}
function podRow(z: number): P[] {
  const [out, foot, top, low] = [pod.out(z), pod.foot(z), pod.top(z), pod.bottom(z)];
  const inner = Math.min(0.24, foot * 0.7);
  const h = top - low;
  return across(z, [[inner, low], [foot, low], [foot + (out - foot) * 0.18, low + h * 0.25], [out - (out - foot) * 0.28, low + h * 0.48], [out, low + h * 0.69], [out - 0.006, top - 0.07], [out - 0.045, top - 0.012], [out - 0.13, top], [inner, top + 0.04]]);
}

function body(m: Mesh, near: boolean) {
  const thin = (r: P[], keep: number[]) => (near ? r : keep.map((i) => r[i]));
  const rows = (near ? [2.68, 2.5, 2.3, 2.1, 1.9, 1.72, 1.54, 1.35, 1.12, 0.9, 0.75, 0.6, 0.45, 0.3, 0.12, -0.05, -0.18] : [2.68, 2.1, 1.54, 1.12, 0.75, 0.45, 0.1, -0.18]).map((z) => thin(tubRow(z), [0, 1, 3, 5]));
  loft(m, 'Paint', rows);
  m.face('Paint', rows[rows.length - 1], { dir: [0, 0, -1] });
  // The nose ends in a dark opening on either side of a thumb.
  m.face('Dark', rows[0], { dir: [0, 0, 1] });
  const thumb = (z: number, w: number, low: number, top: number): P[] => across(z, [[0, low], [w * 0.75, low], [w, (low + top) / 2], [w * 0.8, top], [0, top + 0.004]]);
  const tip = near ? [thumb(2.86, 0.045, 0.15, 0.19), thumb(2.835, 0.07, 0.13, 0.222), thumb(2.76, 0.088, 0.14, 0.256), thumb(2.6, 0.1, 0.18, 0.306)] : [thumb(2.86, 0.06, 0.13, 0.2), thumb(2.6, 0.1, 0.18, 0.306)];
  loft(m, 'Paint', tip);
  m.face('Paint', tip[0], { dir: [0, 0, 1] });
  // The cockpit, with the high cushions round the helmet.
  const hole = { axis: 1 as const, mat: 'Dark' as const, wall: 'Dark' as const, shape: [[0, 0.76], [0.13, 0.73], [0.19, 0.6], [0.215, 0.3], [0.21, 0], [0.16, -0.13], [0, -0.13]] as Pt[], zone: (p: P) => p[1] > 0.55 };
  if (near) m.inlay({ ...hole, depth: 0.36 });
  else m.sticker({ ...hole, depth: 0.004 });

  // The airbox and the engine cover.
  const covers = (near ? [-0.16, -0.32, -0.52, -0.75, -0.98, -1.2, -1.42, -1.64, -1.9, -2.2] : [-0.16, -0.6, -1.2, -1.7, -2.2]).map((z) => thin(coverRow(z), [0, 2, 4, 6, 7]));
  loft(m, 'Paint', covers);
  m.face('Paint', [[0, covers[0][0][1], -0.16], ...covers[0]], { dir: [0, 0, 1] });
  m.face('Dark', across(-0.156, [[0, 0.918], [0.066, 0.92], [0.084, 0.944], [0.074, 1], [0.045, 1.038], [0, 1.045]]), { dir: [0, 0, 1] });
  // A slit on either side of the airbox.
  if (near) m.sticker({ axis: 0, mat: 'Dark', depth: 0.004, shape: [[-0.3, 0.965], [-0.36, 0.945], [-0.5, 0.95], [-0.54, 0.965], [-0.48, 0.982], [-0.36, 0.984]], zone: (p) => p[1] > 0.85 });
  // The fin along its spine.
  const fin: Pt[] = [[-0.62, 1.05], [-1.14, 1.068], [-1.3, 1.02], [-1.9, 0.79], [-2.12, 0.745], [-2.16, 0.56]];
  const ribbon = near ? fin : [fin[0], fin[1], fin[3], fin[5]];
  for (let i = 1; i < ribbon.length; i++) {
    const [a, b] = [ribbon[i - 1], ribbon[i]];
    const down = (p: Pt): P => [0.009, Math.min(p[1], cover.top(p[0]) - 0.01), p[0]];
    m.face('Paint2', [[0.006, a[1], a[0]], [0.006, b[1], b[0]], down(b), down(a)], { dir: [1, 0, 0] });
    if (near) m.face('Paint2', [[0, a[1], a[0]], [0, b[1], b[0]], [0.006, b[1], b[0]], [0.006, a[1], a[0]]], { dir: [0, 1, i > 4 ? -4 : 0] });
  }

  // The sidepods: a high wide mouth, hollow below it, and wrapped tightly round the engine.
  const pods = (near ? [0.16, 0, -0.25, -0.5, -0.75, -0.98, -1.18, -1.38, -1.58, -1.8, -2.05] : [0.16, -0.45, -0.95, -1.4, -2.05]).map((z) => thin(podRow(z), [0, 1, 3, 5, 7, 8]));
  for (const p of pods[0]) p[2] += (p[1] - 0.6) * 0.25 - Math.max(0, p[0] - 0.4) * 0.2;
  loft(m, 'Paint', pods);
  const front = pods[0];
  for (let i = 2; i < front.length; i++) m.face('Paint', [front[0], front[i - 1], front[i]], { dir: [0, 0, 1] });
  const mouth: Pt[] = near ? [[0.33, 0.46], [0.56, 0.46], [0.625, 0.495], [0.645, 0.55], [0.63, 0.605], [0.58, 0.628], [0.33, 0.64]] : [[0.33, 0.46], [0.6, 0.47], [0.645, 0.55], [0.6, 0.625], [0.33, 0.64]];
  m[near ? 'inlay' : 'sticker']({ axis: 2, mat: 'Dark', wall: 'Paint', depth: near ? 0.12 : 0.004, shape: mouth, zone: (p) => p[2] < 0.3 && p[2] > 0 });

  // The tail: gearbox, the exhaust, crash structure and rain light.
  m.hexa('Trim', [[0, 0.2, -2.02], [0.13, 0.2, -2.02], [0.11, 0.42, -2.02], [0, 0.46, -2.02], [0, 0.3, -2.56], [0.05, 0.3, -2.56], [0.05, 0.4, -2.56], [0, 0.4, -2.56]]);
  m.face('Taillight', [[0, 0.31, -2.563], [0.036, 0.31, -2.563], [0.036, 0.392, -2.563], [0, 0.392, -2.563]], { dir: [0, 0, -1] });
  m.face('Dark', podRow(-2.05), { dir: [0, 0, -1] });
  m.face('Dark', [[0, 0.3, -2.2], ...coverRow(-2.2)], { dir: [0, 0, -1] });
  if (near) {
    const pipe = (z: number, r: number): P[] => [-90, -45, 0, 45, 90].map((a) => [r * Math.cos((a * Math.PI) / 180), 0.485 + r * Math.sin((a * Math.PI) / 180), z]);
    loft(m, 'Steel', [pipe(-2.16, 0.058), pipe(-2.36, 0.055)]);
    m.face('Dark', pipe(-2.355, 0.053), { dir: [0, 0, -1] });
  }
}

function underside(m: Mesh, near: boolean) {
  const flat = (pts: Pt[], y: number, thick: number) => {
    const p = pts.map(([x, z]): P => [x, y, z]);
    if (near) m.plate('Trim', p, [0, thick, 0]);
    else m.face('Trim', p.map(([a, b, c]): P => [a, b + thick, c]), { dir: [0, 1, 0] });
  };
  flat([[0, 1.12], [0.12, 1.1], [0.24, 0.5], [0, 0.5]], 0.045, 0.022);
  flat([[0, 0.52], [0.32, 0.52], [0.66, 0.36], [0.76, 0.2], [0.79, -0.1], [0.79, -1.5], [0.71, -1.64], [0.53, -1.68], [0, -1.68]], 0.045, 0.022);
  // The diffuser: wide and tall, between the wheels.
  const [z0, z1] = [-1.68, -2.54];
  for (const [x0, x1, top] of [[0, 0.2, 0.3], [0.2, 0.53, 0.25]]) {
    m.face('Dark', [[x0, 0.05, z0], [x1, 0.05, z0], [x1, top, z1], [x0, top, z1]], { dir: [0, -1, -0.4] });
    m.face('Trim', [[x0, 0.067, z0], [x1, 0.067, z0], [x1, top + 0.014, z1], [x0, top + 0.014, z1]], { dir: [0, 1, 0.3] });
    m.face('Trim', [[x0, top, z1], [x1, top, z1], [x1, top + 0.014, z1], [x0, top + 0.014, z1]], { dir: [0, 0, -1] });
  }
  for (const [x, top] of near ? [[0.1, 0.305], [0.2, 0.314], [0.32, 0.26], [0.43, 0.26], [0.53, 0.3]] : [[0.53, 0.28]]) upright(m, near ? 'near' : 'far', 'Trim', x, [[z0, 0.05], [z1, 0.08], [z1, top], [z0, 0.08]], 0.01);
}

function wings(m: Mesh, near: boolean) {
  const detail: Detail = near ? 'near' : 'far';
  // In front: a main plane right across, and four flaps stacked behind it that curl down at their inner ends.
  blade(m, near, [[0, [2.75, 0.085], [2.62, 0.088], [2.49, 0.1]], [0.24, [2.75, 0.085], [2.62, 0.088], [2.49, 0.1]], [0.4, [2.77, 0.112], [2.64, 0.115], [2.49, 0.132]], [0.66, [2.74, 0.098], [2.6, 0.1], [2.45, 0.12]], [0.965, [2.68, 0.085], [2.54, 0.087], [2.4, 0.105]]], 0.018, 'Paint2', 'Dark');
  for (const k of near ? [0, 1, 2, 3] : [0, 2]) {
    const [z, y, x] = [2.515 - k * 0.088, 0.125 + k * 0.046, 0.27 + k * 0.045];
    const chord = (dz: number, dy: number, long = 1): Pt[] => [[z + dz, y + dy], [z + dz - 0.055 * long, y + dy + 0.013], [z + dz - 0.1 * long, y + dy + 0.036]];
    const spans: Span[] = [[x, ...chord(-0.045, -0.045, 0.6)], [x + 0.05, ...chord(-0.01, 0.002)], [0.5, ...chord(0.02, 0.012)], [0.74, ...chord(0, 0)], [0.955, ...chord(-0.05, -0.006)]];
    blade(m, near, spans, 0.008, k === 3 ? 'Paint2' : 'Paint', 'Dark');
  }
  // Small wings on top of them.
  if (near) {
    blade(m, near, [[0.7, [2.46, 0.325], [2.36, 0.365]], [0.94, [2.43, 0.325], [2.33, 0.365]]], 0.01, 'Paint2', 'Dark');
    upright(m, detail, 'Paint2', 0.7, [[2.5, 0.2], [2.46, 0.345], [2.31, 0.38], [2.34, 0.24]], 0.01);
  }
  // Its end plates, with a foot and a blade outside.
  upright(m, detail, 'Paint2', 0.962, [[2.7, 0.06], [2.69, 0.25], [2.6, 0.31], [2.12, 0.335], [2.1, 0.3], [2.1, 0.06]], 0.012);
  sheet(m, near, 'Paint2', [[[0.966, 0.06, 2.6], [0.966, 0.06, 2.1]], [[1, 0.075, 2.5], [1, 0.075, 2.1]]], [0, 0.01, 0]);
  if (near) sheet(m, near, 'Paint2', [[[0.966, 0.15, 2.52], [0.966, 0.23, 2.14]], [[1, 0.165, 2.44], [1, 0.24, 2.14]]], [0, 0.008, 0]);
  // The nose holds the wing by its two sides.
  upright(m, detail, 'Paint', 0.153, [[2.7, 0.27], [2.4, 0.32], [2.4, 0.24], [2.52, 0.1], [2.75, 0.1]], 0.012);

  // Behind: low and very wide, with plates that lean back and turn in at their feet.
  blade(m, near, [[0, [-2.2, 0.79], [-2.33, 0.765], [-2.54, 0.815]], [0.24, [-2.2, 0.79], [-2.33, 0.765], [-2.54, 0.815]], [0.49, [-2.2, 0.82], [-2.33, 0.795], [-2.54, 0.825]]], 0.022, 'Paint2', 'Paint2');
  blade(m, near, [[0, [-2.53, 0.84], [-2.6, 0.89], [-2.67, 0.975]], [0.49, [-2.53, 0.85], [-2.6, 0.895], [-2.67, 0.975]]], 0.012, 'Paint2', 'Paint2');
  upright(m, detail, 'Paint2', 0.498, [[-2.16, 0.7], [-2.13, 0.87], [-2.17, 0.955], [-2.3, 0.985], [-2.74, 0.99], [-2.7, 0.8], [-2.6, 0.655], [-2.3, 0.62]], 0.014);
  sheet(m, near, 'Paint2', [[[0.498, 0.66, -2.28], [0.498, 0.67, -2.58]], [[0.475, 0.54, -2.32], [0.47, 0.54, -2.5]], [[0.435, 0.3, -2.3], [0.43, 0.3, -2.5]]], [-0.012, 0, 0]);
  if (near) {
    for (const k of [0, 1, 2, 3]) m.sticker({ axis: 0, mat: 'Dark', depth: 0.002, shape: [[-2.19, 0.945 - k * 0.026], [-2.38, 0.935 - k * 0.026], [-2.39, 0.922 - k * 0.026], [-2.19, 0.932 - k * 0.026]], zone: (p) => p[0] > 0.5 && p[1] > 0.7 });
    // The flap's actuator, and a small wing on two levels on the fin.
    box(m, 'Dark', [0, 0.9, -2.56], [0.018, 0.022, 0.07]);
    for (const y of [0.83, 0.9]) blade(m, near, [[0, [-1.96, y], [-2.03, y + 0.008]], [0.26, [-1.99, y - 0.004], [-2.05, y + 0.004]]], 0.007, 'Paint2', 'Paint2');
    upright(m, detail, 'Paint2', 0.262, [[-1.97, 0.815], [-1.98, 0.905], [-2.06, 0.915], [-2.06, 0.815]], 0.007);
  }
  upright(m, detail, 'Paint2', 0.006, [[-1.96, 0.76], [-1.96, 0.905], [-2.05, 0.915], [-2.07, 0.74]], 0.01);
  // Two struts to the wing.
  upright(m, detail, 'Trim', 0.075, [[-2.2, 0.4], [-2.4, 0.38], [-2.42, 0.78], [-2.28, 0.78]], 0.013);
}

function boards(m: Mesh, near: boolean) {
  const detail: Detail = near ? 'near' : 'far';
  type Post = [x: number, z: number, low: number, high: number];
  const board = (posts: Post[], thick = -0.01, mat: 'Paint2' | 'Paint' = 'Paint2') => sheet(m, near, mat, posts.map(([x, z, b, t]): P[] => [[x, b, z], [x, t, z + 0.02]]), [thick, 0, 0]);
  // Under the nose, and behind the front wheels: one tall board, then teeth that step down towards the floor.
  if (near) board([[0.16, 1.5, 0.12, 0.4], [0.2, 1.28, 0.08, 0.37], [0.27, 1.12, 0.07, 0.3]]);
  board([[0.34, 1.06, 0.12, 0.47], [0.4, 0.88, 0.07, 0.48], [0.5, 0.7, 0.07, 0.44]]);
  board([[0.46, 0.98, 0.07, 0.34], [0.53, 0.84, 0.07, 0.35], [0.59, 0.72, 0.07, 0.31]]);
  if (near) {
    board([[0.53, 0.64, 0.07, 0.4], [0.6, 0.5, 0.07, 0.34]]);
    board([[0.62, 0.68, 0.07, 0.25], [0.68, 0.52, 0.07, 0.21]]);
    board([[0.66, 0.46, 0.07, 0.24], [0.74, 0.26, 0.07, 0.16]]);
  }
  // Slats like a blind across the hollow ahead of the sidepod.
  for (const y of near ? [0.27, 0.34, 0.41, 0.48] : [0.34, 0.48]) blade(m, near, [[0.46, [0.5, y + 0.02], [0.36, y]], [0.66, [0.52, y + 0.005], [0.36, y - 0.015]], [0.77, [0.44, y - 0.01], [0.27, y - 0.03]]], 0.008, 'Paint2', 'Dark');
  // They hang on a tall vane that turns over the sidepod's shoulder.
  sheet(m, near, 'Paint2', [[[0.775, 0.067, 0.3], [0.785, 0.067, 0.14]], [[0.79, 0.35, 0.34], [0.795, 0.35, 0.2]], [[0.785, 0.6, 0.27], [0.79, 0.62, 0.15]], [[0.74, 0.685, 0.2], [0.75, 0.695, 0.1]], [[0.6, 0.7, 0.18], [0.6, 0.71, 0.09]]], [-0.012, -0.003, 0]);
  if (!near) return;
  // A row of fins on each sidepod, and strips on the floor ahead of the rear wheels.
  for (const k of [0, 1, 2, 3, 4]) {
    const [x, z] = [0.69 - k * 0.062, -0.02 + k * 0.012];
    m.hexa('Paint', [[x - 0.006, 0.63, z], [x + 0.006, 0.63, z], [x + 0.006, 0.63, z - 0.11], [x - 0.006, 0.63, z - 0.11], [x + 0.008, 0.722, z - 0.05], [x + 0.014, 0.722, z - 0.05], [x + 0.014, 0.727, z - 0.13], [x + 0.008, 0.727, z - 0.13]]);
  }
  for (const k of [0, 1, 2]) upright(m, detail, 'Paint2', 0.775 - k * 0.055, [[-1.26 - k * 0.05, 0.06], [-1.36 - k * 0.05, 0.13], [-1.56 - k * 0.03, 0.15], [-1.56 - k * 0.03, 0.06]], 0.008);
  for (const k of [0, 1, 2, 3, 4]) m.sticker({ axis: 1, mat: 'Dark', on: ['Trim'], depth: 0.002, shape: [[0.62, -0.5 - k * 0.14], [0.78, -0.45 - k * 0.14], [0.78, -0.475 - k * 0.14], [0.62, -0.525 - k * 0.14]], zone: (p) => p[1] < 0.08 && p[1] > 0.05 });
}

function details(m: Mesh, near: boolean) {
  suspension(m, near ? 'near' : 'far', LATE_2010S);
  if (!near) {
    box(m, 'Dark', [0.07, 1.15, -0.3], [0.07, 0.014, 0.05]);
    m.face('Trim', [[0.014, 1.05, -0.24], [0.014, 1.05, -0.4], [0.014, 1.14, -0.37], [0.014, 1.14, -0.26]], { dir: [1, 0, 0] });
    return;
  }
  // Mirrors on bent stalks.
  rod(m, 'Trim', [0.27, 0.69, 0.5], [0.4, 0.795, 0.46], 0.014, 0.006);
  rod(m, 'Trim', [0.52, 0.68, 0.12], [0.5, 0.795, 0.42], 0.01, 0.006);
  const end = (z: number, w: number, h: number): P[] => [[0.445 - w, 0.815 - h, z], [0.445 + w, 0.815 - h, z], [0.445 + w, 0.815 + h, z], [0.445 - w, 0.815 + h, z]];
  m.hexa('Paint2', [...end(0.49, 0.08, 0.02), ...end(0.41, 0.1, 0.034)]);
  m.face('Dark', end(0.407, 0.088, 0.026), { dir: [0, 0, -1] });
  // The cameras: like a T on the airbox, and a stub on either side of the nose.
  m.hexa('Trim', [[0, 1.05, -0.22], [0.018, 1.05, -0.22], [0.018, 1.05, -0.42], [0, 1.05, -0.42], [0, 1.145, -0.24], [0.014, 1.145, -0.24], [0.014, 1.145, -0.37], [0, 1.145, -0.37]]);
  m.hexa('Dark', [[0, 1.135, -0.21], [0.14, 1.138, -0.22], [0.14, 1.16, -0.22], [0, 1.168, -0.21], [0, 1.138, -0.39], [0.14, 1.141, -0.38], [0.14, 1.152, -0.38], [0, 1.158, -0.39]]);
  box(m, 'Dark', [0.215, 0.375, 2.2], [0.065, 0.017, 0.045]);
}

export function late2010s(detail: Detail): Node[] {
  const near = detail === 'near';
  const half = new Mesh();
  body(half, near);
  halo(half, detail, SEAT);
  underside(half, near);
  wings(half, near);
  boards(half, near);
  details(half, near);
  const m = half.mirrored();
  driver(m, detail, SEAT);
  return assemble(m, detail, LATE_2010S);
}
