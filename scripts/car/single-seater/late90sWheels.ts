import { Mesh, mix, type Detail, type Mat, type Node, type P, type Pt } from '../mesh';

export const FRONT = { z: 1.27, x: 0.735, radius: 0.33, halfWidth: 0.165 };
export const REAR = { z: -1.73, x: 0.715, radius: 0.33, halfWidth: 0.185 };

/** Where the grooves lie, as parts of half the tread: from 1998 on the tyres had four. */
const GROOVES = [-0.6, -0.2, 0.2, 0.6];

/** A small rim deep inside a tall tyre, in one with its nut and ten thin spokes. Open cars show the inside of their wheels too. */
function wheel(detail: Detail, { radius: R, halfWidth: w }: typeof FRONT): Mesh {
  const m = new Mesh();
  const near = detail === 'near';
  const n = near ? 20 : 8;
  const at = (x: number, r: number, k: number, of = n): P => [x, r * Math.cos((2 * Math.PI * k) / of), r * Math.sin((2 * Math.PI * k) / of)];
  const ring = (mat: Mat, [x0, r0]: Pt, [x1, r1]: Pt, facing: 'out' | 'in' | P, of = n) => {
    for (let k = 0; k < of; k++) {
      const quad = [at(x0, r0, k, of), at(x0, r0, k + 1, of), at(x1, r1, k + 1, of), at(x1, r1, k, of)];
      const [, y, z] = mix(quad[0], quad[2], 0.5);
      m.face(mat, quad, { dir: facing === 'out' ? [0, y, z] : facing === 'in' ? [0, -y, -z] : facing });
    }
  };
  const side: P = [1, 0, 0];
  const inside: P = [-1, 0, 0];
  if (!near) {
    ring('Tyre', [-w, R], [w, R], 'out');
    ring('Tyre', [w, R], [w, 0.185], side);
    m.face('Rim', Array.from({ length: n }, (_, k) => at(w, 0.185, k)), { dir: side });
    m.face('Tyre', Array.from({ length: n }, (_, k) => at(-w, R, k)), { dir: inside });
    return m;
  }
  ring('Tyre', [-w + 0.03, R], [w - 0.03, R], 'out');
  for (const s of [1, -1]) {
    const facing = s > 0 ? side : inside;
    ring('Tyre', [s * (w - 0.03), R], [s * (w - 0.006), R - 0.024], facing);
    ring('Tyre', [s * (w - 0.006), R - 0.024], [s * w, 0.255], facing);
    ring('Tyre', [s * w, 0.255], [s * (w - 0.012), 0.19], facing);
    ring('Steel', [s * (w - 0.012), 0.19], [s * (w - 0.014), 0.174], facing);
  }
  ring('Rim', [w - 0.014, 0.174], [0.045, 0.162], 'in');
  m.face('Dark', Array.from({ length: n }, (_, k) => at(0.045, 0.162, k)), { dir: side });
  m.face('Dark', Array.from({ length: n }, (_, k) => at(-w + 0.03, 0.176, k)), { dir: inside });
  for (let s = 0; s < 10; s++) {
    const turn = (s * n) / 10;
    m.face('Steel', [at(0.085, 0.05, turn - 0.55), at(0.085, 0.05, turn + 0.55), at(w - 0.03, 0.17, turn + 0.17), at(w - 0.03, 0.17, turn - 0.17)], { dir: side });
  }
  ring('Rim', [0.05, 0.056], [0.1, 0.046], 'out', 8);
  m.face('Rim', Array.from({ length: 8 }, (_, k) => at(0.1, 0.046, k, 8)), { dir: side });
  m.face('Accent', Array.from({ length: 8 }, (_, k) => at(0.106, 0.024, k, 8)), { dir: side });
  for (const g of GROOVES) ring('Dark', [(w - 0.03) * g - 0.011, R + 0.0015], [(w - 0.03) * g + 0.011, R + 0.0015], 'out');
  return m;
}

export function wheels(detail: Detail): Node[] {
  const [front, rear] = [FRONT, REAR].map((a) => wheel(detail, a));
  return [
    { name: 'Wheel_FL', mesh: front, at: [FRONT.x, FRONT.radius, FRONT.z] },
    { name: 'Wheel_FR', mesh: front, at: [-FRONT.x, FRONT.radius, FRONT.z], turned: true },
    { name: 'Wheel_RL', mesh: rear, at: [REAR.x, REAR.radius, REAR.z] },
    { name: 'Wheel_RR', mesh: rear, at: [-REAR.x, REAR.radius, REAR.z], turned: true },
  ];
}
