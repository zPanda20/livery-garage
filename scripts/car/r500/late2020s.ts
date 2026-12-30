import type { Line } from '../lmp900/body';
import { Mesh, type Detail, type Node, type P, type Pt } from '../mesh';
import { blade, box, loft, sheet, upright, type Span } from '../single-seater/parts';
import { LATE_2020S, type Kit } from './eras';
import { across, aeroscreen, diffuser, finish, hoop, lines, mirrorOn, mouth, slab, tail, thin, wing } from './parts';

/**
 * The R500 car of the late 2020s, an invented car after Luke's pictures of the American single seater planned for 2028. It has to be clearly
 * another car than that of the early 2020s, and its road and oval versions further apart than those of any other era (Luke): a long, broad,
 * flat nose held high, a thin open roll hoop, flat shoulders over sidepods that are cut away far below, and a tall slanted wedge ahead of
 * each rear wheel.
 * Lines are [z, value], front to rear.
 */
const TUB = {
  top: [[2.5, 0.342], [2.46, 0.362], [2.3, 0.408], [1.9, 0.513], [1.39, 0.597], [0.885, 0.668], [0.68, 0.698], [0.3, 0.7], [-0.36, 0.72]],
  bottom: [[2.5, 0.292], [2.4, 0.268], [2, 0.25], [1.5, 0.2], [1, 0.1], [0.6, 0.06], [-0.36, 0.06]],
  wide: [[2.5, 0.118], [2.46, 0.138], [2.3, 0.15], [1.9, 0.168], [1.5, 0.198], [1.15, 0.238], [0.8, 0.275], [0.4, 0.3], [-0.36, 0.31]],
} satisfies Record<string, Line>;
const COVER = {
  top: [[-0.34, 0.895], [-0.6, 0.86], [-0.83, 0.822], [-1.13, 0.774], [-1.43, 0.72], [-1.83, 0.6], [-2.05, 0.53]],
  ridge: [[-0.34, 0.17], [-0.6, 0.11], [-1.13, 0.05], [-2.05, 0.025]],
  edge: [[-0.34, 0.285], [-0.7, 0.262], [-1.13, 0.17], [-1.5, 0.1], [-2.05, 0.05]],
  edgeY: [[-0.34, 0.87], [-0.7, 0.785], [-1.13, 0.69], [-1.5, 0.61], [-2.05, 0.48]],
  shoulder: [[-0.34, 0.305], [-0.7, 0.3], [-1.13, 0.25], [-1.5, 0.16], [-2.05, 0.08]],
  shoulderY: [[-0.34, 0.65], [-0.7, 0.625], [-1.13, 0.56], [-1.5, 0.49], [-2.05, 0.4]],
} satisfies Record<string, Line>;
const POD = {
  out: [[0.62, 0.655], [0.4, 0.705], [0.05, 0.74], [-0.35, 0.735], [-0.7, 0.665], [-1.05, 0.5], [-1.35, 0.33], [-1.65, 0.2]],
  top: [[0.62, 0.605], [0.3, 0.628], [-0.3, 0.615], [-0.7, 0.565], [-1.1, 0.5], [-1.65, 0.41]],
} satisfies Record<string, Line>;
/** The wedge ahead of the rear wheel: how far in it goes, how far out, and its top. */
const WEDGE = { in: [[-0.64, 0.9], [-1.1, 0.74], [-1.49, 0.6]], out: [[-0.64, 0.945], [-0.8, 0.957], [-1.49, 0.957]], top: [[-0.64, 0.1], [-0.76, 0.17], [-1.1, 0.42], [-1.4, 0.655], [-1.49, 0.69]] } satisfies Record<string, Line>;
const [tub, cover, pod, wedge] = [lines(TUB), lines(COVER), lines(POD), lines(WEDGE)];
export const SEAT = { x: 0, y: 0.75, z: -0.1 };

function tubRow(z: number): P[] {
  const [top, low, wide] = [tub.top(z), tub.bottom(z), tub.wide(z)];
  const h = top - low;
  return across(z, [[0, low], [wide * 0.72, low], [wide * 0.92, low + h * 0.25], [wide, top - h * 0.2], [wide * 0.84, top - h * 0.015], [0, top]]);
}
function coverRow(z: number): P[] {
  const c = Object.fromEntries(Object.entries(cover).map(([k, f]) => [k, f(z)])) as Record<keyof typeof COVER, number>;
  return across(z, [[c.shoulder * 1.02, 0.4], [c.shoulder, c.shoulderY], [c.edge, c.edgeY], [c.ridge, c.top - 0.006], [0, c.top]]);
}
/** The sidepod: a flat shoulder with a sharp edge, and below it a flank that runs far in to the floor. */
function podRow(z: number): P[] {
  const [out, top] = [pod.out(z), pod.top(z)];
  const foot = 0.055 + Math.max(0, -1.1 - z) * 0.35;
  return across(z, [[Math.min(0.2, out * 0.7), foot], [out * 0.58, foot], [out * 0.7, foot + 0.12], [out * 0.96, top - 0.2], [out, top - 0.07], [out * 0.95, top], [Math.min(0.29, out * 0.6), top + 0.045]]);
}
function wedgeRow(z: number): P[] {
  const [a, b, top] = [wedge.in(z), wedge.out(z), wedge.top(z)];
  return across(z, [[b, 0.055], [b, top], [a, top], [a, 0.055]]);
}

