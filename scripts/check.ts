/** npm run check: the things that must stay true for liveries to move between this car and RallyX. */
import { readdirSync, readFileSync } from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as THREE from 'three';
import { liveryLayout, prepareCar } from 'race-manager-3d-engine/render';
import { GT3, LAYOUT } from '../src/car';
import { CLASS1, CLASS1_LAYOUT } from '../src/class1';
import { GT1, GT1_LAYOUT } from '../src/gt1';
import { GT3_CARS, GT3_LAYOUT } from '../src/gt3';
import { GTE, GTE_LAYOUT } from '../src/gte';
import { recolour } from '../src/helmetColours';
import { HELMET_BOX, HELMETS, helmetLayout } from '../src/helmets';
import { HYPERCARS, HYPERCAR_BOX, HYPERCAR_LAYOUT } from '../src/hypercar';
import { LMP1, LMP1_LAYOUT } from '../src/lmp1';
import { LMP900, LMP900_LAYOUT } from '../src/lmp900';
import { makeMove, movesFor, programme } from '../src/cinema';
import { fits, plan, raceNumber, wearers } from '../src/export';
import type { GameList } from '../src/games';
import { COLOURS, type Entry, matches, readDetails, STATUSES } from '../src/library';
import { groupedRows, MOST, MOST_COMPARED, panes, type Place, places, TV } from '../src/lineup';
import { carsOf, pictured } from '../src/pictures';
import { HALLS, paletteFrom } from '../src/stands';
import { GP2, GP2_BOX, GP2_LAYOUT } from '../src/gp2';
import { R500, R500_BOX, R500_LAYOUT } from '../src/r500';
import { R500_TEAMS } from '../src/r500Teams';
import { LONG_BOX, SINGLE, SINGLE_BOX, SINGLE_LAYOUT } from '../src/singleSeater';
import { SINGLE_TEAMS } from '../src/singleSeaterTeams';
import { STOCK, STOCK_LAYOUT } from '../src/stockCar';
import { STOCK_BOX, WHEEL_AT, WHEEL_PX, wheelPaint, wheelPaintOn } from '../src/stockWheel';
import { teamsFrom } from '../src/teams';
import { NEW_TEAMS, waiting } from '../src/newTeams';
import { VOLTX, VOLTX_BOX, VOLTX_LAYOUT, VOLTX_SIZE, VOLTX_WHEELS } from '../src/voltx';
import { zip } from '../src/zip';
import { gt3, WHEEL } from './car/gt3';
import { type Detail, type Mesh, type Node, normalOf, unit, writeGlb } from './car/mesh';
import { class1 } from './car/class1';
import { FRONT, REAR, SIZE } from './car/class1/chassis';
import { gt1 } from './car/gt1';
import * as GT from './car/gt1/chassis';
import { gt3Makes } from './car/gt3-makes';
import * as G3 from './car/gt3-makes/chassis';
import { gte } from './car/gte';
import * as GE from './car/gte/chassis';
import { helmetAlone } from './car/helmet';
import { TROPHIES } from '../src/trophies';
import { trophies } from './trophies';
import { lmp1 } from './car/lmp1';
import * as L1 from './car/lmp1/chassis';
import { hypercar } from './car/hypercar';
import * as HC from './car/hypercar/chassis';
import { lmp900 } from './car/lmp900';
import * as LMP from './car/lmp900/chassis';
import { gp2, GP2_ERAS } from './car/gp2';
import { r500, R500_ERAS } from './car/r500';
import { ERAS, singleSeater } from './car/single-seater';
import { stock } from './car/stock';
import * as ST from './car/stock/chassis';
import { voltx } from './car/voltx';
import { everyCar } from './pictured';

let failed = 0;
function check(what: string, ok: boolean, found: unknown = '') {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : `: ${JSON.stringify(found)}`}`);
  if (!ok) failed++;
}
const asset = (name: string) => readFileSync(new URL(`../assets/${name}`, import.meta.url));

// RallyX Manager, src/livery/layout.ts at bbbca9a: x, y, first metre across and down, then the axes across and down.
const RALLYX = {
  left: [24, 46, -2.15, -1.65, 4.3, 1.65, [0, 0, -1], [0, -1, 0]],
  right: [1035, 46, -2.15, -1.65, 4.3, 1.65, [0, 0, 1], [0, -1, 0]],
  top: [24, 506, -2.15, -0.975, 4.3, 1.95, [0, 0, 1], [-1, 0, 0]],
  front: [1035, 506, -0.975, -1.65, 1.95, 1.65, [1, 0, 0], [0, -1, 0]],
  rear: [1505.5, 506, -0.975, -1.65, 1.95, 1.65, [-1, 0, 0], [0, -1, 0]],
};
check('the template is 2048 x 1024 at 230 px per metre', LAYOUT.width === 2048 && LAYOUT.height === 1024 && LAYOUT.pxPerM === 230, LAYOUT);
check('it has five panels', LAYOUT.panels.length === 5);
for (const p of LAYOUT.panels) {
  const mine = [p.x, p.y, p.u0, p.v0, p.widthM, p.heightM, p.uAxis, p.vAxis].flat();
  const theirs = RALLYX[p.id].flat();
  check(`panel ${p.id} is RallyX's`, mine.every((v, i) => Math.abs(v - theirs[i]) < 1e-6), { mine, theirs });
}

