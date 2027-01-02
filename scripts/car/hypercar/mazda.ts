import type { Detail, Node, P, Pt } from '../mesh';
import { stroke } from '../class1/views';
import { Body, type BodySpec } from '../lmp900/body';
import { fin } from '../lmp1/chassis';
import { disc, hump, mirrors, pipes } from '../lmp900/parts';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The early Mazda Hypercar: the RT24-P, Mazda's DPi, moved on one generation, with the tall fin of Sean Bull's number 55. A nose
 * that stands free between two black channels, with the maker's five-cornered grille in its tip and a bright wing that flies
 * from the grille across each channel to the lamp. Square front wings that end in an open gap, low sidepods whose shoulder
 * climbs in one straight line to tall square rear wings, and Mazda's lights at both ends: a ring with a blade that points inwards.
 */
const GAP = 0.94;
const SPEC: BodySpec = {
  chassis: CHASSIS,
  lines: {
    // The front wing stops behind its wheel; the sidepod starts further in and widens in one line to the rear wing.
    side: [[2.36, 0.93], [2.2, 0.975], [2.0, 0.985], [1.0, 0.985], [GAP, 0.8], [0.5, 0.84], [-0.3, 0.93], [-0.95, 0.985], [-2.4, 0.985]],
    crestX: [[2.36, 0.82], [2.0, 0.85], [1.0, 0.85], [GAP, 0.7], [0.5, 0.74], [-0.3, 0.82], [-0.95, 0.86], [-2.4, 0.87]],
    crestY: [[2.36, 0.5], [2.28, 0.58], [2.18, 0.65], [2.06, 0.71], [1.9, 0.765], [1.7, 0.8], [1.5, 0.808], [1.2, 0.795], [1.0, 0.78], [GAP, 0.5], [0.5, 0.562], [0.0, 0.632], [-0.5, 0.702], [-0.95, 0.765], [-1.3, 0.81], [-1.64, 0.828], [-2.0, 0.82], [-2.4, 0.795]],
    wingX: [[2.36, 0.635], [1.0, 0.635], [GAP, 0.6], [0.5, 0.61], [-0.95, 0.635], [-2.4, 0.64]],
    footX: [[2.36, 0.61], [1.0, 0.62], [GAP, 0.58], [0.5, 0.59], [-0.95, 0.62], [-2.0, 0.62], [-2.4, 0.615]],
    // A black channel on either side of the nose, which climbs behind the grille to the deck between nose and wing.
    valley: [[2.36, 0.13], [1.96, 0.14], [1.9, 0.36], [1.5, 0.44], [1.0, 0.47], [GAP, 0.4], [0.0, 0.42], [-0.95, 0.5], [-1.3, 0.56], [-2.0, 0.52], [-2.4, 0.46]],
    baseX: [[2.36, 0.3], [1.9, 0.36], [1.5, 0.43], [1.1, 0.52], [0.6, 0.56], [0.0, 0.55], [-0.6, 0.46], [-1.2, 0.32], [-1.8, 0.22], [-2.4, 0.18]],
    bodyX: [[2.36, 0.25], [1.9, 0.31], [1.5, 0.38], [1.1, 0.47], [0.6, 0.51], [0.0, 0.5], [-0.6, 0.39], [-1.2, 0.24], [-1.8, 0.14], [-2.4, 0.1]],
    bodyY: [[2.36, 0.375], [1.9, 0.47], [1.5, 0.55], [1.3, 0.6], [1.1, 0.66], [0.8, 0.7], [0.3, 0.71], [-0.3, 0.7], [-0.95, 0.67], [-1.5, 0.62], [-2.0, 0.56], [-2.4, 0.5]],
    // The nose is flat with a low ridge, and climbs in a straight line from the grille to the windscreen.
    middle: [[2.36, 0.4], [1.9, 0.5], [1.5, 0.585], [1.38, 0.615], [1.22, 0.76], [1.04, 0.88], [0.82, 0.965], [0.55, 1.025], [0.29, 1.05], [0.0, 1.045], [-0.35, 0.99], [-0.75, 0.885], [-1.1, 0.795], [-1.5, 0.705], [-2.0, 0.605], [-2.4, 0.535]],
  },
  at: [2.36, 2.28, 2.18, 2.06, 1.96, 1.9, 1.06, 1.0, GAP, 0.5, 0.0, -0.5, -0.95, -1.2, -2.1, -2.25, -2.4],
  keep: [2.36, 2.18, 1.96, 1.9, 1.0, GAP, 0.0, -0.95, -2.1, -2.4],
  // The nose leads, the channels beside it lie back, and the corners of the wings are cut away.
  sweep: [[0, 0], [0.26, 0.03], [0.34, 0.16], [0.58, 0.16], [0.64, 0.1], [0.8, 0.1], [0.9, 0.17], [0.99, 0.34]],
  tailSweep: [[0, 0.05], [0.5, 0.03], [0.64, 0], [0.99, 0]],
  round: 0.025,
  mat: (part, z) => (part === 'valley' && z > 1.9 ? 'Dark' : (part === 'side' || part === 'wing') && z < 1.0 && z > GAP ? 'Dark' : undefined),
};

