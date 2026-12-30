/** Monaco: the lap in gold on a carbon drum, after Luke's picture of the winner's cup of 2022. */
import { type Detail, Mesh, type Node, type P, type Pt } from '../car/mesh';
import { closedBar, drawn, flag, lathe, lettering, pressed, smooth } from './shapes';

/** Measured in the picture: dots across from the drum's middle and up from its foot. */
const M = 0.55 / 1625;
const at = ([x, y]: Pt): Pt => [(x + 390 - 753) * M, (1800 - 150 - y) * M];
const LAP: Pt[] = [
  [365, 1300], [330, 1268], [270, 1225], [200, 1155], [140, 1080], [100, 1010], [72, 950], [55, 890], [36, 842], [60, 815], [120, 780], [180, 730], [235, 680], [285, 650], [320, 605], [350, 575],
  [400, 545], [445, 510], [468, 470], [474, 435], [460, 395], [430, 365], [377, 345], [360, 308], [366, 250], [385, 150], [395, 112], [420, 98], [440, 112], [465, 140], [513, 168], [538, 158], [535, 135],
  [490, 114], [466, 95], [475, 75], [510, 45], [535, 38], [555, 60], [580, 130], [605, 200], [613, 270], [605, 360], [575, 420], [520, 490], [475, 550], [430, 590], [380, 625], [345, 652], [366, 682], [345, 700],
  [300, 700], [200, 765], [130, 805], [104, 840], [103, 900], [122, 965], [148, 995], [185, 1006], [225, 1060], [270, 1120], [270, 1138], [252, 1155], [285, 1190], [330, 1225], [370, 1236], [415, 1232], [434, 1252], [418, 1275],
];