/** Load a car's file, and check what is asked of every car. */
async function load(file: string, name: string, car: (detail: Detail) => Node[], detail: Detail, range: [number, number]) {
  check(`${file}.glb is what the generator makes (npm run car)`, asset(`${file}.glb`).equals(writeGlb(name, car(detail))));
  return open(file, range);
}
async function open(file: string, [least, most]: [number, number]) {
  const glb = asset(`${file}.glb`);
  const { scene } = await new GLTFLoader().parseAsync(new Uint8Array(glb).buffer, '');
  let triangles = 0;
  let plain = true;
  scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    triangles += (o.geometry.index ?? o.geometry.getAttribute('position')).count / 3;
    plain &&= !o.geometry.getAttribute('uv') && !(o.material as THREE.MeshStandardMaterial).map;
  });
  check(`${file} has ${least} to ${most} triangles`, triangles >= least && triangles <= most, triangles);
  check(`${file} has no textures or UVs`, plain);
  return scene;
}
for (const [file, detail, range] of [['gt3', 'near', [4000, 7000]], ['gt3-far', 'far', [500, 800]]] as [string, Detail, [number, number]][]) {
  const scene = await load(file, 'GT3', gt3, detail, range);
  const { root } = prepareCar(scene, GT3); // Throws if a node or a material is missing.
  const box = new THREE.Box3().setFromObject(root, true);
  check(`${file} fits RallyX's livery box and stands on the ground`, Math.abs(box.min.y) < 0.03 && box.max.y <= 1.65 && box.max.x <= 0.975 && -box.min.x <= 0.975 && box.max.z <= 2.15 && -box.min.z <= 2.15, box);
  const z = (n: string) => root.getObjectByName(n)!.position;
  check(`${file} has its wheels where RallyX's are`, z('Wheel_FL').z === 1.32 && z('Wheel_RR').z === -1.23 && z('Wheel_FL').x > 0 && z('Wheel_FR').x < 0 && Math.abs(z('Wheel_FL').y - WHEEL.radius) < 1e-6);
}
for (const name of ['livery-template.png', 'test-livery.png']) {
  const { width, height } = await loadImage(asset(name));
  check(`${name} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
}

/** What you see looking straight at a panel from `u` across and `v` up: the nearest face's material. */
function seen(mesh: Mesh, axis: 0 | 2, side: 1 | -1, u: number, v: number): string | undefined {
  const across = axis === 0 ? 2 : 0;
  let [nearest, mat]: [number, string | undefined] = [-Infinity, undefined];
  for (const t of mesh.tris) {
    if (unit(normalOf(t.p))[axis] * side < 0.05) continue;
    const [p, q, r] = t.p;
    const area = (q[across] - p[across]) * (r[1] - p[1]) - (r[across] - p[across]) * (q[1] - p[1]);
    const b = ((u - p[across]) * (r[1] - p[1]) - (r[across] - p[across]) * (v - p[1])) / area;
    const c = ((q[across] - p[across]) * (v - p[1]) - (u - p[across]) * (q[1] - p[1])) / area;
    const depth = (p[axis] + b * (q[axis] - p[axis]) + c * (r[axis] - p[axis])) * side;
    if (b >= -1e-9 && c >= -1e-9 && b + c <= 1 + 1e-9 && depth > nearest) [nearest, mat] = [depth, t.mat];
  }
  return mat;
}

// The Class 1 cars: one chassis, one box, and room for the partners' logos on every body.
check('the Class 1 template is 190 px per metre', CLASS1_LAYOUT.pxPerM === 190, CLASS1_LAYOUT.pxPerM);
for (const { id, name, spec, spaces, liveries } of CLASS1) {
  for (const [end, detail, range] of [['', 'near', [4000, 7000]], ['-far', 'far', [700, 1200]]] as [string, Detail, [number, number]][]) {
    const file = `class-1/${id}${end}`;
    const { root } = prepareCar(await load(file, name, class1[id], detail, range), spec);
    const box = new THREE.Box3().setFromObject(root, true);
    check(`${file} is the shared size, on the ground`, Math.abs(box.min.y) < 0.03 && box.max.y <= SIZE.height + 0.001 && box.max.x <= SIZE.half && -box.min.x <= SIZE.half && Math.abs(box.max.z - SIZE.nose) < 1e-3 && Math.abs(box.min.z - SIZE.wing) < 1e-3, box);
    const wheels = (['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR'] as const).map((n) => root.getObjectByName(n)!.getWorldPosition(new THREE.Vector3()).toArray().map((v) => +v.toFixed(4)).join());
    const shared = [FRONT, REAR].flatMap(({ x, radius, z }) => [[x, radius, z].join(), [-x, radius, z].join()]);
    check(`${file} has the shared wheels`, wheels.join('|') === shared.join('|'), wheels);
  }
  const [{ mesh }] = class1[id]('near');
  for (const { kind, panel, at: [u, v], width, height } of spaces) {
    const [axis, side] = ({ left: [0, 1], right: [0, -1], front: [2, 1], rear: [2, -1], top: [2, 1] } as const)[panel];
    const found = new Set<string | undefined>();
    for (let i = 0; i <= 12; i++) for (let k = 0; k <= 6; k++) found.add(seen(mesh, axis, side, u + (i / 12 - 0.5) * width, v + (k / 6 - 0.5) * height));
    check(`${id}: the ${kind} logo's space on the ${panel}, at ${u}, is all paint`, found.size === 1 && found.has('Paint'), [...found]);
  }
  for (const file of [`${id}-template.png`, `${id}-test.png`]) {
    const { width, height } = await loadImage(asset(`class-1/${file}`));
    check(`${file} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
  }
  // None until they are painted: the page then shows the car in plain paint.
  for (const livery of liveries) {
    const painting = await loadImage(readFileSync(new URL(`../liveries/class-1/${livery.id}.webp`, import.meta.url)));
    check(`${livery.id} is 2048 x 1024`, painting.width === 2048 && painting.height === 1024, [painting.width, painting.height]);
    const ctx = createCanvas(painting.width, painting.height).getContext('2d');
    ctx.drawImage(painting, 0, 0);
    for (const { kind, panel, at: [u, v], width, height } of spaces) {
      const p = CLASS1_LAYOUT.panels.find((q) => q.id === panel)!;
      const [w, h] = [width, height].map((m) => Math.floor(m * CLASS1_LAYOUT.pxPerM));
      const x = p.x + (u * (p.uAxis[0] + p.uAxis[2]) - p.u0) * CLASS1_LAYOUT.pxPerM - w / 2;
      const y = p.y + (-v - p.v0) * CLASS1_LAYOUT.pxPerM - h / 2;
      const { data } = ctx.getImageData(Math.round(x), Math.round(y), w, h);
      const middle = (Math.floor(h / 2) * w + Math.floor(w / 2)) * 4;
      let same = 0;
      for (let i = 0; i < data.length; i += 4) if ([0, 1, 2].every((k) => Math.abs(data[i + k] - data[middle + k]) < 24)) same++;
      check(`${livery.id} leaves the ${kind} logo's space on the ${panel}, at ${u}, plain`, same / (w * h) > 0.95, same / (w * h));
    }
  }
}

