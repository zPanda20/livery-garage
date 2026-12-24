/** npm run check: the things that must stay true for liveries to move between this car and RallyX. */
import { readdirSync, readFileSync } from 'node:fs';
import { loadImage } from '@napi-rs/canvas';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as THREE from 'three';
import { prepareCar } from 'race-manager-3d-engine/render';
import { GT3, LAYOUT } from '../src/car';
import { fits, plan, raceNumber, wearers } from '../src/export';
import type { GameList } from '../src/games';
import { COLOURS, type Entry, matches, readDetails, STATUSES } from '../src/library';
import { MOST, MOST_COMPARED, panes, places, TV } from '../src/lineup';
import { zip } from '../src/zip';
import { gt3, WHEEL } from './car/gt3';
import { writeGlb } from './car/mesh';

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

for (const [file, detail, least, most] of [['gt3', 'near', 4000, 7000], ['gt3-far', 'far', 500, 800]] as const) {
  const glb = asset(`${file}.glb`);
  check(`${file}.glb is what the generator makes (npm run car)`, glb.equals(writeGlb('GT3', gt3(detail))));
  const { scene } = await new GLTFLoader().parseAsync(new Uint8Array(glb).buffer, '');
  let triangles = 0;
  let plain = true;
  scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    triangles += o.geometry.index!.count / 3;
    plain &&= !o.geometry.getAttribute('uv') && !(o.material as THREE.MeshStandardMaterial).map;
  });
  check(`${file} has ${least} to ${most} triangles`, triangles >= least && triangles <= most, triangles);
  check(`${file} has no textures or UVs`, plain);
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
const all = { words: '', tag: '', colour: '', status: '', rating: 0 };
const one = { ...{ name: 'Night Owl', tags: ['dark'], rating: 3, notes: 'gold lines', status: 'good' as const, paint: '#000000', paint2: '#ffffff' }, colours: ['black' as const] };
check('search finds words in any order, in any field', matches(one, { ...all, words: 'LINES owl' }) && !matches(one, { ...all, words: 'owl day' }));
check('filters work together', matches(one, { ...all, tag: 'dark', colour: 'black', status: 'good', rating: 3 }) && !matches(one, { ...all, tag: 'dark', rating: 4 }));
const apart = (mode: 'grid' | 'tv', n: number) => {
  const p = places(mode, n);
  return p.length === n && p.every(([x, z], i) => p.every(([u, v], j) => i === j || Math.abs(x - u) > 2.2 || Math.abs(z - v) > 4.8));
};
check('no two cars touch, from 1 to 24', Array.from({ length: MOST }, (_, i) => i + 1).every((n) => apart('grid', n) && apart('tv', n)));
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
if (failed) process.exit(1);
