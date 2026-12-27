/** Ink, water and paper, among the helmets of Luke's fictional drivers. */
import { ACCENT, accent, beside, crown, type Ctx, type Design, dice, disc, draw, drift, fill, GROUND, ground, hex, level, MARK, mark, mix, over, type Pt, rear, SHADE, shade, sheet, side, smooth, step, tube, twice, wrap } from './paper';

/** Blades of grass along a line, `long` mm high. */
function grass(c: Ctx, random: () => number, at: (x: number) => number, long: number, colour: string): void {
  for (let x = -195; x < 195; x += 1.5) {
    const l = long * (0.35 + random() * 0.8);
    const lean = (random() - 0.35) * l * 0.9;
    fill(c, tube(smooth([[x, at(x) + 6], [x + lean * 0.3, at(x) - l * 0.6], [x + lean, at(x) - l]], false, 5), (t) => 1.25 * (1 - t), 6), colour);
  }
}

/** A lone swordsman in a straw hat crosses a hill, with a red moon low behind them. */
export function ronin(): Design {
  const random = dice(64);
  const hill = (x: number) => 84 - 15 * Math.exp(-(((x - 58) / 46) ** 2)) + 3 * Math.sin(x / 19);
  const art = sheet((c) => {
    c.lineJoin = 'round';
    // The wanderer, walking forwards.
    c.save();
    c.translate(64, 74);
    c.scale(1.36, 1.36);
    fill(c, tube([[34, -44], [-42, -8]], (t) => 1.9 * (t < 0.24 ? 1.5 : 1 - t * 0.3)), SHADE);
    fill(c, tube([[37, -36], [-14, -13]], (t) => 1.5 * (1 - t * 0.4)), SHADE);
    fill(c, smooth([[-6, -72], [6, -76], [15, -68], [21, -46], [28, -20], [40, -2], [27, -5], [30, 8], [19, -1], [16, 12], [6, 0], [-2, 3], [-13, 12], [-11, -8], [-17, -22], [-15, -44], [-13, -62]], true, 8), SHADE);
    // The hem of the cloak and a scarf blow back.
    fill(c, tube(smooth([[4, -70], [26, -76], [42, -68], [66, -78]]), (t) => 4.4 * (1 - t * 0.75)), MARK, 1.6, GROUND);
    fill(c, tube(smooth([[4, -68], [24, -66], [38, -58], [54, -60]]), (t) => 3.4 * (1 - t * 0.75)), MARK, 1.6, GROUND);
    fill(c, smooth([[-9, -86], [6, -87], [7, -72], [-7, -71]], true), SHADE);
    fill(c, [[-31, -80], [-3, -101], [1, -102], [28, -82], [14, -79], [-14, -77]], SHADE);
    draw(c, [[-27, -80.5], [-1, -99], [24, -82]], 0.9, GROUND);
    draw(c, [[-14, -79], [-1, -99], [10, -81]], 0.7, GROUND);
    c.restore();
    const soil: Pt[] = [];
    for (let x = -195; x <= 195; x += 5) soil.push([x, hill(x)]);
    fill(c, [...soil, [195, 195], [-195, 195]], SHADE);
    grass(c, random, hill, 21, SHADE);
    // Birds, a long way off.
    for (const [x, y, k] of [[-84, -78, 1], [-64, -88, 0.8], [-104, -92, 0.7], [-50, -74, 0.6]] as const) twiceAt(c, x, y, k);
  });
  function twiceAt(c: Ctx, x: number, y: number, k: number): void {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    for (const s of [1, -1]) {
      c.save();
      c.scale(s, 1);
      fill(c, tube(smooth([[0, 2], [5, -4], [12, -5], [18, 0]]), (t) => 1.6 * (1 - t)), SHADE);
      c.restore();
    }
    c.restore();
  }
  const gate = sheet((c) => {
    // A shrine gate at the back.
    twice(c, () => {
      fill(c, [[33, -34], [40, -34], [46, 100], [37, 100]], SHADE);
      fill(c, smooth([[-1, -52], [30, -53], [58, -60], [72, -68], [68, -54], [58, -46], [-1, -42]], false, 6), SHADE);
      fill(c, [[-1, -40], [56, -42], [55, -35], [-1, -33]], SHADE);
      fill(c, [[-1, -14], [54, -14], [54, -5], [-1, -5]], SHADE);
    });
    fill(c, [[-6, -34], [6, -34], [6, -14], [-6, -14]], MARK);
  });
  const MOON: Pt = [60, -8];
  return (p) => {
    const at = level(p);
    // Rice paper, and mist in three washes.
    let c = mix(ground, accent, 0.12 + 0.12 * drift(p, 60));
    for (const [y, k] of [[-20, 0.35], [-46, 0.35], [-66, 0.4]]) c = mix(c, accent, step(y + 5 * Math.sin(p[2] / 22 + p[0] / 31), y - 24, p[1]) * step(-90, -50, p[1] + 60) * k);
    const [dx, dy] = [at[0] - MOON[0], at[1] - MOON[1]];
    const d = Math.hypot(dx, dy) + 1.6 * drift(p, 9);
    // The moon is one round stroke of a wide brush that ran dry.
    const dry = Math.sin(d * 2.7 + Math.sin(d * 0.9) * 3) * 0.5 + 0.5;
    const turn = wrap(Math.atan2(dy, dx) / 6.283 + 0.12);
    c = mix(c, mark, step(64, 62, d) * (d > 46 && dry < step(0.62, 1, turn) * 0.75 ? 0.12 : 1));
    if (p[2] < 0) c = over(c, gate, rear(p));
    return over(c, art, at);
  };
}

