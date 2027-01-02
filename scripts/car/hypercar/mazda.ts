import type { Detail, Node, P, Pt } from '../mesh';
import { stroke } from '../class1/views';
import { Body, type BodySpec } from '../lmp900/body';
import { fin } from '../lmp1/chassis';
import { disc, hump, mirrors, pipes } from '../lmp900/parts';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The early Mazda Hypercar, after Sean Bull's number 55: the RX-Vision as a Le Mans prototype. Two wings that run out in a sharp
 * prow each, with the maker's five-cornered grille set back between them over a bright wing, a thin slit of a lamp under each
 * prow's edge, one high shoulder from the front wheel to the rear one over a deeply scooped flank, a painted fin, black notched
 * end plates and two round lamps on each side of the tail.
 */
const SPEC: BodySpec = {
  chassis: CHASSIS,
  lines: {
    side: [[2.36, 0.9], [2.28, 0.945], [2.1, 0.975], [1.9, 0.985], [1.12, 0.985], [1.0, 0.975], [0.7, 0.955], [0.2, 0.95], [-0.5, 0.96], [-1.0, 0.98], [-1.3, 0.985], [-2.05, 0.985], [-2.25, 0.975], [-2.4, 0.955]],
    crestX: [[2.36, 0.8], [2.1, 0.81], [1.9, 0.82], [1.12, 0.82], [0.8, 0.8], [0.2, 0.79], [-0.5, 0.8], [-1.0, 0.82], [-1.3, 0.83], [-2.05, 0.83], [-2.4, 0.82]],
    // One line from prow to tail: it climbs over the front wheel, barely sinks along the door and swells over the rear wheel.
    crestY: [[2.36, 0.455], [2.3, 0.5], [2.18, 0.565], [2.02, 0.645], [1.86, 0.715], [1.68, 0.765], [1.5, 0.782], [1.3, 0.776], [1.12, 0.758], [0.9, 0.735], [0.6, 0.71], [0.2, 0.695], [-0.2, 0.695], [-0.6, 0.71], [-0.95, 0.74], [-1.27, 0.772], [-1.5, 0.79], [-1.75, 0.792], [-2.02, 0.77], [-2.2, 0.735], [-2.4, 0.69]],
    wingX: [[2.36, 0.6], [2.1, 0.615], [1.9, 0.625], [1.12, 0.63], [0.8, 0.645], [0.2, 0.65], [-0.5, 0.65], [-0.9, 0.64], [-1.27, 0.63], [-2.02, 0.63], [-2.4, 0.66]],
    footX: [[2.36, 0.5], [2.1, 0.54], [1.9, 0.56], [1.12, 0.575], [0.8, 0.59], [0.2, 0.6], [-0.5, 0.59], [-0.9, 0.575], [-1.27, 0.55], [-2.02, 0.55], [-2.4, 0.58]],
    valley: [[2.36, 0.3], [2.25, 0.34], [2.1, 0.385], [1.9, 0.43], [1.6, 0.48], [1.3, 0.525], [0.9, 0.565], [0.4, 0.59], [-0.2, 0.6], [-0.8, 0.6], [-1.3, 0.575], [-1.8, 0.52], [-2.4, 0.46]],
    baseX: [[2.36, 0.4], [2.1, 0.43], [1.9, 0.45], [1.5, 0.48], [1.2, 0.51], [0.8, 0.54], [0.3, 0.55], [-0.3, 0.52], [-0.9, 0.42], [-1.5, 0.3], [-2.0, 0.22], [-2.4, 0.18]],
    bodyX: [[2.36, 0.33], [2.1, 0.37], [1.9, 0.39], [1.5, 0.42], [1.2, 0.46], [0.8, 0.5], [0.3, 0.51], [-0.3, 0.46], [-0.9, 0.34], [-1.5, 0.21], [-2.0, 0.13], [-2.4, 0.1]],
    bodyY: [[2.36, 0.325], [2.25, 0.375], [2.1, 0.425], [1.9, 0.475], [1.6, 0.525], [1.35, 0.57], [1.1, 0.625], [0.8, 0.675], [0.3, 0.7], [-0.3, 0.69], [-0.9, 0.66], [-1.5, 0.61], [-2.0, 0.54], [-2.4, 0.48]],
    // The bonnet has a ridge down its middle, which ends at the point of the grille.
    middle: [[2.36, 0.365], [2.25, 0.42], [2.1, 0.475], [1.9, 0.53], [1.65, 0.575], [1.48, 0.605], [1.36, 0.675], [1.22, 0.785], [1.04, 0.885], [0.82, 0.965], [0.55, 1.025], [0.29, 1.05], [0.0, 1.045], [-0.35, 0.99], [-0.75, 0.885], [-1.1, 0.795], [-1.5, 0.705], [-2.0, 0.605], [-2.4, 0.535]],
  },
  at: [2.36, 2.3, 2.2, 2.08, 1.98, 1.9, 1.1, 0.95, 0.75, 0.5, 0.2, -0.15, -0.5, -0.8, -1.02, -1.24, -2.04, -2.15, -2.28, -2.4],
  keep: [2.36, 2.2, 1.9, 1.1, 0.75, 0.2, -0.5, -1.02, -1.24, -2.04, -2.4],
  // Each wing leads as a prow; the grille lies back between them, and the corners fall away.
  sweep: [[0, 0.1], [0.3, 0.125], [0.46, 0.16], [0.6, 0.08], [0.74, 0.0], [0.84, 0.03], [0.93, 0.16], [0.99, 0.3]],
  tailSweep: [[0, 0.03], [0.4, 0.0], [0.8, 0.0], [0.99, 0.06]],
};

