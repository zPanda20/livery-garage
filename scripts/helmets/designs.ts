/**
 * The helmets of Luke's fictional drivers (December 2026): own designs, in the spirit of his pictures. One big idea that reads from
 * the side, few colours, and a fine pattern in the ground. No real driver's helmet, no names, no sponsors.
 */
import { type Ctx, type Design, dice, hex, mix, over, type P, type Pt, sheet, side, step } from './paper';

// The colours of a map: see `recolour` in src/helmetColours.ts.
const [GROUND, MARK, ACCENT, SHADE] = ['#000000', '#ff0000', '#00ff00', '#0000ff'];
const [ground, mark, accent, shade] = [GROUND, MARK, ACCENT, SHADE].map(hex);
const away = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** A heron's wing in thin lines, opening from the jaw over the back, under a full moon whose light ripples over the whole shell. */
export function nightHeron(): Design {
  /** From its root, `long` mm in a direction (degrees, 0 to the back, up is negative), bent by `bend`. */
  const feather = (c: Ctx, [x, y]: Pt, turn: number, long: number, wide: number, bend: number, light: number) => {
    c.save();
    c.translate(x, y);
    c.rotate((turn * Math.PI) / 180);
    const outline = () => {
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(long * 0.25, -wide * 0.75, long * 0.7, -wide * 0.7 + bend * 0.5, long, bend);
      c.bezierCurveTo(long * 0.86, wide * 0.55 + bend * 0.75, long * 0.4, wide * 0.75 + bend * 0.1, 0, wide * 0.25);
      c.closePath();
    };
    outline();
    c.fillStyle = GROUND;
    c.fill();
    const g = c.createLinearGradient(0, 0, long, bend);
    g.addColorStop(0, `rgba(0,0,255,0.9)`);
    g.addColorStop(0.45, `rgba(0,0,255,0.15)`);
    g.addColorStop(1, `rgba(255,0,0,${light})`);
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = MARK;
    c.lineWidth = 2.4;
    c.lineJoin = 'round';
    c.stroke();
    // The quill, and a few barbs off it.
    c.beginPath();
    c.moveTo(long * 0.12, 0);
    c.quadraticCurveTo(long * 0.6, bend * 0.15, long * 0.93, bend * 0.86);
    c.lineWidth = 1.1;
    c.stroke();
    c.restore();
  };
  const wing = sheet((c) => {
    const row = (n: number, root: (t: number) => Pt, turn: (t: number) => number, long: (t: number) => number, wide: number, bend: number, light: number) => {
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1);
        feather(c, root(t), turn(t), long(t), wide, bend, light);
      }
    };
    // Long ones behind, short ones over them, each row from the lowest up.
    row(12, (t) => [-52 + 76 * t, 78 - 62 * t], (t) => 9 - 98 * t, (t) => 150 + 26 * Math.sin(Math.PI * t), 25, -26, 0.55);
    row(10, (t) => [-66 + 88 * t, 76 - 61 * t], (t) => 5 - 88 * t, (t) => 88 + 20 * Math.sin(Math.PI * t), 21, -14, 0.36);
    row(9, (t) => [-80 + 98 * t, 74 - 60 * t], (t) => 1 - 76 * t, (t) => 47 + 11 * Math.sin(Math.PI * t), 15, -7, 0.22);
    // The arm of the wing, one strong line from the chin to the hinge.
    c.beginPath();
    c.moveTo(-172, 58);
    c.bezierCurveTo(-120, 78, -60, 80, -22, 56);
    c.bezierCurveTo(0, 42, 16, 24, 22, 2);
    c.bezierCurveTo(26, 30, 8, 54, -14, 69);
    c.bezierCurveTo(-56, 94, -120, 92, -172, 58);
    c.fillStyle = MARK;
    c.fill();
  });
  const MOON: P = [0, 118, 62];
  return (p) => {
    const d = away(p, MOON);
    let c = mix(ground, shade, step(70, -90, p[1]) * 0.75);
    // Rings of moonlight, wider and weaker the further away.
    const ring = Math.abs(((Math.sqrt(d) * 3.1) % 1) - 0.5) * 2;
    c = mix(c, mark, step(0.72, 0.86, ring) * 0.2 * step(250, 40, d));
    c = mix(c, accent, step(27.6, 27, d));
    // A shadow on it makes it a moon, not a ball.
    const dark = Math.min(away(p, [9, 118, 71]) - 5, away(p, [-8, 118, 58]) - 7, away(p, [4, 120, 48]) - 3.5);
    if (d < 27) c = mix(c, ground, step(0.4, -0.4, dark) * 0.22);
    return over(c, wing, side(p));
  };
}