/** Five petals each: a cherry blossom, seen from the front. */
function blossom(c: Ctx, [x, y]: Pt, r: number, turn: number, colour: string, dark: string, heart: string): void {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  for (let i = 0; i < 5; i++) {
    c.rotate((Math.PI * 2) / 5);
    const petal = smooth([[0, 0], [r * 0.46, -r * 0.42], [r * 0.42, -r * 0.88], [r * 0.12, -r], [0, -r * 0.84], [-r * 0.12, -r], [-r * 0.42, -r * 0.88], [-r * 0.46, -r * 0.42]], true, 5);
    fill(c, petal, colour, r * 0.09, dark);
  }
  for (let i = 0; i < 7; i++) {
    c.rotate((Math.PI * 2) / 7);
    draw(c, [[0, 0], [0, -r * 0.42]], r * 0.05, dark);
    disc(c, [0, -r * 0.44], r * 0.07, heart);
  }
  disc(c, [0, 0], r * 0.13, dark);
  c.restore();
}

/** Cherry blossom over a temple, in watercolour that runs from green sky into pink. */
export function hanami(): Design {
  const [deep, sky, pale, rose, wine, ink] = ['#10555f', '#3fa5a5', '#d8f0e6', '#ee5f92', '#8f1f4d', '#160f1a'];
  const random = dice(415);
  const branches: [Pt[], number][] = [
    [[[196, 96], [140, 66], [96, 50], [40, 56], [-20, 66], [-90, 62]], 7],
    [[[196, -30], [140, -46], [92, -80], [30, -86], [-40, -96], [-110, -88]], 6.4],
    [[[110, 54], [92, 20], [96, -14], [70, -40]], 4],
    [[[96, -78], [72, -104], [62, -138], [30, -160]], 3.6],
    [[[34, 56], [8, 84], [-34, 98]], 3],
    [[[-10, -92], [-44, -118], [-90, -122]], 3],
  ];
  const art = sheet((c) => {
    c.lineJoin = 'round';
    for (const [line, half] of branches) fill(c, tube(smooth(line), (t) => half * (1 - t * 0.86) * (1 + 0.16 * Math.sin(t * 40))), ink);
    // Flowers in clusters along the wood, small and dark ones first.
    const flowers: { at: Pt; r: number; tone: number }[] = [];
    for (const [line, half] of branches)
      for (let i = 0; i < 7 * half; i++) {
        const t = 0.12 + random() * 0.88;
        const knot = 14 * (0.4 + 0.6 * Math.abs(Math.sin(t * 9 + half)));
        flowers.push({ at: beside(smooth(line), t, (random() - 0.5) * 2 * knot), r: 4.5 + random() * 7, tone: random() });
      }
    flowers.sort((a, b) => a.r - b.r);
    for (const { at, r, tone } of flowers) blossom(c, at, r, random() * 6, tone < 0.3 ? wine : tone < 0.68 ? rose : tone < 0.86 ? '#ffb3cc' : '#fff0f4', tone < 0.3 ? '#5c0f30' : wine, tone < 0.3 ? rose : '#ffd977');
    for (let i = 0; i < 80; i++) {
      c.save();
      c.translate(random() * 380 - 190, random() * 380 - 190);
      c.rotate(random() * 6);
      fill(c, smooth([[0, 0], [2.6, -2.2], [1, -5.6], [-1.6, -3]], true, 5), random() < 0.6 ? rose : '#ffe0ea');
      c.restore();
    }
  });
  const temple = sheet((c) => {
    // Four roofs, each wider than the one above.
    twice(c, () => {
      for (let i = 0; i < 4; i++) {
        const [y, w] = [-92 + i * 46, 30 + i * 13];
        fill(c, smooth([[-1, y - 15], [w * 0.34, y - 9], [w * 0.8, y + 3], [w * 1.28, y], [w * 1.42, y - 9], [w * 1.36, y + 6], [w * 1.1, y + 12], [-1, y + 12]], false, 8), ink);
        fill(c, [[-1, y + 10], [w * 0.62, y + 10], [w * 0.68, y + 38], [-1, y + 38]], ink);
        for (let k = 0; k < 3; k++) fill(c, [[4 + k * w * 0.2, y + 16], [4 + k * w * 0.2 + w * 0.11, y + 16], [4 + k * w * 0.2 + w * 0.11, y + 30], [4 + k * w * 0.2, y + 30]], '#ffc978');
        draw(c, smooth([[0, y + 8], [w * 0.7, y + 7], [w * 1.2, y + 4]]), 1, wine);
      }
    });
    fill(c, tube([[0, -104], [0, -150]], (t) => 2.6 * (1 - t * 0.7)), ink);
    for (let i = 0; i < 4; i++) disc(c, [0, -114 - i * 8], 4 - i * 0.6, ink);
  });
  const wash = [deep, sky, pale, rose, wine].map(hex);
  return (p) => {
    // Water carries the colours: the height wanders, and every wash leaves an edge.
    const h = step(128, -128, p[1] + 20 * drift(p, 58) + 7 * drift(p, 21)) * 4;
    const i = Math.min(3, Math.floor(h));
    let c = mix(wash[i], wash[i + 1], step(0.12, 0.88, h - i));
    const tide = Math.abs(wrap(h * 1.7 + 0.12 * drift(p, 13)) - 0.5);
    c = mix(c, wash[2], step(0.05, 0.02, tide) * 0.3);
    if (p[2] < 0) c = over(c, temple, rear(p));
    return over(c, art, side(p));
  };
}

