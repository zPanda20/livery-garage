/** The picture: light, road, cars and cameras. What the cars wear is up to main.ts. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { type CarTemplate, RaceCar } from 'race-manager-3d-engine/render';
import { type Mode, panes, type Place, places, TV } from './lineup';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
export const button = (text: string, onclick: () => void) => Object.assign(document.createElement('button'), { type: 'button', textContent: text, onclick });

const stage = $('picture');
const renderer = new THREE.WebGLRenderer({ canvas: $<HTMLCanvasElement>('car'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#a9b4b8');
const fog = (scene.fog = new THREE.Fog('#a9b4b8', 16, 45));
const sun = new THREE.DirectionalLight('#fff3dc', 2.4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
const back = new THREE.DirectionalLight('#dfe9f5', 0.9); // So that the tail isn't always in the dark.
back.position.set(-3, 3, -7);
const flat = (width: number, length: number, color: string, y = 0, x = 0) => {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, length).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color }));
  mesh.position.set(x, y, 0);
  mesh.receiveShadow = true;
  return mesh;
};
const floor = flat(4000, 4000, '#5c5f66');
/** Only for TV: 12 m of asphalt with white edges, on grass. */
const track = new THREE.Group();
track.add(flat(12, 4000, '#5c5f66', 0.02), flat(0.2, 4000, '#e8e8e4', 0.04, 5.8), flat(0.2, 4000, '#e8e8e4', 0.04, -5.8));
scene.add(sun, sun.target, back, new THREE.HemisphereLight('#dfe9f5', '#6a6a60', 1.6), floor, track);

const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
const controls = new OrbitControls(camera, renderer.domElement);
controls.maxPolarAngle = 1.52;
controls.enablePan = false;

/** Every car made so far. Only the first `shown` are in the picture. */
export const cars: RaceCar[] = [];
let shown = 0;
let mode: Mode = 'one';
let spots: Place[] = [];
/** The car the race cameras follow. */
let followed = 0;

/** Where the camera stands. The left is +X, as on the template. */
type Point = [number, number, number];
const VIEWS: Record<string, Point> = {
  Angle: [3.6, 1.9, 5.6],
  Left: [8.4, 0.6, 0],
  Right: [-8.4, 0.6, 0],
  Front: [0, 1, 6.6],
  Rear: [0, 1.2, -6.6],
  Top: [-0.001, 8.8, 0], // The front to the right, like the template.
};
/** Directions to look at the rows from. The distance follows from how many cars there are. */
const GRID_VIEWS: Record<string, Point> = { Angle: [0.45, 0.6, 1], Front: [0, 0.5, 1], Rear: [0, 0.5, -1], Top: [0, 1, 0.001] };
const viewsOf = (m: Mode) => (m === 'tv' ? TV : m === 'grid' ? GRID_VIEWS : VIEWS);
let view: string | null = 'Angle';

const spin = button('Turntable', () => turn(!controls.autoRotate));
function turn(on: boolean): void {
  controls.autoRotate = on;
  stand(null);
}
function listViews(): void {
  $('views').replaceChildren(...Object.keys(viewsOf(mode)).map((name) => button(name, () => stand(name))), ...(mode === 'tv' ? [] : [spin]));
}

/** The panes of the picture, in CSS pixels from its top left: one for each car when comparing. */
function paneBoxes(): { x: number; y: number; width: number; height: number }[] {
  const { clientWidth: w, clientHeight: h } = stage;
  if (mode !== 'compare') return [{ x: 0, y: 0, width: w, height: h }];
  const [columns, rows] = panes(shown, w, h);
  return Array.from({ length: shown }, (_, i) => ({ x: ((i % columns) * w) / columns, y: (Math.floor(i / columns) * h) / rows, width: w / columns, height: h / rows }));
}

/** How far away the camera must be, in a direction, to see all cars in the grid. */
function distanceFor(direction: THREE.Vector3): number {
  const right = new THREE.Vector3(0, 1, 0).cross(direction).normalize();
  const up = direction.clone().cross(right);
  const high = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  let far = 0;
  for (const [x, z] of spots)
    for (const dx of [-1, 1])
      for (const y of [-0.5, 0.9])
        for (const dz of [-2.4, 2.4]) {
          const corner = new THREE.Vector3(x + dx, y, z + dz);
          far = Math.max(far, corner.dot(direction) + Math.max(Math.abs(corner.dot(right)) / (high * camera.aspect), Math.abs(corner.dot(up)) / high));
        }
  return far * 1.08;
}

