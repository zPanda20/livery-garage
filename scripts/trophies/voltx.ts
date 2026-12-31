/** The VoltX championship: a glass bolt of lightning with a glowing heart, held in a copper coil on a white insulator, like those on a power line. Claude's design. */
import { type Detail, type Mat, Mesh, type Node, type P, type Pt } from '../car/mesh';
import { lathe, lettering, pipe, pressed } from './shapes';

const [SHEDS, TOP] = [0.2, 0.68];
/** The bolt's outline from its point at the foot, up its right side and down its left. */
const BOLT: Pt[] = [[-0.02, 0.196], [0.066, 0.372], [0.014, 0.372], [0.07, 0.515], [0.02, 0.515], [0.092, TOP], [-0.012, TOP], [-0.068, 0.458], [-0.012, 0.458], [-0.066, 0.31], [-0.014, 0.31]];

/** The same outline, `d` further in. */
function inside(outline: Pt[], d: number): Pt[] {
  const area = outline.reduce((s, [x, y], i) => {
    const [u, v] = outline[(i + 1) % outline.length];
    return s + x * v - u * y;
  }, 0);
  const s = Math.sign(area);
  return outline.map((p, i) => {
    const [a, b] = [outline[(i + outline.length - 1) % outline.length], outline[(i + 1) % outline.length]];
    const n = ([[x0, y0], [x1, y1]]: [Pt, Pt]): Pt => {
      const l = Math.hypot(x1 - x0, y1 - y0);
      return [(-(y1 - y0) / l) * s, ((x1 - x0) / l) * s];
    };
    const [u, v] = [n([a, p]), n([p, b])];
    const k = d / Math.max(0.3, 1 + u[0] * v[0] + u[1] * v[1]);
    return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k];
  });
}

export function voltx(detail: Detail): Node[] {
  const m = new Mesh();
  const near = detail === 'near';
  const n = near ? 40 : 12;
  const turned = (mat: Mat, profile: Pt[]) => lathe(m, mat, profile, n);
  // A copper foot, and three white plates like bells, each smaller than the one below.
  turned('Copper', near ? [[0, 0], [0.128, 0], [0.13, 0.002], [0.13, 0.03], [0.126, 0.034], [0.084, 0.036], [0.08, 0.04]] : [[0, 0], [0.13, 0], [0.13, 0.032], [0.08, 0.04]]);
  for (const [i, r] of [0.112, 0.097, 0.082].entries()) {
    const y = 0.04 + i * 0.048;
    turned('White', near ? [[r * 0.62, y], [r * 0.6, y + 0.01], [r * 0.93, y + 0.0095], [r, y + 0.0125], [r * 1.005, y + 0.017], [r * 0.94, y + 0.0235], [r * 0.72, y + 0.034], [r * 0.6, y + 0.043], [r * 0.56, y + 0.048]] : [[r * 0.62, y + 0.008], [r, y + 0.012], [r * 0.95, y + 0.023], [r * 0.56, y + 0.048]]);
  }
  turned('Copper', near ? [[0.046, 0.184], [0.056, 0.185], [0.058, 0.187], [0.058, 0.196], [0.055, SHEDS], [0.03, SHEDS], [0.02, 0.212], [0, 0.214]] : [[0.046, 0.184], [0.058, 0.187], [0.058, SHEDS], [0, SHEDS]]);
  // The bolt: clear glass with its edges cut, and the light in the middle of it.
  const deep = 0.024;
  const cut = 0.008;
  const core = inside(BOLT, near ? 0.0125 : 0.0105);
  pressed(m, 'Volt', core, -0.0065, 0.0065);
  const face = inside(BOLT, cut);
  for (const s of [-1, 1]) {
    pressed(m, 'VoltGlass', face, s * deep, s * deep - s * 1e-5, { backFace: false, place: (x, y, z) => [x, y, z] });
    BOLT.forEach((p, i) => {
      const j = (i + 1) % BOLT.length;
      const out: P = [BOLT[j][1] - p[1], -(BOLT[j][0] - p[0]), s * 0.05];
      m.face('VoltGlass', [[...p, s * (deep - cut)], [...BOLT[j], s * (deep - cut)], [...face[j], s * deep], [...face[i], s * deep]], { dir: out });
    });
  }
  BOLT.forEach((p, i) => {
    const q = BOLT[(i + 1) % BOLT.length];
    m.face('VoltGlass', [[...p, -(deep - cut)], [...q, -(deep - cut)], [...q, deep - cut], [...p, deep - cut]], { dir: [q[1] - p[1], -(q[0] - p[0]), 0] });
  });
  // The coil: thick copper pipe that opens a little on its way up.
  const [turns, y0, y1] = [5.5, 0.236, 0.55];
  const steps = near ? 150 : 40;
  const coil = Array.from({ length: steps + 1 }, (_, i): P => {
    const t = i / steps;
    const a = Math.PI * 0.5 + t * turns * Math.PI * 2;
    const r = 0.086 + 0.02 * t;
    return [Math.sin(a) * r, y0 + (y1 - y0) * t, Math.cos(a) * r];
  });
  const thick = 0.0066;
  const sides = near ? 8 : 4;
  // From the foot of the coil a lead runs down to its terminal, and from the top another ends in a ball.
  const start: P[] = near ? [[0.062, 0.191, 0], [0.076, 0.193, 0], [0.0845, 0.203, 0.001], [0.0862, 0.219, 0.0005]] : [[0.05, 0.19, 0], [0.086, 0.2, 0]];
  pipe(m, 'Copper', [...start, ...coil], thick, sides);
  const [end, last] = [coil[steps], coil[steps - 1]];
  const tip: P = [end[0] + (end[0] - last[0]) * 0.8, end[1] + (end[1] - last[1]), end[2] + (end[2] - last[2]) * 0.8];
  lathe(m, 'Copper', near ? [[0, -0.013], [0.0075, -0.0105], [0.012, -0.005], [0.013, 0], [0.012, 0.005], [0.0075, 0.0105], [0, 0.013]] : [[0, -0.013], [0.013, 0], [0, 0.013]], near ? 14 : 5, 0, tip);
  if (near) {
    const words = (text: string, y: number, h: number) => lettering(m, 'Black', text, h, 1.15, (u, v) => [Math.sin(u / 0.13) * 0.1305, y + v, Math.cos(u / 0.13) * 0.1305], (u) => [Math.sin(u / 0.13), 0, Math.cos(u / 0.13)]);
    words('VOLTX CHAMPION', 0.016, 0.013);
  }
  return [{ name: 'Trophy', mesh: m }];
}
