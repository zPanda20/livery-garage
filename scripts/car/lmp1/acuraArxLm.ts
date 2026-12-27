import type { Detail, Node, P } from '../mesh';
import { Body, type BodySpec } from '../lmp900/body';
import { disc, hump, mirrors, tube } from '../lmp900/parts';
import { assemble, CHASSIS, fin, underside } from './chassis';

/**
 * The Acura ARX-LM: a car that never was. The face is that of the ARX-05 of 2018 (the badge over a dark mask with
 * five corners, lamps that climb outwards, two dive planes on each corner), on the fuller body
 * of an LMP1 car of about 2013: a nose that stands free between two ducts, round lamps, full flanks, square haunches.
 */
const NOSE = 2.22;
const DUCT = 1.87;
const SPEC: BodySpec = {
  chassis: CHASSIS,
  round: 0.04,
  lines: {
    side: [[NOSE, 0.93], [2.0, 0.955], [1.8, 0.968], [1.0, 0.97], [0.7, 0.955], [0.64, 0.945], [0.58, 0.8], [0.3, 0.845], [-0.1, 0.91], [-0.5, 0.95], [-1.1, 0.97], [-1.9, 0.97], [-2.25, 0.955]],
    crestX: [[NOSE, 0.8], [1.45, 0.815], [0.64, 0.82], [0.58, 0.72], [0.0, 0.77], [-0.6, 0.83], [-1.1, 0.84], [-2.25, 0.86]],
    crestY: [[NOSE, 0.4], [2.13, 0.53], [2.02, 0.63], [1.88, 0.71], [1.7, 0.765], [1.45, 0.79], [1.25, 0.777], [1.0, 0.745], [0.8, 0.705], [0.64, 0.665], [0.57, 0.6], [0.2, 0.605], [-0.3, 0.625], [-0.52, 0.665], [-0.75, 0.755], [-0.98, 0.8], [-1.3, 0.815], [-1.6, 0.81], [-1.9, 0.77], [-2.25, 0.675]],
    wingX: [[NOSE, 0.655], [1.8, 0.64], [1.45, 0.64], [1.0, 0.64], [0.6, 0.61], [0.1, 0.59], [-0.4, 0.62], [-0.8, 0.645], [-1.1, 0.645], [-1.9, 0.68], [-2.25, 0.71]],
    footX: [[NOSE, 0.61], [1.8, 0.575], [1.45, 0.55], [1.0, 0.55], [0.5, 0.55], [0.0, 0.555], [-0.6, 0.55], [-1.1, 0.52], [-1.7, 0.5], [-2.25, 0.55]],
    valley: [[NOSE, 0.08], [DUCT, 0.085], [DUCT - 0.03, 0.4], [1.6, 0.43], [1.25, 0.465], [0.9, 0.5], [0.5, 0.54], [0.0, 0.565], [-0.6, 0.57], [-1.0, 0.54], [-1.5, 0.46], [-1.9, 0.395], [-2.25, 0.355]],
    baseX: [[NOSE, 0.3], [2.05, 0.335], [DUCT, 0.355], [1.6, 0.37], [1.25, 0.385], [0.9, 0.43], [0.5, 0.475], [0.1, 0.475], [-0.4, 0.42], [-1.0, 0.3], [-1.6, 0.21], [-2.25, 0.14]],
    bodyX: [[NOSE, 0.235], [2.05, 0.27], [DUCT, 0.28], [1.6, 0.285], [1.25, 0.31], [0.9, 0.375], [0.5, 0.435], [0.1, 0.43], [-0.4, 0.36], [-1.0, 0.22], [-1.6, 0.12], [-2.25, 0.06]],
    bodyY: [[NOSE, 0.235], [2.14, 0.31], [2.03, 0.365], [DUCT, 0.425], [1.6, 0.51], [1.25, 0.58], [0.95, 0.63], [0.5, 0.69], [0.0, 0.7], [-0.5, 0.68], [-1.1, 0.6], [-1.6, 0.5], [-2.25, 0.38]],
    middle: [[NOSE, 0.27], [2.14, 0.348], [2.03, 0.4], [DUCT, 0.453], [1.6, 0.54], [1.25, 0.61], [1.13, 0.64], [1.02, 0.695], [0.85, 0.81], [0.67, 0.91], [0.48, 0.975], [0.27, 1.0], [0.02, 0.993], [-0.32, 0.935], [-0.75, 0.825], [-1.15, 0.7], [-1.6, 0.55], [-2.25, 0.4]],
  },
  at: [NOSE, 2.18, 2.12, 2.04, 1.95, DUCT, DUCT - 0.03, 1.02, 0.9, 0.78, 0.64, 0.58, 0.42, 0.24, 0.06, -0.12, -0.3, -0.45, -0.6, -0.75, -0.9, -1.03, -1.125, -1.93, -2.09, -2.25],
  keep: [NOSE, 2.04, DUCT, DUCT - 0.03, 1.02, 0.8, 0.64, 0.58, -0.3, -0.75, -1.93, -2.25],
  sweep: [[0, 0], [0.12, 0.01], [0.24, 0.055], [0.3, 0.1], [0.6, 0.09], [0.8, 0.12], [0.93, 0.26]],
  tailSweep: [[0, 0], [0.55, 0], [0.95, 0.05]],
  // Beside the nose the floor of the ducts is black, and so are their mouths and the end of the front wing.
  mat: (part, z) => (part === 'valley' && z > DUCT - 0.03 ? (z > DUCT ? 'Trim' : 'Dark') : part === 'side' && z < 0.64 && z > 0.58 ? 'Dark' : undefined),
};

