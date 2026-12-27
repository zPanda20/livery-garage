import type { Detail, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from '../lmp900/body';
import { disc } from '../lmp900/parts';
import { assemble, CHASSIS, fin, underside } from './chassis';

/**
 * The Nissan GT-R LM Nismo of 2015, the one with its engine in front: a very long bonnet over one wide black mouth, lamps that
 * climb outwards, a cabin far back with a pointed black band, flat flanks that dip beside the door, and a long tail that lies
 * low between two tall black corners.
 */
const SPEC: BodySpec = {
  chassis: CHASSIS,
  lines: {
    side: [[2.14, 0.945], [1.95, 0.965], [1.8, 0.97], [1.0, 0.97], [0.3, 0.955], [-0.5, 0.955], [-1.1, 0.97], [-1.9, 0.97], [-2.24, 0.96]],
    crestX: [[2.14, 0.8], [1.8, 0.83], [1.0, 0.84], [0.5, 0.82], [0.1, 0.8], [-0.6, 0.79], [-1.1, 0.83], [-2.24, 0.85]],
    crestY: [[2.14, 0.45], [2.09, 0.545], [2.0, 0.63], [1.88, 0.695], [1.75, 0.74], [1.6, 0.768], [1.42, 0.778], [1.15, 0.768], [0.85, 0.745], [0.6, 0.722], [0.46, 0.703], [0.32, 0.665], [0.16, 0.59], [-0.05, 0.545], [-0.5, 0.54], [-0.75, 0.57], [-0.92, 0.65], [-1.08, 0.735], [-1.25, 0.772], [-1.5, 0.78], [-1.8, 0.758], [-2.24, 0.715]],
    wingX: [[2.14, 0.6], [1.8, 0.62], [1.45, 0.638], [0.9, 0.64], [0.6, 0.66], [0.3, 0.66], [-0.6, 0.66], [-1.1, 0.638], [-1.85, 0.645], [-2.24, 0.8]],
    footX: [[2.14, 0.54], [1.8, 0.535], [1.45, 0.53], [0.9, 0.54], [0.5, 0.56], [0.0, 0.58], [-0.7, 0.57], [-1.1, 0.575], [-1.85, 0.6], [-2.24, 0.76]],
    valley: [[2.14, 0.345], [2.08, 0.4], [1.95, 0.445], [1.6, 0.475], [1.2, 0.505], [0.8, 0.535], [0.5, 0.545], [0.2, 0.52], [-0.1, 0.505], [-0.7, 0.505], [-1.1, 0.535], [-1.6, 0.545], [-2.24, 0.505]],
    baseX: [[2.14, 0.5], [1.5, 0.48], [1.0, 0.48], [0.6, 0.485], [0.2, 0.49], [-0.4, 0.485], [-0.9, 0.48], [-1.3, 0.47], [-1.8, 0.52], [-2.24, 0.66]],
    bodyX: [[2.14, 0.42], [1.5, 0.41], [1.0, 0.41], [0.55, 0.425], [0.2, 0.432], [-0.3, 0.42], [-0.7, 0.365], [-1.1, 0.27], [-1.6, 0.2], [-2.24, 0.3]],
    bodyY: [[2.14, 0.347], [2.09, 0.402], [1.98, 0.452], [1.8, 0.493], [1.6, 0.52], [1.2, 0.555], [0.8, 0.592], [0.56, 0.62], [0.4, 0.68], [0.2, 0.745], [0.0, 0.785], [-0.3, 0.795], [-0.7, 0.775], [-1.1, 0.73], [-1.5, 0.665], [-1.9, 0.595], [-2.24, 0.548]],
    middle: [[2.14, 0.352], [2.09, 0.415], [1.98, 0.472], [1.8, 0.518], [1.6, 0.548], [1.2, 0.585], [0.8, 0.63], [0.57, 0.66], [0.42, 0.765], [0.25, 0.885], [0.1, 0.96], [-0.1, 1.008], [-0.35, 1.022], [-0.6, 1.005], [-0.85, 0.955], [-1.1, 0.878], [-1.4, 0.78], [-1.8, 0.67], [-2.24, 0.585]],
  },
  at: [2.14, 2.115, 2.07, 1.99, 1.88, 0.85, 0.58, 0.46, 0.3, 0.1, -0.12, -0.4, -0.65, -0.9, -1.92, -2.24],
  keep: [2.14, 2.07, 1.9, 0.58, 0.32, 0.1, -0.2, -0.65, -1.0, -2.24],
  sweep: [[0, 0], [0.5, 0.005], [0.7, 0.02], [0.82, 0.05], [0.95, 0.13]],
};

export function nissanGtrLm(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;

  // One mouth from lamp to lamp, deep and black, with rounded upper corners.
  const face = { axis: 2 as const, zone: (p: P) => p[2] > 1.85 };
  b.cut({ ...face, mat: 'Dark', wall: 'Dark', depth: 0.22, shape: [[0, 0.07], [0.545, 0.07], [0.545, 0.15], [0.49, 0.225], [0.41, 0.285], [0.31, 0.318], [0, 0.325]] });

  // The lamps: a black cover full of small lights that climbs outwards round the corner, with a line of light under it that ends in a tail.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.75 && p[0] > 0.5 };
  b.cut({ ...lamp, mat: 'Dark', depth: 0.01, shape: [[0.578, 0.41], [0.6, 0.4], [0.915, 0.525], [0.955, 0.6], [0.925, 0.69], [0.895, 0.69], [0.76, 0.6], [0.6, 0.52]] });
  if (near) {
    // Three rows, each starting a little further out than the one below.
    for (const [x0, y0, x1, y1, n] of [[0.618, 0.44, 0.905, 0.552, 6], [0.635, 0.487, 0.92, 0.6, 6], [0.77, 0.576, 0.915, 0.652, 3]])
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1);
        m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.004, shape: disc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0.0135, 4) });
      }
  } else m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.004, shape: [[0.62, 0.45], [0.9, 0.56], [0.9, 0.63], [0.63, 0.5]] });
  const line: Pt[][] = [[[0.597, 0.398], [0.915, 0.522], [0.915, 0.535], [0.592, 0.412]], [[0.597, 0.398], [0.592, 0.412], [0.578, 0.404], [0.558, 0.29], [0.571, 0.288]]];
  line.push([[0.915, 0.522], [0.958, 0.6], [0.945, 0.603], [0.905, 0.531]], [[0.958, 0.6], [0.93, 0.692], [0.917, 0.69], [0.945, 0.603]]);
  if (near) for (const shape of line) m.sticker({ ...lamp, on: ['Paint', 'Dark'], mat: 'Headlight', depth: 0.006, shape });

  // Glass all round: the windscreen, the door's window, and the black band that runs back to a point.
  const cabin = (p: P) => p[1] > 0.53 && p[0] < 0.52 && p[2] < 0.7 && p[2] > -1.4;
  // The windscreen's top edge stays level round the roof, so it is cut in three pieces that touch.
  const screen: Pt[][] = [[[0, 0.555], [0.2, 0.545], [0.2, 0.212], [0, 0.235]], [[0.2, 0.545], [0.28, 0.52], [0.28, 0.162], [0.2, 0.212]], [[0.28, 0.52], [0.35, 0.49], [0.43, 0.4], [0.47, 0.2], [0.36, 0.05], [0.28, 0.162]]];
  for (const shape of screen) b.cut({ axis: 1, mat: 'Glass', shape, zone: cabin });
  const side = { axis: 0 as const, zone: (p: P) => cabin(p) && p[0] > 0.12 };
  b.cut({ ...side, mat: 'Glass', depth: 0.008, shape: [[0.42, 0.64], [0.3, 0.88], [-0.55, 0.885], [-0.62, 0.56], [0.16, 0.56]] });
  b.cut({ ...side, mat: 'Dark', wall: 'Dark', depth: 0.008, shape: [[-0.55, 0.885], [-0.62, 0.56], [-0.665, 0.56], [-0.78, 0.68], [-0.78, 0.876]] });
  b.cut({ ...side, mat: 'Dark', wall: 'Dark', depth: 0.008, shape: [[-0.78, 0.876], [-0.78, 0.68], [-1.27, 0.79], [-1.0, 0.856]] });
  if (near) {
    m.sticker({ ...side, on: ['Glass'], mat: 'Dark', depth: 0.004, shape: [[0.16, 0.55], [0.13, 0.88], [0.05, 0.88], [0.08, 0.55]] });
    for (const [mat, r, d] of [['Steel', 0.05, 0.005], ['Trim', 0.032, 0.008]] as const) m.sticker({ ...side, on: ['Dark'], mat, depth: d, shape: disc(-0.8, 0.772, r, 10) });
  }

  // The bonnet: two sunken panels behind the nose, and a silver heat shield with a pipe's opening on each side of the windscreen.
  const bonnet = { axis: 1 as const, zone: (p: P) => p[1] > 0.4 && p[1] < 0.66 && p[0] < 0.55 };
  if (near) {
    m.inlay({ ...bonnet, mat: 'Paint', wall: 'Paint', depth: 0.022, shape: [[0.2, 1.82], [0.43, 1.82], [0.43, 1.42], [0.2, 1.42]] });
    m.sticker({ ...bonnet, mat: 'Dark', depth: 0.004, shape: [[0.2, 1.82], [0.43, 1.82], [0.43, 1.79], [0.2, 1.79]] });
  }
  m.sticker({ ...bonnet, mat: 'Steel', depth: 0.004, shape: [[0.22, 1.02], [0.42, 1.0], [0.46, 0.76], [0.3, 0.76], [0.24, 0.86]] });
  if (near) {
    const y = b.height(0.4, 0.74);
    m.hexa('Steel', [[0.31, y - 0.03, 0.95], [0.43, y - 0.03, 0.95], [0.43, y - 0.018, 0.95], [0.31, y - 0.013, 0.95], [0.33, y - 0.02, 0.73], [0.47, y - 0.02, 0.73], [0.45, y + 0.034, 0.73], [0.36, y + 0.034, 0.73]]);
    m.face('Dark', [[0.352, y + 0.004, 0.727], [0.458, y + 0.004, 0.727], [0.443, y + 0.028, 0.727], [0.367, y + 0.028, 0.727]], { dir: [0, 0, -1] });
  }

  // The open tops over the wheels, and the vent at the end of each front wing, on the flank and inside.
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.03, shape: [[0.655, 1.6], [0.875, 1.6], [0.9, 1.36], [0.67, 1.3]], zone: (p) => p[1] > 0.69 && p[2] > 1.2 });
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.03, shape: [[0.665, -1.22], [0.82, -1.27], [0.86, -1.5], [0.86, -1.86], [0.67, -1.86]], zone: (p) => p[1] > 0.69 && p[2] < -1.1 });
  b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.03, shape: [[0.52, 0.68], [0.34, 0.68], [0.18, 0.585], [0.44, 0.585]], zone: (p) => p[0] > 0.8 });
  if (near) m.sticker({ axis: 0, from: -1, mat: 'Dark', depth: 0.004, shape: [[0.72, 0.6], [0.7, 0.69], [0.47, 0.66], [0.4, 0.59]], zone: (p) => p[0] > 0.5 });

  // The tail: a black strip down each corner, upright vanes beside it, and two red rings low down.
  m.sticker({ axis: 0, mat: 'Trim', depth: 0.004, shape: [[-2.2, 0.68], [-2.24, 0.68], [-2.24, 0.08], [-2.2, 0.08]], zone: (p) => p[0] > 0.9 });
  if (near) {
    m.face('Dark', [[0.79, 0.26, -2.155], [0.957, 0.26, -2.155], [0.957, 0.665, -2.155], [0.79, 0.665, -2.155]], { dir: [0, 0, -1] });
    m.plate('Trim', [[0.955, 0.08, -2.2], [0.955, 0.08, -2.3], [0.955, 0.3, -2.285], [0.955, 0.67, -2.245], [0.955, 0.67, -2.2]], [-0.014, 0, 0]);
    for (const x of [0.9, 0.85, 0.8]) m.plate('Trim', [[x, 0.26, -2.16], [x, 0.26, -2.27], [x, 0.55, -2.235], [x, 0.55, -2.16]], [-0.01, 0, 0]);
    m.plate('Trim', [[0.66, 0.1, -2.28], [0.957, 0.08, -2.28], [0.957, 0.3, -2.28], [0.66, 0.27, -2.28]], [0, 0, -0.014]);
    for (const [x, y, r] of [[0.874, 0.17, 0.062], [0.735, 0.185, 0.048]]) {
      const ring = (q: number, z: number): P[] => disc(x, y, q, 12).map(([a, c]): P => [a, c, z]);
      m.face('Taillight', ring(r, -2.297), { dir: [0, 0, -1] });
      m.face('Dark', ring(r * 0.7, -2.3), { dir: [0, 0, -1] });
    }
  } else {
    m.face('Trim', [[0, 0.1, -2.245], [0.957, 0.08, -2.245], [0.957, 0.32, -2.245], [0, 0.32, -2.245]], { dir: [0, 0, -1] });
    m.face('Taillight', [[0.69, 0.13, -2.25], [0.93, 0.13, -2.25], [0.93, 0.23, -2.25], [0.69, 0.23, -2.25]], { dir: [0, 0, -1] });
  }

  underside(m, detail, {
    // The splitter is one wide plate with its corners far forward.
    splitter: [[0, 2.285], [0.4, 2.29], [0.7, 2.325], [0.972, 2.325], [0.972, 1.9]],
    plate: [[-1.95, 1.08], [-2.325, 1.08], [-2.325, 0.725], [-2.12, 0.705], [-2.08, 0.8], [-1.95, 0.88]],
  });
  if (near) {
    // Its turned-down corner, and the mirror on the inside of the front wing.
    m.plate('Trim', [[0.962, 0.03, 2.325], [0.962, 0.085, 2.3], [0.962, 0.085, 1.95], [0.962, 0.05, 1.95]], [0.012, 0, 0]);
    const x = 0.61;
    const pod = (z: number, w: number, foot: number, top: number): P[] => [[x - w, foot + 0.012, z], [x + w, foot, z], [x + w * 0.8, top, z], [x - w * 0.8, top, z]];
    m.hexa('Paint', [...pod(1.29, 0.04, 0.77, 0.787), ...pod(1.21, 0.092, 0.75, 0.818)]);
    m.hexa('Paint', [...pod(1.21, 0.092, 0.75, 0.818), ...pod(1.13, 0.085, 0.754, 0.82)]);
    m.face('Glass', pod(1.127, 0.072, 0.763, 0.811), { dir: [0, 0, -1] });
    m.hexa('Trim', [[0.64, 0.72, 1.25], [0.67, 0.72, 1.25], [0.66, 0.785, 1.23], [0.63, 0.785, 1.23], [0.64, 0.72, 1.17], [0.67, 0.72, 1.17], [0.66, 0.785, 1.17], [0.63, 0.785, 1.17]]);
  }

  const whole = m.mirrored();
  // The black snout in the middle of the mouth: it slopes from the lip down to an inlet, with a silver V round the badge.
  const [back, tip]: P[][] = [[[0.155, 0.31, 2.09], [-0.155, 0.31, 2.09]], [[0.108, 0.155, 2.262], [-0.108, 0.155, 2.262]]];
  whole.hexa('Trim', [[0.14, 0.07, 2.02], [-0.14, 0.07, 2.02], back[1], back[0], [0.1, 0.07, 2.25], [-0.1, 0.07, 2.25], tip[1], tip[0]]);
  whole.face('Dark', [[0.085, 0.076, 2.257], [-0.085, 0.076, 2.257], [-0.092, 0.138, 2.267], [0.092, 0.138, 2.267]], { dir: [0, 0, 1] });
  if (near) {
    const on = (x: number, t: number): P => [x, 0.314 - 0.155 * t, 2.093 + 0.172 * t];
    for (const s of [1, -1]) whole.face('Steel', [on(s * 0.138, 0.1), on(s * 0.122, 0.1), on(s * 0.072, 0.86), on(s * 0.098, 0.96)], { dir: [0, 1, 1] });
    whole.face('Steel', [on(0.098, 0.96), on(-0.098, 0.96), on(-0.072, 0.86), on(0.072, 0.86)], { dir: [0, 1, 1] });
  }
  if (near) for (const y of [0.13, 0.19, 0.25]) for (const s of [1, -1]) whole.face('Trim', [[s * 0.14, y, 1.98], [s * (0.6 - y * 0.55), y, 1.98], [s * (0.6 - y * 0.55), y + 0.014, 1.98], [s * 0.14, y + 0.014, 1.98]], { dir: [0, 0, 1] });

  // The tall fin from the roof to the wing.
  fin(whole, detail, [[-0.1, 0.96, 1.04], [-0.115, 0.96, 1.075], [-0.15, 0.96, 1.09], [-1.0, 0.85, 1.094], [-1.7, 0.6, 1.096]]);
  fin(whole, detail, [[-1.7, 0.86, 1.096], [-1.96, 0.93, 1.094], [-2.03, 0.945, 1.094]]);
  if (near) {
    const on = (x: number, z: number, up: number): P => [x, b.height(x, z) + up, z];
    whole.hexa('Trim', [on(-0.012, 0.59, 0), on(-0.012, 0.59, 0.016), on(0.012, 0.59, 0.016), on(0.012, 0.59, 0), on(-0.006, 0.24, 0), on(-0.006, 0.24, 0.014), on(0.006, 0.24, 0.014), on(0.006, 0.24, 0)]);
  }
  return assemble(whole, detail, 'dark');
}
