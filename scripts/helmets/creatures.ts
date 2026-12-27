/** The creatures among the helmets of Luke's fictional drivers. */
import { ACCENT, accent, type Ctx, crown, type Design, face, globe, GROUND, ground, hex, MARK, mark, mix, over, type Pt, rear, SHADE, shade, sheet, side, step, trace, wrap } from './paper';

/** A bird on fire: rows of feathers stand round the whole visor like a ruff, gold at the root and flaming at the tips. */
export function firebird(): Design {
  /** Along the edge of the visor, `off` mm away from it, from the chin round the hinge to the brow. */
  const edge = (t: number, off: number): { at: Pt; out: number } => {
    const [straight, bend] = [186, Math.PI * off];
    const s = t * (straight * 2 + bend);
    if (s < straight) return { at: [s - straight, off - 8], out: 90 };
    if (s > straight + bend) return { at: [straight + bend - s, -off - 8], out: -90 };
    const a = Math.PI / 2 - (s - straight) / off;
    return { at: [Math.cos(a) * off + 14, Math.sin(a) * off - 8], out: (a * 180) / Math.PI };
  };
  const feathers = sheet((c) => {
    c.lineJoin = 'round';
    const row = (off: number, count: number, long: number, wide: number, root: string, tip: string) => {
      // From both ends towards the hinge, so that the ones behind it lie on top.
      const order = Array.from({ length: count }, (_, i) => i).sort((a, b) => Math.abs(b - count / 2) - Math.abs(a - count / 2));
      for (const i of order) {
        const { at, out } = edge((i + 0.5) / count, off);
        // They all lean back, as if the bird were flying forwards.
        const lean = (out * 0.52 * Math.PI) / 180;
        const l = long * (0.86 + 0.14 * Math.cos((out * Math.PI) / 180)) * (i % 2 ? 1 : 1.12);
        c.save();
        c.translate(...at);
        c.rotate(lean);
        c.beginPath();
        c.moveTo(-l * 0.25, -wide * 0.3);
        c.bezierCurveTo(l * 0.2, -wide * 0.72, l * 0.62, -wide * 0.62, l, -Math.sign(out) * wide * 0.22);
        c.bezierCurveTo(l * 0.7, wide * 0.34, l * 0.3, wide * 0.72, -l * 0.25, wide * 0.3);
        c.closePath();
        const g = c.createLinearGradient(0, 0, l, 0);
        g.addColorStop(0.1, root);
        g.addColorStop(0.95, tip);
        c.fillStyle = g;
        c.fill();
        c.strokeStyle = SHADE;
        c.lineWidth = 1.8;
        c.stroke();
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(l * 0.72, 0);
        for (const k of [0.3, 0.5]) for (const s of [-1, 1]) {
          c.moveTo(l * k, 0);
          c.lineTo(l * (k + 0.16), s * wide * 0.3);
        }
        c.lineWidth = 0.9;
        c.stroke();
        c.restore();
      }
    };
    row(64, 25, 62, 27, ACCENT, 'rgb(0,60,120)');
    row(50, 25, 44, 23, 'rgb(90,165,0)', ACCENT);
    row(38, 25, 31, 18, MARK, 'rgb(130,125,0)');
    row(30, 30, 19, 11, 'rgb(255,0,0)', MARK);
  });
  return (p) => {
    // Embers glow in the ground.
    const { round, down, wide, high } = globe(p);
    const scale = Math.max(Math.abs(wrap(round * 44 + Math.floor((down * high) / 9) * 0.5) - 0.5) * (wide / 44), Math.abs(wrap((down * high) / 9) - 0.5) * 9);
    const c = mix(mix(ground, shade, step(20, -110, p[1]) * 0.6), shade, step(3.2, 3.9, scale) * 0.4);
    return over(c, feathers, side(p));
  };
}

