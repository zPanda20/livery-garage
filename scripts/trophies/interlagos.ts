/** Mil Milhas at Interlagos: a golden cup like a trumpet, with beaten dots round its bowl, on a golden block with a plate. After Luke's pictures. */
import { type Detail, type Mat, Mesh, type Node, type P, type Pt } from '../car/mesh';
import { box, lathe, lettering } from './shapes';

/** The dots of the pictures: the cup is 620 of them high, and stands on 140 of block and step. */
const M = 0.55 / 761;
const [STEP, BLOCK] = [40, 140];
const [STEP_WIDE, BLOCK_WIDE] = [430, 386];

/** The bowl between its two beads, where the dots are: [radius, height above the block]. */
const BOWL: Pt[] = [[72, 250], [80, 275], [88, 302], [97, 332], [107, 364], [119, 400], [133, 438], [148, 474], [164, 506], [180, 534], [192, 554]];
const radius = (y: number) => {
  const i = Math.max(1, BOWL.findIndex((p) => p[1] >= y));
  const [[r0, y0], [r1, y1]] = [BOWL[i - 1], BOWL[i]];
  return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
};

function cup(m: Mesh, near: boolean) {
  const turned = (profile: Pt[], sides: number) => lathe(m, 'Gold', profile.map(([r, y]): Pt => [r * M, (y + BLOCK) * M]), sides);
  const [many, few] = near ? [48, 36] : [20, 12];
  // The foot in two round steps, and the stem.
  turned(near ? [[142, 0], [144, 6], [142, 16], [134, 28], [121, 39], [109, 46], [105, 50], [109, 54], [108, 63], [101, 73], [89, 82], [83, 87], [85, 91], [80, 102], [72, 120], [65, 142], [61, 164], [59, 186], [63, 188], [64, 192], [63, 196], [59, 198], [60, 212], [65, 230], [68, 234], [74, 236], [75, 240], [74, 244], [70, 246], [72, 250]] : [[143, 0], [138, 22], [106, 50], [84, 88], [62, 160], [60, 200], [72, 250]], few);
  turned(near ? BOWL : [BOWL[0], BOWL[5], BOWL[10]], many);
  // A bead, and then the wide lip, with a round edge.
  turned(near ? [[192, 554], [198, 556], [200, 561], [198, 566], [195, 568], [201, 577], [213, 590], [228, 602], [241, 610], [248, 613], [251, 616], [251, 619], [248, 621], [243, 619]] : [[192, 554], [200, 575], [251, 617], [243, 619]], many);
  // Inside, down to the neck, with fewer rows deep down.
  const inside: Pt[] = [[243, 619], [226, 606], [208, 590], [194, 572], [186, 552], ...BOWL.slice(1, 10).reverse().map(([r, y]): Pt => [r - 4, y]), [66, 246], [0, 240]];
  turned(near ? inside.filter((_, i) => i < 5 || i % 2 === 0 || i > 12) : [inside[0], inside[4], inside[9], [66, 246], [0, 240]], many);
}

/** The beaten dots stand in upright rows, and get bigger with the bowl. */
function dots(m: Mesh) {
  const columns = 38;
  const y: number[] = [];
  for (let at = 256; at < 550; at += 7 + (radius(at) / 192) * 8) y.push(at);
  for (const [row, h] of y.entries()) {
    const r = radius(h);
    const [wide, high] = [((Math.PI * 2 * r) / columns) * 0.3, 3.6 + (r / 192) * 3.8];
    for (let i = 0; i < columns; i++) {
      // Every other row of the picture is a little off, as it is done by hand.
      const a = ((i + 0.5 + Math.sin(row * 1.7 + i * 2.3) * 0.05) / columns) * Math.PI * 2;
      const at = (x: number, up: number, out: number): P => {
        const w = a + x / r;
        const d = radius(Math.min(553, h + up)) + out;
        return [Math.sin(w) * d * M, (h + up + BLOCK) * M, Math.cos(w) * d * M];
      };
      const tip = at(0, 0, 2.6);
      const edge = Array.from({ length: 6 }, (_, k) => at(Math.sin((k / 3) * Math.PI) * wide, Math.cos((k / 3) * Math.PI) * high, 0));
      const from = at(0, 0, -20);
      edge.forEach((p, k) => m.tri('Gold', p, edge[(k + 1) % 6], tip, { from }));
    }
  }
}

