/** The picture: light, road, cars and cameras. What the cars wear is up to main.ts. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { type CarTemplate, RaceCar } from 'race-manager-3d-engine/render';
import { type Move, nearest, programme } from './cinema';
import { type Mode, panes, type Place, places, TV } from './lineup';
import { roadside } from './scenery';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
export const button = (text: string, onclick: () => void) => Object.assign(document.createElement('button'), { type: 'button', textContent: text, onclick });

const stage = $('picture');
const renderer = new THREE.WebGLRenderer({ canvas: $<HTMLCanvasElement>('car'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.autoUpdate = false; // The cars stand still: arrange() asks for new shadows.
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
/** A blue mat under a car that was picked in the grid. */
const mat = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 5.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1b6cff' }));
mat.position.y = 0.01;
mat.visible = false;
const sky = new THREE.HemisphereLight('#dfe9f5', '#6a6a60', 1.6);
scene.add(mat, sun, sun.target, back, sky, floor, track);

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
/** How far the cars reach from the middle of the grid (m). */
let reach = 0;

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
const film = Object.assign(button('▶ Cinematic', () => roll()), { className: 'film' });
function listViews(): void {
  $('views').replaceChildren(...Object.keys(viewsOf(mode)).map((name) => button(name, () => stand(name))), ...(mode === 'tv' ? [] : [spin]), ...(mode === 'compare' ? [] : [film]));
}

/** The panes of the picture, in CSS pixels from its top left: one for each car when comparing. */
function paneBoxes(): { x: number; y: number; width: number; height: number }[] {
  const { clientWidth: w, clientHeight: h } = stage;
  if (mode !== 'compare') return [{ x: 0, y: 0, width: w, height: h }];
  const [columns, rows] = panes(shown, w, h);
  return Array.from({ length: shown }, (_, i) => ({ x: ((i % columns) * w) / columns, y: (Math.floor(i / columns) * h) / rows, width: w / columns, height: h / rows }));
}

/** Where to look, and from how far, to have all cars in the grid fill the picture from a direction. */
function fit(direction: THREE.Vector3): { target: THREE.Vector3; distance: number } {
  const right = new THREE.Vector3(0, 1, 0).cross(direction).normalize();
  const up = direction.clone().cross(right);
  const high = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const wide = high * camera.aspect;
  const corners = spots.flatMap(([x, z]) => [-1, 1].flatMap((dx) => [0, 1.2].flatMap((y) => [-2.4, 2.4].map((dz) => new THREE.Vector3(x + dx, y, z + dz)))));
  const target = new THREE.Vector3(0, 0.5, 0);
  let distance = 2 * reach + 10;
  const from = new THREE.Vector3();
  // What is near looks bigger, so the middle of the cars isn't the middle of the picture: close in on it step by step.
  for (let step = 0; step < 12; step++) {
    let [left, most, low, top] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const corner of corners) {
      from.copy(corner).sub(target);
      const away = Math.max(1, distance - from.dot(direction));
      const [x, y] = [from.dot(right) / away / wide, from.dot(up) / away / high];
      [left, most, low, top] = [Math.min(left, x), Math.max(most, x), Math.min(low, y), Math.max(top, y)];
    }
    target.addScaledVector(right, ((left + most) / 2) * wide * distance).addScaledVector(up, ((low + top) / 2) * high * distance);
    distance *= Math.max((most - left) / 2, (top - low) / 2) / 0.92;
  }
  // Turning goes around a point near the ground, so slide there along the line of sight.
  const down = direction.y > 0.1 ? (target.y - 0.5) / direction.y : 0;
  target.addScaledVector(direction, -down);
  return { target, distance: distance + down };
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
    controls.target.set(0, 0.5, 0);
    camera.position.set(...viewsOf(mode === 'grid' ? 'grid' : 'one')[name] as Point);
    if (mode === 'grid') {
      const { target, distance } = fit(camera.position.normalize());
      controls.target.copy(target);
      camera.position.multiplyScalar(distance).add(target);
    } else camera.position.multiplyScalar(Math.max(1, 1.45 / camera.aspect)); // Further when the picture is narrow.
    controls.update();
  }
  camera.updateProjectionMatrix();
  for (const b of $('views').children) if (b !== spin && b !== film) b.setAttribute('aria-pressed', String(b.textContent === name));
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

