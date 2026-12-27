/** The metallic and the bold ones among the helmets of Luke's fictional drivers. */
import { ACCENT, accent, away, crown, type Ctx, type Design, dice, ground, hex, level, MARK, mark, mix, over, type P, type Pt, SHADE, shade, sheet, side, spots, step, trace, wrap } from './paper';

/** Curved blades sweep back from the visor, each with a sharp light edge. */
export function ultraviolet(): Design {
  const blades = sheet((c) => {
    c.lineJoin = 'miter';
    // From the back to the front, so that each lies over the one behind it.
    const all: [number, number, number, number, number][] = [
      // where it starts (along, down), how long, how wide, which way
      [60, 78, 150, 40, -34],
      [40, -78, 150, 36, -20],
      [28, 46, 160, 40, -24],
      [22, -34, 160, 38, -12],
      [10, 6, 170, 42, -16],
      [-60, -92, 170, 30, -14],
      [-120, -66, 190, 26, -20],
      [-20, 92, 130, 34, -26],
      [-90, 74, 140, 32, -12],
      [-170, 92, 150, 34, -10],
    ];
    all.forEach(([x, y, long, wide, turn], i) => {
      c.save();
      c.translate(x, y);
      c.rotate((turn * Math.PI) / 180);
      const shape = (w: number) => {
        c.beginPath();
        c.moveTo(-long * 0.3, 0);
        c.bezierCurveTo(long * 0.1, -w * 0.75, long * 0.55, -w * 0.7, long * 0.9, -w * 0.9);
        c.bezierCurveTo(long * 0.62, -w * 0.1, long * 0.3, w * 0.55, -long * 0.3, 0);
        c.closePath();
      };
      shape(wide * 1.22);
      c.fillStyle = SHADE;
      c.fill();
      shape(wide);
      const g = c.createLinearGradient(0, -wide * 0.8, 0, wide * 0.4);
      const tone = i % 3 === 2 ? '0,150,40' : '255,0,0';
      g.addColorStop(0, `rgb(${tone})`);
      g.addColorStop(1, i % 3 === 2 ? 'rgb(60,40,110)' : 'rgb(70,0,150)');
      c.fillStyle = g;
      c.fill();
      // The edge that catches the light.
      c.beginPath();
      c.moveTo(-long * 0.3, 0);
      c.bezierCurveTo(long * 0.1, -wide * 0.75, long * 0.55, -wide * 0.7, long * 0.9, -wide * 0.9);
      c.bezierCurveTo(long * 0.55, -wide * 0.54, long * 0.1, -wide * 0.52, -long * 0.3, 0);
      c.closePath();
      c.fillStyle = ACCENT;
      c.fill();
      c.restore();
    });
  });
  return (p) => {
    const [u, v] = side(p);
    // Thin lines in the ground, all with the bend of the blades.
    const line = Math.abs(wrap((v + u * 0.3 + 6 * Math.sin(u / 40)) / 5.5) - 0.5) * 2;
    return over(mix(ground, mark, step(0.72, 0.9, line) * 0.3), blades, [u, v]);
  };
}