/** A round labyrinth from the crown down to the rim, and one lit way through it, from the chin to the middle of the crown. */
export function maze(): Design {
  const random = dice(7893);
  const TOP = 0.17; // The angle of the disc in the middle (radians from the top).
  const RINGS = 14;
  const DEEP = 0.147;
  const from = ([, y]: P, flat: number) => Math.atan2(flat, y + 8);
  /** More cells in the wider rings, always twice as many, so that walls line up. */
  const cells = (ring: number) => (ring < 1 ? 10 : ring < 4 ? 20 : 40);
  type Cell = [ring: number, i: number];
  const key = ([r, i]: Cell) => r * 100 + i;
  const near = ([r, i]: Cell): Cell[] => {
    const n = cells(r);
    const list: Cell[] = [[r, (i + 1) % n], [r, (i + n - 1) % n]];
    if (r > 0) list.push([r - 1, Math.floor((i * cells(r - 1)) / n)]);
    if (r < RINGS - 1) for (let k = 0; k < cells(r + 1) / n; k++) list.push([r + 1, (i * cells(r + 1)) / n + k]);
    return list;
  };
  const open = new Set<string>();
  const link = (a: Cell, b: Cell) => [key(a), key(b)].sort((p, q) => p - q).join();
  const parent = new Map<number, Cell | undefined>();
  const start: Cell = [0, 0];
  parent.set(key(start), undefined);
  const stack: Cell[] = [start];
  while (stack.length) {
    // Mostly on from the newest cell, now and then from any: that keeps the lit way short enough to follow.
    const at = random() < 0.93 ? stack.length - 1 : Math.floor(random() * stack.length);
    const cell = stack[at];
    const free = near(cell).filter((n) => !parent.has(key(n)));
    if (!free.length) {
      stack.splice(at, 1);
      continue;
    }
    const next = free[Math.floor(random() * free.length)];
    parent.set(key(next), cell);
    open.add(link(cell, next));
    stack.push(next);
  }
  const way = new Set<number>();
  const steps = new Set<string>();
  for (let cell: Cell | undefined = [RINGS - 1, 0]; cell; ) {
    way.add(key(cell));
    const up: Cell | undefined = parent.get(key(cell));
    if (up) steps.add(link(cell, up));
    cell = up;
  }
  const turn = Math.PI * 2;
  /** How far apart two directions are, in turns of the whole circle. */
  const apart = (a: number, b: number) => Math.abs(((((a - b) % 1) + 1.5) % 1) - 0.5);
  return ([x, y, z]) => {
    const flat = Math.hypot(x, z);
    const size = Math.hypot(flat, y + 8);
    const angle = from([x, y, z], flat);
    const round = (((Math.atan2(x, z) / turn + 1 / 80) % 1) + 1) % 1; // The way starts in the middle of the chin.
    const r = Math.min(RINGS - 1, Math.floor((angle - TOP) / DEEP));
    if (angle < TOP) return mix(accent, mark, step(TOP * size - 4.4, TOP * size - 3.8, angle * size));
    const i = Math.min(cells(r) - 1, Math.floor(round * cells(r)));
    const cell: Cell = [r, i];
    let wall = Infinity;
    let lit = Infinity;
    const up = (angle - TOP - r * DEEP) * size; // mm below the ring's upper wall
    const down = DEEP * size - up;
    const middle = (r + 0.5) * DEEP * size;
    const here = (angle - TOP) * size;
    const own = (i + 0.5) / cells(r);
    const mine = way.has(key(cell));
    if (mine) lit = Math.max(apart(round, own) * turn * flat, Math.abs(here - middle));
    // The line from the middle of a cell to the way out of it.
    const run = (to: number, other: number) => Math.hypot(Math.max(0, Math.abs(((round - (to + other) / 2 + 1.5) % 1) - 0.5) - Math.abs(to - other) / 2) * turn * flat, 0);
    if (r === 0) {
      // The disc in the middle is open where the way arrives.
      const gate = mine && i === start[1];
      if (gate) {
        if (here < middle) lit = Math.min(lit, apart(round, own) * turn * flat);
        if (apart(round, own) * turn * flat > DEEP * size * 0.36) wall = Math.min(wall, up);
      } else wall = Math.min(wall, up);
    }
    for (const n of near(cell)) {
      const free = open.has(link(cell, n));
      const line = steps.has(link(cell, n));
      if (n[0] === r) {
        const edge = n[1] === (i + 1) % cells(r) ? (i + 1) / cells(r) : i / cells(r);
        if (!free) wall = Math.min(wall, apart(round, edge) * turn * flat);
        if (line) lit = Math.min(lit, Math.max(Math.abs(here - middle), run(own, edge)));
        continue;
      }
      const fine = cells(Math.max(r, n[0]));
      const door = (r > n[0] ? own : (n[1] + 0.5) / fine);
      const off = (apart(round, door) - 0.5 / fine) * turn * flat;
      const level = n[0] < r ? up : down;
      if (!free) wall = Math.min(wall, Math.hypot(level, Math.max(0, off)));
      if (line) {
        const beyond = n[0] < r ? here < middle : here > middle;
        if (beyond) lit = Math.min(lit, apart(round, door) * turn * flat);
        lit = Math.min(lit, Math.max(Math.abs(here - middle), run(own, door)));
      }
    }
    if (r === RINGS - 1) wall = Math.min(wall, down);
    const c = mix(ground, shade, step(0.2, 1.9, angle) * 0.8);
    return mix(mix(c, mark, step(2.6, 2.1, wall)), accent, step(3.9, 3.4, lit));
  };
}

