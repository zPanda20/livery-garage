/**
 * Draws a car's livery template: the car seen in each of the five panels.
 * After RallyX Manager's scripts/make-template.ts, so all templates read the same way.
 */
import { createCanvas } from '@napi-rs/canvas';
import { carToTemplate, panelPixelSize, PLATE_ASPECT, type CarSpec, type LiveryLayout, type Panel, type PlateSpot } from 'race-manager-3d-engine/render';
import type { Space } from '../src/series';
import { cross, normalOf, unit, type Mat, type Node, type P } from './car/mesh';

const C = { page: '#f4f5f7', panel: '#e3e7ec', border: '#9aa3ad', outline: '#14171b', line: '#2a2f36', own: '#ffffff', blend: '#cdd5de', other: '#a9b3bf', glass: '#6e8496', dark: '#555b63', plate: '#e0362c', partner: '#0b8a4a', text: '#1c2026', sub: '#5d6670' };
const FONT = 'Arial, "Liberation Sans", sans-serif';

interface Tri {
  p: P[];
  n: P;
  mat: Mat;
  /** Edges worth drawing: outlines and folds. */
  creases: [P, P][];
}
const dot = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function triangles(nodes: Node[]): Tri[] {
  const tris: Tri[] = nodes.flatMap(({ mesh, at = [0, 0, 0], turned }) => {
    const s = turned ? -1 : 1;
    return mesh.tris.map(({ mat, p }) => {
      const q = p.map(([x, y, z]): P => [s * x + at[0], y + at[1], s * z + at[2]]);
      return { p: q, n: unit(normalOf(q)), mat, creases: [] };
    });
  });
  const edges = new Map<string, { t: Tri; e: [P, P] }[]>();
  const key = (p: P) => p.map((v) => v.toFixed(4)).join();
  for (const t of tris)
    t.p.forEach((a, i) => {
      const b = t.p[(i + 1) % 3];
      const k = [key(a), key(b)].sort().join('|');
      edges.set(k, [...(edges.get(k) ?? []), { t, e: [a, b] }]);
    });
  // Where a hole was cut, an edge on one side meets several shorter ones on the other: a lone edge is only
  // drawn on trim and glass, or the paint would fill with lines that aren't folds.
  for (const list of edges.values()) {
    const [a, b] = list;
    const fold = list.length === 2 ? a.t.mat !== b.t.mat || dot(a.t.n, b.t.n) < Math.cos((24 * Math.PI) / 180) : !a.t.mat.startsWith('Paint');
    if (fold) for (const { t, e } of list) t.creases.push(e);
  }
  return tris;
}
/** How much of a face's paint comes from this panel: the same sum as the engine's shader. */
function share(layout: LiveryLayout, n: P, panel: Panel): number {
  const w = (p: Panel) => Math.max(0, dot(n, p.normal)) ** 6;
  return w(panel) / layout.panels.reduce((s, p) => s + w(p), 1e-9);
}

/** Two opposite corners of a space for a partner's logo, in the car. */
const spaceCorners = ({ panel, at: [u, v], width, height }: Space): P[] =>
  [-1, 1].map((s): P => {
    const [a, b] = [u + (s * width) / 2, v - (s * height) / 2];
    return panel === 'left' || panel === 'right' ? [0, b, a] : [a, b, 0];
  });

/** Across and up on a number plate, as the engine places it. */
function plateAxes({ normal, up }: PlateSpot): [P, P] {
  const n = unit([...normal]);
  const right = unit(cross([...up], n));
  return [right, cross(n, right)];
}

export interface TemplateOptions {
  /** The full car. */
  nodes: Node[];
  spec: CarSpec & { layout: LiveryLayout };
  title: string;
  /** Ends the first line of the explanation. */
  note: string;
  /** Kept clear for the logos of tyre and oil partners. */
  spaces?: Space[];
  /** The numbers have no plate. */
  bigNumbers?: boolean;
  /** Wheels that take the livery: where their picture lies (px), and how big a metre is there. */
  wheel?: { at: [number, number]; pxPerM: number };
  /** The last line of the explanation, instead of the one about a car's colours and wing. */
  hint?: string;
  /** Where the explanation stands (px). */
  at?: [number, number];
}