function body(m: Mesh, near: boolean, kit: Kit) {
  const rows = (near ? [2.5, 2.46, 2.3, 1.9, 1.5, 1.15, 0.88, 0.68, 0.4, 0.1, -0.1, -0.36] : [2.5, 2.3, 1.5, 0.86, 0.4, -0.36]).map((z) => thin(near, tubRow(z), [0, 2, 3, 4, 5]));
  loft(m, 'Paint', rows);
  m.face('Paint', rows[0], { dir: [0, 0, 1] });
  const hole = { axis: 1 as const, mat: 'Dark' as const, wall: 'Dark' as const, shape: [[0, 0.52], [0.13, 0.5], [0.21, 0.38], [0.236, 0.2], [0.236, -0.2], [0.2, -0.35], [0, -0.35]] as Pt[], zone: (p: P) => p[1] > 0.58 };
  if (near) m.inlay({ ...hole, depth: 0.34 });
  else m.sticker({ ...hole, depth: 0.004 });
  // One slot like a smile at the foot of the screen.
  if (near) m.sticker({ axis: 1, mat: 'Dark', shape: [[0, 0.79], [0.045, 0.8], [0.12, 0.85], [0.09, 0.79], [0.04, 0.755], [0, 0.745]], depth: 0.003, zone: (p) => p[1] > 0.5 });
  aeroscreen(
    m,
    near,
    [[0, 0.7, 0.66], [0.13, 0.698, 0.64], [0.225, 0.688, 0.55], [0.275, 0.672, 0.4], [0.297, 0.662, 0.2], [0.305, 0.662, 0.02], [0.305, 0.68, -0.09]],
    [[0, 0.858, 0.37], [0.13, 0.857, 0.355], [0.225, 0.852, 0.27], [0.272, 0.846, 0.13], [0.287, 0.84, 0.01], [0.292, 0.828, -0.1], [0.294, 0.8, -0.14]],
    [[0, 0.912, 0.28], [0.12, 0.911, 0.268], [0.21, 0.907, 0.19], [0.255, 0.902, 0.07], [0.272, 0.897, -0.06], [0.28, 0.885, -0.2], [0.285, 0.87, -0.34]],
    [[0, 0.926, 0.14], [0.09, 0.926, 0.13], [0.15, 0.925, 0.08], [0.188, 0.923, 0], [0.2, 0.92, -0.1], [0.2, 0.91, -0.22], [0.17, 0.89, -0.34]],
  );
  // The flat panel behind the glass.
  m.face('Paint', [[0.305, 0.68, -0.09], [0.294, 0.8, -0.14], [0.285, 0.87, -0.34], [0.305, 0.65, -0.34]], { dir: [1, 0, 0] });
  m.face('Paint', [[0.305, 0.662, 0.02], [0.305, 0.68, -0.09], [0.305, 0.65, -0.34], [0.31, 0.6, -0.34], [0.31, 0.6, 0.02]], { dir: [1, 0, 0] });

  const covers = (near ? [-0.34, -0.6, -0.83, -1.13, -1.5, -2.05] : [-0.34, -0.83, -1.43, -2.05]).map(coverRow);
  loft(m, 'Paint', covers);
  m.face('Dark', [[0, 0.4, -0.34], ...covers[0]], { dir: [0, 0, 1] });
  m.face('Dark', [[0, 0.38, -2.05], ...covers[covers.length - 1]], { dir: [0, 0, -1] });
  hoop(m, near, [[0.17, 0.77, -0.4, -0.9], [0.13, 0.9, -0.42, -0.79], [0.095, 0.955, -0.435, -0.69], [0.055, 1.005, -0.445, -0.61], [0, 1.026, -0.45, -0.57]], 0.034);
  if (near) box(m, 'Trim', [0, 1.063, -0.51], [0.032, 0.042, 0.04]);

  const pods = (near ? [0.62, 0.4, 0.05, -0.35, -0.7, -1.05, -1.35, -1.65] : [0.62, 0.05, -0.45, -1.05, -1.65]).map(podRow);
  // The mouth is wide and low, under the front edge of the shoulder; its foot stands far back.
  pods[0] = pods[0].map((p): P => [p[0], p[1], 0.24 + Math.min(0.36, (p[1] - 0.055) * 0.66)]);
  const kept = pods.map((r) => thin(near, r, [0, 2, 3, 5, 6]));
  loft(m, 'Paint', kept);
  mouth(m, near, kept[0], 0.09, 0.35);
  m.face('Dark', [[0, 0.06, -1.65], ...podRow(-1.65), [0, 0.42, -1.65]], { dir: [0, 0, -1] });
  const wedges = (near ? [-0.64, -0.76, -1.1, -1.4, -1.49] : [-0.64, -1.1, -1.49]).map(wedgeRow);
  loft(m, 'Paint', wedges);
  m.face('Paint', wedges[0], { dir: [0, 0, 1] });
  m.face('Trim', wedges[wedges.length - 1], { dir: [0, 0, -1] });
  // The round intake in the shoulder.
  const n = near ? 10 : 6;
  m.sticker({ axis: 0, mat: 'Dark', shape: Array.from({ length: n }, (_, i): Pt => { const a = (2 * Math.PI * i) / n; return [-0.58 + Math.cos(a) * 0.085, 0.72 + Math.sin(a) * 0.075]; }), depth: 0.004, zone: (p) => p[0] > 0.1 && p[1] > 0.6 && p[2] < -0.3 });
  // The road car's slats in the shoulder of the sidepod.
  if (near && kit === 'road') for (let i = 0; i < 5; i++) { const z = 0.16 - i * 0.092; m.sticker({ axis: 1, mat: 'Dark', shape: [[0.5, z], [0.695, z - 0.05], [0.695, z - 0.1], [0.5, z - 0.05]], depth: 0.003, zone: (p) => p[1] > 0.55 }); }
  tail(m, -1.6, -2.54, 0.42);
}

