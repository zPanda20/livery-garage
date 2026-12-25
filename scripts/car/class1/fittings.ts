import type { Mesh, P, Pt } from '../mesh';
import { side, stroke } from './views';

/** The small things every full car has: shut lines, mirrors, air in and out along the side, a wiper and an aerial. */
export interface Fittings {
  door: { front: number; rear: number; low: number; high: number };
  /** Where the mirrors stand (z). */
  mirror: number;
  /** The opening behind the front wheel, and the one in front of the rear wheel: [z, y], seen from the left. */
  outlet?: Pt[];
  intake?: Pt[];
  /** A pair of round pipes in the tail. */
  exhaust?: { x: number; y: number; z: number };
  /** An air scoop on the roof. */
  scoop?: boolean;
}

/** The parts of a car's skin that the fittings stand on. */
interface On {
  m: Mesh;
  spec: { screen: { foot: P[] }; roof: [z: number, x: number, y: number, middle: number][] };
}

export function fittings({ m, spec }: On, { door, mirror, outlet, intake, exhaust, scoop }: Fittings) {
  const low = (p: P) => p[1] < 0.8;
  if (outlet) m.inlay({ ...side, mat: 'Dark', depth: 0.03, shape: outlet, zone: low });
  if (intake) m.inlay({ ...side, mat: 'Dark', depth: 0.05, shape: intake, zone: low });

  const { front, rear, low: y0, high: y1 } = door;
  for (const [a, b] of [[[front, y0], [front, y1]], [[rear, y0], [rear, y1]], [[front, y0], [rear, y0]]] as [Pt, Pt][]) m.sticker({ ...side, mat: 'Dark', depth: 0.003, shape: stroke(a, b, 0.009), zone: low });
  m.sticker({ ...side, mat: 'Trim', depth: 0.006, shape: [[rear + 0.18, y1 - 0.05], [rear + 0.05, y1 - 0.05], [rear + 0.05, y1 - 0.025], [rear + 0.18, y1 - 0.025]], zone: low });

  // Mirrors: a thin arm out of the door's top edge, a small pod at the end.
  const y = 0.9;
  m.hexa('Trim', [[0.68, 0.79, mirror], [0.68, 0.805, mirror], [0.68, 0.805, mirror - 0.05], [0.68, 0.79, mirror - 0.05], [0.84, y - 0.03, mirror], [0.84, y - 0.015, mirror], [0.84, y - 0.015, mirror - 0.05], [0.84, y - 0.03, mirror - 0.05]]);
  const pod = (x: number, h: number, z0: number, z1: number): P[] => [[x, y - h, z1], [x, y + h, z1], [x, y + h * 0.7, z0], [x, y - h * 0.7, z0]];
  m.hexa('Paint2', [...pod(0.79, 0.04, mirror + 0.08, mirror - 0.05), ...pod(0.935, 0.032, mirror + 0.04, mirror - 0.05)]);
  m.face('Dark', [[0.8, y - 0.032, mirror - 0.053], [0.927, y - 0.025, mirror - 0.053], [0.927, y + 0.025, mirror - 0.053], [0.8, y + 0.032, mirror - 0.053]], { dir: [0, 0, -1] });

  // One flick low on each front corner. The rest of the corner stays smooth, for logos.
  m.hexa('Trim', [[0.86, 0.27, 2.12], [0.86, 0.282, 2.12], [0.92, 0.332, 1.9], [0.92, 0.32, 1.9], [0.945, 0.27, 2.06], [0.945, 0.282, 2.06], [0.972, 0.337, 1.9], [0.972, 0.325, 1.9]]);

  // The wiper follows the middle of the windscreen.
  const [foot, [zr, , , yr]] = [spec.screen.foot[0], spec.roof[0]];
  const on = (t: number, up: number): P => [0, foot[1] + (yr - foot[1]) * t + up, foot[2] + (zr - foot[2]) * t + up * 0.4];
  const w = (p: P): P => [0.011, p[1], p[2]];
  const [a, b, c, d] = [on(0.06, 0.002), on(0.06, 0.016), on(0.62, 0.002), on(0.62, 0.016)];
  m.hexa('Trim', [a, w(a), w(b), b, c, w(c), w(d), d]);
  const [z, , , mid] = spec.roof[1];
  if (scoop) {
    m.hexa('Paint2', [[0, mid - 0.015, z + 0.2], [0.11, mid - 0.02, z + 0.2], [0.1, mid + 0.016, z + 0.17], [0, mid + 0.018, z + 0.17], [0, mid - 0.03, z - 0.12], [0.07, mid - 0.03, z - 0.12], [0.06, mid - 0.012, z - 0.12], [0, mid - 0.012, z - 0.12]]);
    m.face('Dark', [[0, mid - 0.008, z + 0.197], [0.095, mid - 0.012, z + 0.197], [0.088, mid + 0.012, z + 0.178], [0, mid + 0.014, z + 0.178]], { dir: [0, 0, 1] });
  }

  if (!exhaust) return;
  const ring = (r: number, k: number, dz: number): P => [exhaust.x + r * Math.cos((k * Math.PI) / 4), exhaust.y + r * Math.sin((k * Math.PI) / 4), exhaust.z + dz];
  for (let k = 0; k < 8; k++) {
    m.face('Steel', [ring(0.05, k, 0.08), ring(0.05, k + 1, 0.08), ring(0.05, k + 1, 0), ring(0.05, k, 0)], { from: [exhaust.x, exhaust.y, exhaust.z + 0.04] });
    m.face('Steel', [ring(0.038, k, 0), ring(0.05, k, 0), ring(0.05, k + 1, 0), ring(0.038, k + 1, 0)], { dir: [0, 0, -1] });
    m.tri('Dark', [exhaust.x, exhaust.y, exhaust.z + 0.015], ring(0.039, k, 0.015), ring(0.039, k + 1, 0.015), { dir: [0, 0, -1] });
  }
}