// The LMP900 cars: one size, one set of wheels, one box.
check('the LMP900 template is 190 px per metre', LMP900_LAYOUT.pxPerM === 190, LMP900_LAYOUT.pxPerM);
for (const { id, name, spec, liveries } of LMP900) {
  for (const [end, detail, range] of [['', 'near', [4000, 7500]], ['-far', 'far', [700, 1500]]] as [string, Detail, [number, number]][]) {
    const file = `lmp900/${id}${end}`;
    const { root } = prepareCar(await load(file, name, lmp900[id], detail, range), spec);
    const box = new THREE.Box3().setFromObject(root, true);
    const { nose, tail, half, height } = LMP.SIZE;
    check(`${file} is the shared size, on the ground`, Math.abs(box.min.y) < 0.03 && box.max.y <= height + 0.001 && box.max.x <= half + 0.001 && -box.min.x <= half + 0.001 && Math.abs(box.max.z - nose) < 1e-3 && Math.abs(box.min.z - tail) < 1e-3, box);
    const wheels = (['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR'] as const).map((n) => root.getObjectByName(n)!.getWorldPosition(new THREE.Vector3()).toArray().map((v) => +v.toFixed(4)).join());
    const shared = [LMP.FRONT, LMP.REAR].flatMap(({ x, radius, z }) => [[x, radius, z].join(), [-x, radius, z].join()]);
    check(`${file} has the shared wheels`, wheels.join('|') === shared.join('|'), wheels);
  }
  for (const file of [`${id}-template.png`, `${id}-test.png`]) {
    const { width, height } = await loadImage(asset(`lmp900/${file}`));
    check(`${file} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
  }
  for (const livery of liveries) {
    const { width, height } = await loadImage(readFileSync(new URL(`../liveries/lmp900/${livery.id}.webp`, import.meta.url)));
    check(`${livery.id} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
  }
}

// The LMP1 cars: the same rules.
check('the LMP1 template is 190 px per metre', LMP1_LAYOUT.pxPerM === 190, LMP1_LAYOUT.pxPerM);
{
  const { y, v0, x, u0 } = LMP1_LAYOUT.panels.find((p) => p.id === 'left')!;
  const [, h, d] = wheelPaintOn(LMP1_LAYOUT)([0, 0, 0]);
  check("an LMP1 wheel's paint is in the middle of its picture", Math.abs(x + (-d - u0) * 190 - WHEEL_AT[0]) < 1e-6 && Math.abs(y + (-h - v0) * 190 - WHEEL_AT[1]) < 1e-6);
  const r = L1.RIM * WHEEL_PX;
  check('no LMP1 panel touches that picture', WHEEL_AT[0] - r > 0 && WHEEL_AT[1] + r < LMP1_LAYOUT.height && LMP1_LAYOUT.panels.every((p) => p.y + p.heightM * 190 < WHEEL_AT[1] - r || p.x > WHEEL_AT[0] + r));
}
const lmp1Numbers = LMP1.flatMap((c) => c.liveries.map((l) => l.race));
check('every LMP1 car has its own race number', !lmp1Numbers.includes(undefined) && new Set(lmp1Numbers).size === lmp1Numbers.length, lmp1Numbers);
for (const { id, name, spec, liveries, paintFrom } of LMP1) {
  for (const [end, detail, range] of [['', 'near', [4000, 7500]], ['-far', 'far', [700, 1500]]] as [string, Detail, [number, number]][]) {
    const file = `lmp1/${id}${end}`;
    const { root } = prepareCar(await load(file, name, lmp1[id], detail, range), spec);
    const box = new THREE.Box3().setFromObject(root, true);
    const { nose, tail, half, height } = L1.SIZE;
    check(`${file} is the shared size, on the ground`, Math.abs(box.min.y) < 0.03 && box.max.y <= height + 0.001 && box.max.x <= half + 0.001 && -box.min.x <= half + 0.001 && Math.abs(box.max.z - nose) < 1e-3 && Math.abs(box.min.z - tail) < 1e-3, box);
    const wheels = (['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR'] as const).map((n) => root.getObjectByName(n)!.getWorldPosition(new THREE.Vector3()).toArray().map((v) => +v.toFixed(4)).join());
    const shared = [L1.FRONT, L1.REAR].flatMap(({ x, radius, z }) => [[x, radius, z].join(), [-x, radius, z].join()]);
    check(`${file} has the shared wheels`, wheels.join('|') === shared.join('|'), wheels);
    // From the Insurgent R-Two on, the rims take the livery (Luke).
    if (paintFrom) {
      let painted = 0;
      root.traverse((o) => o instanceof THREE.Mesh && (o.material as THREE.Material).name === 'Wheel' && o.geometry.hasAttribute('_livery') && o.geometry.hasAttribute('_liverynormal') && painted++);
      check(`${file} has four wheels that take the livery`, painted === 4, painted);
    }
  }
  for (const file of [`${id}-template.png`, `${id}-test.png`]) {
    const { width, height } = await loadImage(asset(`lmp1/${file}`));
    check(`${file} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
  }
  for (const livery of liveries) {
    const { width, height } = await loadImage(readFileSync(new URL(`../liveries/lmp1/${livery.id}.webp`, import.meta.url)));
    check(`${livery.id} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
  }
}

// The Hypercars: the same rules, and wheels that take their paint from a picture of their own, as the Stock Cars' do.
check('the Hypercar template is 190 px per metre', HYPERCAR_LAYOUT.pxPerM === 190, HYPERCAR_LAYOUT.pxPerM);
{
  const { y, v0, x, u0 } = HYPERCAR_LAYOUT.panels.find((p) => p.id === 'left')!;
  const [, h, d] = wheelPaintOn(HYPERCAR_LAYOUT)([0, 0, 0]);
  check("the Hypercars' wheel paint is in the middle of its picture", Math.abs(x + (-d - u0) * 190 - WHEEL_AT[0]) < 1e-6 && Math.abs(y + (-h - v0) * 190 - WHEEL_AT[1]) < 1e-6);
  const r = HC.RIM * WHEEL_PX;
  check('no Hypercar panel touches that picture', WHEEL_AT[0] - r > 0 && WHEEL_AT[1] + r < HYPERCAR_LAYOUT.height && HYPERCAR_LAYOUT.panels.every((p) => p.y + p.heightM * 190 < WHEEL_AT[1] - r || p.x > WHEEL_AT[0] + r));
}
const hypercarNumbers = HYPERCARS.flatMap((c) => c.liveries.map((l) => l.race));
check('every Hypercar has its own race number', !hypercarNumbers.includes(undefined) && new Set(hypercarNumbers).size === hypercarNumbers.length, hypercarNumbers);
for (const { id, name, spec, liveries } of HYPERCARS) {
  for (const [end, detail, range] of [['', 'near', [4000, 7500]], ['-far', 'far', [700, 1500]]] as [string, Detail, [number, number]][]) {
    const file = `hypercar/${id}${end}`;
    const { root } = prepareCar(await load(file, name, hypercar[id], detail, range), spec);
    const box = new THREE.Box3().setFromObject(root, true);
    const { nose, tail, half, height } = HC.SIZE;
    check(`${file} is the shared size, on the ground, inside the livery's box`, nose <= HYPERCAR_BOX.length / 2 && Math.abs(box.min.y) < 0.03 && box.max.y <= height + 0.001 && box.max.x <= half + 0.001 && -box.min.x <= half + 0.001 && Math.abs(box.max.z - nose) < 1e-3 && Math.abs(box.min.z - tail) < 1e-3, box);
    const wheels = (['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR'] as const).map((n) => root.getObjectByName(n)!.getWorldPosition(new THREE.Vector3()).toArray().map((v) => +v.toFixed(4)).join());
    const shared = [HC.FRONT, HC.REAR].flatMap(({ x, radius, z }) => [[x, radius, z].join(), [-x, radius, z].join()]);
    check(`${file} has the shared wheels`, wheels.join('|') === shared.join('|'), wheels);
    let painted = 0;
    root.traverse((o) => o instanceof THREE.Mesh && (o.material as THREE.Material).name === 'Wheel' && o.geometry.hasAttribute('_livery') && o.geometry.hasAttribute('_liverynormal') && painted++);
    check(`${file} has four wheels that take the livery`, painted === 4, painted);
  }
  for (const file of [`${id}-template.png`, `${id}-test.png`]) {
    const { width, height } = await loadImage(asset(`hypercar/${file}`));
    check(`${file} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
  }
  for (const livery of liveries) {
    const { width, height } = await loadImage(readFileSync(new URL(`../liveries/hypercar/${livery.id}.webp`, import.meta.url)));
    check(`${livery.id} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
  }
}

// The GT1 cars: the same rules.
check('the GT1 template is 190 px per metre', GT1_LAYOUT.pxPerM === 190, GT1_LAYOUT.pxPerM);
for (const { id, name, spec, liveries } of GT1) {
  for (const [end, detail, range] of [['', 'near', [4000, 7500]], ['-far', 'far', [700, 1500]]] as [string, Detail, [number, number]][]) {
    const file = `gt1/${id}${end}`;
    const { root } = prepareCar(await load(file, name, gt1[id], detail, range), spec);
    const box = new THREE.Box3().setFromObject(root, true);
    const { nose, wing, half, height } = GT.SIZE;
    check(`${file} is the shared size, on the ground`, Math.abs(box.min.y) < 0.03 && box.max.y <= height + 0.001 && box.max.x <= half + 0.001 && -box.min.x <= half + 0.001 && Math.abs(box.max.z - nose) < 1e-3 && Math.abs(box.min.z - wing) < 1e-3, box);
    const wheels = (['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR'] as const).map((n) => root.getObjectByName(n)!.getWorldPosition(new THREE.Vector3()).toArray().map((v) => +v.toFixed(4)).join());
    const shared = [GT.FRONT, GT.REAR].flatMap(({ x, radius, z }) => [[x, radius, z].join(), [-x, radius, z].join()]);
    check(`${file} has the shared wheels`, wheels.join('|') === shared.join('|'), wheels);
  }
  for (const file of [`${id}-template.png`, `${id}-test.png`]) {
    const { width, height } = await loadImage(asset(`gt1/${file}`));
    check(`${file} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
  }
  for (const livery of liveries) {
    const { width, height } = await loadImage(readFileSync(new URL(`../liveries/gt1/${livery.id}.webp`, import.meta.url)));
    check(`${livery.id} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
  }
}

// The GTE cars: the same rules.
check('the GTE template is 190 px per metre', GTE_LAYOUT.pxPerM === 190, GTE_LAYOUT.pxPerM);
const gteNumbers = GTE.flatMap((c) => c.liveries.map((l) => l.race));
check('every GTE car has its own race number', !gteNumbers.includes(undefined) && new Set(gteNumbers).size === gteNumbers.length, gteNumbers);
for (const { id, name, spec, liveries } of GTE) {
  for (const [end, detail, range] of [['', 'near', [4000, 7500]], ['-far', 'far', [700, 1500]]] as [string, Detail, [number, number]][]) {
    const file = `gte/${id}${end}`;
    const { root } = prepareCar(await load(file, name, gte[id], detail, range), spec);
    const box = new THREE.Box3().setFromObject(root, true);
    const { nose, wing, half, height } = GE.SIZE;
    check(`${file} is the shared size, on the ground`, Math.abs(box.min.y) < 0.03 && box.max.y <= height + 0.001 && box.max.x <= half + 0.001 && -box.min.x <= half + 0.001 && Math.abs(box.max.z - nose) < 1e-3 && box.min.z >= wing - 1e-3 && box.min.z < wing + 0.25, box);
    const wheels = (['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR'] as const).map((n) => root.getObjectByName(n)!.getWorldPosition(new THREE.Vector3()).toArray().map((v) => +v.toFixed(4)).join());
    const shared = [GE.FRONT, GE.REAR].flatMap(({ x, radius, z }) => [[x, radius, z].join(), [-x, radius, z].join()]);
    check(`${file} has the shared wheels`, wheels.join('|') === shared.join('|'), wheels);
  }
  for (const file of [`${id}-template.png`, `${id}-test.png`]) {
    const { width, height } = await loadImage(asset(`gte/${file}`));
    check(`${file} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
  }
  for (const livery of liveries) {
    const { width, height } = await loadImage(readFileSync(new URL(`../liveries/gte/${livery.id}.webp`, import.meta.url)));
    check(`${livery.id} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
  }
}

// The GT3 cars after real makes: the same rules.
check('the GT3 template is 190 px per metre', GT3_LAYOUT.pxPerM === 190, GT3_LAYOUT.pxPerM);
// A one-off has the number of the car that wears it.
const gt3Numbers = GT3_CARS.flatMap((c) => c.liveries.filter((l) => !l.oneOff).map((l) => l.race));
check('every GT3 car has its own race number', !gt3Numbers.includes(undefined) && new Set(gt3Numbers).size === gt3Numbers.length, gt3Numbers);
for (const { id, name, spec, liveries } of GT3_CARS) {
  for (const [end, detail, range] of [['', 'near', [4000, 7500]], ['-far', 'far', [700, 1500]]] as [string, Detail, [number, number]][]) {
    const file = `gt3/${id}${end}`;
    const { root } = prepareCar(await load(file, name, gt3Makes[id], detail, range), spec);
    const box = new THREE.Box3().setFromObject(root, true);
    const { nose, wing, half, height } = G3.SIZE;
    check(`${file} is the shared size, on the ground`, Math.abs(box.min.y) < 0.03 && box.max.y <= height + 0.001 && box.max.x <= half + 0.001 && -box.min.x <= half + 0.001 && Math.abs(box.max.z - nose) < 1e-3 && box.min.z >= wing - 1e-3 && box.min.z < wing + 0.25, box);
    const wheels = (['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR'] as const).map((n) => root.getObjectByName(n)!.getWorldPosition(new THREE.Vector3()).toArray().map((v) => +v.toFixed(4)).join());
    const shared = [G3.FRONT, G3.REAR].flatMap(({ x, radius, z }) => [[x, radius, z].join(), [-x, radius, z].join()]);
    check(`${file} has the shared wheels`, wheels.join('|') === shared.join('|'), wheels);
  }
  for (const file of [`${id}-template.png`, `${id}-test.png`]) {
    const { width, height } = await loadImage(asset(`gt3/${file}`));
    check(`${file} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
  }
  for (const livery of liveries) {
    const { width, height } = await loadImage(readFileSync(new URL(`../liveries/gt3/${livery.id}.webp`, import.meta.url)));
    check(`${livery.id} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
  }
}

// The Single Seaters: the same rules, but each era has its own size and wheels.
check('the Single Seater template is 190 px per metre', SINGLE_LAYOUT.pxPerM === 190, SINGLE_LAYOUT.pxPerM);
check('the long Single Seater template is 170 px per metre', liveryLayout(LONG_BOX).pxPerM === 170, liveryLayout(LONG_BOX).pxPerM);
check('every Single Seater team has its own race number', new Set(SINGLE_TEAMS.map((t) => t.race)).size === SINGLE_TEAMS.length, SINGLE_TEAMS.map((t) => t.race));
for (const { name, eras } of SINGLE_TEAMS) check(`${name} has a livery for all eight eras, or none`, [0, 8].includes(Object.keys(eras).length), Object.keys(eras));
for (const { id, name, spec, box: own, liveries } of SINGLE) {
  const { nose: ahead, tail: behind } = ERAS[id].size;
  check(`${id} is inside its livery box`, Math.max(ahead, -behind) <= (own ?? SINGLE_BOX).length / 2 && spec.layout.panels[0].widthM === (own ?? SINGLE_BOX).length, [ahead, behind]);
  for (const [end, detail, range] of [['', 'near', [4000, 7500]], ['-far', 'far', [700, 1500]]] as [string, Detail, [number, number]][]) {
    const file = `single-seater/${id}${end}`;
    const { root } = prepareCar(await load(file, name, singleSeater[id], detail, range), spec);
    const box = new THREE.Box3().setFromObject(root, true);
    const { size: { nose, tail, half, height }, front, rear } = ERAS[id];
    check(`${file} is its era's size, on the ground`, Math.abs(box.min.y) < 0.03 && box.max.y <= height + 0.001 && box.max.x <= half + 0.001 && -box.min.x <= half + 0.001 && Math.abs(box.max.z - nose) < 1e-3 && Math.abs(box.min.z - tail) < 1e-3, box);
    const wheels = (['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR'] as const).map((n) => root.getObjectByName(n)!.getWorldPosition(new THREE.Vector3()).toArray().map((v) => +v.toFixed(4)).join());
    const shared = [front, rear].flatMap(({ x, radius, z }) => [[x, radius, z].join(), [-x, radius, z].join()]);
    check(`${file} has its era's wheels`, wheels.join('|') === shared.join('|'), wheels);
  }
  for (const file of [`${id}-template.png`, `${id}-test.png`]) {
    const { width, height } = await loadImage(asset(`single-seater/${file}`));
    check(`${file} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
  }
  for (const livery of liveries) {
    const { width, height } = await loadImage(readFileSync(new URL(`../liveries/single-seater/${livery.painting ?? livery.id}.webp`, import.meta.url)));
    check(`${livery.id} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
  }
}

// The GP2 cars: each era has its own size and wheels, shorter than the Single Seaters'.
check('the GP2 template is 190 px per metre', GP2_LAYOUT.pxPerM === 190, GP2_LAYOUT.pxPerM);
for (const { id, name, spec, liveries } of GP2) {
  const { size: { nose, tail, half, height }, front, rear } = GP2_ERAS[id];
  check(`${id} is inside its livery box`, Math.max(nose, -tail) <= GP2_BOX.length / 2, [nose, tail]);
  for (const [end, detail, range] of [['', 'near', [4000, 7500]], ['-far', 'far', [700, 1500]]] as [string, Detail, [number, number]][]) {
    const file = `gp2/${id}${end}`;
    const { root } = prepareCar(await load(file, name, gp2[id], detail, range), spec);
    const box = new THREE.Box3().setFromObject(root, true);
    check(`${file} is its era's size, on the ground`, Math.abs(box.min.y) < 0.03 && box.max.y <= height + 0.001 && box.max.x <= half + 0.001 && -box.min.x <= half + 0.001 && Math.abs(box.max.z - nose) < 1e-3 && Math.abs(box.min.z - tail) < 1e-3, box);
    const wheels = (['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR'] as const).map((n) => root.getObjectByName(n)!.getWorldPosition(new THREE.Vector3()).toArray().map((v) => +v.toFixed(4)).join());
    const shared = [front, rear].flatMap(({ x, radius, z }) => [[x, radius, z].join(), [-x, radius, z].join()]);
    check(`${file} has its era's wheels`, wheels.join('|') === shared.join('|'), wheels);
  }
  for (const file of [`${id}-template.png`, `${id}-test.png`]) {
    const { width, height: high } = await loadImage(asset(`gp2/${file}`));
    check(`${file} is 2048 x 1024`, width === 2048 && high === 1024, [width, high]);
  }
  for (const livery of liveries) {
    const { width, height: high } = await loadImage(readFileSync(new URL(`../liveries/gp2/${livery.painting ?? livery.id}.webp`, import.meta.url)));
    check(`${livery.id} is 2048 x 1024`, width === 2048 && high === 1024, [width, high]);
  }
}

// The R500 cars: each era has its own size and wheels, and its road and oval car are the same but for the wings, the flicks and the wheels.
check('the R500 template is 190 px per metre', R500_LAYOUT.pxPerM === 190, R500_LAYOUT.pxPerM);
check('every R500 team has its own race number', new Set(R500_TEAMS.map((t) => t.race)).size === R500_TEAMS.length, R500_TEAMS.map((t) => t.race));
for (const { name, eras } of R500_TEAMS) check(`${name} has a livery for all six R500 eras, or none`, [0, 6].includes(Object.keys(eras).length), Object.keys(eras));
for (const { name, specials = [] } of R500_TEAMS) for (const s of specials) check(`${name}'s one-off ${s.id} is on its own car only`, R500.filter((c) => c.liveries.some((l) => l.painting?.endsWith(`-${s.id}`))).every((c) => c.id.startsWith(s.era) && c.id.endsWith(s.kit ?? '')) && R500.some((c) => c.liveries.some((l) => l.oneOff && l.painting?.endsWith(`-${s.id}`))));
for (const { id, name, spec, liveries } of R500) {
  const { size: { nose, tail, half, height }, front, rear } = R500_ERAS[id];
  check(`${id} is inside its livery box`, Math.max(nose, -tail) <= R500_BOX.length / 2, [nose, tail]);
  for (const [end, detail, range] of [['', 'near', [4000, 7500]], ['-far', 'far', [700, 1500]]] as [string, Detail, [number, number]][]) {
    const file = `r500/${id}${end}`;
    const { root } = prepareCar(await load(file, name, r500[id], detail, range), spec);
    const box = new THREE.Box3().setFromObject(root, true);
    check(`${file} is its era's size, on the ground`, Math.abs(box.min.y) < 0.03 && box.max.y <= height + 0.001 && box.max.x <= half + 0.001 && -box.min.x <= half + 0.001 && Math.abs(box.max.z - nose) < 1e-3 && Math.abs(box.min.z - tail) < 1e-3, box);
    const wheels = (['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR'] as const).map((n) => root.getObjectByName(n)!.getWorldPosition(new THREE.Vector3()).toArray().map((v) => +v.toFixed(4)).join());
    const shared = [front, rear].flatMap(({ x, radius, z }) => [[x, radius, z].join(), [-x, radius, z].join()]);
    check(`${file} has its era's wheels`, wheels.join('|') === shared.join('|'), wheels);
  }
  for (const file of [`${id}-template.png`, `${id}-test.png`]) {
    const { width, height: high } = await loadImage(asset(`r500/${file}`));
    check(`${file} is 2048 x 1024`, width === 2048 && high === 1024, [width, high]);
  }
  for (const livery of liveries) {
    const { width, height: high } = await loadImage(readFileSync(new URL(`../liveries/r500/${livery.painting ?? livery.id}.webp`, import.meta.url)));
    check(`${livery.id} is 2048 x 1024`, width === 2048 && high === 1024, [width, high]);
  }
}

// The Stock Cars: the same rules, one body, and wheels that take their paint from a picture of their own.
check('the Stock Car template is 190 px per metre', STOCK_LAYOUT.pxPerM === 190, STOCK_LAYOUT.pxPerM);
{
  const { y, v0, x, u0 } = STOCK_LAYOUT.panels.find((p) => p.id === 'left')!;
  const [, h, d] = wheelPaint([0, 0, 0]);
  check("the wheel's paint is in the middle of its picture", Math.abs(x + (-d - u0) * 190 - WHEEL_AT[0]) < 1e-6 && Math.abs(y + (-h - v0) * 190 - WHEEL_AT[1]) < 1e-6);
  const r = ST.RIM * WHEEL_PX;
  check('no panel touches that picture', WHEEL_AT[0] - r > 0 && WHEEL_AT[1] + r < STOCK_LAYOUT.height && STOCK_LAYOUT.panels.every((p) => p.y + p.heightM * 190 < WHEEL_AT[1] - r || p.x > WHEEL_AT[0] + r));
}
for (const { id, name, spec, liveries } of STOCK) {
  for (const [end, detail, range] of [['', 'near', [4000, 6500]], ['-far', 'far', [700, 1300]]] as [string, Detail, [number, number]][]) {
    const file = `stock-car/${id}${end}`;
    const { root } = prepareCar(await load(file, name, stock[id], detail, range), spec);
    const box = new THREE.Box3().setFromObject(root, true);
    const { nose, tail, half, height } = ST.SIZE;
    check(`${file} is inside the shared size and the livery's box, on the ground`, nose <= STOCK_BOX.length / 2 && Math.abs(box.min.y) < 0.03 && box.max.y <= height && box.max.x <= half && -box.min.x <= half && box.max.z <= nose && box.min.z >= tail, box);
    const wheels = (['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR'] as const).map((n) => root.getObjectByName(n)!.getWorldPosition(new THREE.Vector3()).toArray().map((v) => +v.toFixed(4)).join());
    const shared = [ST.FRONT, ST.REAR].flatMap(({ x, radius, z }) => [[x, radius, z].join(), [-x, radius, z].join()]);
    check(`${file} has the shared wheels`, wheels.join('|') === shared.join('|'), wheels);
    let painted = 0;
    root.traverse((o) => o instanceof THREE.Mesh && (o.material as THREE.Material).name === 'Wheel' && o.geometry.hasAttribute('_livery') && o.geometry.hasAttribute('_liverynormal') && painted++);
    check(`${file} has four wheels that take the livery`, painted === 4, painted);
  }
  for (const file of [`${id}-template.png`, `${id}-test.png`]) {
    const { width, height } = await loadImage(asset(`stock-car/${file}`));
    check(`${file} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
  }
  for (const livery of liveries) {
    const { width, height } = await loadImage(readFileSync(new URL(`../liveries/stock-car/${livery.id}.webp`, import.meta.url)));
    check(`${livery.id} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
  }
}

// VoltX's cars: copies of the game's files, so only their size, wheels and livery box are checked.
check('the VoltX template is 197 px per metre', VOLTX_LAYOUT.pxPerM === 197, VOLTX_LAYOUT.pxPerM);
for (const { id, spec, liveries } of VOLTX) {
  for (const [end, range] of [['', [2500, 3500]], ['-far', [600, 800]]] as [string, [number, number]][]) {
    const file = `voltx/${id}${end}`;
    const { root } = prepareCar(await open(file, range), spec);
    const box = new THREE.Box3().setFromObject(root, true);
    const { length, width, height, wheelbase } = VOLTX_SIZE;
    check(`${file} is the shared size, inside the livery box and on the ground`, length < VOLTX_BOX.length && Math.abs(box.min.y) < 0.03 && box.max.y <= height + 0.001 && Math.abs(box.max.x - box.min.x - width) < 0.01 && Math.abs(box.max.z - box.min.z - length) < 2e-3, box);
    const wheels = (['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR'] as const).map((n) => root.getObjectByName(n)!.getWorldPosition(new THREE.Vector3()).toArray().map((v) => +v.toFixed(4)).join());
    const { front, rear, radius } = VOLTX_WHEELS;
    const shared = [[front, wheelbase / 2], [rear, -wheelbase / 2]].flatMap(([x, z]) => [[x, radius, z].join(), [-x, radius, z].join()]);
    check(`${file} has the shared wheels`, wheels.join('|') === shared.join('|'), wheels);
  }
  for (const file of [`${id}-template.png`, `${id}-test.png`]) {
    const { width, height } = await loadImage(asset(`voltx/${file}`));
    check(`${file} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
  }
  for (const livery of liveries) {
    const { width, height } = await loadImage(readFileSync(new URL(`../liveries/voltx/${livery.id}.webp`, import.meta.url)));
    check(`${livery.id} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
  }
}
const streetNumbers = VOLTX.flatMap((c) => c.liveries.map((l) => l.race));
check('no two VoltX cars share a race number', new Set(streetNumbers).size === streetNumbers.length, streetNumbers);

// The driver's helmet: one template, and in every open car it lies on the helmet.
check("the helmet's template is 1335 px per metre", helmetLayout().pxPerM === 1335, helmetLayout().pxPerM);
for (const { id, helmet, nodes } of [...LMP900.map((c) => ({ ...c, nodes: lmp900[c.id] })), ...SINGLE.map((c) => ({ ...c, nodes: singleSeater[c.id] })), ...GP2.map((c) => ({ ...c, nodes: gp2[c.id] })), ...R500.map((c) => ({ ...c, nodes: r500[c.id] })), ...VOLTX.map((c) => ({ ...c, nodes: voltx[c.id] }))])
  for (const detail of ['near', 'far'] as const) {
    const points = nodes(detail).flatMap(({ mesh }) => mesh.tris.filter((t) => t.mat === 'Helmet').flatMap((t) => t.p));
    const alone = helmetAlone(detail)[0].mesh.tris.filter((t) => t.mat === 'Helmet').flatMap((t) => t.p);
    const box = (of: number[][]) => new THREE.Box3().setFromPoints(of.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const [found, own] = [box(points), box(alone)];
    if (helmet) own.translate(new THREE.Vector3(...helmet));
    check(`${id} ${detail} says where its driver's helmet is`, helmet ? found.min.distanceTo(own.min) + found.max.distanceTo(own.max) < 1e-3 : !points.length, [helmet, found, own]);
  }
for (const [end, detail] of [['', 'near'], ['-far', 'far']] as const) {
  check(`helmet${end}.glb is up to date`, asset(`helmet${end}.glb`).equals(writeGlb('Helmet', helmetAlone(detail))));
  const { length, width, height } = HELMET_BOX;
  const fits = helmetAlone(detail)[0].mesh.tris.every(({ p }) => p.every(([x, y, z]) => Math.abs(x) < width / 2 && Math.abs(y) < height / 2 && Math.abs(z) < length / 2));
  check(`helmet${end} stays inside its box`, fits);
}
// The trophies: up to date, on the ground, as high as they say, and light enough.
for (const { id, name, height } of TROPHIES)
  for (const [end, detail, least, most] of [['', 'near', 3000, 11500], ['-far', 'far', 400, 2500]] as const) {
    const parts = trophies[id](detail);
    const tris = parts.flatMap(({ mesh }) => mesh.tris);
    check(`trophies/${id}${end}.glb is up to date`, asset(`trophies/${id}${end}.glb`).equals(writeGlb(name, parts, true)));
    check(`trophies/${id}${end} has ${least} to ${most} triangles`, tris.length >= least && tris.length <= most, tris.length);
    const ys = tris.flatMap(({ p }) => p.map((q) => q[1]));
    const [low, high] = ys.reduce(([a, b], y) => [Math.min(a, y), Math.max(b, y)], [Infinity, -Infinity]);
    check(`trophies/${id}${end} stands on the ground and is ${height} m high`, Math.abs(low) < 1e-3 && Math.abs(high - height) < 0.015, [low, high]);
  }
// A helmet that can change colour has a map, and in its own colours the map gives its painting.
for (const { id, colours } of HELMETS) {
  if (!colours) continue;
  const [painting, map] = await Promise.all(
    [id, `maps/${id}`].map(async (file) => {
      const ctx = createCanvas(2048, 1024).getContext('2d');
      ctx.drawImage(await loadImage(readFileSync(new URL(`../liveries/helmets/${file}.webp`, import.meta.url))), 0, 0);
      return ctx.getImageData(0, 0, 2048, 1024).data;
    }),
  );
  recolour(map, colours);
  let [off, dots] = [0, 0];
  for (let i = 0; i < map.length; i += 4) {
    if (map[i + 3] < 255) continue; // Outside the helmet.
    dots++;
    for (let k = 0; k < 3; k++) off += Math.abs(map[i + k] - painting[i + k]) / 3;
  }
  check(`the colour map of ${id} gives its painting`, dots > 0 && off / dots < 6, off / dots);
}
for (const file of ['../assets/helmet-template.png', ...HELMETS.map(({ id }) => `../liveries/helmets/${id}.webp`)]) {
  const { width, height } = await loadImage(readFileSync(new URL(file, import.meta.url)));
  check(`${file.slice(3)} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
}

// The cinematic view: fly every move around every car and stay out of the cars. The GT3 is the highest and its wing the widest.
for (const [scenery, count, wide] of [['rows', 1, 1], ['rows', 2, 2], ['rows', 3, 3], ['rows', 25, 6], ['rows', 75, 9], ['rows', 7, [3, 2, 2]], ['rows', 10, [2, 1, 7]], ['track', 1, 0], ['track', 5, 0], ['track', 75, 0]] as const) {
  const spots = typeof wide === 'object' ? groupedRows([...wide]) : places(scenery === 'track' ? 'tv' : 'grid', count, wide || undefined);
  const hits = new Set<string>();
  for (const maker of movesFor(scenery, count))
    for (let car = 0; car < count; car++)
      for (const side of [1, -1] as const) {
        const move = makeMove(maker, spots, car, side);
        for (let t = 0; t <= 1; t += 0.02) {
          const { at: [x, y, z], look, fov } = move.at(t);
          // 0.25 m of air, and on the track room for the cars to weave.
          const [dx, dz] = scenery === 'track' ? [0.1, 0.35] : [0, 0];
          if (y < 0.25 || !(fov > 4 && fov < 70) || ![x, y, z, ...look].every(Number.isFinite) || spots.some((s) => y < 1.65 + 0.25 && Math.abs(x - s[0]) < 1 + 0.25 + dx && Math.abs(z - s[1]) < 2.45 + 0.25 + dz)) hits.add(maker.name);
        }
      }
  check(`no cinematic camera goes through a car: ${scenery}, ${wide || count}`, !hits.size, [...hits]);
}
{
  const spots = places('grid', 25, 5);
  const film = programme('rows', spots);
  const starts = Array.from({ length: 60 }, () => film.next().value);
  check('the cinematic view goes on and on', starts.every((m) => m.seconds >= 4 && m.seconds <= 10));
}

// The pictures on the page with every car are drawn with each build. This stops at a car without its model, painting or badge.
check('every car on the page can be drawn', everyCar().length > 0);

const folder = new URL('../liveries/', import.meta.url);
const { liveries } = JSON.parse(readFileSync(new URL('liveries.json', folder), 'utf8')) as { liveries: Entry[] };
const ids = liveries.map((l) => l.id).sort();
const files = (where: string) => readdirSync(new URL(where, folder)).filter((n) => n.endsWith('.webp')).map((n) => n.slice(0, -5)).sort();
check('every livery has its own id', new Set(ids).size === ids.length, ids);
check('every livery has a painting, and every painting a livery', files('.').join() === ids.join(), { files: files('.'), ids });
check('every livery has a thumbnail, and every thumbnail a livery', files('thumbs').join() === ids.join(), { files: files('thumbs'), ids });
for (const l of liveries) {
  const { name, tags, rating, notes, status, paint, paint2 } = l;
  const given = { name, tags, rating, notes, status, paint, paint2 };
  const read = readDetails(given) as Record<string, unknown>;
  check(`${l.id} has sound details`, Object.entries(given).every(([k, v]) => JSON.stringify(read[k]) === JSON.stringify(v)) && STATUSES.includes(status) && l.colours.every((c) => c in COLOURS), l);
  const { width, height } = await loadImage(readFileSync(new URL(`${l.id}.webp`, folder)));
  check(`${l.id} is 2048 x 1024`, width === 2048 && height === 1024, [width, height]);
}
// The team hub: every team's cars are on it once, and a team is one team in every series.
{
  const classes = pictured(liveries);
  const game = (id: string, teams: GameList['teams']): GameList => ({ format: 1, game: { id, name: id }, files: 'https://example.com/', template: { length: 1, width: 1, height: 1 }, cars: [{ id: 'car', name: 'Car', file: 'car.glb', livery: {}, plates: [] }], teams, liveries: teams.map(({ id: team }) => ({ id: `${team}-1`, team, seat: 1, image: 'a.webp', picture: 'a.webp', paint: '#000000', paint2: '#ffffff' })) });
  const teams = teamsFrom(classes, [game('one', [{ id: 'nvidia-racing', name: 'Midnight Pack', colours: [] }, { id: 'ctic-team', name: 'CTIC Team', colours: [] }, { id: 'veyra', name: 'Veyra Korvex', colours: [] }]), game('two', [{ id: 'veyra', name: 'Veyra Motorsport', colours: [] }])]);
  const cars = classes.flatMap((c) => c.makes).flatMap((m) => m.teams).filter((t) => t.id !== 'gt3-other-liveries-cars').flatMap((t) => t.cars.map((l) => l.key));
  check('the team hub has every car of every team once', teams.flatMap((t) => t.series).flatMap((s) => s.cars).flatMap((c) => c.key ?? []).sort().join() === cars.sort().join());
  check('every team has its own address', new Set(teams.map((t) => t.id)).size === teams.length && teams.every((t) => /^[a-z0-9-]+$/.test(t.id)), teams.map((t) => t.id));
  const logos = readdirSync(new URL('../assets/logos/', import.meta.url)).sort();
  check('every logo is there for light and dark, and belongs to a team', logos.every((f) => { const [, id, on] = /^(.+)-on-(light|dark)\.webp$/.exec(f) ?? []; return (teams.some((t) => t.id === id) || NEW_TEAMS.some((t) => t.logos.includes(id))) && logos.includes(`${id}-on-${on === 'dark' ? 'light' : 'dark'}.webp`); }), logos);
  check('every new team has its logos, and leaves the list with its first car', NEW_TEAMS.every((t) => t.logos.every((l) => logos.includes(`${l}-on-light.webp`))) && waiting(teams).every((n) => !teams.some((t) => t.name === n.name)) && waiting([{ id: 'arrows', name: 'Arrows', series: [] }]).length === NEW_TEAMS.length - 1);
  const seriesOf = (id: string) => teams.find((t) => t.id === id)?.series.map((s) => s.id).join();
  check('a team is one team in every series and game', seriesOf('extreme-speed-motorsports') === 'lmp900,gt1,r500,gt3' && seriesOf('midnight-pack') === 'class-1,one' && seriesOf('ctic-racing') === 'class-1,one' && seriesOf('veyra') === 'one,two');
}
const all = { words: '', tag: '', colour: '', status: '', rating: 0 };
const one = { ...{ name: 'Night Owl', tags: ['dark'], rating: 3, notes: 'gold lines', status: 'good' as const, paint: '#000000', paint2: '#ffffff' }, colours: ['black' as const] };
check('search finds words in any order, in any field', matches(one, { ...all, words: 'LINES owl' }) && !matches(one, { ...all, words: 'owl day' }));
check('filters work together', matches(one, { ...all, tag: 'dark', colour: 'black', status: 'good', rating: 3 }) && !matches(one, { ...all, tag: 'dark', rating: 4 }));
const apart = (mode: 'grid' | 'tv', n: number, p: Place[] = places(mode, n)) => {
  return p.length === n && p.every(([x, z], i) => p.every(([u, v], j) => i === j || Math.abs(x - u) > 2.2 || Math.abs(z - v) > 4.8));
};
check('no two cars touch, from 1 to 24', Array.from({ length: MOST }, (_, i) => i + 1).every((n) => apart('grid', n) && apart('tv', n)));
check('nor in rows by series', [[3, 2, 2], [1, 12], [2, 1, 7]].every((groups) => apart('grid', groups.reduce((a, b) => a + b), groupedRows(groups))));
check('comparing always has a pane for each car', [2, 3, MOST_COMPARED].every((n) => [[1100, 700], [400, 500]].every(([w, h]) => { const [c, r] = panes(n, w, h); return c * r >= n; })));
check('race cameras have a sensible zoom', Object.values(TV).every((shot) => { const p = places('tv', MOST); const { fov } = shot(p[5], p.filter((_, i) => i !== 5)); return fov >= 13 && fov <= 58; }));

// Exporting to a game.
const livery = (id: string, more: object) => ({ id, team: 'owls', image: '', picture: '', paint: '#000000', paint2: '#ffffff', ...more });
const game: GameList = {
  format: 1,
  game: { id: 'g', name: 'Game' },
  files: 'https://example.com/',
  template: { length: 4.3, width: 1.95, height: 1.65 },
  cars: [],
  teams: [{ id: 'owls', name: 'Owls', colours: [] }],
  liveries: [livery('owls-1', { number: { value: '7' } }), livery('owls-2', { seat: 2, number: { value: '8' } }), livery('owls-night-owl', { oneOff: true })],
};
const forCar2 = plan(game, one, 'owls', 2, 'black');
check('an export is a line the games understand, with an id of its own', forCar2.line === '{"id":"owls-night-owl-2","image":"owls-night-owl-2.png","team":"owls","seat":2,"paint":"#000000","paint2":"#ffffff","number":{"plate":"black"}}', forCar2.line);
check('it says which livery it replaces', forCar2.todo.includes('Take `owls-2` out') && !plan(game, one, 'owls', 1, 'white').todo.includes('Take') && /Take `owls-1` out[^]*car 2 \(`owls-2`\)/.test(plan(game, one, 'owls', 'team', 'white').todo), forCar2.todo);
check('a one-off replaces nothing', plan(game, one, 'owls', 'one-off', 'white').line.includes('"oneOff":true') && !plan(game, one, 'owls', 'one-off', 'white').todo.includes('Take'));
const other = { ...game, template: { length: 5.2, width: 2, height: 1.1 }, liveries: game.liveries.slice(0, 2) };
check('another template means a repaint, and one-offs only where the game has them', fits(game) && !fits(other) && plan(other, one, 'owls', 1, 'white').todo.includes('Repaint') && wearers(other, 'owls').length === 3 && wearers(game, 'owls').length === 4);
check('the number is that of the car that wears it', raceNumber(game, 'owls', 2) === '8' && raceNumber(game, 'owls', 1) === '7' && raceNumber(game, 'owls', 'one-off') === '7');
const packed = zip({ 'a.txt': new TextEncoder().encode('123456789') });
check('a zip has the right checksum and size', new DataView(packed.buffer).getUint32(14, true) === 0xcbf43926 && packed.length === 30 + 5 + 9 + 46 + 5 + 22, packed.length);
// The race show: an address is a hall, a stand, a stand with a team, or a car, so they all have to differ.
const spots = HALLS.flatMap((h) => [h.id, ...h.stands.flatMap((s) => [s.id, ...s.teams.slice(1).map((t) => `${s.id}-${t.id}`), ...s.teams.flatMap((t) => t.cars.map((c) => c.id))])]);
check('every place in the race show has its own address', new Set(spots).size === spots.length, spots.filter((s, i) => spots.indexOf(s) !== i));
for (const h of HALLS) {
  const shown = h.stands.flatMap((s) => s.teams.flatMap((t) => t.cars.map((c) => c.key)));
  const all = pictured(liveries).find((c) => c.id === h.id)!.makes.flatMap(carsOf).map((c) => c.key);
  check(`every car of the ${h.name} hall stands in its hall, once, with four at most beside each other`, shown.length === all.length && all.every((k) => shown.includes(k)) && h.stands.every((s, i) => s.number === i + 1 && s.teams.every((t) => t.cars.length <= 4)), all.filter((k) => !shown.includes(k)));
}
const dots = (colour: number[], n: number) => Array.from({ length: n }, () => [...colour, 255]).flat();
check('a new team gets a poster in its main colour, with letters that can be read on it', JSON.stringify(paletteFrom([...dots([20, 20, 22], 5), ...dots([240, 200, 20], 4), ...dots([200, 20, 30], 1)])) === '["#f0c814","#17140f",["#141416","#c8141e","#141416"]]');
if (failed) process.exit(1);