function settle(to: Place[]): void {
  spots = to;
  reach = Math.max(...spots.map(([x, z]) => Math.hypot(x, z)));
}
/** Rows as wide as shows the cars largest from the first view, with whole teams of `team` cars side by side. */
function bestRows(count: number, team: number): Place[] {
  const direction = new THREE.Vector3(...GRID_VIEWS.Angle).normalize();
  let best: [distance: number, spots: Place[]] = [Infinity, []];
  for (let wide = team; wide <= Math.min(count, 24); wide += team) {
    settle(places('grid', count, wide));
    const { distance } = fit(direction);
    if (distance < best[0]) best = [distance, spots];
  }
  return best[1];
}

/** Mark the car that was picked in the grid. */
export function mark(index: number | undefined): void {
  const spot = mode === 'grid' && index !== undefined ? spots[index] : undefined;
  mat.visible = !!spot;
  if (spot) [mat.position.x, mat.position.z] = spot;
}

/** Call back with the car that is clicked or tapped, or with nothing beside the cars. Turning the picture is not a click. */
export function onPick(pick: (index: number | undefined) => void): void {
  const canvas = renderer.domElement;
  const ray = new THREE.Raycaster();
  let down: { x: number; y: number; id: number } | undefined;
  canvas.addEventListener('pointerdown', (e) => (down = e.isPrimary ? { x: e.clientX, y: e.clientY, id: e.pointerId } : undefined));
  canvas.addEventListener('pointerup', (e) => {
    if (!down || down.id !== e.pointerId || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) return;
    const { left, top, width, height } = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - left) / width) * 2 - 1, 1 - ((e.clientY - top) / height) * 2), camera);
    // A box around each car is enough, and easier to hit.
    const hits = spots.slice(0, shown).flatMap(([x, z], i) => {
      const at = ray.ray.intersectBox(new THREE.Box3(new THREE.Vector3(x - 1.05, 0, z - 2.5), new THREE.Vector3(x + 1.05, 1.2, z + 2.5)), new THREE.Vector3());
      return at ? [{ i, far: at.distanceTo(camera.position) }] : [];
    });
    pick(hits.sort((a, b) => a.far - b.far)[0]?.i);
  });
}

/** Put the first `count` cars in their places. `follow` is the one the race cameras show. With `team` the grid's rows get as wide as suits the picture, in steps of so many cars; or give the places themselves. */
export function arrange(to: Mode, count: number, follow = 0, team?: number | Place[]): void {
  cut();
  const before = mode;
  [mode, shown, followed] = [to, count, Math.max(0, follow)];
  mark(undefined);
  camera.aspect = stage.clientWidth / Math.max(1, stage.clientHeight);
  if (mode !== 'tv') camera.fov = 32;
  settle(places(mode, count));
  if (mode === 'grid' && team) settle(typeof team === 'number' ? bestRows(count, team) : team);
  cars.forEach((c, i) => {
    c.object.visible = i < count;
    if (i < count) c.object.position.set(spots[i][0], 0, spots[i][1]);
  });
  const tv = mode === 'tv';
  const many = tv || mode === 'grid';
  track.visible = tv;
  floor.material.color.set(tv ? '#66794a' : '#5c5f66');
  controls.enabled = !tv;
  // Two fingers, or the right mouse button, move over the ground to a car at the back.
  controls.enablePan = mode === 'grid';
  controls.screenSpacePanning = false;
  controls.target.set(0, 0.5, 0);
  controls.minDistance = 2.6;
  controls.maxDistance = many ? 150 : 20;
  // Near 0 the depth is too coarse to keep a far road and its lines apart.
  Object.assign(camera, { near: many ? 0.5 : 0.1, far: many ? 2500 : 100 });
  // The shadow covers the cars: around the followed one on TV, all of them in the grid.
  const half = tv ? 40 : mode === 'grid' ? reach + 4 : 4;
  sun.target.position.set(0, 0, tv ? spots[followed][1] : 0);
  sun.position.set(4, 8, 5).multiplyScalar(Math.max(1, half / 5)).add(sun.target.position);
  Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = many ? 0.04 : 0.02;
  // Comparing shows one car per pane, each with its own shadow.
  renderer.shadowMap.autoUpdate = mode === 'compare';
  renderer.shadowMap.needsUpdate = true;

  if (before !== mode || !$('views').childElementCount) {
    listViews();
    stand(Object.keys(viewsOf(mode))[0]);
    if (mode === 'compare' && !matchMedia('(prefers-reduced-motion: reduce)').matches) turn(true);
  } else stand(tv || mode === 'grid' ? (view ?? 'Angle') : view);
}