/** Two koi swim round the visor, one on each side, over a pearl shell with rings on the water. */
export function koi(): Design {
  const [pearl, ring, ink, red, white] = ['#dfe9e6', '#8fb9bd', '#16283f', '#dc3222', '#fffefa'];
  const fish = (c: Ctx, spine: (t: number) => Pt, wide: number, spots: [number, number, number][]) => {
    const N = 90;
    const at = (t: number, off: number): Pt => {
      const [a, b] = [spine(Math.max(0, t - 0.01)), spine(Math.min(1, t + 0.01))];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const p = spine(t);
      return [p[0] - ((b[1] - a[1]) / l) * off, p[1] + ((b[0] - a[0]) / l) * off];
    };
    /** Half the body's width, from the tail (0) to the mouth (1). */
    const half = (t: number) => wide * (t < 0.62 ? 0.16 + 0.84 * Math.sin(((t / 0.62) * Math.PI) / 2) ** 1.3 : Math.sqrt(Math.max(0, 1 - ((t - 0.62) / 0.38) ** 2.6)));
    const fin = (t: number, s: number, long: number, back: number, spread: number) => {
      const [root, tip, end] = [at(t, s * half(t) * 0.7), at(t - back, s * (half(t) + long)), at(t - spread, s * half(t - spread) * 0.8)];
      const middle = at(t - back * 1.25, s * (half(t) + long * 0.55));
      c.beginPath();
      c.moveTo(...root);
      c.quadraticCurveTo(...at(t - back * 0.2, s * (half(t) + long * 0.9)), ...tip);
      c.quadraticCurveTo(...middle, ...end);
      c.closePath();
      c.fillStyle = white;
      c.fill();
      c.lineWidth = 1.6;
      c.stroke();
      c.lineWidth = 0.7;
      for (const k of [0.25, 0.5, 0.75]) {
        c.beginPath();
        c.moveTo(root[0] + (end[0] - root[0]) * k, root[1] + (end[1] - root[1]) * k);
        c.lineTo(tip[0] + (middle[0] - tip[0]) * k, tip[1] + (middle[1] - tip[1]) * k);
        c.stroke();
      }
    };
    c.strokeStyle = ink;
    c.lineJoin = 'round';
    // The tail, two long soft lobes.
    for (const s of [1, -1]) {
      const [a, tip, b] = [at(0.05, s * wide * 0.16), at(0, s * wide * 1.35), at(0.03, 0)];
      const back = spine(0);
      const front = spine(0.12);
      const [dx, dy] = [(back[0] - front[0]) * 1.7, (back[1] - front[1]) * 1.7];
      c.beginPath();
      c.moveTo(...a);
      c.quadraticCurveTo(tip[0] + dx * 0.2, tip[1] + dy * 0.2, tip[0] + dx, tip[1] + dy);
      c.quadraticCurveTo(back[0] + dx * 0.45, back[1] + dy * 0.45, ...b);
      c.closePath();
      c.fillStyle = white;
      c.fill();
      c.lineWidth = 1.6;
      c.stroke();
      c.lineWidth = 0.7;
      for (const k of [0.35, 0.65]) {
        c.beginPath();
        c.moveTo(...b);
        c.quadraticCurveTo(back[0] + dx * 0.3 + (tip[0] - back[0]) * k * 0.5, back[1] + dy * 0.3 + (tip[1] - back[1]) * k * 0.5, tip[0] + dx * 0.9 - (tip[0] - back[0]) * (1 - k) * 0.6, tip[1] + dy * 0.9 - (tip[1] - back[1]) * (1 - k) * 0.6);
        c.stroke();
      }
    }
    for (const s of [1, -1]) {
      fin(0.72, s, wide * 1.05, 0.17, 0.09);
      fin(0.4, s, wide * 0.5, 0.11, 0.07);
    }
    const body: Pt[] = [];
    for (let i = 0; i <= N; i++) body.push(at(i / N, half(i / N)));
    for (let i = N; i >= 0; i--) body.push(at(i / N, -half(i / N)));
    trace(c, body);
    c.fillStyle = white;
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = red;
    for (const [t, off, r] of spots) {
      c.beginPath();
      for (let k = 0; k <= 28; k++) {
        const a = (k / 28) * Math.PI * 2;
        const w = r * (1 + 0.16 * Math.sin(a * 3 + t * 9) + 0.09 * Math.sin(a * 5));
        c.lineTo(...at(t + (Math.cos(a) * w) / 210, off * wide + Math.sin(a) * w));
      }
      c.fill();
    }
    // Scales along the back, up to the gills.
    c.lineWidth = 0.7;
    c.strokeStyle = 'rgba(29,43,63,0.5)';
    for (let i = 0; i < 27; i++) {
      const t = 0.1 + i * 0.024;
      for (let k = -4; k <= 4; k++) {
        const off = (k + (i % 2) * 0.5) * wide * 0.27;
        c.beginPath();
        c.moveTo(...at(t + 0.012, off - wide * 0.135));
        c.quadraticCurveTo(...at(t - 0.018, off), ...at(t + 0.012, off + wide * 0.135));
        c.stroke();
      }
    }
    c.restore();
    c.strokeStyle = ink;
    c.lineWidth = 2;
    trace(c, body);
    c.stroke();
    // The gills, the fin on the back, the eyes and the whiskers.
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(...at(0.79, -wide * 0.85));
    c.quadraticCurveTo(...at(0.73, 0), ...at(0.79, wide * 0.85));
    c.stroke();
    c.beginPath();
    c.moveTo(...at(0.66, 0));
    c.quadraticCurveTo(...at(0.5, wide * 0.42), ...at(0.36, wide * 0.12));
    c.quadraticCurveTo(...at(0.5, -wide * 0.05), ...at(0.66, 0));
    c.fillStyle = white;
    c.fill();
    c.stroke();
    for (const s of [1, -1]) {
      c.beginPath();
      c.arc(...at(0.905, s * wide * 0.52), wide * 0.115, 0, 7);
      c.fillStyle = ink;
      c.fill();
      c.beginPath();
      c.moveTo(...at(0.985, s * wide * 0.2));
      c.quadraticCurveTo(...at(1, s * wide * 0.75), ...at(0.95, s * wide * 1.05));
      c.stroke();
    }
  };
  const flank = sheet((c) => {
    // Behind the hinge, from the jaw up and forwards over the brow.
    fish(c, (t) => {
      const a = ((84 - 192 * t) * Math.PI) / 180;
      return [Math.cos(a) * 86 + 4, Math.sin(a) * 84 - 4];
    }, 31, [[0.93, 0, 21], [0.66, 0.3, 27], [0.46, -0.45, 21], [0.25, 0.15, 17]]);
  });
  /** The young one, alone on the crown, on its way to the back. */
  const top = sheet((c) => fish(c, (t) => [13 * Math.sin(t * 7), 44 - 112 * t], 15, [[0.86, 0.1, 11], [0.45, -0.1, 12]]));
  const deep = [pearl, ring].map(hex);
  return (p) => {
    // Three stones in the water, and the rings meet.
    const waves = ([[0, 128, -20], [0, 0, -150], [0, -60, 160]] as const).map(([x, y, z]) => Math.sin(Math.hypot(p[0] - x, p[1] - y, p[2] - z) / 2.7));
    const line = Math.abs(waves[0] + waves[1] * 0.45 + waves[2] * 0.45);
    let c = mix(deep[0], deep[1], step(1.0, 1.35, line) * 0.75);
    c = mix(c, deep[1], step(-50, -120, p[1]) * 0.55);
    c = over(c, flank, side(p));
    return p[1] > 50 ? over(c, top, crown(p)) : c;
  };
}

