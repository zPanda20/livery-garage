/** What is painted on canvases in the race show: the race posters, the signs, the sunset and the glow on the floor. */
import * as THREE from 'three';
import type { Palette } from './stands';

export const PINK = '#ff3d7f';
const SANS = "'Hanken Grotesk Variable', sans-serif";
const PIXELS = 'Silkscreen, monospace';
type Ctx = CanvasRenderingContext2D;

/** The canvases need the fonts before they are drawn. */
export const fontsReady = (): Promise<unknown> => Promise.all(['100px Anton', '100px Silkscreen', "600 20px 'Hanken Grotesk Variable'"].map((f) => document.fonts.load(f, 'Aé09'))).catch(() => undefined);

export function drawn(width: number, height: number, draw: (c: Ctx) => void): THREE.CanvasTexture {
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  draw(canvas.getContext('2d')!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
export const picture = (url: string) => new Promise<HTMLImageElement>((resolve, reject) => Object.assign(new Image(), { onload(this: HTMLImageElement) { resolve(this); }, onerror: reject, src: url }));

/** The largest letters that fit. */
function fit(c: Ctx, text: string, width: number, height: number): number {
  c.font = `${height}px Anton`;
  const m = c.measureText(text);
  const size = Math.min(height, (height * width) / m.width, (height * height) / m.actualBoundingBoxAscent);
  c.font = `${size}px Anton`;
  return size;
}
function stripes(c: Ctx, colours: string[], width: number, y: number, rise: number, thick: number): void {
  colours.forEach((colour, i) => {
    const top = y + i * thick;
    c.fillStyle = colour;
    c.beginPath();
    c.moveTo(0, top + rise);
    c.lineTo(width, top - rise);
    c.lineTo(width, top - rise + thick + 1);
    c.lineTo(0, top + rise + thick + 1);
    c.fill();
  });
}

/** Behind a stand: the make in huge letters, three stripes that rise, the badge, the stand's number in pixels, and the model in small letters. 2080 by 920, times `scale`. */
export const standPoster = (name: string, about: string, number: string, [ground, ink, bands]: Palette, badge: HTMLImageElement | undefined, scale: number) =>
  drawn(2080 * scale, 920 * scale, (c) => {
    c.scale(scale, scale);
    c.fillStyle = ground;
    c.fillRect(0, 0, 2080, 920);
    stripes(c, bands, 2080, 640, 190, 78);
    c.fillStyle = ink;
    fit(c, name.toUpperCase(), 1500, 400);
    c.fillText(name.toUpperCase(), 70, 610);
    c.font = `190px ${PIXELS}`;
    c.fillText(number, 58, 176);
    c.font = `600 92px ${SANS}`;
    c.fillText(about, 400, 172);
    if (!badge) return;
    c.beginPath();
    c.arc(1830, 270, 175, 0, 7);
    c.fillStyle = '#fff';
    c.fill();
    c.lineWidth = 12;
    c.strokeStyle = ink;
    c.stroke();
    const k = 240 / Math.max(badge.width, badge.height);
    c.drawImage(badge, 1830 - (badge.width * k) / 2, 270 - (badge.height * k) / 2, badge.width * k, badge.height * k);
  });

/** Behind a car up close: its team, and its number in pixels. Glitch 0 is calm; above it the name splits into magenta and cyan, and strips of it slip sideways. */
export function carPoster(name: string, number: string, [ground, ink, bands]: Palette, tall: boolean, glitch: number): THREE.CanvasTexture {
  const [w, h] = tall ? [1200, 1500] : [2400, 920];
  const scale = 0.75;
  return drawn(w * scale, h * scale, (c) => {
    c.scale(scale, scale);
    c.fillStyle = ground;
    c.fillRect(0, 0, w, h);
    stripes(c, bands, w, tall ? 1000 : 560, tall ? 130 : 200, tall ? 84 : 74);
    const layer = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const l = layer.getContext('2d')!;
    // A long name goes on two lines, or its letters get too small.
    const words = name.toUpperCase().split(' ');
    const room = tall ? 1060 : 1560;
    const one = fit(l, words.join(' '), room, tall ? 900 : 600);
    const cut = words.length > 1 && one < (tall ? 330 : 430) ? words.map((_, i) => i).slice(1).sort((a, b) => Math.abs(words.slice(0, a).join(' ').length - words.slice(a).join(' ').length) - Math.abs(words.slice(0, b).join(' ').length - words.slice(b).join(' ').length))[0] : 0;
    const lines = cut ? [words.slice(0, cut).join(' '), words.slice(cut).join(' ')] : [words.join(' ')];
    const size = Math.min(...lines.map((t) => fit(l, t, room, (tall ? 700 : 600) / lines.length)));
    l.font = `${size}px Anton`;
    const bottom = tall ? 330 + size * (lines.length - 0.14) : 690;
    const write = (colour: string, dx: number) => {
      l.fillStyle = colour;
      lines.forEach((t, i) => l.fillText(t, (tall ? 70 : 90) + dx, bottom - (lines.length - 1 - i) * size * 1.0));
    };
    if (glitch) {
      write('#34e6ff', -26 * glitch);
      write(PINK, 26 * glitch);
    }
    write(ink, 0);
    const cuts = [0, 0.2, 0.31, 0.47, 0.55, 0.72, 1];
    const slip = [0, 46, -30, 0, 60, -18];
    if (!glitch) c.drawImage(layer, 0, 0);
    else slip.forEach((dx, i) => {
      const [top, high] = [cuts[i] * h, (cuts[i + 1] - cuts[i]) * h];
      c.drawImage(layer, 0, top, w, high, dx * glitch, top, w, high);
    });
    // Upright the car stands in front of it.
    if (tall) return;
    const [x, y, r] = [2050, 270, 185];
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fillStyle = '#fff';
    c.fill();
    c.lineWidth = 12;
    c.strokeStyle = '#17140f';
    c.stroke();
    c.fillStyle = '#17140f';
    c.font = `${r * 1.46}px ${PIXELS}`;
    c.textAlign = 'center';
    c.fillText(number, x + r * 0.065, y + r * 0.5);
  });
}

/** At the entrance, one for each hall: its name in huge letters and what is in it. 1080 by 1300, times `scale`. */
export const doorPoster = (name: string, about: string, [ground, ink, bands]: Palette, scale: number) =>
  drawn(1080 * scale, 1300 * scale, (c) => {
    c.scale(scale, scale);
    c.fillStyle = ground;
    c.fillRect(0, 0, 1080, 1300);
    stripes(c, bands, 1080, 800, 100, 66);
    c.fillStyle = ink;
    const size = fit(c, name.toUpperCase(), 940, 300);
    c.fillText(name.toUpperCase(), 70, 80 + size * 0.88);
    c.font = `600 62px ${SANS}`;
    c.fillText(about, 74, 170 + size * 0.88);
  });

export const sign = (left: string, right: string) =>
  drawn(1600, 300, (c) => {
    c.fillStyle = '#15181a';
    c.fillRect(0, 0, 1600, 300);
    c.fillStyle = PINK;
    c.fillRect(0, 286, 1600, 14);
    c.fillStyle = '#fff';
    c.textBaseline = 'middle';
    c.font = '170px Anton';
    c.fillText(left, 60, 150);
    c.font = `600 62px ${SANS}`;
    c.textAlign = 'right';
    c.fillText(right, 1540, 150);
  });

/** The striped sunset of the Panda Hub. */
export const sunset = () =>
  drawn(768, 768, (c) => {
    c.scale(0.768, 0.768);
    const g = c.createLinearGradient(0, 0, 0, 1000);
    g.addColorStop(0, '#ff8a5c');
    g.addColorStop(0.6, PINK);
    g.addColorStop(1, '#b0144f');
    c.fillStyle = g;
    c.beginPath();
    c.arc(500, 500, 490, 0, 7);
    c.fill();
    for (let i = 0; i < 9; i++) c.clearRect(0, 430 + i * 66, 1000, 8 + i * 4.5);
  });

/** The soft light beside the line on the floor. */
export const glow = () =>
  drawn(256, 4, (c) => {
    const g = c.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, '#ff3d7f00');
    g.addColorStop(0.5, '#ff3d7fbf');
    g.addColorStop(1, '#ff3d7f00');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 4);
  });
/** One square of the neon grid at night. */
export const neon = () =>
  drawn(256, 256, (c) => {
    Object.assign(c, { strokeStyle: PINK, shadowColor: PINK, shadowBlur: 14, lineWidth: 5 });
    c.strokeRect(0, 0, 256, 256);
    c.strokeRect(0, 0, 256, 256);
  });
/** The soft shadow under a car. */
export const shade = () =>
  drawn(128, 256, (c) => {
    // Rings of a rounded box, as not every browser can blur a canvas.
    for (let i = 0; i < 26; i++) {
      c.fillStyle = `rgba(10,12,16,${0.012 + i * 0.0022})`;
      c.beginPath();
      c.roundRect(4 + i, 8 + i, 120 - 2 * i, 240 - 2 * i, 30 - i * 0.6);
      c.fill();
    }
  });