/** One circle in one breath, with a brush as wide as a hand. A crack in the shell is mended with gold. */
export function enso(): Design {
  const random = dice(108);
  const MIDDLE: Pt = [44, -2];
  const hairs = Array.from({ length: 64 }, () => random());
  const extras = sheet((c) => {
    // Drops that flew off the brush.
    for (let i = 0; i < 46; i++) {
      const a = -2.5 + random() * 1.9;
      const d = 92 + random() ** 2 * 80;
      const r = 0.6 + random() ** 3 * 4.6;
      const at: Pt = [MIDDLE[0] + Math.cos(a) * d, MIDDLE[1] + Math.sin(a) * d];
      disc(c, at, r, MARK);
      if (r > 1.8) fill(c, tube([at, [at[0] + Math.cos(a) * r * 4, at[1] + Math.sin(a) * r * 4]], (t) => r * 0.7 * (1 - t)), MARK);
    }
    // The painter's seal.
    c.save();
    c.translate(-104, 78);
    c.rotate(-0.06);
    fill(c, smooth([[-13, -13], [0, -13.6], [13, -13], [13.4, 0], [13, 13], [0, 13.4], [-13, 13], [-13.5, 0]], true, 5), ACCENT);
    c.strokeStyle = GROUND;
    for (const line of [[[-8, -7], [8, -7]], [[-8, 0], [8, 0]], [[0, -7], [0, 8]], [[-8, 0], [-8, 8], [8, 8], [8, 0]]] as Pt[][]) draw(c, line, 2.4, GROUND);
    c.restore();
  });
  // The crack: over the crown and down the far side, with branches.
  const cracks = sheet((c) => {
    c.lineJoin = 'round';
    const crack = (from: Pt, a: number, long: number, wide: number) => {
      const line: Pt[] = [from];
      for (let d = 0, [x, y] = from; d < long; d += 13) {
        const b = a + (random() - 0.5) * 1.5;
        x += Math.cos(b) * 13;
        y += Math.sin(b) * 13;
        line.push([x, y]);
        if (wide > 1.6 && random() < 0.38) crack([x, y], a + (random() < 0.5 ? 1 : -1) * (0.6 + random() * 0.7), long * 0.34, wide * 0.55);
      }
      fill(c, tube(line, (t) => wide * (1 - t * 0.7)), ACCENT);
    };
    crack([-20, 190], -1.35, 330, 2.1);
    crack([20, 10], -0.2, 170, 1.8);
  });
  return (p) => {
    const at = level(p);
    // Handmade paper: soft fibres.
    let c = mix(ground, shade, 0.05 + 0.05 * drift(p, 34) + (Math.abs(drift(p, 11)) < 0.012 ? 0.28 : 0));
    if (p[1] > 20) c = over(c, cracks, crown(p));
    const [dx, dy] = [at[0] - MIDDLE[0], at[1] - MIDDLE[1]];
    // Where the brush is on its way round (0 to 1), and how far across it a hair is.
    const way = wrap(Math.atan2(dy, dx) / 6.283 - 0.17);
    const r = Math.hypot(dx, dy) - (79 + 4 * Math.sin(way * 6.283 + 1) - 7 * step(0.86, 1, way));
    const half = 19 - 6 * way + 2.5 * Math.sin(way * 9);
    const across = r / half;
    if (Math.abs(across) < 1 && way < 0.955) {
      const n = (across + 1) * 31.5;
      const hair = hairs[Math.floor(n)] * (1 - (n % 1)) + hairs[Math.floor(n) + 1] * (n % 1);
      // It starts wet and ends dry, hair by hair.
      const ink = step(0.03, -0.06, way - 0.4 - hair * 1.05 + 0.1 * Math.sin(way * 60 + n));
      const edge = step(1, 0.93, Math.abs(across) + 0.05 * drift(p, 5));
      c = mix(c, mark, edge * Math.max(ink, 0.05) * step(0, 0.012, way + 0.01 * hair) * step(0.955, 0.9, way + 0.05 * hair));
    }
    return over(c, extras, at);
  };
}