function floor(m: Mesh, near: boolean) {
  slab(m, near, [[0, 0.6], [0.45, 0.6], [0.93, 0.83], [0.955, 0.8], [0.93, 0.35], [0.88, 0.02], [0.93, -0.4], [0.962, -0.66], [0.962, -1.49], [0.6, -1.49], [0, -1.49]], 0.035, 0.022);
  diffuser(m, near, 0.62, -1.49, -2.32, 0.31, [0.18, 0.4, 0.62]);
  m.hexa('Dark', [[0, 0.055, 0.1], [0.36, 0.055, 0.1], [0.14, 0.055, -1.6], [0, 0.055, -1.6], [0, 0.2, 0.1], [0.36, 0.2, 0.1], [0.14, 0.25, -1.6], [0, 0.25, -1.6]]);
}

function road(m: Mesh, near: boolean) {
  const d = near ? 'near' : 'far';
  // In front: three layers as wide as the car that swell over the middle of each side, and ends that roll up out of them.
  const layers: Span[][] = [
    [[0, [2.36, 0.262], [2.24, 0.262], [2.08, 0.27]], [0.15, [2.36, 0.25], [2.24, 0.25], [2.08, 0.26]], [0.36, [2.35, 0.165], [2.22, 0.17], [2.06, 0.195]], [0.6, [2.32, 0.115], [2.19, 0.125], [2.03, 0.155]], [0.85, [2.28, 0.1], [2.15, 0.11], [1.99, 0.14]]],
    [[0.17, [2.12, 0.275], [2.03, 0.28], [1.95, 0.29]], [0.4, [2.1, 0.215], [2.0, 0.235], [1.9, 0.27]], [0.85, [2.03, 0.165], [1.92, 0.195], [1.81, 0.245]]],
    [[0.26, [1.98, 0.3], [1.91, 0.302], [1.85, 0.31]], [0.46, [1.94, 0.29], [1.82, 0.335], [1.71, 0.395]], [0.7, [1.89, 0.275], [1.76, 0.335], [1.64, 0.415]], [0.86, [1.86, 0.26], [1.74, 0.31], [1.63, 0.375]]],
  ];
  layers.forEach((spans, i) => blade(m, near, near ? spans : spans.filter((_, k) => k % 2 === 0 || k === spans.length - 1), 0.022 - i * 0.005, 'Paint2', 'Trim'));
  const ends: P[][] = [
    [[0.845, 0.085, 2.28], [0.93, 0.1, 2.26], [0.965, 0.19, 2.2]],
    [[0.845, 0.085, 1.98], [0.945, 0.125, 1.96], [0.98, 0.33, 1.9]],
    [[0.845, 0.1, 1.72], [0.945, 0.19, 1.65], [0.982, 0.46, 1.57]],
  ];
  sheet(m, near, 'Paint2', near ? ends : [ends[0], ends[2]], [-0.012, 0.008, 0]);
  if (near) upright(m, d, 'Trim', 0.7, [[2.02, 0.14], [1.86, 0.33], [1.66, 0.44], [1.64, 0.41], [1.86, 0.24]], 0.01);

  // Behind each front wheel stands a tall vane like a sail.
  upright(m, d, 'Paint2', 0.94, [[0.83, 0.045], [0.81, 0.5], [0.74, 0.485], [0.24, 0.13], [0.2, 0.045]], 0.016);
  if (near) m.face('Trim', [[0.93, 0.06, 0.8], [0.93, 0.44, 0.77], [0.72, 0.06, 0.62]], { dir: [-0.5, 0.2, 1] });

  // Behind: two planes above, whose ends sweep down and in to a lower one, with a line of red light up each end.
  for (const [spans, thick] of [
    [[[0, [-2.13, 0.862], [-2.26, 0.845], [-2.41, 0.875]], [0.74, [-2.13, 0.872], [-2.26, 0.855], [-2.41, 0.885]]], 0.024],
    [[[0, [-2.39, 0.9], [-2.47, 0.935], [-2.54, 0.99]], [0.74, [-2.39, 0.91], [-2.47, 0.945], [-2.54, 1.0]]], 0.014],
    [[[0, [-2.14, 0.605], [-2.27, 0.6], [-2.42, 0.612]], [0.42, [-2.14, 0.616], [-2.27, 0.612], [-2.43, 0.625]], [0.665, [-2.13, 0.645], [-2.27, 0.642], [-2.44, 0.655]]], 0.018],
  ] as [Span[], number][]) blade(m, near, spans, thick, 'Paint2', 'Trim');
  sheet(m, near, 'Paint2', [[[0.755, 1.0, -2.2], [0.755, 1.015, -2.55]], [[0.755, 0.83, -2.1], [0.755, 0.83, -2.59]], [[0.665, 0.64, -2.09], [0.665, 0.65, -2.45]]], [-0.014, 0.004, 0]);
  const strip: P[] = [[0.75, 1.0, -2.557], [0.75, 0.83, -2.597], [0.66, 0.66, -2.462]];
  for (let i = 1; i < 3; i++) m.face('Taillight', [strip[i - 1], strip[i], [strip[i][0] - 0.022, strip[i][1], strip[i][2]], [strip[i - 1][0] - 0.022, strip[i - 1][1], strip[i - 1][2]]], { dir: [0, 0, -1] });
  upright(m, d, 'Trim', 0.1, [[-1.92, 0.4], [-2.2, 0.38], [-2.38, 0.605], [-2.18, 0.6]], 0.018);
}