/** Ice cut like a gem: flat faces that each catch the light at their own angle, on polished metal. */
export function glacier(): Design {
  const tips = spots(dice(77), 60, 34);
  /** Stretched along a slant, so that the pieces look split and not like pebbles. */
  const slant = ([x, y, z]: P): P => [x, y * 0.72 + z * 0.3, z * 0.85 - y * 0.25];
  const at = tips.map(slant);
  return (p) => {
    const [x, y, z] = p;
    const q = slant(p);
    // The three nearest tips. The first two say which face this is: a triangle from a tip to one edge.
    const near = at.map((t, i) => [away(q, t), i]).sort((a, b) => a[0] - b[0]);
    const [[one, i], [two, j], [three]] = near;
    const light = dice(i * 131 + j * 17 + 5)();
    // The ice ends in long teeth above bare metal, high in front and low behind.
    const teeth = Math.abs(wrap((Math.atan2(Math.abs(x), z) * 128) / 31) - 0.5) * 2;
    const foot = y + 22 + z * 0.2 + teeth * (16 + 16 * dice(Math.floor((Math.atan2(Math.abs(x), z) * 128) / 31) + 40)()) - 12;
    if (foot < 0) {
      // Chrome: sky, a dark horizon, and the ground below it.
      const h = y + 78 + 5 * Math.sin(Math.atan2(x, z) * 3);
      let c = h > 0 ? mix(shade, accent, step(0, 34, h) ** 0.7) : mix(accent, mix(shade, accent, 0.45), step(0, -42, h));
      if (h > 0) c = mix(c, ground, 0.3 * step(10, 50, h));
      return mix(c, shade, step(-3.4, -2.6, foot) * 0.9);
    }
    let c = light > 0.6 ? mix(ground, accent, (light - 0.6) * 2.4) : mix(ground, mark, (0.6 - light) * 1.6);
    c = mix(c, shade, step(70, -70, y) * 0.3 * (1 - light));
    // Thin bright edges, round the pieces and between their faces.
    c = mix(c, accent, step(1.5, 0.9, (two - one) / 2) * 0.95);
    return mix(c, accent, step(1.1, 0.4, (three - two) / 2) * 0.6);
  };
}

/** Bolts out of the crown run down raw carbon, and branch as they go. */
export function lightningRod(): Design {
  let random = dice(1752);
  let grow = false;
  let thin = 1;
  const bolt = (c: Ctx, from: Pt, to: Pt, wide: number, branches: number) => {
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const [ux, uy] = [(to[0] - from[0]) / long, (to[1] - from[1]) / long];
    const n = Math.max(3, Math.round(long / 25));
    const line: Pt[] = [from];
    for (let i = 1; i < n; i++) {
      const s = (i % 2 ? 1 : -1) * (9 + random() * 7) * (long > 90 ? 1 : 0.6);
      const t = (i + (i % 2 ? 0.32 : -0.32)) / n;
      line.push([from[0] + ux * long * t - uy * s, from[1] + uy * long * t + ux * s]);
    }
    line.push(to);
    // Each stretch is a wedge, so the bolt gets thinner to a point.
    const half = (i: number) => ((wide * thin) / 2) * (1 - i / line.length) ** 0.75;
    const left = line.map(([x, y], i): Pt => [x - uy * half(i) * 1.1 + ux * half(i) * 0.9, y + ux * half(i) * 1.1 + uy * half(i) * 0.9]);
    const right = line.map(([x, y], i): Pt => [x + uy * half(i) * 1.1 - ux * half(i) * 0.9, y - ux * half(i) * 1.1 - uy * half(i) * 0.9]);
    left[line.length - 1] = right[line.length - 1] = to;
    for (let b = 0; b < branches; b++) {
      const i = 1 + Math.floor(random() * (line.length - 3));
      const s = random() < 0.5 ? 1 : -1;
      const l = long * (0.22 + random() * 0.16);
      const a = Math.atan2(uy, ux) + s * (0.5 + random() * 0.35);
      bolt(c, line[i], [line[i][0] + Math.cos(a) * l, line[i][1] + Math.sin(a) * l], wide * 0.5, 0);
    }
    trace(c, [...left, ...right.reverse()]);
    c.fill();
    if (grow) c.stroke();
  };
  const paths = (c: Ctx) => {
    bolt(c, [6, -190], [52, 104], 25, 4);
    bolt(c, [92, -170], [128, 70], 17, 3);
    bolt(c, [-66, -170], [-104, -58], 14, 2);
    bolt(c, [-40, 66], [-176, 96], 15, 2);
  };
  /** The same bolts, `more` mm wider all round or only a `share` of their width. */
  const bolts = (more: number, colour: string, share = 1) =>
    sheet((c) => {
      random = dice(1752);
      c.fillStyle = c.strokeStyle = colour;
      c.lineWidth = more * 2;
      grow = more > 0;
      thin = share;
      paths(c);
    });
  const layers = [bolts(7, 'rgba(255,0,0,0.13)'), bolts(3.6, 'rgba(255,0,0,0.2)'), bolts(0, MARK), bolts(0, ACCENT, 0.34)];
  return (p) => {
    // Woven carbon: two directions of thread that take turns.
    const [u, v] = side(p);
    const [a, b] = [Math.floor((u + v) / 4.6), Math.floor((u - v) / 4.6)];
    const warp = wrap(a + b, 4) < 2;
    const thread = Math.abs(wrap((warp ? u - v : u + v) / 4.6) - 0.5) * 2;
    const carbon = mix(ground, shade, (warp ? 0.15 : 0.75) + 0.2 * thread);
    return layers.reduce((c, layer) => over(c, layer, [u, v]), carbon);
  };
}