export function monaco(detail: Detail): Node[] {
  const near = detail === 'near';
  const m = new Mesh();
  const sides = near ? 36 : 14;
  // The drum: a ring, carbon, a ring, and a sunk dark plate on top.
  const [r, ring] = [232 * M, 246 * M];
  const [low, high, top] = [46 * M, 250 * M, 296 * M];
  m.face('Pewter', Array.from({ length: sides }, (_, i): P => [Math.sin((i / sides) * Math.PI * 2) * ring, 0, Math.cos((i / sides) * Math.PI * 2) * ring]), { dir: [0, -1, 0] });
  const edge = near ? 5 * M : 0;
  lathe(m, 'Pewter', [[ring, 0], [ring, low - edge], ...(near ? [[ring - edge, low] as Pt] : []), [r, low]], sides);
  // Every other strip of the carbon is a tone darker, like its weave.
  lathe(m, (row, i) => ((row + i) % 2 && near ? 'Weave' : 'Carbon'), near ? [0, 1, 2, 3, 4].map((k): Pt => [r, low + ((high - low) * k) / 4]) : [[r, low], [r, high]], near ? sides * 2 : sides);
  lathe(m, 'Pewter', [[r, high], [ring, high], [ring, top - edge], ...(near ? [[ring - edge, top] as Pt] : []), [172 * M, top]], sides);
  lathe(m, 'Ebony', [[172 * M, top], [170 * M, top - 5 * M], [0, top - 5 * M]], sides);
  if (near) for (let i = 0; i < 6; i++) {
    const a = ((i + 0.5) / 6) * Math.PI * 2;
    lathe(m, 'Ebony', [[14 * M, 0], [12 * M, 8 * M], [0, 11 * M]], 6, 0, [Math.sin(a) * 208 * M, top, Math.cos(a) * 208 * M]);
  }
  // The gold plate bends with the drum. Its corners are cut out.
  const [half, up, down] = [184 * M, 222 * M, 104 * M];
  const cut = 18 * M;
  const bend = (x: number, y: number, z: number): P => [Math.sin(x / r) * (r + z), y, Math.cos(x / r) * (r + z)];
  const across = near ? 10 : 4;
  for (let i = 0; i < across; i++) {
    const [a, b] = [i, i + 1].map((k) => (near && k === 0 ? -half : near && k === across ? half : near ? -half + cut + ((k - 1) / (across - 2)) * (half - cut) * 2 : -half + (k / across) * half * 2));
    const less = near && (i === 0 || i === across - 1) ? cut : 0;
    pressed(m, 'Gold', [[a, down + less], [b, down + less], [b, up - less], [a, up - less]], 0, 4 * M, { backFace: false, place: bend });
  }
  if (near) {
    const print = (text: string, y: number, h: number, wide: number) => lettering(m, 'Black', text, h * M, wide, (u, v) => bend(u, y * M + v, 6 * M), (x) => bend(x, 0, 0));
    print('MONACO', 183, 36, 1.15);
    print('GRAND PRIX', 137, 24, 1.1);
    for (const s of [-1, 1]) pressed(m, 'Ebony', Array.from({ length: 6 }, (_, i): Pt => [s * 162 * M + Math.cos((i * Math.PI) / 3) * 8 * M, 163 * M + Math.sin((i * Math.PI) / 3) * 8 * M]), 3 * M, 9 * M, { backFace: false, place: bend });
  }
  // A gold block carries the lap.
  pressed(m, 'Gold', [[-91, 291], [92, 291], [92, 338], [-91, 338]].map(([x, y]): Pt => [x * M, y * M]), -46 * M, 46 * M);
  const lap = LAP.map(at);
  closedBar(m, 'Gold', near ? smooth(lap, 2, 0.4) : lap.filter((_, i) => i % 2 === 0), [12.5 * M, 13 * M], near ? 4 * M : 0);
  // The medallion: clear, in a gold ring, with a crown over an M.
  const [cx, cy] = at([500, 284]);
  const [mr, thin] = [96 * M, 7 * M];
  const round = (rad: number, n: number) => Array.from({ length: n }, (_, i): Pt => [cx + Math.sin((i / n) * Math.PI * 2) * rad, cy + Math.cos((i / n) * Math.PI * 2) * rad]);
  pressed(m, 'Clear', round(mr - 4 * M, near ? 32 : 12), -thin, thin);
  closedBar(m, 'Gold', round(mr - 2 * M, near ? 32 : 12), [4 * M, thin + 2 * M], 0);
  if (near) {
    const spot = (pts: Pt[]) => pts.map(([x, y]): Pt => [cx + x * M, cy + y * M]);
    for (const front of [true, false]) {
      const z: Pt = front ? [thin, thin + 3 * M] : [-thin - 3 * M, -thin];
      pressed(m, 'Gold', spot([[-26, 34], [26, 34], [28, 42], [-28, 42]]), ...z);
      pressed(m, 'Gold', spot([[-26, 45], [26, 45], [32, 66], [20, 58], [13, 72], [0, 60], [-13, 72], [-20, 58], [-32, 66]]), ...z);
      pressed(m, 'Gold', spot([[0, 66], [5, 73], [0, 82], [-5, 73]]), ...z);
      pressed(m, 'Gold', spot([[-46, -44], [-34, -44], [-22, -4], [0, -34], [22, -4], [34, -44], [46, -44], [27, 20], [19, 20], [0, -10], [-19, 20], [-27, 20]]), ...z);
    }
    // Two flags where the race starts and ends: Monaco's and the chequered one.
    const cloth = (x: number, y: number, w: number, h: number, bow: number) => (u: number, v: number): P => {
      const [px, py] = at([x + u * w + v * -6, y - v * h + Math.sin(u * 5) * 3]);
      return [px, py, (13 + 7 + Math.sin(u * Math.PI) * bow) * M];
    };
    flag(m, 3, 2, cloth(73, 975, 48, 38, 5), (_, k) => (k ? 'Red' : 'White'), [0, 0, 1]);
    flag(m, 6, 5, cloth(97, 1022, 52, 40, 6), (i, k) => ((i + k) % 2 ? 'White' : 'Black'), [0, 0, 1]);
    for (const [x, y] of [[73, 978], [97, 1026]]) drawn(m, 'Gold', [at([x + 2, y]), at([x - 9, y - 46])], 4 * M, 20.5 * M, true);
  }
  return [{ name: 'Trophy', mesh: m }];
}