function oval(m: Mesh, near: boolean) {
  // One flat blade in front with a plain plate at its end, and behind a thin closed loop.
  wing(m, near, {
    planes: [{ spans: [[0, [2.33, 0.262], [2.22, 0.262], [2.12, 0.268]], [0.15, [2.33, 0.25], [2.22, 0.25], [2.12, 0.258]], [0.3, [2.31, 0.135], [2.2, 0.138], [2.09, 0.15]], [0.84, [2.13, 0.11], [2.02, 0.113], [1.91, 0.125]]], thick: 0.018 }],
    plates: [{ x: 0.848, shape: [[2.17, 0.07], [2.12, 0.17], [1.82, 0.29], [1.65, 0.39], [1.72, 0.22], [1.84, 0.07]], thick: 0.014 }],
  });
  for (const spans of [
    [[0, [-2.3, 0.792], [-2.35, 0.795], [-2.41, 0.8]], [0.68, [-2.3, 0.802], [-2.35, 0.805], [-2.41, 0.81]]],
    [[0, [-2.18, 0.6], [-2.26, 0.6], [-2.35, 0.606]], [0.6, [-2.18, 0.625], [-2.26, 0.625], [-2.35, 0.631]]],
  ] as Span[][]) blade(m, near, spans, 0.02, 'Paint2', 'Trim');
  sheet(m, near, 'Paint2', [[[0.68, 0.806, -2.3], [0.68, 0.814, -2.41]], [[0.735, 0.755, -2.27], [0.735, 0.76, -2.41]], [[0.6, 0.62, -2.18], [0.6, 0.627, -2.35]]], [-0.016, -0.012, 0]);
  upright(m, near ? 'near' : 'far', 'Trim', 0.1, [[-1.92, 0.4], [-2.18, 0.38], [-2.32, 0.6], [-2.18, 0.6]], 0.016);
}

const late2020s = (kit: Kit) => (detail: Detail): Node[] => {
  const near = detail === 'near';
  const m = new Mesh();
  body(m, near, kit);
  floor(m, near);
  (kit === 'road' ? road : oval)(m, near);
  mirrorOn(m, near, [0.3, 0.665, 0.42], [0.52, 0.735, 0.38], [0.095, 0.04]);
  return finish(m, detail, kit, LATE_2020S, SEAT);
};
export const late2020sRoad = late2020s('road');
export const late2020sOval = late2020s('oval');
