/**
 * npm run test-livery: draws assets/test-livery.png. Every panel has its own colour, its name, an arrow to
 * the front and L / R marks, so a panel on the wrong side, or a mirrored one, shows at once.
 */
import { writeFileSync } from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { carToTemplate, panelById, panelPixelSize, type PanelId } from 'race-manager-3d-engine/render';
import { LAYOUT } from '../src/car';
import type { P } from './car/mesh';

/** Red, blue, green, yellow, purple: as in RallyX's own test livery. */
const COLOURS: Record<PanelId, string> = { left: '#e3262c', right: '#1f63e6', top: '#18a548', front: '#f2c200', rear: '#8a2be2' };

const canvas = createCanvas(LAYOUT.width, LAYOUT.height);
const ctx = canvas.getContext('2d');
for (const p of LAYOUT.panels) {
  const { w, h } = panelPixelSize(LAYOUT, p);
  ctx.fillStyle = COLOURS[p.id];
  ctx.fillRect(p.x, p.y, w, h);
}
// The template's lines stay visible, like under real paint.
ctx.globalCompositeOperation = 'multiply';
ctx.globalAlpha = 0.35;
ctx.drawImage(await loadImage(new URL('../assets/livery-template.png', import.meta.url)), 0, 0);
ctx.globalAlpha = 1;
ctx.globalCompositeOperation = 'source-over';
ctx.lineJoin = 'round';
ctx.strokeStyle = '#111111';
ctx.fillStyle = '#ffffff';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';

const at = (id: PanelId, p: P) => carToTemplate(LAYOUT, panelById(LAYOUT, id), p);

function label(id: PanelId, text: string, p: P, size: number) {
  const px = size * LAYOUT.pxPerM;
  ctx.font = `900 ${px}px "Arial Black", Arial, "Liberation Sans", sans-serif`;
  ctx.lineWidth = px * 0.16;
  ctx.strokeText(text, ...at(id, p));
  ctx.fillText(text, ...at(id, p));
}

function arrow(id: PanelId, from: P, to: P, width: number) {
  const [a, b] = [at(id, from), at(id, to)];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const w = width * LAYOUT.pxPerM;
  ctx.save();
  ctx.translate(...a);
  ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
  ctx.beginPath();
  for (const [x, y] of [[0, 0.5], [l - 1.6 * w, 0.5], [l - 1.6 * w, 1.2], [l, 0], [l - 1.6 * w, -1.2], [l - 1.6 * w, -0.5], [0, -0.5]]) ctx.lineTo(x, y * w);
  ctx.closePath();
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.fill();
  ctx.restore();
}

for (const id of ['left', 'right'] as const) {
  label(id, id.toUpperCase(), [0, 0.63, 0.27], 0.2);
  arrow(id, [0, 0.38, 0.02], [0, 0.38, 0.55], 0.08);
}
label('top', 'TOP', [0, 0, 1.5], 0.22);
arrow('top', [0.55, 0, 0.95], [0.55, 0, 1.6], 0.09);
arrow('top', [-0.55, 0, 0.95], [-0.55, 0, 1.6], 0.09);
label('top', 'L', [0.68, 0, -1.6], 0.16);
label('top', 'R', [-0.68, 0, -1.6], 0.16);
label('front', 'FRONT', [0, 0.475, 0], 0.07);
label('front', 'L', [0.65, 0.53, 0], 0.09);
label('front', 'R', [-0.65, 0.53, 0], 0.09);
label('rear', 'REAR', [0, 0.6, 0], 0.09);
label('rear', 'L', [0.6, 0.6, 0], 0.09);
label('rear', 'R', [-0.6, 0.6, 0], 0.09);

writeFileSync(new URL('../assets/test-livery.png', import.meta.url), canvas.toBuffer('image/png'));
console.log('wrote assets/test-livery.png');