export function mazda(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;

  // The windscreen, and a side window that runs out in a point behind a painted pillar.
  const cabin = (p: P) => p[1] > 0.62 && p[0] < 0.56 && p[2] < 1.5 && p[2] > -1.0;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.4], [0.2, 1.36], [0.34, 1.22], [0.415, 1.0], [0.395, 0.78], [0.25, 0.64], [0, 0.61]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.008, shape: [[0.66, 0.74], [0.56, 0.87], [0.36, 0.94], [0.1, 0.925], [-0.3, 0.76]], zone: cabin });

  // The face: the maker's grille with five corners fills the tip of the nose.
  const tip = (p: P) => p[2] > 2.2 && p[0] < 0.32;
  b.cut({ axis: 2, mat: 'Dark', depth: 0.05, shape: [[0, 0.1], [0.15, 0.108], [0.235, 0.215], [0.2, 0.315], [0, 0.34]], zone: tip });
  // The bright wing: it frames the grille below, and flies from its corner across the black channel to the point of the lamp.
  if (near) m.sticker({ axis: 2, mat: 'Steel', depth: 0.006, shape: [[0.15, 0.09], [0.168, 0.095], [0.258, 0.215], [0.24, 0.222]], zone: tip });
  m.plate('Steel', [[0.238, 0.205, 2.345], [0.255, 0.23, 2.335], [0.66, 0.392, 2.215], [0.66, 0.372, 2.225]], [0, 0, -0.03]);
  // The lamp: a dark blade that starts in a point at the channel and opens towards the corner. In it Mazda's light: a ring at
  // the outside, and a thin blade of light that runs in from it to the bright wing.
  const front = { axis: 2 as const, zone: (p: P) => p[2] > 1.85 && p[0] > 0.62 };
  b.cut({ ...front, mat: 'Dark', depth: 0.014, shape: [[0.66, 0.365], [0.9, 0.385], [0.965, 0.46], [0.955, 0.555], [0.88, 0.575], [0.76, 0.5]] });
  const lit = { ...front, on: ['Dark'] as const, mat: 'Headlight' as const };
  m.sticker({ ...lit, on: ['Dark'], depth: 0.006, shape: [[0.67, 0.378], [0.82, 0.4], [0.82, 0.418], [0.67, 0.39]] });
  m.sticker({ ...lit, on: ['Dark'], depth: 0.006, shape: disc(0.875, 0.468, 0.06, near ? 12 : 6) });
  m.sticker({ ...front, on: ['Headlight'], mat: 'Dark', depth: 0.003, shape: disc(0.875, 0.468, 0.044, near ? 12 : 6) });
  // A black duct low in each corner, with two little wings outside it.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.68, 0.1], [0.9, 0.1], [0.945, 0.2], [0.9, 0.31], [0.68, 0.29]] });
  if (near) for (const y of [0.17, 0.3]) m.plate('Trim', [[0.86, y, 2.3], [0.985, y + 0.02, 2.14], [0.995, y + 0.06, 1.93], [0.93, y + 0.03, 2.02]], [0, 0.012, 0]);

  // The top of each front wing is open over the wheel, with slats in it.
  b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.7, 1.74], [0.93, 1.7], [0.93, 1.3], [0.7, 1.3]], zone: (p) => p[1] > 0.6 && p[2] > 1.1 });
  if (near) for (const z of [1.62, 1.51, 1.4]) m.plate('Paint', [[0.7, 0.765, z], [0.93, 0.765, z], [0.93, 0.795, z - 0.06], [0.7, 0.795, z - 0.06]], [0, 0.01, 0]);
  // The same, smaller, over each rear wheel.
  if (near) b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.72, -1.42], [0.93, -1.42], [0.93, -1.82], [0.72, -1.82]], zone: (p) => p[1] > 0.6 && p[2] < -1.2 });
  if (near) for (const z of [-1.5, -1.63]) m.plate('Paint', [[0.72, 0.79, z], [0.93, 0.79, z], [0.93, 0.815, z - 0.06], [0.72, 0.815, z - 0.06]], [0, 0.01, 0]);

  // Behind the front wheel the car is open. Two blades lean in the gap, and the flank below the sidepod is cut away in a wedge.
  b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.16, shape: [[GAP - 0.01, 0.085], [GAP - 0.01, 0.36], [0.2, 0.31], [-0.95, 0.085]], zone: (p) => p[0] > 0.7 && p[2] < GAP && p[2] > -1.0 });
  for (const [z, x] of near ? [[0.98, 0.975], [0.8, 0.93]] : [[0.98, 0.975]]) m.plate('Paint', [[x, 0.08, z + 0.02], [x, 0.08, z - 0.12], [x, 0.44, z - 0.02], [x, 0.47, z + 0.06]], [0.013, 0, 0]);
  // A black slash in the sidepod, on the line of the blades, and the mouth under the hook of the rear wing.
  b.cut({ axis: 0, mat: 'Dark', depth: 0.04, shape: [[-0.55, 0.37], [-0.62, 0.62], [-0.78, 0.66], [-0.92, 0.4]], zone: (p) => p[0] > 0.8 });
  if (near) {
    for (const [from, to] of [[[0.5, 0.33], [0.42, 0.55]], [[-1.12, 0.1], [-1.16, 0.74]]] as [Pt, Pt][]) m.sticker({ axis: 0, mat: 'Dark', depth: 0.003, shape: stroke(from, to, 0.008), zone: (p) => p[0] > 0.8 });
    // Slats in the deck beside the engine, and a long outlet beside the fin.
    b.louvres([0.36, 0.6], [-1.0, -1.5], 5);
    b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.2, -1.62], [0.38, -1.6], [0.44, -2.1], [0.22, -2.14]], zone: (p) => p[1] > 0.4 && p[0] < 0.6 });
    // An upright slot behind the rear wheel.
    b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.06, shape: [[-2.1, 0.12], [-2.12, 0.42], [-2.22, 0.42], [-2.28, 0.12]], zone: (p) => p[0] > 0.9 });
  }

  // The tail: each rear wing ends in a black panel with the maker's light, a ring with a bar that runs in towards the middle.
  const back = -2.404;
  const flat = (pts: Pt[], z: number): P[] => pts.map(([x, y]): P => [x, y, z]);
  m.face('Dark', flat([[0.975, 0.44], [0.64, 0.44], [0.64, 0.745], [0.975, 0.745]], back), { dir: [0, 0, -1] });
  const [cx, cy, n] = [0.83, 0.595, near ? 12 : 6];
  const [outer, inner, dot] = [disc(cx, cy, 0.105, n), disc(cx, cy, 0.072, n), disc(cx, cy, 0.034, near ? 8 : 4)];
  for (let k = 0; k < n; k++) m.face('Taillight', flat([outer[k], inner[k], inner[(k + 1) % n], outer[(k + 1) % n]], back - 0.012), { dir: [0, 0, -1] });
  if (near) for (let k = 0; k < n; k++) m.face('Trim', [...flat([outer[(k + 1) % n], outer[k]], back - 0.012), ...flat([outer[k], outer[(k + 1) % n]], back)], { from: [cx, cy, back] });
  if (near) m.face('Taillight', flat([...dot].reverse(), back - 0.012), { dir: [0, 0, -1] });
  m.plate('Taillight', flat([[0.73, 0.583], [0.3, 0.583], [0.3, 0.607], [0.73, 0.607]], back - 0.014), [0, 0, 0.03]);

  underside(m, detail, {
    splitter: [[0, 2.45], [0.3, 2.44], [0.4, 2.36], [0.8, 2.36], [0.95, 2.26], [0.99, 2.02]],
    // The plate is cut in a Z: its top leans back, its foot stands on the rear wing.
    plates: [
      [[-2.2, 1.11], [-2.45, 1.11], [-2.45, 0.86], [-2.12, 0.86]],
      [[-2.12, 0.86], [-2.45, 0.86], [-2.45, 0.6], [-2.3, 0.6], [-2.02, 0.79]],
    ],
    plateMat: 'Paint2',
    wall: [[-2.05, 0.06], [-2.41, 0.07], [-2.41, 0.33], [-2.05, 0.33]],
  });

  // The box in the middle of the tail that carries the badge.
  m.hexa('Trim', [[0, 0.15, -2.33], [0.1, 0.15, -2.33], [0.1, 0.3, -2.33], [0, 0.3, -2.33], [0, 0.15, -2.44], [0.09, 0.15, -2.44], [0.09, 0.3, -2.44], [0, 0.3, -2.44]]);

  const whole = m.mirrored();
  hump(whole, detail, [
    { z: 0.5, x: 0, foot: 0.125, shoulder: 0.115, base: 0.99, top: 1.12 },
    { z: 0.3, x: 0, foot: 0.125, shoulder: 0.11, base: 1.0, top: 1.13 },
    { z: -0.1, x: 0, foot: 0.11, shoulder: 0.07, base: 0.98, top: 1.135 },
    { z: -0.5, x: 0, foot: 0.07, shoulder: 0.03, base: 0.9, top: 1.135 },
    { z: -0.85, x: 0, foot: 0.03, shoulder: 0.012, base: 0.82, top: 1.135 },
  ]);
  // The fin is painted. Its top is level and its end is cut on a slant, down to the tail.
  fin(whole, detail, [[-0.7, 0.86, 1.135], [-1.3, 0.72, 1.135], [-1.9, 0.6, 1.135], [-2.12, 0.57, 0.9], [-2.16, 0.56, 0.86]], 'Paint', 0.013);
  pipes(whole, detail, [[0.1, 0.4, -2.39], [-0.1, 0.4, -2.39]], 0.055);
  if (near) mirrors(whole, [0.78, 0.86, 1.02], [0.76, 0.79, 1.06]);
  return assemble(whole, detail);
}
