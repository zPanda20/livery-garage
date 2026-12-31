/** The R500 championship: out of a golden foot come eight tailpipes, which wrap round each other and open into a cup. The metal is stained blue and violet where it was hottest. An idea of Luke's, after Claude's horn. */
import { type Detail, type Mat, Mesh, type Node, type P } from '../car/mesh';
import { curve, lathe, lettering, pipe } from './shapes';

const [FLOOR, KNOT, TOP] = [0.05, 0.2, 0.9];

export function r500(detail: Detail): Node[] {
  const m = new Mesh();
  const near = detail === 'near';
  const n = near ? 48 : 16;
  // A low round of dark red lacquer with a steel edge.
  lathe(m, 'Steel', [[0, 0], [0.15, 0], [0.152, 0.002], [0.152, 0.011], [0.148, 0.014]], n);
  lathe(m, 'Mahogany', [[0.148, 0.014], [0.143, 0.042], [0.139, FLOOR - 0.002], [0.134, FLOOR], [0, FLOOR]], n);
  // The gold: a short bell that stands on its mouth and narrows to the collar the pipes come out of.
  lathe(m, 'Gold', near ? [[0.118, FLOOR], [0.12, FLOOR + 0.003], [0.119, FLOOR + 0.007], [0.112, FLOOR + 0.009], [0.094, 0.07], [0.077, 0.085], [0.064, 0.105], [0.0565, 0.13], [0.053, 0.155], [0.053, 0.172]] : [[0.12, FLOOR], [0.112, FLOOR + 0.009], [0.077, 0.085], [0.0565, 0.13], [0.053, 0.172]], n);
  lathe(m, 'Gold', [[0.053, 0.172], [0.061, 0.174], [0.063, 0.177], [0.063, 0.188], [0.061, 0.191], [0.054, 0.193]], near ? 32 : 12);
  lathe(m, 'Gold', [[0.054, 0.193], [0.05, KNOT + 0.004], [0, KNOT + 0.006]], near ? 32 : 12);

  const steps = near ? 40 : 11;
  const sides = near ? 10 : 5;
  const colours: [number, Mat][] = [[0.1, 'HotBlue'], [0.2, 'Violet'], [0.31, 'Straw'], [2, 'Silver']];
  const wide = (t: number) => curve([[0, 0.0145], [0.2, 0.0165], [0.45, 0.0225], [0.75, 0.029], [0.93, 0.0325], [1, 0.036]], t);
  for (let k = 0; k < 8; k++) {
    const at = (t: number): P => {
      const a = ((k * 45 + curve([[0, 0], [0.15, 52], [0.35, 128], [0.6, 192], [0.85, 232], [1, 247]], t)) * Math.PI) / 180;
      const r = curve([[0, 0.036], [0.12, 0.0395], [0.26, 0.0465], [0.42, 0.078], [0.6, 0.115], [0.8, 0.134], [1, 0.168]], t);
      return [Math.sin(a) * r, KNOT - 0.01 + (TOP - 0.012 - KNOT) * t, Math.cos(a) * r];
    };
    const path = Array.from({ length: steps + 1 }, (_, i) => at(i / steps));
    pipe(m, (t) => colours.find(([to]) => t < to)![1], path, wide, sides);
    // The open end: a golden lip, and black inside.
    const [end, before] = [path[steps], path[steps - 1]];
    const go = (d: number): P => {
      const l = Math.hypot(end[0] - before[0], end[1] - before[1], end[2] - before[2]);
      return [end[0] + ((end[0] - before[0]) * d) / l, end[1] + ((end[1] - before[1]) * d) / l, end[2] + ((end[2] - before[2]) * d) / l];
    };
    pipe(m, 'Gold', [go(-0.007), go(-0.0065), go(0.0055), go(0.0065)], (t) => (t < 0.1 || t > 0.9 ? 0.0365 : 0.0392), sides);
    pipe(m, 'Gold', [go(-0.012), go(0.0065)], 0.0335, sides, true);
    pipe(m, 'Gunmetal', [go(-0.055), go(-0.012)], 0.031, sides, true);
    // The ring between the lip's outside and inside, and the dark at the bottom.
    const ring = (d: number, r: number) => {
      const o = new Mesh();
      pipe(o, 'Gold', [go(d - 0.0001), go(d + 0.0001)], r, sides);
      return o.tris;
    };
    const [big, small] = [ring(0.0065, 0.0365), ring(0.0065, 0.0335)];
    const dir: P = [end[0] - before[0], end[1] - before[1], end[2] - before[2]];
    big.forEach((t, i) => {
      const u = small[i];
      m.tri('Gold', t.p[0], t.p[1], t.p[2], { dir });
      m.face('Gold', [t.p[0], t.p[1], u.p[1], u.p[0]], { dir });
      m.face('Gold', [t.p[1], t.p[2], u.p[2], u.p[1]], { dir });
    });
    const floor = ring(-0.055, 0.031);
    for (const t of floor) m.tri('Dark', t.p[0], t.p[1], go(-0.055), { dir }), m.tri('Dark', t.p[1], t.p[2], go(-0.055), { dir }), m.tri('Dark', t.p[2], t.p[0], go(-0.055), { dir });
  }
  if (near) {
    const words = (text: string, y: number, h: number, w: number) => lettering(m, 'Silver', text, h, w, (u, v) => {
      const r = 0.1475 - (y + v - 0.014) * 0.178;
      return [Math.sin(u / 0.145) * r, y + v, Math.cos(u / 0.145) * r];
    }, (u) => [Math.sin(u / 0.145), 0.1, Math.cos(u / 0.145)]);
    words('R500 CHAMPION', 0.0285, 0.0155, 1.2);
  }
  return [{ name: 'Trophy', mesh: m }];
}