/** Long splinters of cut glass that fly forwards out of the back into a white front, with leaves of gold between them. */
export function shard(): Design {
  /** From its point (to the back, up) `long` mm backwards, climbing at `turn` degrees. Cut along the middle like a gem: `top` and `foot` are the two halves. */
  const blade = (c: Ctx, [x, y]: Pt, long: number, wide: number, turn: number, top: string, foot: string, edge = 0) => {
    c.save();
    c.translate(x, -y);
    c.rotate((-turn * Math.PI) / 180);
    for (const [s, fill] of [[-1, top], [1, foot]] as const) {
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(long * 0.42, (s * wide) / 2);
      c.lineTo(long, s * wide * 0.12);
      c.lineTo(long, 0);
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    }
    if (edge) {
      // Gold along both edges, thickest at the shoulder and nothing at the point.
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(-edge * 3, 0);
        c.lineTo(long * 0.42, (s * wide) / 2 + s * edge);
        c.lineTo(long, s * wide * 0.12 + s * edge);
        c.lineTo(long, s * wide * 0.12);
        c.lineTo(long * 0.42, (s * wide) / 2);
        c.lineTo(0, 0);
        c.closePath();
        c.fillStyle = ACCENT;
        c.fill();
      }
    }
    c.restore();
  };
  const tone = (t: number) => `rgb(0,0,${Math.round(t * 255)})`;
  const pale = (t: number) => `rgb(${Math.round((1 - t) * 255)},0,${Math.round(t * 255)})`;
  const glass = sheet((c) => {
    c.fillStyle = MARK;
    c.fillRect(-190, -190, 380, 380);
    // Facets in the white.
    blade(c, [-190, -92], 300, 74, 20, pale(0.05), pale(0.13));
    blade(c, [-176, -30], 260, 46, 12, pale(0.1), pale(0.03));
    blade(c, [-170, 44], 260, 60, 16, pale(0.03), pale(0.1));
    blade(c, [-150, -128], 300, 50, 27, pale(0.12), pale(0.04));
    // The mass at the back, in splinters that lie over each other.
    c.fillStyle = tone(0.35);
    c.beginPath();
    c.moveTo(20, 190);
    c.lineTo(62, -60);
    c.lineTo(28, -190);
    c.lineTo(190, -190);
    c.lineTo(190, 190);
    c.fill();
    blade(c, [-34, -150], 300, 84, 48, tone(0.55), tone(0.8), 1.6);
    blade(c, [-46, 146], 300, 66, 8, tone(0.45), tone(0.75), 1.8);
    blade(c, [-104, 74], 330, 76, 13, tone(0), tone(0.3), 2.2);
    blade(c, [-66, -112], 330, 70, 37, tone(0.1), tone(0.45), 2.2);
    blade(c, [-28, 26], 280, 74, 19, tone(0.5), tone(0.85), 1.8);
    blade(c, [-104, -62], 330, 66, 25, tone(0), tone(0.28), 2.4);
    // A few single ones that have flown on.
    blade(c, [-62, 98], 190, 17, 9, MARK, pale(0.14), 1.3);
    blade(c, [-14, -4], 210, 20, 23, MARK, pale(0.14), 1.3);
    blade(c, [-30, -92], 230, 15, 33, MARK, pale(0.14), 1.3);
    blade(c, [-80, -40], 190, 9, 21, ACCENT, 'rgb(0,200,55)');
    blade(c, [4, 62], 190, 10, 15, ACCENT, 'rgb(0,200,55)');
    blade(c, [22, -70], 190, 9, 36, ACCENT, 'rgb(0,200,55)');
    blade(c, [-170, -86], 120, 13, 22, tone(0), tone(0.4), 1.2);
    blade(c, [-96, 152], 150, 13, 6, tone(0), tone(0.4), 1.2);
    blade(c, [10, 140], 180, 9, 9, ACCENT, 'rgb(0,200,55)');
    blade(c, [-150, 66], 84, 10, 14, tone(0), tone(0.4), 1);
  });
  return ([x, y, z]) => {
    // Seen from above and from behind they meet in a V. The crown is nearly level, so there the way to the middle counts as up.
    const up = y + 56 * step(125, 0, Math.abs(x)) * step(50, 122, y);
    return over(mark, glass, [Math.min(188, -z - Math.abs(x) * 0.5 + 30), -up]);
  };
}