// The cinematic view: the picture fills the screen, and the camera goes from one move to the next.
let names: string[] = [];
/** What the cinematic view calls the cars, in the order they stand. */
export function nameCars(to: string[]): void {
  names = to;
}
interface Film {
  moves: Generator<Move, never>;
  move: Move;
  /** When the move began, and when the film did (ms). */
  since: number;
  start: number;
  /** Puts the light and the ground back. */
  restore(): void;
}
let running: Film | undefined;
let road: ReturnType<typeof roadside> | undefined;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
/** How fast the cars drive in the film (m/s). */
const SPEED = 42;

const screenOf = $('picture');
const caption = Object.assign(document.createElement('p'), { id: 'caption', hidden: true });
const curtain = Object.assign(document.createElement('div'), { id: 'curtain', hidden: true });
const remote = Object.assign(document.createElement('div'), { id: 'remote', hidden: true });
remote.append(button('Next shot', () => next(performance.now())), button('Close', () => cut()));
screenOf.append(curtain, caption, remote);

let hiding = 0;
/** The two buttons come up at a touch and go away again. */
function showRemote(): void {
  if (!running) return;
  screenOf.classList.add('awake');
  clearTimeout(hiding);
  hiding = window.setTimeout(() => screenOf.classList.remove('awake'), 2600);
}
for (const event of ['pointermove', 'pointerdown', 'focusin']) screenOf.addEventListener(event, showRemote);
addEventListener('keydown', (e) => {
  if (!running) return;
  if (e.key === 'Escape') cut();
  else if (e.key === 'ArrowRight') next(performance.now());
  else return;
  e.stopImmediatePropagation();
}, true);
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement) cut();
});

