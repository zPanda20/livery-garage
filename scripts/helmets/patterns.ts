/** The patterns among the helmets of Luke's fictional drivers. */
import { ACCENT, accent, away, crown, type Ctx, type Design, dice, GROUND, ground, hex, level, MARK, mark, mix, over, type P, type Pt, type Rgb, SHADE, shade, sheet, side, spots, step, trace, wrap } from './paper';

/** Warship camouflage: blocks of stripes that point every which way, so nobody can tell where the driver looks. */
export function dazzle(): Design {
  const random = dice(41);
  // Big planes cut the shell into blocks, a different cut on each side.
  const cuts = Array.from({ length: 8 }, () => {
    const [a, b] = [random() * Math.PI * 2, (random() - 0.5) * 1.6];
    return { n: [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)] as P, at: (random() - 0.5) * 120 };
  });
  const blocks = new Map<number, { turn: number; wide: number; bend: number; at: number }>();
  return (p) => {
    const [x, y, z] = p;
    let key = 0;
    cuts.forEach(({ n, at }, i) => (key |= (x * n[0] + y * n[1] + z * n[2] > at ? 1 : 0) << i));
    let block = blocks.get(key);
    if (!block) {
      const r = dice(key * 7919 + 13);
      block = { turn: Math.floor(r() * 6) * (Math.PI / 6) + 0.2, wide: [15, 21, 28][Math.floor(r() * 3)], bend: (r() - 0.5) * 0.008, at: r() * 30 };
      blocks.set(key, block);
    }
    const [u, v] = side(p);
    const s = Math.cos(block.turn) * u + Math.sin(block.turn) * v + block.bend * (u * u + v * v) * 0.5;
    const stripe = Math.abs(wrap((s + block.at) / block.wide) - 0.5) * 2;
    const c = mix(ground, mark, step(0.47, 0.53, stripe));
    // The chin in one bright colour, cut on two slants, with a line between it and the camouflage.
    const chin = -62 + (z < 40 ? (z - 40) * 0.62 : 0) - y;
    if (chin > 0) return mix(accent, shade, step(1, 0, Math.abs(wrap((y + z * 0.5) / 6) - 0.5) * 2 - 0.05) * 0.35);
    return mix(c, shade, step(-6, -5, chin));
  };
}

/** Waves off a woodblock print, higher towards the back, and a red sun on the crown. */
export function woodblock(): Design {
  /** One wave with its claw of foam. It breaks towards the front. */
  const wave = (c: Ctx, k: number) => {
    c.save();
    c.scale(k, k);
    c.beginPath();
    c.moveTo(120, 90);
    c.bezierCurveTo(84, 40, 74, -28, 18, -56);
    c.bezierCurveTo(-14, -70, -42, -56, -50, -34);
    c.bezierCurveTo(-34, -44, -18, -42, -8, -28);
    c.bezierCurveTo(6, -8, -6, 34, -60, 52);
    c.lineTo(-120, 90);
    c.closePath();
    c.fillStyle = MARK;
    c.fill();
    c.lineWidth = 2.6;
    c.strokeStyle = SHADE;
    c.stroke();
    c.save();
    c.clip();
    // Water climbing the back of the wave.
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.moveTo(106 - i * 17, 92);
      c.bezierCurveTo(70 - i * 12, 40, 62 - i * 9, -22 + i * 3, 12 - i * 3, -47 + i * 5);
      c.lineWidth = i % 2 ? 2.2 : 5.5;
      c.strokeStyle = i % 2 ? SHADE : GROUND;
      c.stroke();
    }
    c.restore();
    // The foam: a row of claws along the lip, each with a round knuckle.
    const lip: Pt[] = [[34, -48], [16, -60], [-4, -65], [-24, -62], [-41, -51], [-51, -36], [-54, -22]];
    for (const pass of [0, 1])
      lip.forEach(([x, y], i) => {
        const r = 11.5 - Math.abs(i - 3) * 1.1;
        c.beginPath();
        c.arc(x, y, r - (pass ? 2.4 : 0), 0, 7);
        c.fillStyle = pass ? GROUND : SHADE;
        c.fill();
        const a = 1.0 + i * 0.13 + 0.9;
        for (const d of [-0.5, 0.35]) {
          const w = pass ? 2.6 : 5;
          const l = pass ? 17 : 20;
          c.beginPath();
          c.moveTo(x + Math.cos(a + d + 1.4) * w, y + Math.sin(a + d + 1.4) * w);
          c.quadraticCurveTo(x + Math.cos(a + d + 0.3) * l * 0.8, y + Math.sin(a + d + 0.3) * l * 0.8, x + Math.cos(a + d) * l, y + Math.sin(a + d) * l);
          c.quadraticCurveTo(x + Math.cos(a + d - 0.3) * l * 0.4, y + Math.sin(a + d - 0.3) * l * 0.4, x + Math.cos(a + d - 1.4) * w, y + Math.sin(a + d - 1.4) * w);
          c.fill();
        }
      });
    c.restore();
  };
  const sea = sheet((c) => {
    c.lineJoin = 'round';
    for (const [x, y, k] of [[132, 8, 1.15], [44, 44, 1.02], [-52, 84, 0.78], [-138, 96, 0.6]] as const) {
      c.save();
      c.translate(x, y);
      wave(c, k);
      c.restore();
    }
    // Drops of spray.
    c.fillStyle = MARK;
    for (const [x, y, r] of [[-22, -34, 2.6], [-34, -22, 1.8], [-12, -48, 1.7], [58, -84, 2.8], [46, -74, 1.8], [70, -98, 1.8], [-98, 42, 1.8]] as const) {
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    }
  });
  return (p) => {
    const [x, y, z] = p;
    // The sky: thin lines of mist, closer together lower down.
    const line = Math.abs(wrap((y + 1.6 * Math.sin((x + z) / 26)) / 7) - 0.5) * 2;
    let c = mix(ground, mark, step(0.8, 0.92, line) * 0.34 * step(-0.2, 0.3, Math.sin(Math.atan2(x, z) * 3 + Math.floor(y / 21) * 2.1)));
    const [u, v] = crown(p);
    const d = Math.hypot(u, v + 22);
    if (y > 0) {
      c = mix(c, ground, step(63, 61, d));
      c = mix(c, accent, step(54, 53, d));
      c = mix(c, ground, d < 53 && y < 121 ? step(0.75, 0.85, Math.abs(wrap(v / 8.5) - 0.5) * 2) * step(-18, 6, v) : 0);
    }
    return over(c, sea, side(p));
  };
}