/** The helmet is the snake's head: eyes over the visor, fangs under it, scales all over and the open hood at the back. */
export function cobra(): Design {
  const hood = sheet((c) => {
    // The hood: a broad shield with ribs, and the two rings of a spectacled cobra.
    const half: Pt[] = [[0, -112], [30, -104], [62, -78], [80, -40], [78, 0], [62, 40], [40, 78], [28, 120], [26, 160], [0, 160]];
    const shape = (k: number) => {
      c.beginPath();
      c.moveTo(0, half[0][1] * k);
      const line = [...half, ...half.slice().reverse().map(([x, y]): Pt => [-x, y])];
      for (let i = 1; i < line.length; i++) {
        const [a, b] = [line[i - 1], line[i]];
        c.quadraticCurveTo(a[0] * k, a[1] * k, ((a[0] + b[0]) / 2) * k, ((a[1] + b[1]) / 2) * k);
      }
      c.closePath();
    };
    shape(1.08);
    c.fillStyle = SHADE;
    c.fill();
    shape(1.02);
    c.fillStyle = ACCENT;
    c.fill();
    shape(0.97);
    c.fillStyle = SHADE;
    c.fill();
    c.save();
    c.clip();
    c.strokeStyle = 'rgba(0,0,0,0.75)';
    c.lineWidth = 3;
    for (let y = -130; y < 170; y += 10) {
      c.beginPath();
      c.moveTo(-90, y - 26);
      c.quadraticCurveTo(0, y + 26, 90, y - 26);
      c.stroke();
    }
    c.restore();
    for (const s of [1, -1]) {
      c.save();
      c.scale(s, 1);
      c.strokeStyle = MARK;
      c.lineWidth = 9;
      c.beginPath();
      c.arc(36, -34, 17, 0, 7);
      c.stroke();
      c.beginPath();
      c.moveTo(27, -18);
      c.bezierCurveTo(16, 6, 6, 22, 0, 26);
      c.stroke();
      c.beginPath();
      c.arc(36, -34, 6.5, 0, 7);
      c.fillStyle = ACCENT;
      c.fill();
      c.restore();
    }
  });
  const eyes = sheet((c) => {
    for (const s of [1, -1]) {
      c.save();
      c.scale(s, 1);
      const lid: Pt[] = [[24, -76], [38, -97], [64, -110], [92, -106], [80, -84], [54, -72]];
      trace(c, lid.map(([x, y]) => [58 + (x - 58) * 1.24, -91 + (y + 91) * 1.3]));
      c.fillStyle = SHADE;
      c.fill();
      trace(c, lid);
      c.fillStyle = ACCENT;
      c.fill();
      c.save();
      c.clip();
      c.beginPath();
      c.ellipse(59, -91, 5, 22, 0.35, 0, 7);
      c.fillStyle = SHADE;
      c.fill();
      c.restore();
      // A fang, and the line of the lip it hangs from.
      trace(c, [[46, 30], [72, 28], [55, 92]]);
      c.fillStyle = MARK;
      c.fill();
      trace(c, [[60, 29], [72, 28], [55, 92]]);
      c.fillStyle = 'rgba(0,0,255,0.3)';
      c.fill();
      c.restore();
    }
  });
  return (p) => {
    const { round, down, wide, high } = globe(p);
    // Scales like roof tiles, smaller towards the crown.
    const count = down < 0.55 ? 18 : down < 1.05 ? 30 : 42;
    const ROW = 0.105;
    let c = ground;
    for (const k of [1, 0]) {
      const row = Math.floor(down / ROW) - k + 1;
      const u = (wrap(round * count + (row % 2) * 0.5) - 0.5) * (wide / count);
      const v = (down / ROW - row + 1) * ROW * high;
      const half = (wide / count) * 0.54;
      const tip = ROW * high * 1.5;
      if (Math.abs(u) / half + Math.max(0, v / tip - 0.35) / 0.65 > 1 || v < 0) continue;
      const rim = 1 - Math.abs(u) / half - Math.max(0, v / tip - 0.35) / 0.65;
      c = mix(mix(ground, shade, 0.62 * step(1, 0, v / tip)), shade, step(0.17, 0.1, rim));
      c = mix(c, mark, 0.2 * step(0.18, 0.3, rim) * step(0.55, 0.9, v / tip));
    }
    // The throat, with broad plates.
    if (p[1] < -72 && p[2] > -60) {
      const plate = Math.abs(wrap(p[1] / 13) - 0.5) * 2;
      c = mix(mix(mark, shade, 0.12), shade, step(0.8, 0.9, plate) * 0.7);
      c = mix(shade, c, step(-72, -73, p[1]) * step(1, 3, -72 - p[1]));
    }
    c = over(c, eyes, p[2] > 0 ? face(p) : [500, 0]);
    return p[2] < 0 ? over(c, hood, rear(p)) : c;
  };
}