/** @returns the PNG, 2048 x 1024 */
export function drawTemplate({ nodes, spec, title, note, spaces = [], bigNumbers, wheel, hint = 'Transparent pixels show the two car colours. The wing takes its paint from TOP, its end plates from the sides.', at: [x, y] = [1035, 912] }: TemplateOptions): Buffer {
  const { layout } = spec;
  const tris = triangles(nodes);
  const canvas = createCanvas(layout.width, layout.height);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = C.page;
  ctx.fillRect(0, 0, layout.width, layout.height);

  for (const panel of layout.panels) {
    const { w, h } = panelPixelSize(layout, panel);
    const at = (p: P) => carToTemplate(layout, panel, p);
    const path = (pts: [number, number][]) => {
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
    };
    ctx.save();
    ctx.fillStyle = C.panel;
    ctx.fillRect(panel.x, panel.y, w, h);
    ctx.beginPath();
    ctx.rect(panel.x, panel.y, w, h);
    ctx.clip();
    ctx.lineJoin = 'round';

    const seen = tris
      .filter((t) => dot(t.n, panel.normal) > 1e-3)
      .map((t) => ({ t, pts: t.p.map(at), depth: t.p.reduce((s, p) => s + dot(p, panel.normal), 0) }))
      .sort((a, b) => a.depth - b.depth);
    // The outline first, wide; then every face over it, back to front.
    ctx.strokeStyle = C.outline;
    ctx.lineWidth = 5;
    for (const { pts } of seen) {
      path(pts);
      ctx.stroke();
    }
    for (const { t, pts } of seen) {
      const part = share(layout, t.n, panel);
      ctx.fillStyle = ctx.strokeStyle = t.mat === 'Glass' || t.mat === 'Screen' ? C.glass : !(t.mat in spec.livery) ? C.dark : part >= 0.5 ? C.own : part > 0.02 ? C.blend : C.other;
      ctx.lineWidth = 1.3; // Closes the hairline between neighbours.
      path(pts);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 1.4;
      for (const [a, b] of t.creases) {
        ctx.beginPath();
        ctx.moveTo(...at(a));
        ctx.lineTo(...at(b));
        ctx.stroke();
      }
    }

    if (panel.id === 'top' || panel.id === 'front' || panel.id === 'rear') {
      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = 'rgba(30,110,220,0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(...at(panel.id === 'top' ? [0, 0, panel.u0] : [0, 0, 0]));
      ctx.lineTo(...at(panel.id === 'top' ? [0, 0, -panel.u0] : [0, panel.heightM, 0]));
      ctx.stroke();
      ctx.setLineDash([]);
    }

    for (const spot of spec.plates.filter((s) => dot(s.normal, panel.normal) > 0.9)) {
      const [right, up] = plateAxes(spot);
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => at(spot.center.map((c, k) => c + (u * spot.width * right[k]) / 2 + (v * spot.width * up[k]) / PLATE_ASPECT / 2) as P));
      ctx.setLineDash([12, 7]);
      ctx.strokeStyle = C.plate;
      ctx.fillStyle = 'rgba(224,54,44,0.10)';
      ctx.lineWidth = 3;
      path(corners);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      const [cx, cy] = [0, 1].map((k) => corners.reduce((s, c) => s + c[k] / 4, 0));
      ctx.fillStyle = C.plate;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const size = spot.width / 0.5;
      ['NUMBER', bigNumbers ? 'NO PLATE' : 'PLATE', 'added later'].forEach((word, i) => {
        ctx.font = i < 2 ? `bold ${14 * size}px ${FONT}` : `${12 * size}px ${FONT}`;
        ctx.fillText(word, cx, cy + (i - 1) * 16 * size);
      });
    }
    for (const space of spaces.filter((s) => s.panel === panel.id)) {
      const [[x0, y0], [x1, y1]] = spaceCorners(space).map(at);
      ctx.setLineDash([9, 5]);
      ctx.strokeStyle = ctx.fillStyle = C.partner;
      ctx.lineWidth = 2;
      ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
      ctx.setLineDash([]);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `bold 11px ${FONT}`;
      ctx.fillText(space.kind.toUpperCase(), (x0 + x1) / 2, (y0 + y1) / 2 + 1);
    }
    ctx.restore();

    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1;
    ctx.strokeRect(panel.x - 0.5, panel.y - 0.5, w + 1, h + 1);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = C.text;
    ctx.font = `bold 20px ${FONT}`;
    ctx.fillText(panel.label, panel.x, panel.y - 10);
    const after = ctx.measureText(panel.label).width + 18;
    ctx.fillStyle = C.sub;
    ctx.font = `bold 17px ${FONT}`;
    ctx.fillText(panel.hint, panel.x + after, panel.y - 10);
  }

  if (wheel) {
    const { mesh } = nodes.find((n) => n.name === 'Wheel_FL')!;
    const at = ([, y, z]: P): [number, number] => [wheel.at[0] - z * wheel.pxPerM, wheel.at[1] - y * wheel.pxPerM];
    for (const { mat, p } of mesh.tris.filter((t) => normalOf(t.p)[0] > 0 && t.mat !== 'Tyre' && t.mat !== 'Lettering').sort((a, b) => Math.min(...a.p.map((q) => q[0])) - Math.min(...b.p.map((q) => q[0])) || +(a.mat !== 'Wheel') - +(b.mat !== 'Wheel'))) {
      ctx.beginPath();
      p.forEach((q) => ctx.lineTo(...at(q)));
      ctx.closePath();
      ctx.fillStyle = ctx.strokeStyle = mat === 'Wheel' ? C.own : C.dark;
      ctx.lineWidth = 1;
      ctx.fill();
      ctx.stroke();
    }
    ctx.strokeStyle = C.outline;
    ctx.lineWidth = 3;
    ctx.beginPath();
    const rim = Math.max(...mesh.tris.filter((t) => t.mat === 'Wheel').flatMap((t) => t.p.map(([, y, z]) => Math.hypot(y, z))));
    ctx.arc(...wheel.at, rim * wheel.pxPerM, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    const x = wheel.at[0] + rim * wheel.pxPerM + 20;
    ctx.fillStyle = C.text;
    ctx.font = `bold 20px ${FONT}`;
    ctx.fillText('WHEEL', x, wheel.at[1] - 14);
    ctx.fillStyle = C.sub;
    ctx.font = `14px ${FONT}`;
    ctx.fillText('One picture for all four wheels, seen from outside.', x, wheel.at[1] + 10);
    ctx.fillText(`${wheel.pxPerM} px = 1 m here. The tyre, holes and nuts are never painted.`, x, wheel.at[1] + 30);
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = C.text;
  ctx.font = `bold 18px ${FONT}`;
  ctx.fillText(title, x, y);
  ctx.fillStyle = C.sub;
  ctx.font = `14px ${FONT}`;
  ctx.fillText(`Paint over this and save it as a PNG. ${layout.pxPerM} px = 1 m on every panel. ${note}`, x, y + 22);
  let ix = x;
  for (const [colour, label] of [[C.own, 'Painted from this panel'], [C.blend, 'Blends with the next panel'], [C.other, 'Uses another panel'], [C.glass, 'Glass (not painted)'], [C.dark, 'Trim, lights, wheels']]) {
    ctx.fillStyle = colour;
    ctx.fillRect(ix, y + 43, 18, 18);
    ctx.strokeStyle = C.outline;
    ctx.strokeRect(ix + 0.5, y + 43.5, 17, 17);
    ctx.fillStyle = C.text;
    ctx.fillText(label, ix + 24, y + 52);
    ix += 44 + ctx.measureText(label).width;
  }
  ctx.fillStyle = C.sub;
  ctx.font = `13px ${FONT}`;
  ctx.fillText(hint, x, y + 82);

  if (spaces.length) ctx.fillText('Keep the green TYRE and OIL boxes clear of logos: the game puts the partners\u2019 logos there later.', x, y + 101);
  return canvas.toBuffer('image/png');
}
