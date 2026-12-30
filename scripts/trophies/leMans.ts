/** Le Mans: the 24h globe on four gold posts, with the bronze cup on its column inside, after Luke's two pictures. */
import { type Detail, Mesh, type Node, type P, type Pt } from '../car/mesh';
import { box, closedBar, drawn, lathe, limb, pressed } from './shapes';

/** Measured in the picture from straight in front: dots, 1555 of them from the foot to the top of the globe. */
const M = 1.2 / 1575;
const FOOT = 1620;
const h = (y: number) => (FOOT - y) * M;
/** The picture of the globe has a scale of its own, and shows it turned a little. */
const G = (145 / 51.3) * M;
const GLOBE_Y = h(204);
const letter = (pts: Pt[]) => pts.map(([x, y]): Pt => [((x - 247) * G) / 0.96, GLOBE_Y - (y - 208) * G]);
const TWO: Pt[] = [[200.5, 181], [210, 175.5], [220, 174], [230, 175.5], [236, 180], [237.5, 186], [234, 193], [226, 200], [217, 209], [210, 220.5], [246, 220.5], [243.5, 231], [189, 231], [194, 221], [201, 210], [210, 201], [219, 194], [223.5, 188], [222, 183.5], [216, 183], [209, 185], [204, 187.5]];
const FOUR: Pt[] = [[254.5, 193], [250, 210], [232, 210]];
const H: Pt[] = [[287, 172], [283, 185], [280, 199], [288, 197.5], [296, 198.5], [301.5, 205], [299, 218], [295, 230.5], [284.5, 230.5], [290, 207], [283, 205.5], [277, 209], [273, 220], [270.5, 230.5], [258, 230.5], [260.5, 220.5], [268, 220.5], [270, 210], [264.5, 210], [268, 197], [273, 178], [278, 174.5]];