/** A beetle seen from above: shining wing cases that part over the crown, and its two horns round the chin. */
export function stagBeetle(): Design {
  const horns = sheet((c) => {
    for (const s of [1, -1]) {
      c.save();
      c.scale(s, 1);
      const horn = () => {
        c.beginPath();
        c.moveTo(190, 8);
        c.bezierCurveTo(150, 60, 110, 98, 62, 104);
        c.bezierCurveTo(34, 106, 16, 92, 9, 66);
        c.bezierCurveTo(20, 80, 32, 85, 42, 83);
        c.lineTo(37, 62);
        c.lineTo(56, 80);
        c.bezierCurveTo(66, 78, 74, 74, 80, 69);
        c.lineTo(76, 46);
        c.lineTo(98, 57);
        c.bezierCurveTo(118, 40, 130, 24, 140, 2);
        c.closePath();
      };
      horn();
      c.strokeStyle = ACCENT;
      c.lineWidth = 4.5;
      c.stroke();
      c.fillStyle = SHADE;
      c.fill();
      c.beginPath();
      c.moveTo(158, 30);
      c.bezierCurveTo(130, 66, 96, 92, 60, 94);
      c.strokeStyle = 'rgba(0,255,0,0.45)';
      c.lineWidth = 2.6;
      c.stroke();
      c.restore();
    }
  });
  return (p) => {
    const [x, y, z] = p;
    const middle = Math.abs(x);
    // From one colour to the other as the shell turns away, as on a beetle in the sun.
    const turn = y / 130 + z / 420 + 0.12 * Math.sin(z / 24 + y / 40);
    let c = mix(mark, ground, step(-0.35, 0.72, turn));
    // Fine grooves along the wing cases, and light along two of them.
    const groove = Math.abs(wrap((Math.atan2(middle, y + 40) * 128) / 8.5) - 0.5) * 2;
    c = mix(c, shade, step(0.74, 0.95, groove) * 0.5);
    const shine = Math.exp(-(((Math.atan2(middle, y + 30) - 0.62 - 0.05 * Math.sin(z / 30)) / 0.07) ** 2)) * step(-120, -40, z) * step(90, 20, z);
    c = mix(c, accent, shine * 0.75);
    c = mix(c, shade, step(-20, -120, y) * 0.55);
    // The neck shield in front, the seam between the wing cases, and the small plate where they meet.
    const front = z - 46 + middle * middle * 0.0032;
    if (y > 20) {
      if (front > 0) {
        c = mix(mark, ground, step(30, 110, middle + (z - 46) * 0.4));
        c = mix(c, accent, 0.6 * Math.exp(-(((middle - 38) / 9) ** 2)) * step(0, 20, front));
      }
      c = mix(c, shade, step(2.6, 2, Math.abs(front)));
      c = mix(c, accent, step(1, 0.5, Math.abs(front - 4.4)) * 0.8);
      if (front < 0) c = mix(c, shade, step(17, 16, middle + Math.max(0, -front - 2) * 0.75));
    }
    if (front < 0 || y < 20) c = z < 40 ? mix(c, shade, step(1.9, 1.4, middle - Math.max(0, -z - 90) * 0.12)) : c;
    return z > -40 ? over(c, horns, face(p)) : c;
  };
}

