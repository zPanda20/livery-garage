/**
 * npm run test-livery: draws a test livery for the GT3 and for every Class 1, LMP900 and GT1 car. Every panel has its own
 * colour, its name, an arrow to the front and L / R marks, so a panel on the wrong side, or a mirrored one, shows at once.
 */
import { writeFileSync } from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { carToTemplate, type LiveryLayout, panelById, panelPixelSize, type PanelId } from 'race-manager-3d-engine/render';
import { LAYOUT } from '../src/car';
import { CLASS1, CLASS1_LAYOUT } from '../src/class1';
import { GT1, GT1_LAYOUT } from '../src/gt1';
import { LMP900, LMP900_LAYOUT } from '../src/lmp900';
import type { P } from './car/mesh';

/** Red, blue, green, yellow, purple: as in RallyX's own test livery. */
const COLOURS: Record<PanelId, string> = { left: '#e3262c', right: '#1f63e6', top: '#18a548', front: '#f2c200', rear: '#8a2be2' };

interface Pen {
  label(id: PanelId, text: string, p: P, size: number): void;
  arrow(id: PanelId, from: P, to: P, width: number): void;
}

async function draw(layout: LiveryLayout, template: string, file: string, marks: (pen: Pen) => void) {
  const canvas = createCanvas(layout.width, layout.height);
  const ctx = canvas.getContext('2d');
  for (const p of layout.panels) {
    const { w, h } = panelPixelSize(layout, p);
    ctx.fillStyle = COLOURS[p.id];
    ctx.fillRect(p.x, p.y, w, h);
  }
  // The template's lines stay visible, like under real paint.
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = 0.35;
  ctx.drawImage(await loadImage(new URL(`../assets/${template}`, import.meta.url)), 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#111111';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const at = (id: PanelId, p: P) => carToTemplate(layout, panelById(layout, id), p);

  function label(id: PanelId, text: string, p: P, size: number) {
    const px = size * layout.pxPerM;
    ctx.font = `900 ${px}px "Arial Black", Arial, "Liberation Sans", sans-serif`;
    ctx.lineWidth = px * 0.16;
    ctx.strokeText(text, ...at(id, p));
    ctx.fillText(text, ...at(id, p));
  }

  function arrow(id: PanelId, from: P, to: P, width: number) {
    const [a, b] = [at(id, from), at(id, to)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const w = width * layout.pxPerM;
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

  marks({ label, arrow });
  writeFileSync(new URL(`../assets/${file}`, import.meta.url), canvas.toBuffer('image/png'));
  console.log(`wrote assets/${file}`);
}

await draw(LAYOUT, 'livery-template.png', 'test-livery.png', ({ label, arrow }) => {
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
});

for (const { id: car, spaces } of CLASS1)
  await draw(CLASS1_LAYOUT, `class-1/${car}-template.png`, `class-1/${car}-test.png`, ({ label, arrow }) => {
    for (const id of ['left', 'right'] as const) {
      label(id, id.toUpperCase(), [0, 0.24, -0.05], 0.13);
      arrow(id, [0, 0.24, 0.3], [0, 0.24, 0.72], 0.06);
    }
    label('top', 'TOP', [0, 0, 1.75], 0.22);
    for (const x of [0.55, -0.55]) arrow('top', [x, 0, 1.2], [x, 0, 1.75], 0.09);
    label('top', 'L', [0.62, 0, -1.7], 0.16);
    label('top', 'R', [-0.62, 0, -1.7], 0.16);
    label('front', 'L', [0.5, 0.15, 0], 0.08);
    label('front', 'R', [-0.5, 0.15, 0], 0.08);
    label('rear', 'L', [0.5, 0.83, 0], 0.08);
    label('rear', 'R', [-0.5, 0.83, 0], 0.08);
    label('rear', 'REAR', [0, 0.83, 0], 0.08);
    // The partners' spaces, to see how a logo there would look.
    for (const { kind, panel, at: [u, v] } of spaces) label(panel, kind.toUpperCase(), panel === 'left' || panel === 'right' ? [0, v, u] : [u, v, 0], kind === 'tyre' ? 0.065 : 0.1);
  });

for (const { id: car } of LMP900)
  await draw(LMP900_LAYOUT, `lmp900/${car}-template.png`, `lmp900/${car}-test.png`, ({ label, arrow }) => {
    for (const id of ['left', 'right'] as const) {
      label(id, id.toUpperCase(), [0, 0.19, 0.0], 0.13);
      arrow(id, [0, 0.19, 0.32], [0, 0.19, 0.74], 0.06);
    }
    label('top', 'TOP', [0, 0, -1.55], 0.2);
    for (const x of [0.8, -0.8]) arrow('top', [x, 0, 0.2], [x, 0, 0.9], 0.08);
    label('top', 'L', [0.8, 0, -1.8], 0.16);
    label('top', 'R', [-0.8, 0, -1.8], 0.16);
    label('front', 'L', [0.8, 0.22, 0], 0.09);
    label('front', 'R', [-0.8, 0.22, 0], 0.09);
    label('rear', 'L', [0.8, 0.68, 0], 0.09);
    label('rear', 'R', [-0.8, 0.68, 0], 0.09);
  });

for (const { id: car } of GT1)
  await draw(GT1_LAYOUT, `gt1/${car}-template.png`, `gt1/${car}-test.png`, ({ label, arrow }) => {
    for (const id of ['left', 'right'] as const) {
      label(id, id.toUpperCase(), [0, 0.2, 0.2], 0.12);
      arrow(id, [0, 0.63, -0.3], [0, 0.63, 0.12], 0.06);
    }
    label('top', 'TOP', [0, 0, 1.75], 0.2);
    for (const x of [0.6, -0.6]) arrow('top', [x, 0, 1.2], [x, 0, 1.75], 0.08);
    label('top', 'L', [0.8, 0, -1.75], 0.16);
    label('top', 'R', [-0.8, 0, -1.75], 0.16);
    label('front', 'L', [0.72, 0.46, 0], 0.08);
    label('front', 'R', [-0.72, 0.46, 0], 0.08);
    label('rear', 'L', [0.75, 0.48, 0], 0.08);
    label('rear', 'R', [-0.75, 0.48, 0], 0.08);
  });