export function leMans(detail: Detail): Node[] {
  const near = detail === 'near';
  const m = new Mesh();
  const bevel = near ? 3 * M : 0;
  const slab = (w: number, d: number, bottom: number, top: number) => box(m, 'Ebony', [w * M, d * M], h(bottom), h(top), 0, 0, bevel);
  /** A plate on the front, and the same one on the back. */
  const plate = (w: number, bottom: number, top: number, depth: number, mat: 'Silver' | 'Pewter' = 'Silver') => {
    for (const s of [-1, 1]) box(m, mat, [w * M, 4 * M], h(bottom), h(top), 0, s * (depth / 2 + 1) * M);
  };
  /** Rows of engraving: short dark dashes. */
  const engraved = (rows: number[], w: number, depth: number, columns: number) => {
    if (!near) return;
    for (const s of [-1, 1]) rows.forEach((y, row) => {
      for (let c = 0; c < columns; c++) {
        const [a, b] = [(-w / 2 + (c * w) / columns) * M, (-w / 2 + ((c + 0.62 + ((row * 7 + c * 3) % 4) * 0.07) * w) / columns) * M];
        const z = s * (depth / 2 + 4) * M;
        m.face('Pewter', [[a, h(y + 2), z], [b, h(y + 2), z], [b, h(y - 2), z], [a, h(y - 2), z]], { dir: [0, 0, s] });
      }
    });
  };
  // The foot, the plinth with its silver plates, and the slab the posts stand on.
  slab(484, 392, FOOT, 1541);
  slab(434, 342, 1541, 1500);
  slab(382, 290, 1500, 1380);
  slab(420, 328, 1380, 1349);
  slab(388, 296, 1349, 1311);
  plate(366, 1490, 1390, 290);
  for (const s of [-1, 1]) for (const x of [-138, 138]) {
    const disc = Array.from({ length: near ? 20 : 8 }, (_, i): Pt => [x + Math.sin((i / (near ? 20 : 8)) * Math.PI * 2) * 43, Math.cos((i / (near ? 20 : 8)) * Math.PI * 2) * 43]);
    const place = (px: number, py: number, z: number): P => [px * M * s, h(1440) + py * M, s * (145 + z) * M];
    pressed(m, 'Silver', disc, 3, 10, { side: 'Pewter', backFace: false, place });
    if (!near) continue;
    pressed(m, 'Pewter', disc.map(([a, b]): Pt => [x + (a - x) * 0.74, b * 0.74]), 10, 11.5, { backFace: false, place });
    pressed(m, 'Silver', Array.from({ length: 10 }, (_, i): Pt => [x + Math.sin((i * Math.PI) / 5) * (i % 2 ? 10 : 25), Math.cos((i * Math.PI) / 5) * (i % 2 ? 10 : 25)]), 11.5, 14, { backFace: false, place });
  }
  engraved([1425, 1440, 1455], 150, 290, 4);
  // The column with the winners' names.
  slab(206, 206, 1311, 1036);
  plate(182, 1290, 1048, 206);
  engraved(Array.from({ length: 13 }, (_, i) => 1066 + i * 16), 150, 206, 3);
  slab(173, 173, 1036, 950);
  plate(156, 1026, 960, 173);
  engraved([978, 993, 1008], 116, 173, 2);
  slab(114, 114, 950, 909);
  // The posts go through the roof.
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    box(m, 'Gold', [34 * M, 34 * M], h(1311), h(488), x * 166 * M, z * 122 * M);
    box(m, 'Gold', [34 * M, 34 * M], h(428), h(392), x * 166 * M, z * 122 * M, bevel);
  }
  slab(398, 310, 488, 428);
  slab(238, 190, 428, 392);
  box(m, 'Gold', [178 * M, 128 * M], h(392), h(323), 0, 0, bevel);

  // The cup: a Greek amphora in bronze.
  const cup = (rows: Pt[]) => rows.map(([r, y]): Pt => [r * M, h(y)]);
  const bowl: Pt[] = near
    ? [[46, 909], [46, 903], [36, 898], [16, 886], [12, 875], [21, 868], [18, 860], [30, 846], [42, 828], [52, 800], [58, 772], [60, 745], [58, 734], [48, 722], [36, 712], [33, 704], [33, 690], [40, 680], [40, 673], [32, 673], [28, 690]]
    : [[46, 909], [12, 880], [42, 828], [60, 750], [34, 706], [40, 673], [28, 690]];
  lathe(m, 'Bronze', cup(bowl), near ? 20 : 8);
  lathe(m, 'Ebony', cup([[28, 690], [0, 700]]), near ? 20 : 8);
  for (const s of [-1, 1]) limb(m, 'Bronze', ([[[37, 690], 4.5], [[60, 672], 5], [[79, 655], 6], [[78, 672], 5], [[68, 700], 5], [[60, 722], 5.5], [[52, 736], 7]] as [Pt, number][]).filter((_, i) => near || i % 2 === 0).map(([[x, y], r]): [P, number] => [[s * x * M, h(y), 0], r * M]), near ? 6 : 4);
  if (near) {
    // Beads round the shoulder and the bowl, and dancers between them.
    lathe(m, 'Bronze', cup([[59, 742], [63, 738], [58, 733]]), 20);
    lathe(m, 'Bronze', cup([[49, 813], [54, 810], [51, 804]]), 20);
    for (let i = 0; i < 9; i++) {
      const turn = ((i + 0.5) / 9) * Math.PI * 2;
      const on = ([x, y]: Pt, out: number): P => {
        const r = 60 - Math.max(0, y - 760) * 0.17 + out;
        return [Math.sin(turn + x / 58) * r * M, h(y), Math.cos(turn + x / 58) * r * M];
      };
      const way = i % 2 ? 1 : -1;
      limb(m, 'Bronze', [[on([way * 2, 752], 1), 3.6 * M], [on([way * 2, 757], 1), 3 * M]], 5);
      limb(m, 'Bronze', [[on([way * 2, 760], 0), 3 * M], [on([0, 772], 1), 5 * M], [on([-way * 2, 784], 1), 4 * M], [on([-way * 7, 800], 0), 2.4 * M]], 5);
      limb(m, 'Bronze', [[on([-way, 782], 1), 3.4 * M], [on([way * 5, 801], 0), 2.2 * M]], 4);
      limb(m, 'Bronze', [[on([0, 763], 1), 2.4 * M], [on([way * 13, 756], 0), 1.8 * M]], 4);
    }
  }

  // The globe is a clear disc with white lines, in a white rim.
  const n = near ? 40 : 16;
  const r = 145 * M;
  // It stands in the block, so its lowest part isn't there.
  const cutAt = h(326);
  const disc = Array.from({ length: n }, (_, i): Pt => [Math.sin(((i + 0.5) / n) * Math.PI * 2) * r, Math.max(cutAt, GLOBE_Y + Math.cos(((i + 0.5) / n) * Math.PI * 2) * r)]).filter(([x, y], i, all) => y > cutAt || all[(i + n - 1) % n][1] > cutAt || all[(i + 1) % n][1] > cutAt || Math.abs(x) > r);
  pressed(m, 'Clear', disc, -8 * M, 8 * M);
  closedBar(m, 'White', disc, [2 * M, 8.5 * M], 0);
  if (near) {
    /** A place on a real globe, tipped towards you and leaning like the one in the picture. */
    const globe = (lon: number, lat: number): [Pt, number] => {
      const [a, b, tip, lean] = [lon, lat, 0.42, -0.16];
      const [x, y, z] = [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)];
      const [y2, z2] = [y * Math.cos(tip) + z * -Math.sin(tip), y * Math.sin(tip) + z * Math.cos(tip)];
      return [[(x * Math.cos(lean) - y2 * Math.sin(lean)) * r * 0.985, GLOBE_Y + (x * Math.sin(lean) + y2 * Math.cos(lean)) * r * 0.985], z2];
    };
    const line = (points: [Pt, number][]) => {
      for (let i = 1; i < points.length; i++) {
        const pair = [points[i - 1], points[i]];
        if (pair.every(([[, y], z]) => z > -0.02 && y > cutAt)) for (const z of [8.8, -8.8]) drawn(m, 'White', pair.map(([p]) => p), 2.6 * M, z * M, true);
      }
    };
    const steps = Array.from({ length: 13 }, (_, i) => i / 12);
    for (let k = 0; k < 8; k++) line(steps.map((t) => globe((k / 8) * Math.PI * 2 + 0.2, (t - 0.5) * Math.PI)));
    for (const lat of [-0.75, -0.25, 0.25, 0.75, 1.15]) line(steps.map((t) => globe((t - 0.5) * Math.PI * 1.9, lat)));
  }
  for (const shape of [TWO, FOUR, H]) pressed(m, 'Gold', letter(shape), 9 * M, 21 * M);
  return [{ name: 'Trophy', mesh: m }];
}
