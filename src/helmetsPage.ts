/** The helmet page: every paint scheme side by side or one alone, from any side, and a painted PNG from outside. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { configureLiveryTexture } from 'race-manager-3d-engine/render';
import modelUrl from '../assets/helmet.glb?url';
import templateUrl from '../assets/helmet-template.png?url';
import { COLOUR_NAMES, type HelmetColours, recolour, TEAM_COLOURS } from './helmetColours';
import { wearHelmet } from './helmetPaint';
import { HELMETS } from './helmets';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const files = import.meta.glob<string>('../liveries/helmets/*.webp', { eager: true, query: '?url', import: 'default' });
const maps = import.meta.glob<string>('../liveries/helmets/maps/*.webp', { eager: true, query: '?url', import: 'default' });
const [picture, note, picker] = [$('picture'), $('note'), $<HTMLInputElement>('file')];
$<HTMLImageElement>('template').src = $<HTMLAnchorElement>('download').href = templateUrl;

const renderer = new THREE.WebGLRenderer({ canvas: $<HTMLCanvasElement>('helmets'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color('#a9b4b8');
const sun = new THREE.DirectionalLight('#fff3dc', 2.4);
sun.position.set(2, 4, 5);
const back = new THREE.DirectionalLight('#dfe9f5', 0.9);
back.position.set(-3, 2, -3);
scene.add(sun, back, new THREE.HemisphereLight('#dfe9f5', '#8a8a80', 1.9));
const camera = new THREE.PerspectiveCamera(18, 1, 0.1, 30);

/** How the helmets stand: turned round, and how far the camera looks down on them (degrees). */
const VIEWS: Record<string, [turn: number, down: number]> = { Angle: [-52, 12], Left: [-90, 3], Right: [90, 3], Front: [0, 6], Rear: [180, 6], Top: [0, 80] };
let [turned, down] = VIEWS.Angle;
let spinning = false;
interface Shown {
  name: string;
  /** Holds the helmet, and is what turns. */
  object: THREE.Object3D;
  /** Its painting at half size, and where the full one is. */
  small?: THREE.Texture;
  file?: string;
  /** On a helmet that can change colour. */
  ink?: { id: string; own: HelmetColours; now: HelmetColours; map?: ImageData; canvas?: HTMLCanvasElement };
}
const all: Shown[] = [];
const loader = new THREE.TextureLoader();
/** The helmet that is shown alone. */
let alone: number | undefined;
const STEP = 0.42;

const button = (text: string, onclick: () => void) => Object.assign(document.createElement('button'), { type: 'button', textContent: text, onclick });
const press = (buttons: Iterable<Element>, on: string) => {
  for (const b of buttons) b.setAttribute('aria-pressed', String(b.textContent === on));
};