/** Paper cranes, folded from one sheet each, fly round a helmet that is creased like the paper they came from. */
export function paperCrane(): Design {
  /** A facet: its corners and how much light it gets, from -1 (shade) to 1 (plain paper). */
  const crane = (c: Ctx, x: number, y: number, k: number, turn: number) => {
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    c.scale(k, k);
    c.lineJoin = 'round';
    const facets: [Pt[], string][] = [
      // The far wing, then tail, neck and body, then the near wing.
      [[[6, -8], [40, -86], [34, -6]], 'rgb(120,0,120)'],
      [[[6, -8], [40, -86], [16, -60]], 'rgb(170,0,70)'],
      [[[18, 10], [82, -34], [36, 14]], 'rgb(200,0,40)'],
      [[[18, 10], [82, -34], [26, -2]], MARK],
      [[[-14, 8], [-62, -44], [-30, 14]], 'rgb(195,0,45)'],
      [[[-14, 8], [-62, -44], [-20, -4]], MARK],
      [[[-62, -44], [-84, -28], [-57, -36]], ACCENT],
      [[[-32, 6], [4, 34], [2, -10]], 'rgb(215,0,30)'],
      [[[38, 4], [4, 34], [2, -10]], 'rgb(150,0,85)'],
      [[[-26, 0], [-20, -92], [6, -12]], MARK],
      [[[36, -2], [-20, -92], [6, -12]], 'rgb(180,0,60)'],
      [[[-26, 0], [6, -12], [4, 20]], 'rgb(225,0,20)'],
      [[[36, -2], [6, -12], [4, 20]], 'rgb(165,0,75)'],
    ];
    for (const [line, colour] of facets) fill(c, line, colour, 0.9, colour);
    draw(c, [[-20, -92], [6, -12], [4, 34]], 0.8, 'rgb(110,0,90)');
    c.restore();
  };
  const flight = sheet((c) => {
    crane(c, 74, 26, 1.06, -0.1);
    crane(c, -56, 80, 0.66, -0.16);
    crane(c, -30, -76, 0.72, -0.2);
    crane(c, -124, 66, 0.36, -0.12);
    crane(c, -104, -80, 0.42, -0.2);
  });
  const S = 46;
  return (p) => {
    const [u, v] = side(p);
    // The creases of a crane, unfolded: squares, their diagonals and halves, with one tone for each triangle.
    const [a, b] = [u / S + 0.35, v / S + 0.2];
    const [i, j] = [Math.floor(a), Math.floor(b)];
    const [f, g] = [a - i, b - j];
    const flip = (i + j) % 2 !== 0;
    const d = flip ? 1 - f - g : f - g;
    const tone = dice((i * 71 + j * 29 + (d > 0 ? 7 : 0) + 900) * 13)();
    let c = mix(ground, tone > 0.5 ? accent : shade, Math.abs(tone - 0.5) * (0.52 - 0.3 * step(40, -40, p[2])));
    const crease = Math.min(Math.abs(d) / Math.SQRT2, f, 1 - f, g, 1 - g) * S;
    c = mix(c, accent, step(0.8, 0.35, crease) * 0.5);
    return over(c, flight, [u, v]);
  };
}