/** Matte on one side, bright on the other, and everything that crosses the middle changes colour. */
export function halfAndHalf(): Design {
  return (p) => {
    const [x, y, z] = p;
    const bright = x > 0;
    const [one, two] = bright ? [mark, ground] : [ground, mark];
    const [u, v] = level(p);
    let c = one;
    // A fine grid of dots that is only just there.
    const dot = Math.hypot(wrap(u, 9) - 4.5, wrap(v + (Math.floor(u / 9) % 2) * 4.5, 9) - 4.5);
    c = mix(c, shade, step(1.35, 0.9, dot) * (bright ? 0.42 : 0.9));
    // Rings behind the hinge, and three bars that run off to the back.
    const d = Math.hypot(u - 34, v - 4);
    if (d < 58) c = d < 20 ? one : d < 33 ? two : d < 39 ? one : d < 45 ? accent : d < 50 ? one : two;
    else if (u > 34 && Math.abs(v - 4) < 45) {
      const bar = Math.abs(v - 4);
      if (bar < 9) c = two;
      else if (bar > 15 && bar < 19) c = accent;
      else if (bar > 26 && bar < 45) c = two;
    }
    // A thin line down the middle.
    if (y > 20 || z < 0 || y < -40) c = mix(c, accent, step(2.6, 2.1, Math.abs(x)));
    return c;
  };
}

/** Radio waves leave the ear and fade out on their way round the helmet. */
export function signal(): Design {
  const EAR: P = [120, 4, -52];
  return (p) => {
    const [x, y, z] = p;
    const d = away([Math.abs(x), y, z], EAR);
    // The waves come in bursts: some rings are thick, some thin, some are missing in part.
    const turn = Math.atan2(y - EAR[1], -(z - EAR[2]));
    const ring = Math.floor(d / 13);
    const at = Math.abs(d / 13 - ring - 0.5) * 13;
    const r = dice(ring * 31 + 7);
    const [from, much] = [r() * 6.28, 0.62 + r() * 0.3];
    const on = wrap((turn - from) / 6.283);
    // An open ring gets thinner towards its two ends.
    const part = ring < 3 ? 1 : step(0, 0.16, Math.min(on, much - on));
    const wide = [5.8, 2.4, 4, 1.8][ring % 4] * part;
    const fade = step(250, 60, d);
    // A quiet grid like graph paper.
    const grid = Math.max(step(0.93, 0.97, Math.abs(wrap(y / 14) - 0.5) * 2), step(0.93, 0.97, Math.abs(wrap((Math.atan2(x, z) * 100) / 14) - 0.5) * 2));
    let c = mix(ground, shade, grid * 0.8);
    const glow = Math.exp(-((Math.max(0, at - wide / 2) / 3.4) ** 2));
    if (wide > 0.3 && d > 13) {
      c = mix(c, mark, glow * 0.34 * fade * part);
      c = mix(c, mark, step(wide / 2 + 0.4, wide / 2 - 0.3, at) * (0.25 + 0.75 * fade));
      if (wide > 3) c = mix(c, accent, step(wide / 2 - 0.9, wide / 2 - 1.6, at) * fade);
    }
    c = mix(c, mark, step(13, 12.4, d));
    return mix(c, accent, step(8, 7.4, d));
  };
}

