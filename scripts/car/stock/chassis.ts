import { WHEEL_AT, WHEEL_PX, wheelPaint } from '../../../src/stockWheel';
import { Mesh, mix, type Detail, type Mat, type Node, type P } from '../mesh';
import { word } from './letters';

/**
 * What every Stock Car shares: everything but the face, the lamps and the badges. The size is that of a NASCAR Cup car of about
 * 2003 (the fourth generation), but lower (Luke): 5.13 m long, 1.9 m wide, 1.21 m high and 2.75 m between the axles.
 */
export const SIZE = { nose: 2.6, tail: -2.55, half: 0.96, height: 1.22 };
export const FRONT = { z: 1.5, x: 0.79, radius: 0.355, halfWidth: 0.145, arch: 0.376 };
export const REAR = { z: -1.25, x: 0.79, radius: 0.355, halfWidth: 0.145, arch: 0.376 };

/** The rim's outside edge, where the paint of the livery's wheel picture ends. */
const RIM = 0.212;

/** The steel wheel of a stock car with its outside towards +X: a wide lip, a flat disc with eight holes, five nuts, a fat tyre with yellow letters. The same on every car and at every corner. */
function wheel(detail: Detail): Mesh {
  const m = new Mesh();
  const near = detail === 'near';
  const n = near ? 20 : 8;
  const { radius: R, halfWidth: w } = FRONT;
  const at = (x: number, r: number, a: number): P => [x, r * Math.cos(a), r * Math.sin(a)];
  const rings: [x: number, r: number, mat: Mat][] = near
    ? [[-w, 0.2, 'Tyre'], [-w, R - 0.025, 'Tyre'], [-w + 0.022, R, 'Tyre'], [w - 0.022, R, 'Tyre'], [w, R - 0.025, 'Tyre'], [w, RIM + 0.012, 'Tyre'], [w - 0.012, RIM, 'Wheel'], [w - 0.014, 0.188, 'Wheel'], [w - 0.075, 0.172, 'Wheel'], [w - 0.055, 0.06, 'Wheel']]
    : [[-w, R, 'Tyre'], [w, R, 'Tyre'], [w, RIM, 'Wheel'], [w - 0.05, 0.06, 'Wheel']];
  for (let i = 1; i < rings.length; i++) {
    const [[x0, r0, mat], [x1, r1]] = [rings[i - 1], rings[i]];
    for (let k = 0; k < n; k++) {
      const [a, b] = [(2 * Math.PI * k) / n, (2 * Math.PI * (k + 1)) / n];
      const quad = [at(x0, r0, a), at(x1, r1, a), at(x1, r1, b), at(x0, r0, b)];
      const mid = mix(quad[0], quad[2], 0.5);
      m.face(mat, quad, mat === 'Wheel' ? { dir: [1, -mid[1] * 2, -mid[2] * 2] } : i === rings.findIndex(([, , q]) => q === 'Wheel') ? { dir: [1, 0, 0] } : { from: [0, 0, 0] });
    }
  }
  const disc = (mat: Mat, x: number, [cy, cz]: [number, number], r: number, sides: number) =>
    m.face(mat, Array.from({ length: sides }, (_, k): P => [x, cy + r * Math.cos((2 * Math.PI * k) / sides), cz + r * Math.sin((2 * Math.PI * k) / sides)]), { dir: [1, 0, 0] });
  if (!near) {
    disc('Dark', w - 0.05, [0, 0], 0.06, 6);
    return m;
  }
  const hub = w - 0.055;
  m.face('Dark', Array.from({ length: 10 }, (_, k) => at(hub, 0.06, (2 * Math.PI * k) / 10)), { dir: [1, 0, 0] });
  disc('Steel', hub + 0.022, [0, 0], 0.026, 6);
  for (let k = 0; k < 5; k++) disc('Steel', hub + 0.004, [0.046 * Math.cos((2 * Math.PI * k) / 5), 0.046 * Math.sin((2 * Math.PI * k) / 5)], 0.009, 4);
  // The holes lie on the dished disc, which falls back towards the rim.
  const depth = (r: number) => w - 0.055 - (0.02 * (r - 0.06)) / 0.112 + 0.003;
  for (let k = 0; k < 8; k++) {
    const a = (2 * Math.PI * (k + 0.5)) / 8;
    m.face('Dark', ([[0.1, -0.13], [0.1, 0.13], [0.128, 0.19], [0.15, 0.13], [0.15, -0.13], [0.128, -0.19]] as const).map(([r, t]) => at(depth(r), r, a + t)), { dir: [1, 0, 0] });
  }
  // The maker's words bend round the tyre, the first over the top and the second along the foot. Seen from outside, the rear (-Z) is right.
  for (const [text, middle] of [['GOODYEAR', 1], ['EAGLE', -1]] as const)
    for (const shape of word(text, 0.062, 1.05)) {
      const r = 0.283;
      m.face('Lettering', shape.map(([u, v]): P => {
        const [radius, turn] = [r + v * middle, (u / r) * middle];
        return [w + 0.003, middle * radius * Math.cos(turn), -middle * radius * Math.sin(turn)];
      }), { dir: [1, 0, 0] });
    }
  return m;
}

/** The finished car: the whole body, and four times the same wheel. */
export function assemble(body: Mesh, detail: Detail): Node[] {
  const m = wheel(detail);
  const corner = (name: string, side: 1 | -1, { x, radius, z }: typeof FRONT): Node => ({ name, mesh: m, at: [side * x, radius, z], ...(side === -1 && { turned: true }), paintAt: wheelPaint });
  return [{ name: 'Body', mesh: body }, corner('Wheel_FL', 1, FRONT), corner('Wheel_FR', -1, FRONT), corner('Wheel_RL', 1, REAR), corner('Wheel_RR', -1, REAR)];
}
export { RIM, WHEEL_AT, WHEEL_PX };