/** Clouds as they are carved over a temple gate: rolled up, one in front of the other, and gold where the sun is. */
export function nimbus(): Design {
  const random = dice(7);
  /** One roll of cloud. */
  const roll = (c: Ctx, [x, y]: Pt, r: number, s: number, gold: boolean) => {
    c.save();
    c.translate(x, y);
    c.scale(s, 1);
    disc(c, [0, 0], r + 1.5, SHADE);
    disc(c, [0, 0], r, gold ? ACCENT : MARK);
    const spiral: Pt[] = [];
    for (let a = 0; a < 11.4; a += 0.16) {
      const d = r * 0.8 * (1 - a / 12.4);
      spiral.push([Math.cos(a - 0.6) * d, Math.sin(a - 0.6) * d]);
    }
    fill(c, tube(spiral, (t) => Math.max(0.7, r * 0.062) * (1 - t * 0.4)), SHADE);
    c.restore();
  };
  const bank = (c: Ctx, line: Pt[], size: number) => {
    const path = smooth(line);
    const rolls: { at: Pt; r: number }[] = [];
    for (let t = 0; t <= 1; t += 0.075) rolls.push({ at: beside(path, t, (random() - 0.5) * size * 0.7), r: size * (0.62 + 0.5 * Math.sin(Math.PI * Math.min(1, t + 0.12)) + random() * 0.22) * (t > 0.86 ? 0.55 : 1) });
    // A long tail drawn out by the wind.
    const end = path[path.length - 1];
    for (const dy of [0, size * 0.45]) fill(c, tube(smooth([[end[0] + size * 1.6, end[1] + dy], [end[0], end[1] + dy * 0.9], [end[0] - size * 2.4, end[1] + dy * 0.4]]), (t) => size * 0.2 * (1 - t) ** 0.6), MARK, 2.4);
    rolls.sort((a, b) => a.at[1] - b.at[1]);
    for (const { at, r } of rolls) roll(c, at, r, random() < 0.5 ? 1 : -1, random() < 0.17);
  };
  const art = sheet((c) => {
    bank(c, [[190, -92], [128, -84], [70, -100], [8, -88]], 19);
    bank(c, [[190, 6], [140, -14], [96, 8], [44, 2]], 21);
    bank(c, [[196, 66], [130, 74], [60, 62], [-10, 80], [-60, 74]], 23);
    bank(c, [[180, 116], [110, 108], [30, 108], [-50, 106], [-130, 96]], 19);
  });
  const top = sheet((c) => {
    // The sun on the crown, half behind a cloud.
    disc(c, [0, 26], 37, SHADE);
    disc(c, [0, 26], 34.5, ACCENT);
    disc(c, [0, 26], 27, SHADE);
    disc(c, [0, 26], 25.5, ACCENT);
  });
  return (p) => {
    const [, y] = p;
    // The sky in flat bands that get lighter towards the ground.
    const h = (y + 5 * Math.sin(p[2] / 30 + p[0] / 40)) / 21;
    let c = mix(shade, ground, 0.35 + 0.65 * step(6, -1, Math.floor(h)));
    c = mix(c, mark, step(0.1, 0.05, Math.abs(wrap(h) - 0.5) - 0.42) * 0 + step(0.045, 0.02, Math.min(wrap(h), 1 - wrap(h))) * 0.35);
    if (y > 40) c = over(c, top, crown(p));
    return over(c, art, level(p));
  };
}
