/** npm run check: the things that must stay true for liveries to move between this car and RallyX. */
import { readFileSync } from 'node:fs';
import { loadImage } from '@napi-rs/canvas';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as THREE from 'three';
import { prepareCar } from 'race-manager-3d-engine/render';
import { GT3, LAYOUT } from '../src/car';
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
if (failed) process.exit(1);