export function acuraArxLm(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  // The nose stands free between two ducts. In its face is a mask with five corners, as on Acura's cars, with a blade across it.
  b.cut({ axis: 2, mat: 'Dark', depth: 0.1, shape: [[0, 0.09], [0.13, 0.09], [0.215, 0.165], [0.185, 0.235], [0, 0.25]], zone: (p) => p[2] > 1.95 });
  if (near) {
    m.plate('Trim', [[0, 0.165, 2.205], [0.2, 0.165, 2.15], [0.2, 0.165, 2.1], [0, 0.165, 2.14]], [0, 0.012, 0]);
    // A black wing on each side holds the nose to the fender.
    m.plate('Trim', [[0.29, 0.2, 2.1], [0.625, 0.235, 2.08], [0.625, 0.25, 1.98], [0.29, 0.225, 1.98]], [0, 0.014, 0]);
  }

  // The lamps: a dark leaf that climbs outwards, with a large round light over a small one, and a short line of light along its brow.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.5 && p[0] > 0.6 };
  b.cut({ ...lamp, mat: 'Dark', depth: 0.012, shape: [[0.668, 0.42], [0.765, 0.385], [0.9, 0.45], [0.932, 0.59], [0.905, 0.7], [0.835, 0.68], [0.7, 0.51]] });
  for (const [x, y, r] of [[0.838, 0.563, 0.047], [0.764, 0.457, 0.035]] as const) {
    if (near) m.sticker({ ...lamp, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: disc(x, y, r + 0.012, 10) });
    m.sticker({ ...lamp, on: ['Dark', 'Steel'], mat: 'Headlight', depth: 0.008, shape: disc(x, y, r, near ? 10 : 5) });
  }
  if (near) m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.006, shape: [[0.896, 0.47], [0.922, 0.59], [0.899, 0.688], [0.882, 0.684], [0.904, 0.592]] });
  // Two dive planes on each corner, close to the bodywork, with tips that turn up.
  for (const [y, z] of [[0.15, 0], [0.275, -0.03]]) {
    const plane: P[] = [[0.7, y, 2.235 + z], [0.9, y + 0.008, 2.17 + z], [0.973, y + 0.085, 1.9 + z], [0.87, y + 0.06, 1.95 + z]];
    if (near) {
      m.plate('Paint2', plane, [0, 0.013, 0]);
      m.plate('Paint2', [[0.9, y + 0.01, 2.17 + z], [0.96, y + 0.055, 2.13 + z], [0.973, y + 0.12, 1.92 + z], [0.955, y + 0.07, 1.95 + z]], [0, 0.012, 0]);
    } else m.face('Paint2', plane, { dir: [0, 1, 0] });
  }

  // The windscreen, with black pillars, and a side window that runs to a point.
  const cabin = (p: P) => p[1] > 0.61 && p[0] < 0.49 && p[2] < 1.15 && p[2] > -0.62;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.075], [0.2, 1.05], [0.33, 0.93], [0.375, 0.76], [0.34, 0.58], [0.2, 0.5], [0, 0.48]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.008, shape: [[0.7, 0.715], [0.56, 0.835], [0.36, 0.905], [0.1, 0.9], [-0.03, 0.725]], zone: (p) => cabin(p) && p[0] > 0.2 });
  m.sticker({ axis: 0, on: ['Paint'], mat: 'Dark', depth: 0.009, shape: [[-0.055, 0.725], [0.07, 0.895], [-0.17, 0.85], [-0.45, 0.735]], zone: (p) => cabin(p) && p[0] > 0.15 });

  // Open tops over the front wheels, slats over the rear ones.
  const above = (p: P) => p[1] > 0.6;
  if (near) b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.67, 1.52], [0.87, 1.48], [0.88, 1.2], [0.67, 1.26]], zone: above });
  b.louvres([0.69, 0.91], [-1.4, -1.74], 5);

  // The flank: the front wing ends in a slanted black opening, and a long leaf of an inlet lies ahead of the rear wheel.
  b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.1, shape: [[0.58, 0.085], [0.58, 0.5], [0.44, 0.47], [0.2, 0.085]], zone: (p) => p[0] > 0.72 && p[2] < 0.6 });
  b.cut({ axis: 0, mat: 'Dark', wall: 'Trim', depth: 0.06, shape: [[-0.3, 0.27], [-0.5, 0.42], [-0.98, 0.5], [-1.04, 0.44], [-0.98, 0.33], [-0.7, 0.25]], zone: (p) => p[0] > 0.8 && p[2] < -0.2 });

  // The back: each wing ends in a black corner with two leaning strips of light, like the two legs of the badge.
  const z = -2.235;
  if (near) m.plate('Trim', [[0.61, 0.28, z], [0.925, 0.28, z], [0.935, 0.52, z], [0.845, 0.58, z], [0.71, 0.57, z], [0.62, 0.44, z]], [0, 0, 0.03]);
  else m.face('Trim', [[0.61, 0.28, z], [0.925, 0.28, z], [0.935, 0.52, z], [0.845, 0.58, z], [0.71, 0.57, z], [0.62, 0.44, z]], { dir: [0, 0, -1] });
  for (const s of [1, -1]) m.face('Taillight', [[0.09, 0.32], [0.053, 0.32], [0.012, 0.54], [0.032, 0.54]].map(([x, y]): P => [0.785 + s * x, y, z - 0.004]), { dir: [0, 0, -1] });
  // The deck ends over the gearbox.
  m.hexa('Trim', [[0, 0.2, -2.2], [0.13, 0.2, -2.2], [0.13, 0.33, -2.2], [0, 0.33, -2.2], [0, 0.2, -2.31], [0.11, 0.2, -2.31], [0.11, 0.32, -2.31], [0, 0.32, -2.31]]);
  if (near) for (const [r, mat, d] of [[0.042, 'Steel', 0.004], [0.028, 'Dark', 0.007]] as const) m.sticker({ axis: 1, mat, depth: d, shape: disc(0.25, -1.45, r, 9), zone: (p) => p[0] < 0.48 && p[1] < 0.7 });

  underside(m, detail, {
    splitter: [[0, 2.325], [0.3, 2.315], [0.75, 2.26], [0.93, 2.19], [0.97, 2.05]],
    plate: [[-1.97, 1.06], [-2.31, 1.075], [-2.325, 0.62], [-2.2, 0.56], [-1.99, 0.7]],
    plateMat: 'Paint',
    wall: [[-1.94, 0.06], [-2.3, 0.07], [-2.3, 0.3], [-1.94, 0.3]],
  });

  const whole = m.mirrored();
  // A scoop on the roof, and a tall fin.
  hump(whole, detail, [
    { z: 0.42, x: 0, foot: 0.115, shoulder: 0.1, base: 0.955, top: 1.088 },
    { z: 0.28, x: 0, foot: 0.115, shoulder: 0.095, base: 0.97, top: 1.094 },
    { z: 0.0, x: 0, foot: 0.1, shoulder: 0.065, base: 0.955, top: 1.094 },
    { z: -0.4, x: 0, foot: 0.05, shoulder: 0.018, base: 0.88, top: 1.09 },
  ]);
  fin(whole, detail, [[-0.25, 0.9, 1.092], [-0.9, 0.72, 1.09], [-1.5, 0.54, 1.088], [-1.86, 0.45, 1.085], [-1.945, 0.45, 1.05]], 'Paint');
  if (near) {
    mirrors(whole, [0.68, 0.805, 0.9], [0.7, 0.69, 0.92]);
    const on = (at: number, up: number): P => [0.02, b.height(0, at) + up, at];
    whole.hexa('Trim', [on(1.05, 0), on(1.05, 0.014), on(1.025, 0.014), on(1.025, 0), on(0.6, 0), on(0.6, 0.014), on(0.58, 0.014), on(0.58, 0)].map(([x, y, at], i): P => [x + (i % 4 < 2 ? 0 : 0.012), y, at]));
    tube(whole, 'Trim', [[0, 1.08, -0.05], [0, 1.0995, -0.06]], [0.03, 0.05]);
  }
  return assemble(whole, detail, 'silver');
}
