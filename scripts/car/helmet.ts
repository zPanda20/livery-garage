import { type CarSpec, type LiveryLayout } from 'race-manager-3d-engine/render';
import { helmetLayout } from '../../src/helmets';
import { helmet } from './lmp900/chassis';
import { type Detail, Mesh, type Node } from './mesh';

/** The LMP900 driver's helmet by itself, its middle at the origin. For the helmet page, and for a game that wants the helmet alone. */
export function helmetAlone(detail: Detail): Node[] {
  const m = new Mesh();
  helmet(m, detail === 'near', [0, 0, 0]);
  // On a driver the neck closes it from below.
  const rim = m.tris.flatMap(({ p }) => p).filter(([, y, z]) => y < -0.149 + 0.018 * (1 - z / 0.12) + 0.004);
  const ring = [...new Map(rim.map((p) => [p.map((v) => v.toFixed(4)).join(), p])).values()].sort((a, b) => Math.atan2(a[0], a[2]) - Math.atan2(b[0], b[2]));
  ring.forEach((p, i) => m.tri('Dark', [0, -0.12, 0], p, ring[(i + 1) % ring.length], { dir: [0, -1, 0] }));
  return [{ name: 'Helmet', mesh: m }];
}

export const HELMET_SPEC: CarSpec & { layout: LiveryLayout } = { livery: { Helmet: 1 }, plates: [], layout: helmetLayout() };