/** Flowers for the Day of the Dead: big marigolds, magenta ones between them, and loose petals on black. */
export function marigold(): Design {
  const [night, orange, gold, red, pink, leaf] = ['#120d18', '#f47a12', '#ffc22e', '#b93a0c', '#e0267d', '#1f6b52'];
  const random = dice(1102);
  const flower = (c: Ctx, x: number, y: number, r: number, [out, middle, line]: string[]) => {
    c.save();
    c.translate(x, y);
    c.rotate(random() * 6.28);
    c.lineWidth = 0.9;
    c.strokeStyle = line;
    const rows = Math.max(4, Math.round(r / 6.5));
    for (let k = 0; k < rows; k++) {
      const at = r * (1 - k / rows);
      const n = Math.max(6, Math.round(8 + at / 3.4));
      c.fillStyle = `#${hex(out).map((v, i) => Math.round(v + (hex(middle)[i] - v) * (k / (rows - 1))).toString(16).padStart(2, '0')).join('')}`;
      for (let i = 0; i < n; i++) {
        c.save();
        c.rotate(((i + (k % 2) * 0.5) / n) * Math.PI * 2);
        const w = (Math.PI * at) / n + 1;
        // A petal with a frilled end.
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(at * 0.78, -w);
        c.quadraticCurveTo(at * 1.02, -w * 1.05, at * 0.98, -w * 0.4);
        c.quadraticCurveTo(at * 1.07, 0, at * 0.98, w * 0.4);
        c.quadraticCurveTo(at * 1.02, w * 1.05, at * 0.78, w);
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
      }
    }
    c.restore();
  };
  const WARM = [orange, gold, red];
  const COOL = [pink, '#ff86b8', '#7d1048'];
  const flank = sheet((c) => {
    const leaves = (x: number, y: number, a: number, l: number) => {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      for (let k = 0; k < 7; k++)
        for (const s of [1, -1]) {
          c.save();
          c.translate((k / 7) * l, 0);
          c.rotate(s * 0.75);
          c.beginPath();
          c.ellipse(9 - k * 0.6, 0, 9 - k * 0.6, 2.9, 0, 0, 7);
          c.fillStyle = leaf;
          c.fill();
          c.restore();
        }
      c.restore();
    };
    leaves(70, 10, -1.9, 100);
    leaves(60, 20, 2.75, 128);
    leaves(100, 0, -0.75, 80);
    leaves(90, 40, 0.95, 80);
    leaves(40, -70, -2.75, 110);
    // Loose petals, more of them close to the flowers.
    for (let i = 0; i < 90; i++) {
      const [a, d] = [random() * 6.28, 66 + random() ** 1.4 * 130];
      c.save();
      c.translate(62 + Math.cos(a) * d, 4 + Math.sin(a) * d);
      c.rotate(random() * 6.28);
      c.beginPath();
      const s = 2.2 + random() * 2.4;
      c.moveTo(-s * 1.5, 0);
      c.quadraticCurveTo(0, -s * 1.3, s * 1.5, -s * 0.5);
      c.quadraticCurveTo(s * 1.2, 0, s * 1.5, s * 0.5);
      c.quadraticCurveTo(0, s * 1.3, -s * 1.5, 0);
      c.fillStyle = [orange, gold, pink][i % 3];
      c.fill();
      c.restore();
    }
    flower(c, 118, 66, 27, COOL);
    flower(c, 132, -40, 30, COOL);
    flower(c, 14, -84, 25, COOL);
    flower(c, 4, 82, 22, COOL);
    flower(c, 66, 4, 56, WARM);
    flower(c, 72, -74, 24, WARM);
    flower(c, 62, 84, 24, WARM);
    flower(c, -52, 78, 17, WARM);
    flower(c, -46, -92, 17, WARM);
    flower(c, 152, 14, 17, WARM);
  });
  const top = sheet((c) => {
    flower(c, 0, 14, 38, WARM);
  });
  const black = hex(night);
  return (p) => {
    const [x, y, z] = p;
    // Paper cut-outs in the dark ground: rows of small arches.
    const a = Math.atan2(x, z) * 100;
    const row = Math.floor(y / 15);
    const arch = Math.hypot(wrap(a + (row % 2) * 7.5, 15) - 7.5, wrap(y, 15));
    let c = mix(black, hex(pink), Math.abs(arch - 6.6) < 0.65 || Math.abs(arch - 3) < 0.5 ? 0.24 * step(95, 70, y) : 0);
    c = over(c, flank, side(p));
    return y > 60 ? over(c, top, crown(p)) : c;
  };
}
