import { mix, type Detail, type Mesh, type Node, type P, type Pt } from '../mesh';
import { Body, type BodySpec } from './body';
import { assemble, driver, underside } from './chassis';
import { cockpit, disc, hump, mirrors, pipes, screen, tube } from './parts';

/**
 * The Nissan R391 of 1999: a shovel of a nose as wide as the car, with a broad spine that ends in a small mouth, lamps that climb outwards like blades,
 * one big painted hoop across the whole cockpit, and deep ducts between the front wheels and the doors.
 */
const SPEC: BodySpec = {
  round: 0.055,
  lines: {
    side: [[2.27, 0.965], [1.95, 0.975], [1.72, 0.985], [1.0, 0.985], [0.6, 0.97], [-0.7, 0.97], [-1.0, 0.985], [-1.75, 0.985], [-2.27, 0.95]],
    crestX: [[2.27, 0.84], [1.95, 0.8], [1.0, 0.82], [0.6, 0.9], [0.1, 0.88], [-0.6, 0.83], [-1.0, 0.81], [-2.27, 0.8]],
    crestY: [[2.27, 0.135], [2.15, 0.215], [2.0, 0.385], [1.85, 0.56], [1.68, 0.685], [1.5, 0.745], [1.33, 0.755], [1.05, 0.7], [0.8, 0.6], [0.55, 0.53], [0.3, 0.545], [0.1, 0.565], [-0.5, 0.63], [-0.85, 0.72], [-1.15, 0.8], [-1.4, 0.82], [-1.7, 0.785], [-2.0, 0.7], [-2.27, 0.6]],
    wingX: [[2.27, 0.7], [1.95, 0.655], [1.72, 0.616], [1.0, 0.616], [0.7, 0.82], [0.36, 0.87], [0.1, 0.8], [-0.6, 0.67], [-1.0, 0.616], [-1.75, 0.616], [-2.27, 0.66]],
    footX: [[2.27, 0.655], [2.1, 0.61], [1.95, 0.575], [1.7, 0.55], [1.02, 0.555], [0.7, 0.78], [0.36, 0.83], [0.1, 0.72], [-0.6, 0.6], [-1.0, 0.55], [-1.75, 0.555], [-2.27, 0.61]],
    valley: [[2.27, 0.115], [2.05, 0.145], [1.75, 0.215], [1.4, 0.3], [1.05, 0.33], [0.5, 0.33], [0.36, 0.595], [0.1, 0.59], [-0.5, 0.605], [-0.9, 0.62], [-1.3, 0.58], [-1.8, 0.5], [-2.27, 0.47]],
    baseX: [[2.27, 0.24], [1.9, 0.303], [1.5, 0.365], [1.0, 0.409], [0.5, 0.445], [-0.3, 0.463], [-0.9, 0.374], [-1.6, 0.267], [-2.27, 0.214]],
    bodyX: [[2.27, 0.191], [1.9, 0.249], [1.5, 0.307], [1.0, 0.365], [0.5, 0.405], [-0.3, 0.409], [-0.9, 0.294], [-1.6, 0.178], [-2.27, 0.116]],
    bodyY: [[2.27, 0.175], [2.0, 0.27], [1.6, 0.42], [1.2, 0.545], [0.8, 0.635], [0.4, 0.695], [-0.3, 0.72], [-0.8, 0.7], [-1.3, 0.62], [-1.8, 0.525], [-2.27, 0.48]],
    middle: [[2.27, 0.215], [2.1, 0.305], [1.8, 0.43], [1.4, 0.575], [1.0, 0.685], [0.7, 0.75], [0.4, 0.78], [-0.3, 0.8], [-0.8, 0.775], [-1.3, 0.68], [-1.8, 0.555], [-2.27, 0.495]],
  },
  at: [2.27, 2.21, 2.11, 2.0, 1.88, 1.75, 0.98, 0.84, 0.68, 0.5, 0.36, 0.2, 0, -0.3, -0.55, -0.78, -0.93, -1.77, -1.93, -2.1, -2.27],
  keep: [2.27, 2.08, 1.82, 0.84, 0.5, 0.36, -0.2, -0.9, -1.93, -2.27],
  hem: [[2.3, 0.075], [-1.0, 0.075], [-1.72, 0.14], [-2.27, 0.29]],
  sweep: [[0, 0], [0.25, 0], [0.7, 0.03], [0.965, 0.09]],
  mat: (part, z) => (part === 'valley' && z < 0.84 && z > 0.36 ? 'Dark' : undefined),
};