export function mazda(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;

  // The windscreen, and a small side window behind a painted pillar.
  const cabin = (p: P) => p[1] > 0.62 && p[0] < 0.56 && p[2] < 1.5 && p[2] > -1.0;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.4], [0.2, 1.36], [0.34, 1.22], [0.415, 1.0], [0.395, 0.78], [0.25, 0.64], [0, 0.61]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.008, shape: [[0.62, 0.74], [0.56, 0.86], [0.38, 0.935], [0.12, 0.93], [-0.02, 0.86], [-0.06, 0.74]], zone: cabin });

  // The face: the maker's grille with five corners, set back between the wings, over a bright wing that runs out to the lamps.
  const face = (p: P) => p[2] > 1.95;
  b.cut({ axis: 2, mat: 'Dark', depth: 0.05, shape: [[0, 0.085], [0.2, 0.09], [0.34, 0.2], [0.31, 0.295], [0, 0.315]], zone: (p) => face(p) && p[0] < 0.42 });
  if (near) m.sticker({ axis: 2, mat: 'Steel', on: ['Paint'], depth: 0.006, shape: [[0.345, 0.185], [0.36, 0.205], [0.33, 0.31], [0.315, 0.3]], zone: face });
  m.sticker({ axis: 2, mat: 'Steel', on: ['Paint'], depth: 0.006, shape: [[0.33, 0.29], [0.6, 0.36], [0.6, 0.378], [0.33, 0.312]], zone: face });
  // A thin slit of a lamp under the edge of each prow, and a round light low in the black corner below it.
  const slit = { axis: 2 as const, zone: face };
  b.cut({ ...slit, mat: 'Dark', depth: 0.02, shape: [[0.58, 0.35], [0.9, 0.39], [0.945, 0.43], [0.9, 0.445], [0.6, 0.4]] });
  m.sticker({ ...slit, on: ['Dark'], mat: 'Headlight', depth: 0.006, shape: [[0.63, 0.377], [0.89, 0.408], [0.915, 0.428], [0.89, 0.432], [0.63, 0.395]] });
  b.cut({ ...slit, mat: 'Dark', depth: 0.04, shape: [[0.5, 0.1], [0.88, 0.1], [0.94, 0.2], [0.9, 0.31], [0.56, 0.27]] });
  if (near) m.sticker({ ...slit, on: ['Dark'], mat: 'Headlight', depth: 0.008, shape: disc(0.8, 0.21, 0.036, 8) });

  if (near) {
    b.louvres([0.68, 0.9], [1.68, 1.3], 4);
    // Two long outlets in the deck, beside the fin.
    b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.2, -1.35], [0.34, -1.3], [0.42, -1.9], [0.22, -1.95]], zone: (p) => p[1] > 0.4 && p[0] < 0.56 });
    for (const [from, to] of [[[0.68, 0.36], [0.74, 0.64]], [[-0.45, 0.36], [-0.5, 0.66]]] as [Pt, Pt][]) m.sticker({ axis: 0, mat: 'Dark', depth: 0.003, shape: stroke(from, to, 0.008), zone: (p) => p[0] > 0.8 });
  }
  // The flank is scooped out deep, in one long bow from behind the front wheel to the rear one.
  b.cut({ axis: 0, mat: 'Dark', wall: 'Paint', depth: 0.12, shape: [[1.06, 0.1], [1.04, 0.3], [0.7, 0.43], [0.1, 0.47], [-0.55, 0.42], [-1.0, 0.27], [-1.2, 0.1]], zone: (p) => p[0] > 0.84 });
  // An upright slot behind the rear wheel.
  if (near) b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.06, shape: [[-2.1, 0.12], [-2.12, 0.5], [-2.22, 0.5], [-2.28, 0.12]], zone: (p) => p[0] > 0.9 });

  // The tail: two round lamps on each side, the outer one larger, with a bright ring.
  for (const [x, r] of [[0.74, 0.07], [0.54, 0.055]]) {
    const ring = (radius: number, z: number): P[] => disc(x, 0.555, radius, near ? 10 : 5).map(([a, y]): P => [a, y, z]);
    const [outer, lamp, back] = [ring(r, -2.39), ring(r * 0.72, -2.392), ring(r, -2.32)];
    outer.forEach((p, k) => m.face('Steel', [p, outer[(k + 1) % outer.length], back[(k + 1) % back.length], back[k]], { from: [x, 0.555, -2.35] }));
    m.face('Steel', [...outer].reverse(), { dir: [0, 0, -1] });
    m.face('Taillight', [...lamp].reverse(), { dir: [0, 0, -1] });
  }

  underside(m, detail, {
    splitter: [[0, 2.4], [0.45, 2.43], [0.78, 2.45], [0.93, 2.36], [0.99, 2.12]],
    // The plate has a notch in its front edge, so it is two pieces.
    plates: [
      [[-2.3, 1.11], [-2.45, 1.11], [-2.45, 0.8], [-2.16, 0.8], [-2.2, 0.93]],
      [[-2.1, 0.8], [-2.45, 0.8], [-2.45, 0.44], [-2.24, 0.5], [-2.06, 0.66]],
    ],
    plateMat: 'Paint2',
    wall: [[-2.05, 0.06], [-2.41, 0.07], [-2.41, 0.33], [-2.05, 0.33]],
  });

  // The box in the middle of the tail that carries the badge.
  m.hexa('Trim', [[0, 0.15, -2.33], [0.1, 0.15, -2.33], [0.1, 0.3, -2.33], [0, 0.3, -2.33], [0, 0.15, -2.44], [0.09, 0.15, -2.44], [0.09, 0.3, -2.44], [0, 0.3, -2.44]]);

  const whole = m.mirrored();
  hump(whole, detail, [
    { z: 0.5, x: 0, foot: 0.125, shoulder: 0.105, base: 0.99, top: 1.12 },
    { z: 0.3, x: 0, foot: 0.125, shoulder: 0.1, base: 1.0, top: 1.13 },
    { z: -0.1, x: 0, foot: 0.11, shoulder: 0.07, base: 0.98, top: 1.135 },
    { z: -0.5, x: 0, foot: 0.07, shoulder: 0.03, base: 0.9, top: 1.135 },
    { z: -0.85, x: 0, foot: 0.03, shoulder: 0.012, base: 0.82, top: 1.135 },
  ]);
  // The fin is painted, and its end leans back to the wing.
  fin(whole, detail, [[-0.7, 0.86, 1.135], [-1.3, 0.72, 1.135], [-1.78, 0.6, 1.13], [-1.95, 0.58, 1.02], [-2.1, 0.55, 0.9], [-2.16, 0.55, 0.86]], 'Paint', 0.013);
  pipes(whole, detail, [[0.1, 0.4, -2.39], [-0.1, 0.4, -2.39]], 0.055);
  if (near) mirrors(whole, [0.8, 0.88, 1.0], [0.78, 0.74, 1.04]);
  return assemble(whole, detail);
}
