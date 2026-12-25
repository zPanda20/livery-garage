import { Mesh, mix, type Detail, type Mat, type Node, type P } from '../mesh';

/**
 * What every Class 1 car shares: the size and the wheels here, the arches, the black floor and the wing in `shell.ts`. The size is a GT500 car's: 4.725 m long without the wing and 5.01 m with it,
 * 1.95 m wide, 1.15 m high, 2.75 m between the axles. The body in between is each make's own.
 */
export const SIZE = { nose: 2.505, tail: -2.22, wing: -2.505, half: 0.975, height: 1.15 };
export const FRONT = { z: 1.5, x: 0.81, radius: 0.34, halfWidth: 0.15, arch: 0.364 };
export const REAR = { z: -1.25, x: 0.805, radius: 0.355, halfWidth: 0.155, arch: 0.378 };
/** The underside of the body, and of the splitter and skirts below it. */
export const FLOOR = 0.1;


/** A wheel with its outside towards +X: a deep dish, thin spokes (ten on a Class 1 car) and a centre lock. */
export function wheel(detail: Detail, { radius: R, halfWidth: w }: { radius: number; halfWidth: number }, spokes = 10): Mesh {
  const m = new Mesh();
  const near = detail === 'near';
  const n = near ? 20 : 8;
  const at = (x: number, r: number, k: number): P => [x, r * Math.cos((2 * Math.PI * k) / n), r * Math.sin((2 * Math.PI * k) / n)];
  /** Rings from the inside of the tyre, over the tread, to the hub: [x, radius, material up to the next]. */
  const rings: [number, number, Mat][] = near
    ? [[-w, 0.2, 'Tyre'], [-w, R - 0.022, 'Tyre'], [-w + 0.018, R, 'Tyre'], [w - 0.018, R, 'Tyre'], [w, R - 0.022, 'Tyre'], [w - 0.006, 0.25, 'Rim'], [w - 0.014, 0.23, 'Dark'], [0.02, 0.215, 'Dark'], [0.02, 0, 'Dark']]
    : [[-w, R, 'Tyre'], [w, R, 'Tyre'], [w, 0.24, 'Rim'], [w, 0, 'Rim']];
  for (let i = 1; i < rings.length; i++) {
    const [[x0, r0, mat], [x1, r1]] = [rings[i - 1], rings[i]];
    for (let k = 0; k < n; k++) {
      const quad = [at(x0, r0, k), at(x1, r1, k), at(x1, r1, k + 1), at(x0, r0, k + 1)];
      const mid = mix(quad[0], quad[2], 0.5);
      m.face(mat, quad, near && i === 7 ? { dir: [0, -mid[1], -mid[2]] } : i >= rings.length - 1 ? { dir: [1, 0, 0] } : { from: [0, 0, 0] });
    }
  }
  if (!near) return m;
  for (let s = 0; s < spokes; s++) {
    const a = (2 * Math.PI * s) / spokes;
    const p = (x: number, r: number, turn: number): P => [x, r * Math.cos(a + turn), r * Math.sin(a + turn)];
    const [i0, i1, o0, o1] = [p(0.075, 0.055, -0.22), p(0.075, 0.055, 0.22), p(w - 0.016, 0.228, -0.05), p(w - 0.016, 0.228, 0.05)];
    m.face('Rim', [i0, o0, o1, i1], { dir: [1, 0, 0] });
    const middle = mix(mix(i0, i1, 0.5), mix(o0, o1, 0.5), 0.5);
    const behind = (q: P): P => [q[0] - 0.024, q[1], q[2]];
    for (const [q, r] of [[i0, o0], [i1, o1]]) m.face('Rim', [q, r, behind(r), behind(q)], { from: middle });
  }
  for (let k = 0; k < 8; k++) {
    const c = (x: number, r: number, j: number): P => [x, r * Math.cos((j * Math.PI) / 4), r * Math.sin((j * Math.PI) / 4)];
    m.face('Rim', [c(0.06, 0.066, k), c(0.06, 0.066, k + 1), c(0.095, 0.05, k + 1), c(0.095, 0.05, k)], { from: [0, 0, 0] });
    m.tri('Rim', [0.095, 0, 0], c(0.095, 0.05, k), c(0.095, 0.05, k + 1), { dir: [1, 0, 0] });
    m.tri('Accent', [0.105, 0, 0], c(0.099, 0.028, k), c(0.099, 0.028, k + 1), { dir: [1, 0, 0] });
  }
  return m;
}

/** The finished car: both halves of the body, and the four wheels in their shared places. */
export function assemble(half: Mesh, detail: Detail): Node[] {
  const [front, rear] = [wheel(detail, FRONT), wheel(detail, REAR)];
  return [
    { name: 'Body', mesh: half.mirrored() },
    { name: 'Wheel_FL', mesh: front, at: [FRONT.x, FRONT.radius, FRONT.z] },
    { name: 'Wheel_FR', mesh: front, at: [-FRONT.x, FRONT.radius, FRONT.z], turned: true },
    { name: 'Wheel_RL', mesh: rear, at: [REAR.x, REAR.radius, REAR.z] },
    { name: 'Wheel_RR', mesh: rear, at: [-REAR.x, REAR.radius, REAR.z], turned: true },
  ];
}