/** Go to a set view, or with null leave the camera to the mouse and the turntable. */
export function stand(name: string | null): void {
  view = name;
  const { width, height } = paneBoxes()[0];
  camera.aspect = width / height;
  if (name && mode === 'tv') {
    const shot = TV[name](spots[followed], spots.filter((_, i) => i !== followed));
    camera.fov = shot.fov;
    camera.position.set(...shot.at);
    camera.lookAt(...shot.look);
  } else if (name) {
    controls.autoRotate = false;
    camera.position.set(...viewsOf(mode === 'grid' ? 'grid' : 'one')[name] as Point);
    if (mode === 'grid') {
      camera.position.normalize();
      camera.position.multiplyScalar(distanceFor(camera.position)).add(controls.target);
    } else camera.position.multiplyScalar(Math.max(1, 1.45 / camera.aspect)); // Further when the picture is narrow.
    controls.update();
  }
  camera.updateProjectionMatrix();
  for (const b of $('views').children) if (b !== spin) b.setAttribute('aria-pressed', String(b.textContent === name));
  spin.setAttribute('aria-pressed', String(controls.autoRotate));
}
controls.addEventListener('start', () => stand(null));

function add(car: RaceCar): void {
  car.object.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true;
  });
  car.object.visible = false;
  cars.push(car);
  scene.add(car.object);
}
/** Make sure there are this many cars, all of one model. */
export function haveCars(template: CarTemplate, count: number): void {
  while (cars.length < count) add(new RaceCar(template));
}
/** Other cars instead of the ones there are. Follow it with arrange(). */
export function setCars(next: RaceCar[]): void {
  for (const car of cars.splice(0)) {
    scene.remove(car.object);
    car.dispose();
  }
  next.forEach(add);
}

/** Put the first `count` cars in their places. `follow` is the one the race cameras show. */
export function arrange(to: Mode, count: number, follow = 0): void {
  const before = mode;
  [mode, shown, followed] = [to, count, Math.max(0, follow)];
  spots = places(mode, count);
  cars.forEach((c, i) => {
    c.object.visible = i < count;
    if (i < count) c.object.position.set(spots[i][0], 0, spots[i][1]);
  });
  const tv = mode === 'tv';
  const many = tv || mode === 'grid';
  track.visible = tv;
  floor.material.color.set(tv ? '#66794a' : '#5c5f66');
  controls.enabled = !tv;
  controls.target.set(0, 0.5, 0);
  controls.minDistance = 2.6;
  controls.maxDistance = many ? 150 : 20;
  // Near 0 the depth is too coarse to keep a far road and its lines apart.
  Object.assign(camera, { near: many ? 0.5 : 0.1, far: many ? 2500 : 100 });
  if (!tv) camera.fov = 32;
  // The shadow covers the cars: around the followed one on TV, all of them in the grid.
  const half = tv ? 40 : mode === 'grid' ? Math.max(...spots.map(([x, z]) => Math.hypot(x, z))) + 4 : 4;
  sun.target.position.set(0, 0, tv ? spots[followed][1] : 0);
  sun.position.set(4, 8, 5).multiplyScalar(Math.max(1, half / 5)).add(sun.target.position);
  Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = many ? 0.04 : 0.02;

  if (before !== mode || !$('views').childElementCount) {
    listViews();
    stand(Object.keys(viewsOf(mode))[0]);
    if (mode === 'compare' && !matchMedia('(prefers-reduced-motion: reduce)').matches) turn(true);
  } else stand(tv || mode === 'grid' ? (view ?? 'Angle') : view);
}

/** Names over the panes when comparing. */
export function label(names: string[]): void {
  const boxes = paneBoxes();
  $('labels').replaceChildren(
    ...(mode === 'compare' ? names : []).map((name, i) => {
      const p = Object.assign(document.createElement('p'), { textContent: name });
      Object.assign(p.style, { left: `${boxes[i].x + 12}px`, top: `${boxes[i].y + (boxes[i].y ? 12 : 56)}px`, maxWidth: `${boxes[i].width - 24}px` });
      return p;
    }),
  );
}

new ResizeObserver(() => {
  renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  stand(view);
  label([...$('labels').children].map((p) => p.textContent!));
}).observe(stage);

renderer.setAnimationLoop(() => {
  if (mode !== 'tv') controls.update();
  const away = camera.position.distanceTo(controls.target);
  [fog.near, fog.far] = mode === 'tv' ? [400, 1800] : mode === 'grid' ? [away + 14, away + 70] : [16, 45];
  const boxes = paneBoxes();
  renderer.setScissorTest(boxes.length > 1);
  boxes.forEach(({ x, y, width, height }, i) => {
    if (mode === 'compare') cars.forEach((c, k) => (c.object.visible = k === i));
    const bottom = stage.clientHeight - y - height;
    renderer.setViewport(x, bottom, width, height);
    renderer.setScissor(x, bottom, width, height);
    renderer.render(scene, camera);
  });
});