/** Put the helmets in as many rows as shows them largest, and the camera in front. */
function arrange(): void {
  const { clientWidth: w, clientHeight: h } = picture;
  if (!all.length || !w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const shown = all.filter((_, i) => alone === undefined || i === alone);
  const size = (columns: number) => Math.min(w / columns, h / Math.ceil(shown.length / columns));
  const columns = shown.map((_, i) => i + 1).reduce((best, n) => (size(n) > size(best) ? n : best), 1);
  const rows = Math.ceil(shown.length / columns);
  for (const s of all) s.object.visible = shown.includes(s);
  shown.forEach(({ object }, i) => object.position.set(((i % columns) - (columns - 1) / 2) * STEP, ((rows - 1) / 2 - Math.floor(i / columns)) * STEP, 0));
  camera.position.set(0, 0, (Math.max(rows, columns / camera.aspect) * STEP) / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) + 0.17);
  camera.updateProjectionMatrix();
}
function show(which: number | undefined): void {
  alone = which;
  arrange();
  list();
  colours();
  void sharpen();
  const name = which === undefined ? undefined : all[which].name;
  press($('modes').children, name ?? 'All together');
  note.textContent = `${name ?? `${all.length} helmets`}. Drag to turn.`;
  history.replaceState(null, '', which !== undefined && HELMETS[which] ? `#${HELMETS[which].id}` : location.pathname + location.search);
}
/** The one full painting on the graphics card, besides those with changed colours. */
let full: { of: Shown; texture: THREE.Texture } | undefined;
/** Give the helmet that is shown alone its full painting, and the one before it the small one again. */
async function sharpen(): Promise<void> {
  const one = alone === undefined ? undefined : all[alone];
  if (full?.of === one) return;
  if (full) {
    if (!full.of.ink?.canvas) wearHelmet(full.of.object.children[0], [0, 0, 0], full.of.small!);
    full.texture.dispose();
    full = undefined;
  }
  if (!one?.file || one.ink?.canvas) return;
  const texture = configureLiveryTexture(await loader.loadAsync(one.file));
  // Another helmet, or another colour, may have been picked meanwhile.
  if (all[alone ?? -1] !== one || one.ink?.canvas || full) return texture.dispose();
  full = { of: one, texture };
  wearHelmet(one.object.children[0], [0, 0, 0], texture);
}
/** A painting at half size: all the helmets together would be too much for a phone. */
async function halved(file: string): Promise<THREE.Texture> {
  const image = await new THREE.ImageLoader().loadAsync(file);
  const canvas = Object.assign(document.createElement('canvas'), { width: image.width / 2, height: image.height / 2 });
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new THREE.CanvasTexture(canvas);
}
function list(): void {
  $('modes').replaceChildren(button('All together', () => show(undefined)), ...all.map(({ name }, i) => button(name, () => show(i))));
}
/** The colours of the helmet that is shown alone, if it can change them. */
function colours(): void {
  const one = alone === undefined ? undefined : all[alone];
  $('colours').hidden = !one?.ink;
  if (!one?.ink) return;
  const { ink } = one;
  const sets = [{ name: 'Its own', colours: ink.own }, ...TEAM_COLOURS];
  const inUse = () => press($('sets').children, sets.find((s) => s.colours.join() === ink.now.join())?.name ?? '');
  $('sets').replaceChildren(
    ...sets.map(({ name, colours: set }) =>
      button(name, () => {
        ink.now = [...set];
        void dye(one);
        colours();
      }),
    ),
  );
  $('inks').replaceChildren(
    ...COLOUR_NAMES.map((name, k) => {
      const label = document.createElement('label');
      const input = Object.assign(document.createElement('input'), { type: 'color', value: ink.now[k] });
      input.oninput = () => {
        ink.now[k] = input.value;
        void dye(one);
        inUse();
      };
      label.append(input, name);
      return label;
    }),
  );
  inUse();
}
/** Paint a helmet again from its colour map, which is loaded the first time. */
async function dye({ object, ink }: Shown): Promise<void> {
  if (!ink) return;
  if (!ink.map) {
    const image = await new THREE.ImageLoader().loadAsync(maps[`../liveries/helmets/maps/${ink.id}.webp`]);
    const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(image, 0, 0);
    ink.map = ctx.getImageData(0, 0, canvas.width, canvas.height);
  }
  const { map } = ink;
  const dots = new ImageData(new Uint8ClampedArray(map.data), map.width, map.height);
  recolour(dots.data, ink.now);
  const first = !ink.canvas;
  const canvas = (ink.canvas ??= Object.assign(document.createElement('canvas'), { width: map.width, height: map.height }));
  canvas.getContext('2d')!.putImageData(dots, 0, 0);
  if (first) object.userData.paint = configureLiveryTexture(new THREE.CanvasTexture(canvas));
  object.userData.paint.needsUpdate = true;
  if (first) wearHelmet(object.children[0], [0, 0, 0], object.userData.paint);
}
$('save-painting').onclick = async () => {
  const one = alone === undefined ? undefined : all[alone];
  if (!one?.ink) return;
  await dye(one);
  const link = Object.assign(document.createElement('a'), { href: one.ink.canvas!.toDataURL('image/png'), download: `${one.ink.id}.png` });
  link.click();
};
function stand(name: string): void {
  spinning = name === 'Turntable' && !spinning;
  if (VIEWS[name]) [turned, down] = VIEWS[name];
  press($('views').children, name === 'Turntable' && !spinning ? '' : name);
}
$('views').append(...[...Object.keys(VIEWS), 'Turntable'].map((name) => button(name, () => stand(name))));