/** The driver's initial, as big as the helmet and cut off by its edges. */
export function bigLetter(letter: string): Design {
  const draw = (flip: 1 | -1) =>
    sheet((c) => {
      const glyph = (paintIt: () => void) => {
        c.save();
        c.scale(flip, 1); // On the driver's right the sheet is seen in a mirror.
        c.transform(1, 0, -0.16, 1, 0, 0);
        c.font = '400 268px Anton';
        const m = c.measureText(letter);
        const wide = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
        c.translate(flip * 47, 122);
        c.scale(182 / wide, 1);
        c.translate(-wide / 2 + m.actualBoundingBoxLeft, 0);
        c.lineJoin = 'miter';
        paintIt();
        c.restore();
      };
      glyph(() => {
        c.strokeStyle = ACCENT;
        c.lineWidth = 20;
        c.strokeText(letter, 0, 0);
        c.strokeStyle = GROUND;
        c.lineWidth = 14;
        c.strokeText(letter, 0, 0);
        c.fillStyle = MARK;
        c.fillText(letter, 0, 0);
      });
    });
  const [left, right] = [draw(1), draw(-1)];
  return (p) => {
    const [x, y, z] = p;
    // Fine slanted lines in the ground, in the lean of the letter.
    const lines = Math.abs(((((z - y * 0.16) / 7) % 1) + 1) % 1 - 0.5) * 2;
    let c = mix(ground, shade, step(0.42, 0.58, lines) * 0.55);
    c = over(c, x >= 0 ? left : right, side(p));
    // A clean stripe over the middle, from the brow to the neck, and round the chin.
    const middle = Math.abs(x);
    if (y > 40 || z < 0) {
      c = mix(c, ground, step(27, 26.5, middle));
      c = mix(c, accent, step(19, 18.5, middle));
      c = mix(c, ground, step(5.5, 5, middle) );
    }
    return c;
  };
}

/** Five bands of the evening sky, round the visor like a track round a bend, on chocolate brown. The sun goes down at the back. */
export function sundown(): Design {
  const [brown, deep, cream] = ['#3a2117', '#2c1810', '#f3dfb8'].map(hex);
  const BANDS = ['#f6c645', '#f39a2d', '#e96a2a', '#cf4030', '#8f2a3c'].map(hex);
  const WIDE = 10.5;
  return ([x, y, z]) => {
    // How far it is from the line through the middle of the visor, which ends at the hinge.
    const d = Math.hypot(Math.min(0, z + 14), y - 8);
    let c = mix(brown, deep, step(40, -110, y));
    // Thin rays in the ground, from the hinge out.
    const ray = Math.abs((((Math.atan2(y - 8, z + 14) / Math.PI) * 48 + 100) % 1) - 0.5) * 2;
    c = mix(c, deep, step(0.45, 0.6, ray) * 0.55);
    const t = (d - 44) / WIDE;
    if (t > -0.22 && t < 5.22) {
      const k = Math.floor(t);
      c = k < 0 || k > 4 ? cream : mix(BANDS[k], brown, step(0.42, 0.47, Math.abs(t - k - 0.5)));
    }
    if (z < -60) {
      const [u, v] = [x, y + 2];
      const r = Math.hypot(u, v);
      const slat = v < 8 && ((((v - 8) / 9) % 1) + 1) % 1 > 0.92 - step(8, -40, v) * 0.55;
      if (r < 43) c = slat ? c : mix(BANDS[0], BANDS[3], step(38, -38, v));
    }
    return c;
  };
}
