/**
 * npm run test-livery: draws a test livery for the GT3 and for every Class 1, LMP900, LMP1, Hypercar, GT1, GTE, GT3, Single Seater, GP2, R500, Stock Car and VoltX car. Every panel has its own
 * colour, its name, an arrow to the front and L / R marks, so a panel on the wrong side, or a mirrored one, shows at once.
 */
import { writeFileSync } from 'node:fs';
import { createCanvas, loadImage, type SKRSContext2D } from '@napi-rs/canvas';
import { carToTemplate, type LiveryLayout, panelById, panelPixelSize, type PanelId } from 'race-manager-3d-engine/render';
import { LAYOUT } from '../src/car';
import { CLASS1, CLASS1_LAYOUT } from '../src/class1';
import { GT1, GT1_LAYOUT } from '../src/gt1';
import { GT3_CARS, GT3_LAYOUT } from '../src/gt3';
import { GTE, GTE_LAYOUT } from '../src/gte';
import { HYPERCARS, HYPERCAR_LAYOUT } from '../src/hypercar';
import { LMP1, LMP1_LAYOUT } from '../src/lmp1';
import { LMP900, LMP900_LAYOUT } from '../src/lmp900';
import { GP2 } from '../src/gp2';
import { R500 } from '../src/r500';
import { SINGLE } from '../src/singleSeater';
import { STOCK, STOCK_LAYOUT } from '../src/stockCar';
import { VOLTX } from '../src/voltx';
import { WHEEL_AT, WHEEL_PX } from '../src/stockWheel';
import type { P } from './car/mesh';

/** Red, blue, green, yellow, purple: as in RallyX's own test livery. */
const COLOURS: Record<PanelId, string> = { left: '#e3262c', right: '#1f63e6', top: '#18a548', front: '#f2c200', rear: '#8a2be2' };

interface Pen {
  label(id: PanelId, text: string, p: P, size: number): void;
  arrow(id: PanelId, from: P, to: P, width: number): void;
}

async function draw(layout: LiveryLayout, template: string, file: string, marks: (pen: Pen) => void, more?: (ctx: SKRSContext2D) => void) {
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
  more?.(ctx);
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

for (const [series, layout, car, painted] of [...LMP900.map(({ id }) => ['lmp900', LMP900_LAYOUT, id, false] as const), ...LMP1.map(({ id, paintFrom }) => ['lmp1', LMP1_LAYOUT, id, !!paintFrom] as const)])
  await draw(layout, `${series}/${car}-template.png`, `${series}/${car}-test.png`, ({ label, arrow }) => {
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
  }, painted ? wheel : undefined);

// The Hypercars: the same labels, and the wheel's own picture.
for (const [series, layout, car] of HYPERCARS.map(({ id }) => ['hypercar', HYPERCAR_LAYOUT, id] as const))
  await draw(layout, `${series}/${car}-template.png`, `${series}/${car}-test.png`, ({ label, arrow }) => {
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
  }, (ctx) => wheel(ctx, 0.26));

for (const [series, layout, car] of [...GT1.map(({ id }) => ['gt1', GT1_LAYOUT, id] as const), ...GTE.map(({ id }) => ['gte', GTE_LAYOUT, id] as const), ...GT3_CARS.map(({ id }) => ['gt3', GT3_LAYOUT, id] as const)])
  await draw(layout, `${series}/${car}-template.png`, `${series}/${car}-test.png`, ({ label, arrow }) => {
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

for (const [series, { id: car, spec }] of [...SINGLE.map((c) => ['single-seater', c] as const), ...GP2.map((c) => ['gp2', c] as const), ...R500.map((c) => ['r500', c] as const)])
  await draw(spec.layout, `${series}/${car}-template.png`, `${series}/${car}-test.png`, ({ label, arrow }) => {
    for (const id of ['left', 'right'] as const) {
      label(id, id.toUpperCase(), [0, 0.3, -0.1], 0.1);
      arrow(id, [0, 0.16, -0.35], [0, 0.16, 0.15], 0.05);
    }
    label('top', 'TOP', [0, 0, -0.75], 0.14);
    for (const x of [0.48, -0.48]) arrow('top', [x, 0, -0.35], [x, 0, 0.2], 0.07);
    label('top', 'L', [0.4, 0, -0.55], 0.13);
    label('top', 'R', [-0.4, 0, -0.55], 0.13);
    label('front', 'L', [0.57, 0.3, 0], 0.08);
    label('front', 'R', [-0.57, 0.3, 0], 0.08);
    label('rear', 'L', [0.4, 0.93, 0], 0.06);
    label('rear', 'R', [-0.4, 0.93, 0], 0.06);
  });

/** The wheel is orange, with a white line that points up and one that points to the front of the car on its left side. */
function wheel(ctx: SKRSContext2D, half = 0.23) {
  const [x, y] = WHEEL_AT;
  ctx.fillStyle = '#ff7a00';
  ctx.fillRect(x - half * WHEEL_PX, y - half * WHEEL_PX, 2 * half * WHEEL_PX, 2 * half * WHEEL_PX);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - 5, y - half * WHEEL_PX, 10, half * WHEEL_PX);
  ctx.fillStyle = '#1f63e6';
  ctx.fillRect(x - half * WHEEL_PX, y - 5, half * WHEEL_PX, 10);
}
for (const { id: car } of STOCK)
  await draw(STOCK_LAYOUT, `stock-car/${car}-template.png`, `stock-car/${car}-test.png`, ({ label, arrow }) => {
    for (const id of ['left', 'right'] as const) {
      label(id, id.toUpperCase(), [0, 0.8, -0.1], 0.1);
      arrow(id, [0, 0.2, -0.3], [0, 0.2, 0.3], 0.06);
    }
    label('top', 'TOP', [0, 0, 1.6], 0.2);
    for (const x of [0.55, -0.55]) arrow('top', [x, 0, 1.2], [x, 0, 1.75], 0.08);
    label('top', 'L', [0.8, 0, -1.75], 0.16);
    label('top', 'R', [-0.8, 0, -1.75], 0.16);
    label('front', 'L', [0.72, 0.4, 0], 0.08);
    label('front', 'R', [-0.72, 0.4, 0], 0.08);
    label('rear', 'L', [0.7, 0.45, 0], 0.08);
    label('rear', 'R', [-0.7, 0.45, 0], 0.08);
  }, wheel);

for (const { id: car, spec } of VOLTX)
  await draw(spec.layout, `voltx/${car}-template.png`, `voltx/${car}-test.png`, ({ label, arrow }) => {
    for (const id of ['left', 'right'] as const) {
      label(id, id.toUpperCase(), [0, 0.5, -0.75], 0.1);
      arrow(id, [0, 0.62, -1.1], [0, 0.62, -0.6], 0.05);
    }
    label('top', 'TOP', [0, 0, -1.6], 0.16);
    for (const x of [0.71, -0.71]) arrow('top', [x, 0, 1.2], [x, 0, 1.75], 0.07);
    label('top', 'L', [0.71, 0, -1.6], 0.14);
    label('top', 'R', [-0.71, 0, -1.6], 0.14);
    label('front', 'L', [0.71, 0.5, 0], 0.08);
    label('front', 'R', [-0.71, 0.5, 0], 0.08);
    label('rear', 'L', [0.7, 0.68, 0], 0.07);
    label('rear', 'R', [-0.7, 0.68, 0], 0.07);
  });