let hold: { x: number; y: number } | undefined;
const canvas = renderer.domElement;
canvas.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary) return;
  hold = { x: e.clientX, y: e.clientY };
  canvas.setPointerCapture(e.pointerId);
  stand('');
});
canvas.addEventListener('pointermove', (e) => {
  if (!hold || !e.isPrimary) return;
  turned += (e.clientX - hold.x) * 0.5;
  down = Math.min(85, Math.max(-20, down + (e.clientY - hold.y) * 0.3));
  hold = { x: e.clientX, y: e.clientY };
});
for (const event of ['pointerup', 'pointercancel'] as const) canvas.addEventListener(event, () => (hold = undefined));

let model: THREE.Object3D;
function add(name: string, texture: THREE.Texture): Shown {
  const object = new THREE.Group();
  const helmet = model.clone();
  wearHelmet(helmet, [0, 0, 0], configureLiveryTexture(texture));
  object.add(helmet);
  scene.add(object);
  return { name, object };
}

let mine: { texture: THREE.Texture; shown: Shown } | undefined;
async function useFile(file: File | undefined): Promise<void> {
  if (!file || !model) return;
  const url = URL.createObjectURL(file);
  try {
    const texture = await loader.loadAsync(url);
    if (mine) {
      scene.remove(mine.shown.object);
      mine.texture.dispose();
      all.pop();
    }
    mine = { texture, shown: add('Your PNG', texture) };
    all.push(mine.shown);
    show(all.length - 1);
    const { width, height } = texture.image as HTMLImageElement;
    note.textContent = width === 2048 && height === 1024 ? file.name : `${file.name} is ${width} × ${height}, not 2048 × 1024, so it is stretched to fit.`;
  } catch {
    note.textContent = `${file.name} couldn't be opened. Is it a PNG?`;
  } finally {
    URL.revokeObjectURL(url);
  }
}
picker.onchange = () => {
  void useFile(picker.files?.[0]);
  picker.value = ''; // So that the same file can be chosen again after a change.
};
addEventListener('dragover', (e) => {
  e.preventDefault();
  document.body.classList.add('dragging');
});
addEventListener('dragleave', (e) => {
  if (!e.relatedTarget) document.body.classList.remove('dragging');
});
addEventListener('drop', (e) => {
  e.preventDefault();
  document.body.classList.remove('dragging');
  void useFile(e.dataTransfer?.files[0]);
});

try {
  const [gltf, ...textures] = await Promise.all([new GLTFLoader().loadAsync(modelUrl), ...HELMETS.map(({ id }) => halved(files[`../liveries/helmets/${id}.webp`]))] as const);
  model = gltf.scene;
  all.push(...HELMETS.map(({ id, name, colours: own }, i) => ({ ...add(name, textures[i]), small: textures[i], file: files[`../liveries/helmets/${id}.webp`], ink: own && { id, own, now: [...own] as HelmetColours } })));
  const start = HELMETS.findIndex(({ id }) => id === location.hash.slice(1));
  stand('Angle');
  show(start < 0 ? undefined : start);
  new ResizeObserver(arrange).observe(picture);
  let before = performance.now();
  renderer.setAnimationLoop((now) => {
    if (spinning) turned += (now - before) * 0.03;
    before = now;
    for (const { object } of all) {
      object.rotation.x = THREE.MathUtils.degToRad(down);
      object.children[0].rotation.y = THREE.MathUtils.degToRad(turned);
    }
    renderer.render(scene, camera);
  });
} catch (error) {
  console.error(error);
  note.textContent = "The helmets couldn't be loaded. Reload the page to try again.";
}