/** Woven strips sewn side by side: big calm blocks take turns with patterned ones, a step further on each strip. */
export function kente(): Design {
  const [gold, green, red, black] = ['#f4b21c', '#0f7d47', '#c8242b', '#14110f'].map(hex);
  const WIDE = 33;
  const LONG = 40;
  /** The patterned blocks, `a` and `b` from -1 to 1 across and along. */
  const weaves: ((a: number, b: number) => Rgb)[] = [
    (a, b) => [gold, black, gold, red][Math.min(3, Math.floor((Math.abs(a) + Math.abs(b)) * 2.6))],
    (a, b) => [black, gold, green][Math.floor(wrap(Math.abs(a) * 1.5 + b * 2.25, 3))],
    (a, b) => (Math.abs(b) > 0.74 ? red : [gold, black][wrap(Math.floor((a + 1) * 2.5) + Math.floor((b + 0.74) * 2.7), 2)]),
  ];
  return (p) => {
    const [u, v] = level(p);
    const strip = Math.floor((u - 40) / WIDE);
    const a = wrap((u - 40) / WIDE) * 2 - 1;
    const along = (v + strip * (LONG / 2)) / LONG;
    const n = Math.floor(along);
    const b = (along - n) * 2 - 1;
    let c: Rgb;
    if (wrap(n + strip, 2) === 0) {
      c = [red, green][wrap(strip, 2)];
      if (Math.abs(b) > 0.62) c = gold;
      if (Math.abs(b) > 0.72) c = black;
      if (Math.abs(b) > 0.82) c = gold;
      if (Math.abs(a) < 0.16 && Math.abs(b) < 0.3) c = gold;
    } else c = weaves[wrap(strip + n * 2, 3)](a, b);
    // Threads, and the seams between the strips.
    c = mix(c, black, 0.15 * wrap(Math.floor(u / 1.5) + Math.floor(v / 1.5), 2));
    return mix(c, black, step(0.93, 0.95, Math.abs(a)));
  };
}

