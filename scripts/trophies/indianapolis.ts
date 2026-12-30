/** Indianapolis: the tall silver cup with the winners' faces, winged handles and the man with the flag, after Luke's three pictures. */
import { type Detail, type Mat, Mesh, type Node, type P, type Pt } from '../car/mesh';
import { drawn, flag, lathe, lettering, limb, pressed } from './shapes';

/** The cup is measured in the enlarged picture: dots across from its middle, and up from its foot. */
const M = 0.695e-3;
const FOOT = 0.585;
const h = (y: number) => FOOT + (1530 - y) * M;
/** The rows of squares on the cup, from the bottom up, with its radius there. */
const ROWS: Pt[] = [[104, 1200], [121, 1152], [135, 1105], [147, 1055], [156, 1003], [164, 948], [170, 887], [176, 822], [181, 753], [186, 682], [190, 612]];
const COLUMNS = 16;

/** One winner: a small head that looks out of its square. No two are quite the same, and none is a real driver. */
function face(m: Mesh, turn: number, r: number, y: number, lean: number, size: number, who: number, near: boolean) {
  const vary = (k: number) => (((who * 37 + k * 53) % 17) / 16 - 0.5) * 2;
  const wide = size * (0.72 + 0.05 * vary(1));
  /** [across, up, out] in shares of the head's half height. */
  const at = (x: number, up: number, out: number): P => {
    const tilt = r + up * size * lean + out * size;
    const side = x * wide;
    return [Math.sin(turn) * tilt + Math.cos(turn) * side, y + up * size, Math.cos(turn) * tilt - Math.sin(turn) * side];
  };
  const [ox, oy, oz] = at(0, 0, 0);
  const from: P = [ox - Math.sin(turn) * size * 0.4, oy, oz - Math.cos(turn) * size * 0.4];
  if (!near) {
    // From far away three sides of a stud are enough.
    const ring = [at(-1, 0.7, 0), at(1, 0.7, 0), at(0, -1, 0)];
    ring.forEach((p, i) => m.tri('Silver', p, ring[(i + 1) % 3], at(0, 0, 1), { from }));
    return;
  }
  const cap = who % 5 === 0 ? 0.16 : 0;
  const rows: [up: number, half: number, edge: number, middle: number][] = [
    [0.92, 0.45, 0.25, 0.42],
    [0.38, 0.94 + cap / 3, 0.35, 0.92 + cap],
    [0.08, 0.96, 0.3, 0.72],
    [-0.28, 0.84, 0.22, 1.12 + 0.1 * vary(2)],
    [-0.92 - 0.06 * vary(3), 0.42, 0.18, 0.72],
  ];
  const grid = rows.map(([up, half, edge, middle], k) => [at(-half, up, 0), at(-half * 0.52, up, edge + (middle - edge) * (k === 3 ? 0.42 : 0.72)), at(0, up, middle), at(half * 0.52, up, edge + (middle - edge) * (k === 3 ? 0.42 : 0.72)), at(half, up, 0)]);
  for (let k = 1; k < rows.length; k++) for (let i = 1; i < 5; i++) m.face('Silver', [grid[k - 1][i - 1], grid[k - 1][i], grid[k][i], grid[k][i - 1]], { from });
  m.face('Silver', grid[0], { from });
  m.face('Silver', grid[rows.length - 1], { from });
}

/** The outline of the left handle: a wing that grows out of the cup and stands up beside it. */
const WING: Pt[] = [[312, 893], [262, 882], [224, 853], [199, 812], [194, 760], [203, 680], [212, 604], [232, 560], [256, 536], [286, 524], [286, 735], [272, 752], [264, 772], [270, 798], [290, 822], [316, 834]];
/** From the top of the wing's straight edge out to its feathers. */
const FEATHERS: [Pt, Pt][] = [[[284, 625], [262, 545]], [[282, 655], [236, 568]], [[280, 690], [216, 610]], [[276, 722], [208, 660]], [[268, 748], [201, 712]]];
const RIM: Pt[] = [[250, 742], [238, 775], [247, 812], [272, 842], [314, 860]];