/** Start the film. */
function roll(): void {
  if (running || !shown) return;
  const driving = mode === 'tv';
  const before = { background: (scene.background as THREE.Color).clone(), fog: fog.color.clone(), floor: floor.material.color.clone(), sun: sun.color.clone(), sunPower: sun.intensity, back: back.color.clone(), backPower: back.intensity, backAt: back.position.clone(), sky: sky.intensity, near: camera.near, far: camera.far };
  mark(undefined);
  // Evening light: a low, warm sun on one side and a cool rim on the other.
  const [air, ground] = driving ? ['#d9b48f', '#59663f'] : ['#23272f', '#3a3e46'];
  (scene.background as THREE.Color).set(air);
  fog.color.set(air);
  floor.material.color.set(ground);
  sun.color.set('#ffd9a8');
  sun.intensity = 3.1;
  back.color.set('#a9c8ff');
  back.intensity = 1.7;
  sky.intensity = 1.35;
  camera.near = driving ? 0.4 : 0.2;
  floor.position.y = driving ? -0.1 : 0; // Clear of the road: they are hard to keep apart up close.
  camera.far = 2500;
  controls.enabled = controls.autoRotate = false;
  if (driving) {
    if (!road) {
      road = roadside();
      scene.add(road.group);
    }
    road.group.visible = true;
  }
  renderer.shadowMap.autoUpdate = driving;
  const half = -sun.shadow.camera.left;
  const moves = programme(driving ? 'track' : 'rows', spots);
  const now = performance.now();
  running = {
    moves,
    move: moves.next().value,
    since: now,
    start: now,
    restore() {
      (scene.background as THREE.Color).copy(before.background);
      fog.color.copy(before.fog);
      floor.material.color.copy(before.floor);
      sun.color.copy(before.sun);
      sun.intensity = before.sunPower;
      sun.position.set(4, 8, 5).multiplyScalar(Math.max(1, half / 5)).add(sun.target.position.set(0, 0, driving ? spots[followed][1] : 0));
      back.color.copy(before.back);
      back.intensity = before.backPower;
      back.position.copy(before.backAt);
      sky.intensity = before.sky;
      Object.assign(camera, { near: before.near, far: before.far });
      camera.up.set(0, 1, 0);
      floor.position.y = 0;
      if (road) road.group.visible = false;
      cars.slice(0, shown).forEach((c, i) => c.object.position.set(spots[i][0], 0, spots[i][1]));
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
      controls.enabled = !driving;
    },
  };
  light(running.move);
  document.body.classList.add('cinema');
  caption.hidden = curtain.hidden = remote.hidden = false;
  fade();
  showRemote();
  // Where the browser can't fill the screen, the picture fills the page.
  void screenOf.requestFullscreen?.({ navigationUI: 'hide' }).then(() => (screen.orientation as { lock?(to: string): Promise<void> }).lock?.('landscape')).catch(() => undefined);
  void navigator.wakeLock?.request('screen').then((lock) => {
    if (running) awake = lock;
    else void lock.release();
  }).catch(() => undefined);
}
let awake: WakeLockSentinel | undefined;
/** Stop the film, if there is one. */
function cut(): void {
  if (!running) return;
  const { restore } = running;
  running = undefined;
  restore();
  document.body.classList.remove('cinema');
  screenOf.classList.remove('awake');
  caption.hidden = curtain.hidden = remote.hidden = true;
  void awake?.release();
  awake = undefined;
  if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
  if (mode !== 'tv') camera.fov = 32;
  stand(view ?? Object.keys(viewsOf(mode))[0]);
  film.focus({ preventScroll: true });
}
function fade(): void {
  curtain.getAnimations().forEach((a) => a.cancel());
  curtain.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-out' });
}
/** As on a film set, the sun moves with every shot: it always shines from beside the camera. */
function light(move: Move): void {
  const { at, look } = move.at(0.5);
  const [x, z] = [at[0] - look[0], at[2] - look[2]];
  const angle = Math.atan2(x, z) + (Math.hypot(x, z) < 0.5 ? 0.8 : x < 0 ? -0.85 : 0.85);
  const far = 9 * Math.max(1, -sun.shadow.camera.left / 5);
  sun.position.set(Math.sin(angle) * 0.8 * far, 0.6 * far, Math.cos(angle) * 0.8 * far).add(sun.target.position);
  renderer.shadowMap.needsUpdate = true;
}
function next(now: number): void {
  if (!running) return;
  running.move = running.moves.next().value;
  running.since = now;
  light(running.move);
  if (running.move.wide) fade();
}
/** Put the camera, the cars and the road where they are at this moment. */
function shoot(now: number): void {
  const f = running!;
  if (now - f.since >= f.move.seconds * 1000) next(now);
  const { move } = f;
  const seconds = (now - f.start) / 1000;
  // Someone who prefers little motion gets still pictures.
  const { at, look, fov, up } = move.at(calm.matches ? 0.5 : (now - f.since) / 1000 / move.seconds);
  // The moves are made for a wide picture; a narrow one looks through a wider lens.
  camera.aspect = stage.clientWidth / Math.max(1, stage.clientHeight);
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) * Math.min(2.4, Math.max(1, 1.5 / camera.aspect))));
  camera.up.set(...(up ?? [0, 1, 0]));
  camera.position.set(...at);
  if (!calm.matches) {
    // As from a hand or a drone, never quite still.
    const shake = Math.min(1, camera.position.distanceTo(new THREE.Vector3(...look)) / 8) * (mode === 'tv' ? 0.02 : 0.008);
    camera.position.x += Math.sin(seconds * 2.1) * shake;
    camera.position.y += Math.sin(seconds * 2.9 + 1) * shake;
  }
  camera.lookAt(...look);
  camera.updateProjectionMatrix();
  // The cool light comes from behind the cars, as the camera sees them.
  back.position.set(look[0] - at[0], 5, look[2] - at[2]).normalize().multiplyScalar(8).setY(4);
  if (mode === 'tv') {
    const metres = calm.matches ? 0 : seconds * SPEED;
    road!.drive(metres);
    cars.slice(0, shown).forEach((c, i) => {
      const { car, object } = c;
      if (!calm.matches) object.position.set(spots[i][0] + 0.1 * Math.sin(seconds * 0.9 + i * 2.3), 0, spots[i][1] + 0.35 * Math.sin(seconds * 0.6 + i * 1.7));
      for (const wheel of Object.values(car.wheels)) wheel.rotation.x = metres / car.wheelRadius;
    });
    sun.position.sub(sun.target.position);
    sun.target.position.z = Math.min(at[2], look[2]) + Math.min(20, Math.abs(at[2] - look[2]) / 2);
    sun.position.add(sun.target.position);
  }
  const name = move.wide ? '' : (names[nearest(spots, look)] ?? '');
  if (caption.textContent !== name) caption.textContent = name;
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

const drawn = new THREE.Matrix4();
let idle = 0;
renderer.setAnimationLoop(() => {
  if (running) shoot(performance.now());
  else if (mode !== 'tv') controls.update();
  // A big field standing still is drawn a few times a second, to spare the battery.
  camera.updateMatrixWorld();
  if (!running && shown > 12 && drawn.equals(camera.matrixWorld) && ++idle % 12) return;
  drawn.copy(camera.matrixWorld);
  const away = camera.position.distanceTo(controls.target);
  [fog.near, fog.far] = running && mode !== 'tv' ? [reach + 12, reach * 3 + 70] : mode === 'tv' ? [400, 1800] : mode === 'grid' ? [away + Math.max(14, reach + 6), away + Math.max(70, reach + 90)] : [16, 45];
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
