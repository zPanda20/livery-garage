import { wheel as plainWheel } from '../class1/chassis';
import type { Detail, Mesh, Node, P } from '../mesh';

export const FRONT = { z: 1.27, x: 0.735, radius: 0.33, halfWidth: 0.165 };
export const REAR = { z: -1.73, x: 0.715, radius: 0.33, halfWidth: 0.185 };

/** The tyres had grooves from 1998 on: four of them, dark rings round the tread. */
function wheel(detail: Detail, axle: typeof FRONT): Mesh {
  const m = plainWheel(detail, axle, 7);
  // On an open car the inside of the wheel can be seen too.
  const [inner, sides] = detail === 'far' ? [axle.radius, 8] : [0.205, 20];
  m.face(detail === 'far' ? 'Tyre' : 'Dark', Array.from({ length: sides }, (_, k): P => [-axle.halfWidth + (detail === 'far' ? 0 : 0.012), inner * Math.cos((2 * Math.PI * k) / sides), inner * Math.sin((2 * Math.PI * k) / sides)]), { dir: [-1, 0, 0] });
  if (detail === 'far') return m;
  const [n, r] = [20, axle.radius + 0.0015];
  const at = (x: number, k: number): P => [x, r * Math.cos((2 * Math.PI * k) / n), r * Math.sin((2 * Math.PI * k) / n)];
  for (const t of [-0.6, -0.2, 0.2, 0.6]) for (let k = 0; k < n; k++) m.face('Dark', [at(axle.halfWidth * t - 0.012, k), at(axle.halfWidth * t + 0.012, k), at(axle.halfWidth * t + 0.012, k + 1), at(axle.halfWidth * t - 0.012, k + 1)], { from: [0, 0, 0] });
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
