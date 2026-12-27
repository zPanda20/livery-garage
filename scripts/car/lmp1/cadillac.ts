import type { Detail, Mesh, P, Pt } from '../mesh';
import type { Body } from '../lmp900/body';

/** What both Cadillacs share: the creased beak of a bonnet with the crest on its point, and blades of light that stand upright. */

/** The beak's edge from the middle outwards: x, how high, how far forward. */
export type Brow = P[];

/** The bonnet from the body to a sharp edge over the mouth, which comes to a point in the middle. `from`: where it leaves the body; `thick`: how deep the edge is; `far`: which points of the edge the far car keeps. */
export function beak(b: Body, brow: Brow, { from, wall, thick, inner, crown = 0.5, far }: { from: number; wall: number; thick: number; inner: number; crown?: number; far: number[] }) {
  const { m, near } = b;
  const rows = (near ? brow : far.map((i) => brow[i])).map(([x, y, z]): P[] => {
    const y0 = b.height(Math.min(x, inner), from) + 0.007;
    return [[x, y0, from], [x, y + (y0 - y) * crown + (z - from) * 0.04, from + (z - from) * 0.55], [x, y, z], [x, y - thick, z - thick * 0.4], [x, y - thick - 0.014, wall]];
  });
  for (let i = 1; i < rows.length; i++) {
    const [p, q] = [rows[i - 1], rows[i]];
    m.face('Paint', [p[0], p[1], q[1], q[0]], { dir: [0, 1, 0.3] });
    m.face('Paint', [p[1], p[2], q[2], q[1]], { dir: [0, 1, 0.3] });
    m.face('Paint', [p[2], p[3], q[3], q[2]], { dir: [0, 0, 1] });
    m.face('Dark', [p[3], p[4], q[4], q[3]], { dir: [0, -1, 0] });
  }
}

/** A blade of red light at the back, standing on [x, y] points from its foot to its top. With `turn` it folds in at the top. */
export function redBlade(m: Mesh, detail: Detail, line: Pt[], z: number, wide: number, turn = false) {
  for (let i = 1; i < line.length; i++) {
    const [[x0, y0], [x1, y1]] = [line[i - 1], line[i]];
    const flat = turn && i === line.length - 1;
    const pts: P[] = flat ? [[x0, y0 - wide, z], [x0, y0, z], [x1, y1, z], [x1, y1 - wide * 0.8, z]] : [[x0 - wide, y0, z], [x0, y0, z], [x1, y1, z], [x1 - wide, y1, z]];
    if (detail === 'near') m.plate('Taillight', pts, [0, 0, 0.03]);
    else m.face('Taillight', pts, { dir: [0, 0, -1] });
  }
}