/** Dusty wings folded over the helmet, with a large eye on each side to look back at whoever follows. */
export function moth(): Design {
  const EYE: Pt = [58, 6];
  const wing = sheet((c) => {
    const eye = (r: number, colour: string, dx = 0) => {
      c.beginPath();
      c.ellipse(EYE[0] + dx, EYE[1], r, r * 0.94, 0, 0, 7);
      c.fillStyle = colour;
      c.fill();
    };
    eye(47, SHADE);
    eye(43.5, MARK);
    eye(37, SHADE);
    eye(33, ACCENT);
    eye(23, SHADE);
    // Light in the eye: a crescent and a dot.
    c.save();
    c.beginPath();
    c.arc(...EYE, 19, 0, 7);
    c.clip();
    c.fillStyle = GROUND;
    c.beginPath();
    c.arc(EYE[0], EYE[1], 17, 0, 7);
    c.arc(EYE[0] + 7, EYE[1] + 5, 18, 0, 7, true);
    c.fill();
    c.restore();
  });
  const feelers = sheet((c) => {
    for (const s of [1, -1]) {
      c.save();
      c.scale(s, 1);
      const at = (t: number): Pt => [7 + 62 * t + 16 * t * t, 18 + 92 * t - 34 * t * t];
      c.strokeStyle = SHADE;
      c.lineCap = 'round';
      c.lineWidth = 3.4;
      c.beginPath();
      for (let t = 0; t <= 1; t += 0.05) c.lineTo(...at(t));
      c.stroke();
      c.lineWidth = 1.7;
      for (let t = 0.1; t <= 1; t += 0.06) {
        const [x, y] = at(t);
        const l = 21 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.08));
        c.beginPath();
        c.moveTo(x + l * 0.95, y - l * 0.2);
        c.lineTo(x, y);
        c.lineTo(x - l * 0.35, y + l * 0.9);
        c.stroke();
      }
      c.restore();
    }
  });
  return (p) => {
    const [u, v] = side(p);
    const [dx, dy] = [u - EYE[0], v - EYE[1]];
    const d = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx);
    // Bands that ripple away from the eye like the edge of a wing.
    const scallop = d + 5 * Math.abs(Math.sin(a * 7)) + 4 * Math.sin(a * 2 + 1);
    let c = mix(ground, shade, step(60, 210, d) * 0.22);
    // Dust: short fine strokes away from the eye.
    const hair = Math.abs(wrap((a / Math.PI) * 90) - 0.5) * 2;
    c = mix(c, shade, step(0.7, 1, hair) * 0.2 * step(0.35, 0.5, Math.abs(wrap(d / 17 + Math.floor((a / Math.PI) * 90) * 0.37) - 0.5)));
    const band = (at: number, wide: number, colour: typeof mark, much: number) => (c = mix(c, colour, much * step(wide / 2 + 0.7, wide / 2 - 0.7, Math.abs(scallop - at))));
    band(66, 9, mark, 0.85);
    band(75, 3, shade, 0.9);
    band(100, 17, accent, 0.62);
    band(110, 2.4, shade, 0.9);
    band(134, 12, mark, 0.6);
    band(143, 2, shade, 0.7);
    c = over(c, wing, [u, v]);
    if (p[1] > 40 && p[2] > 0) c = over(c, feelers, crown(p));
    // The furry collar round the chin.
    if (p[1] < -58 + 5 * Math.abs(Math.sin(Math.atan2(p[0], p[2]) * 22))) c = mix(mix(mark, shade, step(-60, -110, p[1]) * 0.75), shade, step(0.5, 0.9, Math.abs(Math.sin(Math.atan2(p[0], p[2]) * 66 + p[1] * 0.12))) * 0.35);
    return c;
  };
}