/** The map of a mountain that doesn't exist: thin lines of height, every fifth one bold, and a summit behind each hinge. */
export function contour(): Design {
  const random = dice(1959);
  const hills = spots(random, 26, 44).map((at) => ({ at, high: (random() - 0.35) * 1.5, wide: 34 + random() * 30 }));
  const PEAK: P = [112, 14, -74];
  const height = (p: P) => {
    const q: P = [Math.abs(p[0]), p[1], p[2]];
    let h = 2.5 * Math.exp(-((away(q, PEAK) / 62) ** 2)) + 0.8 * Math.exp(-((away(q, PEAK) / 24) ** 2));
    for (const { at, high, wide } of hills) h += high * Math.exp(-((away(p, at) / wide) ** 2));
    return h * 4.4 + p[1] / 60;
  };
  const cross = sheet((c) => {
    c.save();
    c.translate(72, -12);
    trace(c, [[0, -7], [6.5, 4.5], [-6.5, 4.5]]);
    c.fillStyle = ACCENT;
    c.fill();
    c.restore();
  });
  return (p) => {
    const h = height(p);
    // How steep it is here, so that every line has the same width.
    const e = 0.6;
    const slope = Math.hypot(height([p[0] + e, p[1], p[2]]) - h, height([p[0], p[1] + e, p[2]]) - h, height([p[0], p[1], p[2] + e]) - h) / e + 1e-4;
    const to = Math.abs(h - Math.round(h)) / slope;
    const bold = Math.round(h) % 5 === 0;
    let c = mix(ground, shade, step(4, -4, h) * 0.55);
    // The highest ground is filled in.
    c = mix(c, mark, step(10, 10.05, h) * 0.32);
    c = mix(c, mark, step((bold ? 1.5 : 0.62) + 0.35, bold ? 1.5 : 0.62, to) * Math.min(1, 0.1 / slope + 0.75));
    const route = level(p);
    // The route to the top, in dashes.
    const way = Math.abs(route[1] - 74 + (route[0] + 150) * 0.12 + 13 * Math.sin(route[0] / 26));
    if (route[0] < 60 && route[0] > -200 && wrap(route[0] / 15) < 0.62) c = mix(c, accent, step(2.1, 1.6, way));
    return over(c, cross, side(p));
  };
}

/** Painted tiles that fall apart towards the back, where the wall behind them shows. */
export function azulejo(): Design {
  const [white, blue, light, wall, dark] = ['#f7f8f4', '#1c4fa1', '#7fabdc', '#c98f5b', '#12294f'].map(hex);
  const HALF = 21;
  const four = (a: number, b: number) => [Math.min(Math.abs(a), Math.abs(b)), Math.max(Math.abs(a), Math.abs(b))];
  /** The painting on a tile, `a` and `b` from its middle in mm. */
  const tile = (a: number, b: number): Rgb => {
    const [lo, hi] = four(a, b);
    const r = Math.hypot(a, b);
    const turn = Math.atan2(b, a);
    const corner = Math.hypot(HALF - Math.abs(a), HALF - Math.abs(b));
    let c = white;
    const petal = r - 12.5 * Math.abs(Math.cos(turn * 2)) ** 0.55;
    if (petal < 1.3) c = dark;
    if (petal < 0) c = blue;
    if (petal < -3.4 && Math.abs(Math.cos(turn * 2)) > 0.5) c = light;
    if (r < 3.8) c = dark;
    if (r < 2.6) c = white;
    // A leaf towards each corner, and a quarter of a ring that the neighbours complete.
    const leaf = Math.abs(hi - lo) / 3.4 + Math.abs(r - 16.5) / 5.5;
    if (leaf < 1) c = blue;
    if (corner < 10.5) c = blue;
    if (corner < 8.2) c = white;
    if (corner < 5.6) c = light;
    if (corner < 3.6) c = blue;
    if (hi > 17 && lo < 2.4) c = blue;
    return c;
  };
  const random = dice(1755);
  const shards = spots(random, 330, 15).map((at) => ({ at, gone: random(), shift: [(random() - 0.5) * 2, (random() - 0.5) * 2] as Pt }));
  return (p) => {
    let near = [Infinity, Infinity];
    let mine = shards[0];
    for (const shard of shards) {
      const d = away(p, shard.at);
      if (d < near[0]) [near, mine] = [[d, near[0]], shard];
      else if (d < near[1]) near[1] = d;
    }
    // How far the wall has crumbled at this piece: from behind the hinge to the back.
    const age = step(-20, -150, mine.at[2] - 14 * Math.sin(mine.at[1] / 26));
    // Tiles on the flanks are laid in height and length, on top they are laid from above.
    const [x, y, z] = p;
    const flat = y > 92 ? [x, z] : Math.abs(x) > Math.abs(z) * 0.75 || z < 0 && Math.abs(x) > 60 ? [z, y] : [x, y];
    const [a, b] = [wrap(flat[0] + mine.shift[0] * age * 5 + HALF, HALF * 2) - HALF, wrap(flat[1] + 8 + mine.shift[1] * age * 5 + HALF, HALF * 2) - HALF];
    let c = tile(a, b);
    c = mix(c, light, step(HALF - 0.9, HALF - 0.5, Math.max(Math.abs(a), Math.abs(b))));
    const rough = mix(wall, dark, 0.12 + 0.12 * Math.sin(x * 0.9 + Math.sin(y * 0.7) * 2) * Math.sin(z * 0.8));
    if (mine.gone < age * 0.72 - 0.06) return rough;
    const crack = (near[1] - near[0]) / 2;
    const gap = age * 1.9;
    if (gap > 0.12) {
      c = mix(c, rough, step(gap + 0.4, gap - 0.1, crack));
      if (crack > gap && crack < gap + 1) c = mix(c, dark, 0.35 * step(0.1, 0.3, age));
    }
    return c;
  };
}