function base(m: Mesh, near: boolean) {
  const bevel = near ? 2.5 * M : 0;
  box(m, 'Black', [(STEP_WIDE - 8) * M, (STEP_WIDE - 8) * M], 0, 4 * M);
  box(m, 'Gold', [STEP_WIDE * M, STEP_WIDE * M], 4 * M, STEP * M, 0, 0, bevel);
  box(m, 'Gold', [BLOCK_WIDE * M, BLOCK_WIDE * M], STEP * M, BLOCK * M, 0, 0, bevel);

  // The plate on the front, in dots from the middle of the block's face.
  const front = (BLOCK_WIDE / 2) * M;
  const on = (x: number, y: number, out = 1): P => [x * M, (y + (STEP + BLOCK) / 2) * M, front + out * 0.00035];
  const flat = (mat: Mat, shape: Pt[], out = 2) => m.face(mat, shape.map(([x, y]) => on(x, y, out)), { dir: [0, 0, 1] });
  const bar = (mat: Mat, x0: number, y0: number, x1: number, y1: number, out = 2) => flat(mat, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], out);
  const cut = (w: number, h: number, c: number): Pt[] => [[-w + c, -h], [w - c, -h], [w, -h + c], [w, h - c], [w - c, h], [-w + c, h], [-w, h - c], [-w, -h + c]];
  flat('Black', cut(166, 38, 6), 1);
  flat('Gold', cut(164.6, 36.6, 5.4), 2);
  const words = (mat: Mat, text: string, x: number, y: number, h: number, wide: number, out = 3) => lettering(m, mat, text, h * M, wide, (u, v) => on(x + u / M, y + v / M, out), [0, 0, 1]);
  // The black band with the title, light on dark.
  const middle = 62;
  bar('Black', middle - 74, -18, middle + 74, 8.5, 3);
  words('Gold', 'CAMPEAO', middle, -6.5, 15, 1.35, 4);
  words('Black', 'MIL MILHAS', middle, 22, 14, 1.25);
  if (!near) return;
  // The tilde over its second A.
  for (const [a, b] of [[[90, 3.4], [94.5, 5]], [[94.5, 5], [98.5, 3.4]], [[98.5, 3.4], [103, 5]]] as [Pt, Pt][]) flat('Gold', [a, b, [b[0], b[1] + 1.6], [a[0], a[1] + 1.6]], 4);
  // Dashes where the winner's name stands.
  for (let i = 0; i < 9; i++) bar('Black', middle - 52 + i * 12, -28, middle - 44 + i * 12, -25.5, 3);
  bar('Black', -35, -30, -33.4, 30, 3);
  // The sign beside it: a red corner, lines of speed, a disc and a chequered flag. All of it leans.
  const LEAN = 0.35;
  const lean = (mat: Mat, x0: number, y0: number, x1: number, y1: number, out = 3) => flat(mat, [[x0 + y0 * LEAN, y0], [x1 + y0 * LEAN, y0], [x1 + y1 * LEAN, y1], [x0 + y1 * LEAN, y1]], out);
  for (const y of [-22, -15, -8]) lean('Black', -152, y, -128, y + 1.8);
  for (const y of [6, 13, 20]) lean('Black', -112, y, -98, y + 1.8);
  lean('Red', -144, 14, -116, 24);
  lean('Red', -144, -2, -133, 14);
  lean('Black', -116, -22, -102, -8);
  const disc = (r: number, mat: Mat, out: number) => flat(mat, Array.from({ length: 16 }, (_, i): Pt => [-122 + Math.cos((i / 8) * Math.PI) * r, -2 + Math.sin((i / 8) * Math.PI) * r]), out);
  disc(13, 'Black', 4);
  disc(11.5, 'White', 5);
  for (let i = 0; i < 7; i++) for (let k = 0; k < 6; k++) if ((i + k) % 2 === 0) lean('Black', -94 + i * 7, -21 + k * 7.5, -87 + i * 7, -13.5 + k * 7.5);
}

export function interlagos(detail: Detail): Node[] {
  const m = new Mesh();
  cup(m, detail === 'near');
  if (detail === 'near') dots(m);
  base(m, detail === 'near');
  return [{ name: 'Trophy', mesh: m }];
}