/** The roll hoop: nearly straight up at the sides, flat across the top, and thicker at the feet. [x, y] and how wide the tube is there. */
const HOOP: [x: number, y: number, w: number][] = [[0.445, 0.66, 0.13], [0.401, 0.8, 0.075], [0.378, 0.93, 0.062], [0.334, 1.025, 0.062], [0.24, 1.075, 0.06], [0, 1.088, 0.058]];
function wideHoop(m: Mesh, near: boolean) {
  const half = near ? HOOP : HOOP.filter((_, i) => i !== 1 && i !== 3);
  const line = [...half, ...half.slice(0, -1).reverse().map(([x, y, w]): (typeof HOOP)[number] => [-x, y, w])];
  const at = (x: number, y: number, dz: number): P => [x, y, -0.27 - (y - 0.66) * 0.14 + dz];
  /** The inner edge lies towards a point in the middle of the opening. */
  const rings = line.map(([x, y, w]) => {
    const [dx, dy] = [-x, 0.8 - y];
    const l = Math.hypot(dx, dy);
    const [ix, iy] = y < 0.7 ? [x - Math.sign(x) * w, y] : [x + (dx / l) * w, y + (dy / l) * w];
    return [at(x, y, -0.015), at(x, y, -0.085), at(ix, iy, -0.1), at(ix, iy, 0)];
  });
  for (let i = 1; i < rings.length; i++) {
    const [a, b] = [rings[i - 1], rings[i]];
    const from = mix(mix(a[0], a[2], 0.5), mix(b[0], b[2], 0.5), 0.5);
    for (let k = 0; k < 4; k++) m.face('Paint', [a[k], b[k], b[(k + 1) % 4], a[(k + 1) % 4]], { from });
  }
}