export function indianapolis(detail: Detail): Node[] {
  const near = detail === 'near';
  const m = new Mesh();
  const sides = near ? 40 : 14;
  const turned = (mat: Mat, rows: Pt[], n = sides) => lathe(m, mat, rows, Math.min(n, near ? n : 14));

  // The two steps of the foot, in plain grey metal, with the name in blue.
  turned('Black', [[0, 0], [0.3, 0], [0.3, 0.012]]);
  turned('Silver', [[0.3, 0.012], [0.32, 0.016], [0.32, 0.068], [0.313, 0.076], [0.262, 0.122]]);
  turned('Black', [[0.262, 0.122], [0.24, 0.122], [0.24, 0.13]]);
  const [low, high]: Pt[] = [[0.243, 0.13], [0.23, 0.24]];
  turned('Silver', [low, high, [0.223, 0.25], [0.172, 0.286]]);
  turned('Black', [[0.172, 0.286], [0.158, 0.286], [0.158, 0.296]]);
  const onFoot = (x: number, y: number, out = 0.0015): P => {
    const r = low[0] + ((high[0] - low[0]) * (y - low[1])) / (high[1] - low[1]) + out;
    return [Math.sin(x / 0.237) * r, y, Math.cos(x / 0.237) * r];
  };
  if (near) {
    lettering(m, 'Blue', 'BORG-WARNER', 0.032, 0.86, (x, y) => onFoot(x, 0.208 + y), (x) => onFoot(x, 0));
    lettering(m, 'Blue', 'TROPHY', 0.032, 0.86, (x, y) => onFoot(x, 0.163 + y), (x) => onFoot(x, 0));
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) for (let k = 0; k < 5; k++) {
      const spot = (u: number, v: number) => onFoot(s * (0.165 + (u / 6) * 0.075), 0.151 + (v / 5) * 0.05 + (u / 6) * 0.012 + Math.sin(u) * 0.002);
      m.face((i + k) % 2 ? 'White' : 'Black', [spot(i, k), spot(i + 1, k), spot(i + 1, k + 1), spot(i, k + 1)], { dir: spot(i, k) });
    }
  }

  // The drum below the cup, where the latest winners go.
  const [drum, from, to, rows, columns] = [0.15, 0.3, 0.562, 5, 20];
  turned('Silver', [[0.158, 0.296], [0.158, 0.3], [drum, from]]);
  const each = near ? 2 : 1;
  lathe(m, (row, i) => ((row + Math.floor(i / each)) % 2 ? 'Pewter' : 'Silver'), Array.from({ length: rows + 1 }, (_, k): Pt => [drum, from + ((to - from) * k) / rows]), columns * each, -each / 2);
  let who = 0;
  for (let k = 0; k < rows; k++) for (let i = 0; i < columns; i++) if ((k + i) % 2 && k > 0) face(m, (i / columns) * Math.PI * 2, drum, from + ((to - from) * (k + 0.5)) / rows, 0, 0.0175, who++, near);
  turned('Ebony', [[drum, to], [0.157, to], [0.157, FOOT - 0.004], [0.154, FOOT], [0.1, FOOT]]);

  // The cup: foot, stem and ring, the squares, the band with the name, and the dome.
  const cup = (list: Pt[]) => list.map(([r, y]): Pt => [r * M, h(y)]);
  turned('Silver', cup(near ? [[146, 1530], [146, 1500], [141, 1490], [112, 1455], [91, 1415], [80, 1375], [74, 1345], [70, 1338], [78, 1328], [78, 1312], [66, 1300], [66, 1290], [84, 1243], [104, 1200]] : [[146, 1530], [146, 1495], [86, 1400], [68, 1295], [104, 1200]]), near ? 32 : 16);
  lathe(m, (row, i) => ((row + Math.floor(i / each)) % 2 ? 'Pewter' : 'Silver'), cup(ROWS), COLUMNS * each, -each / 2);
  for (let k = 0; k + 1 < ROWS.length; k++) for (let i = 0; i < COLUMNS; i++) {
    if ((k + i) % 2 === 0) continue;
    const [[r0, y0], [r1, y1]] = [ROWS[k], ROWS[k + 1]];
    const half = Math.cos(Math.PI / (COLUMNS * each));
    face(m, (i / COLUMNS) * Math.PI * 2, ((r0 + r1) / 2) * M * half, h((y0 + y1) / 2), (r1 - r0) / (y0 - y1), 0.0135 + k * 0.0004, who++, near);
  }
  turned('Silver', cup([[190, 612], [194, 610], [194, 603], [191, 601]]), 32);
  turned('Carbon', cup([[191, 601], [191, 507]]), 32);
  turned('Silver', cup([[191, 507], [195, 505], [195, 496], [186, 492], [188, 480], ...(near ? ([[181, 458], [168, 434], [147, 411], [119, 392], [84, 379], [44, 372], [0, 370]] as Pt[]) : ([[160, 425], [90, 380], [0, 370]] as Pt[]))]), 32);
  if (near) for (const back of [0, Math.PI]) {
    const r = 193 * M;
    const on = (y: number) => (x: number, v: number): P => [Math.sin(x / r + back) * r, h(y) + v, Math.cos(x / r + back) * r];
    const out = (x: number): P => [Math.sin(x / r + back), 0, Math.cos(x / r + back)];
    lettering(m, 'Silver', 'BORG-WARNER TROPHY', 0.028, 0.82, on(532), out);
    lettering(m, 'Silver', 'INDIANAPOLIS 500', 0.028, 0.92, on(578), out);
  }

  // The handles, and the two blades that run down behind the stem.
  for (const s of [-1, 1]) {
    const place = (x: number, y: number, z: number): P => [s * (500 - x) * M, h(y), z];
    const thick = 0.008;
    pressed(m, 'Silver', near ? WING : WING.filter((_, i) => i % 2 === 0 || i === 9), -thick, thick, { place });
    pressed(m, 'Pewter', [[334, 960], [368, 1512], [400, 1512], [430, 1400], [432, 1300], [386, 1180], [350, 1030]], -thick * 0.7, thick * 0.7, { place });
    if (!near) continue;
    const mark = (line: Pt[], width: number) => {
      const flat = line.map(([x, y]): Pt => [s * (500 - x) * M, h(y)]);
      for (const z of [thick + 0.0008, -thick - 0.0008]) drawn(m, 'Pewter', flat, width, z, true);
    };
    /** A little short of the edge, so that nothing sticks out. */
    const short = ([a, b]: [Pt, Pt], t = 0.86): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (const [a, b] of FEATHERS) mark([a, [(a[0] + b[0]) / 2 - 3, (a[1] + b[1]) / 2 + 8], short([a, b], 0.9)], 0.0028);
    mark(RIM, 0.0028);
    for (const [a, b] of [[[238, 775], [197, 788]], [[247, 812], [210, 830]], [[258, 828], [232, 860]], [[272, 842], [258, 878]], [[292, 852], [288, 886]]] as [Pt, Pt][]) mark([a, short([a, b])], 0.0028);
  }

  // The man with the flag: a plain, smooth figure in shorts. Dots of the close-up, across from the dome's middle and up from his feet.
  const F = 1.07e-3;
  const dome = h(374);
  const man = (x: number, y: number, z = 0): P => [(x - 118) * F, dome + (296 - y) * F, z * F];
  const n = near ? 8 : 4;
  const body = (points: [P, number][], flat = 1, mat: Mat = 'Silver') => limb(m, mat, points.filter((_, i) => near || i % 2 === 0 || i === points.length - 1).map(([p, r]): [P, number] => [p, r * F]), n, flat);
  body([[man(131, 176), 15], [man(126, 162), 14.5], [man(120, 145), 15.5], [man(110, 126), 21], [man(104, 113), 22], [man(100, 105), 13]], 0.68);
  body([[man(100, 109, 1), 7.5], [man(94, 96, 1), 7]]);
  body([[man(92, 104, 3), 7], [man(90, 97, 3), 11.5], [man(89, 86, 2), 14], [man(91, 76, 1), 12.5], [man(92, 70, 0), 6]], 0.95);
  // Behind arm, thrown out; front arm, down to the flag.
  body([[man(114, 111, -1), 9], [man(125, 111, -5), 9.5], [man(134, 118, -9), 8.5], [man(147, 134, -14), 6.5], [man(160, 141, -15), 5.8], [man(176, 148, -15), 4], [man(187, 150, -15), 3]]);
  body([[man(97, 112, 2), 9], [man(84, 114, 8), 9.5], [man(80, 125, 11), 8.8], [man(86, 148, 18), 7], [man(94, 164, 21), 6.5], [man(112, 184, 22), 5], [man(124, 200, 21), 5], [man(130, 206, 21), 3]]);
  // Legs, in shorts.
  body([[man(120, 174, 3), 13], [man(103, 192, 6), 12], [man(84, 219, 8), 8], [man(78, 230, 7), 7.5], [man(79, 248, 4), 7.5], [man(78, 272, 2), 4.5], [man(77, 288, 2), 5]]);
  body([[man(135, 176, -3), 13], [man(143, 196, -4), 12], [man(148, 222, -5), 8], [man(150, 234, -7), 7.5], [man(156, 252, -11), 7], [man(163, 275, -15), 4.5], [man(167, 292, -17), 5]]);
  body([[man(127, 160), 15.4], [man(131, 172), 17], [man(131, 183), 16]], 0.78, 'Pewter');
  body([[man(122, 174, 3), 14.5], [man(103, 194, 6), 13.6]], 1, 'Pewter');
  body([[man(136, 176, -3), 14.5], [man(143.5, 200, -4), 13.6]], 1, 'Pewter');
  for (const [x, y, z, way] of [[78, 291, 2, -1], [167, 294, -17, 0.5]]) body([[man(x + 3, y, z - 5), 5], [man(x + way * 6, y + 2, z + 7), 5], [man(x + way * 12, y + 4, z + 16), 3]], 0.9);
  // The flag hangs from a short stick and bows a little.
  const cloth = (u: number, v: number): P => {
    const [x, y] = [134 + u * 73 - v * 44, 206 + u * 43 + v * 61];
    return man(x, y, 22 + Math.sin(u * Math.PI) * 7 + v * 6 + Math.sin(v * 3 + u * 2) * 2);
  };
  flag(m, near ? 6 : 3, near ? 6 : 3, cloth, (i, k) => ((i + k) % 2 ? 'White' : 'Black'), [0, 0, 1]);
  body([[man(126, 201, 21), 1.8], [man(209, 250, 23), 1.6]]);
  return [{ name: 'Trophy', mesh: m }];
}