export function nissan(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  const nose = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 };
  // The mouth at the end of the spine.
  b.cut({ ...nose, mat: 'Dark', depth: 0.06, shape: [[0, 0.08], [0.18, 0.08], [0.135, 0.178], [0, 0.186]] });
  // Blades of lamps that climb outwards, with a thin line of light dropping from their inner end: those of the GT-R LM of 2015
  // (Luke's pictures), but with three round lamps behind the cover, as a car of 2000 would have had, instead of its rows of LEDs.
  b.cut({ ...nose, mat: 'Dark', depth: 0.03, shape: [[0.672, 0.3], [0.71, 0.3], [0.935, 0.44], [0.962, 0.6], [0.9, 0.59], [0.672, 0.44]] });
  if (near) m.sticker({ ...nose, mat: 'Dark', depth: 0.004, shape: [[0.672, 0.302], [0.71, 0.302], [0.69, 0.15], [0.674, 0.15]] });
  m.sticker({ ...nose, on: [near ? 'Dark' : 'Paint'], mat: 'Headlight', depth: 0.006, shape: [[0.678, 0.3], [0.696, 0.3], [0.687, 0.165], [0.678, 0.165]] });
  for (const [x, y, r] of [[0.732, 0.392, 0.047], [0.815, 0.452, 0.053], [0.9, 0.517, 0.057]]) {
    if (near) m.sticker({ ...nose, on: ['Dark'], mat: 'Steel', depth: 0.008, shape: disc(x, y, r, 10, 0.8) });
    m.sticker({ ...nose, on: ['Dark'], mat: 'Headlight', depth: 0.016, shape: disc(x, y, r * 0.76, near ? 10 : 4, 0.8) });
  }
  // The flank: a black recess behind the front wheel, and upright slots ahead of the rear one.
  b.flanks({ gap: [[0.99, 0.08], [0.62, 0.08], [0.62, 0.3], [0.9, 0.42], [0.975, 0.42]], lines: [[[0.6, 0.08], [0.6, 0.5]], [[-0.52, 0.08], [-0.52, 0.57]], [[0.6, 0.12], [-0.9, 0.12]]] });
  if (near) for (let i = 0; i < 5; i++) m.sticker({ axis: 0, mat: 'Dark', depth: 0.003, shape: [[-0.6 - i * 0.062, 0.16], [-0.63 - i * 0.062, 0.16], [-0.63 - i * 0.062, 0.43], [-0.6 - i * 0.062, 0.43]], zone: (p) => p[0] > 0.9 });
  // The lip at the foot of the nose turns up towards the wheel.
  if (near) m.plate('Paint', [[0.93, 0.09, 2.2], [0.96, 0.09, 1.76], [0.996, 0.13, 1.76], [0.99, 0.1, 2.12]], [0, 0.014, 0]);

  // At the back each wing ends in a box with one tall red lamp. Between the boxes the deck turns up, and below it the car is open.
  const box = (x: number, y: number): P => [x, y, -2.273];
  m.face('Paint', [box(0.6, 0.29), box(0.947, 0.29), box(0.947, 0.505), box(0.91, 0.54), box(0.82, 0.557), box(0.7, 0.55), box(0.6, 0.52)], { dir: [0, 0, -1] });
  m.face('Paint', [box(0.6, 0.29), box(0.6, 0.52), [0.6, 0.52, -2.19], [0.6, 0.29, -2.19]], { dir: [-1, 0, 0] });
  const rear = { axis: 2 as const, from: -1 as const, zone: (p: P) => p[2] < -2.24 };
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0.67, 0.325], [0.92, 0.325], [0.92, 0.505], [0.67, 0.505]] });
  m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.012, shape: [[0.69, 0.345], [0.9, 0.345], [0.9, 0.485], [0.69, 0.485]] });
  m.hexa('Paint', [[0, 0.46, -2.2], [0.6, 0.44, -2.2], [0.6, 0.44, -2.3], [0, 0.46, -2.3], [0, 0.5, -2.2], [0.6, 0.475, -2.2], [0.6, 0.53, -2.3], [0, 0.55, -2.3]]);
  underside(m, detail, {
    splitter: [[0, 2.325], [0.6, 2.32], [0.95, 2.26], [0.985, 2.15]],
    plate: [[-1.9, 1.07], [-2.325, 1.09], [-2.325, 0.66], [-2.13, 0.62], [-1.98, 0.9]],
    pylon: { x: 0.2, shape: [[-1.85, 0.5], [-2.12, 0.46], [-2.2, 1.0], [-2.02, 0.985]] },
  });

  const whole = m.mirrored();
  // The driver sits on the right.
  const [x, z] = [-0.17, 0];
  const open: Pt[] = [[0.27, 0.46], [0.355, 0.3], [0.375, -0.24], [0.32, -0.29], [-0.32, -0.29], [-0.375, -0.24], [-0.355, 0.3], [-0.27, 0.46]];
  cockpit(whole, detail, open, (p) => p[1] > 0.62 && Math.abs(p[0]) < 0.45);
  wideHoop(whole, near);
  // Behind it a low engine cover, and on the driver's side the foot of the hoop runs back as a fin.
  hump(whole, detail, [
    { z: -0.36, x: 0, foot: 0.356, shoulder: 0.223, base: 0.68, top: 0.86 },
    { z: -0.6, x: 0, foot: 0.32, shoulder: 0.205, base: 0.67, top: 0.87 },
    { z: -0.95, x: 0, foot: 0.258, shoulder: 0.16, base: 0.62, top: 0.815 },
    { z: -1.35, x: 0, foot: 0.196, shoulder: 0.107, base: 0.56, top: 0.71 },
    { z: -1.75, x: 0, foot: 0.151, shoulder: 0.071, base: 0.5, top: 0.585 },
  ]);
  hump(whole, detail, [
    { z: -0.4, x: -0.294, foot: 0.107, shoulder: 0.049, base: 0.68, top: 1.03 },
    ...(near ? [{ z: -0.55, x: -0.285, foot: 0.107, shoulder: 0.045, base: 0.66, top: 0.975 }, { z: -0.8, x: -0.258, foot: 0.098, shoulder: 0.04, base: 0.62, top: 0.865 }] : []),
    { z: -1.05, x: -0.223, foot: 0.08, shoulder: 0.031, base: 0.58, top: 0.74 },
  ]);
  driver(whole, detail, { x, y: 0.865, z });
  if (near) {
    for (const s of [1, -1]) tube(whole, 'Trim', [[s * 0.365, 0.95, -0.32], [s * 0.375, 0.7, 0.2]], [0.02, 0.022], [1, 0, 0], [0, 1, 0]);
    tube(whole, 'Trim', [[0.21, 1.03, -0.37], [-0.02, 0.84, -0.37]], [0.026, 0.026], [0, 1, 0], [0, 0, 1]);
    const at = (px: number, pz: number): P => [px, b.height(px, pz) - 0.01, pz];
    screen(whole, [at(0.375, 0.1), at(0.365, 0.32), at(0.275, 0.48), at(0, 0.5), at(-0.275, 0.48), at(-0.365, 0.32), at(-0.375, 0.1)], 0.045);
    mirrors(whole, [0.56, 0.86, 0.6], [0.4, 0.64, 0.62]);
    pipes(whole, detail, [[0.42, 0.37, -2.24], [-0.42, 0.37, -2.24]]);
  }
  return assemble(whole, detail, 'silver');
}
