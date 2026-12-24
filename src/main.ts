/** The preview page: a painted PNG on the GT3 car, with the engine's own shader and number plates. After Parc Fermé's liveries/preview. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { configureLiveryTexture, drawFallbackLivery, loadCar, type NumberStyle, type PlateStyle, RaceCar, setLamps } from 'race-manager-3d-engine/render';
import carUrl from '../assets/gt3.glb?url';
import templateUrl from '../assets/livery-template.png?url';
import testUrl from '../assets/test-livery.png?url';
import { GT3, LAYOUT } from './car';
import { COLOURS, type Details, matches, STATUSES, type Status, tagsFrom } from './library';
import { addDraft, change, detailsFile, type Item, items, load, undo } from './store';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const stage = $('stage');
const note = $('note');
const picker = $<HTMLInputElement>('file');
const [colour1, colour2, number] = [$<HTMLInputElement>('colour1'), $<HTMLInputElement>('colour2'), $<HTMLInputElement>('number')];
const plate = $<HTMLSelectElement>('plate');
$<HTMLImageElement>('template').src = $<HTMLAnchorElement>('download').href = templateUrl;

interface Look {
  name: string;
  /** Without one, the engine's two-colour design. */
  image?: string;
  paint?: string;
  paint2?: string;
  number?: NumberStyle & { plate: PlateStyle };
}
// The RallyX livery is fetched from its own repository, never copied into this one.
const RALLYX = 'https://raw.githubusercontent.com/zPanda20/RallyX-manager/bbbca9a29d2a9d9457bd6269a79eda7eae57c111/liveries/';
const EXAMPLES: Look[] = [
  { name: 'Two colours' },
  { name: 'ToxiForge Racing (RallyX)', image: `${RALLYX}toxiforge-racing-1.png`, paint: '#532099', paint2: '#79ed18', number: { plate: '#79ED18', color: '#111111' } },
  { name: 'Test livery', image: testUrl },
];

// The scene.
const renderer = new THREE.WebGLRenderer({ canvas: $<HTMLCanvasElement>('car'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#a9b4b8');
scene.fog = new THREE.Fog('#a9b4b8', 16, 45);
const sun = new THREE.DirectionalLight('#fff3dc', 2.4);
sun.position.set(4, 8, 5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
const back = new THREE.DirectionalLight('#dfe9f5', 0.9); // So that the tail isn't always in the dark.
back.position.set(-3, 3, -7);
const road = new THREE.Mesh(new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#5c5f66' }));
road.receiveShadow = true;
scene.add(sun, back, new THREE.HemisphereLight('#dfe9f5', '#6a6a60', 1.6), road);

const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.5, 0);
controls.minDistance = 2.6;
controls.maxDistance = 20;
controls.maxPolarAngle = 1.52;
controls.enablePan = false;

/** Where the camera stands. The left is +X, as on the template. */
const VIEWS = {
  Angle: [3.6, 1.9, 5.6],
  Left: [8.4, 0.6, 0],
  Right: [-8.4, 0.6, 0],
  Front: [0, 1, 6.6],
  Rear: [0, 1.2, -6.6],
  Top: [-0.001, 8.8, 0], // The front to the right, like the template.
} satisfies Record<string, [number, number, number]>;
type View = keyof typeof VIEWS;
let view: View | null = 'Angle';

const button = (text: string, onclick: () => void) => Object.assign(document.createElement('button'), { type: 'button', textContent: text, onclick });
const viewButtons = (Object.keys(VIEWS) as View[]).map((name) => button(name, () => stand(name)));
const spin = button('Turntable', () => {
  controls.autoRotate = !controls.autoRotate;
  stand(null);
});
$('views').append(...viewButtons, spin);

/** Go to a set view, or with null leave the camera to the mouse and the turntable. */
function stand(name: View | null): void {
  view = name;
  if (name) {
    controls.autoRotate = false;
    const further = Math.max(1, 1.45 / camera.aspect); // When the picture is narrow.
    camera.position.set(...VIEWS[name]).multiplyScalar(further);
    controls.update();
  }
  viewButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === name)));
  spin.setAttribute('aria-pressed', String(controls.autoRotate));
}
controls.addEventListener('start', () => stand(null));
new ResizeObserver(() => {
  renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  camera.aspect = stage.clientWidth / stage.clientHeight;
  camera.updateProjectionMatrix();
  stand(view);
}).observe(stage);
renderer.setAnimationLoop(() => {
  controls.update();
  renderer.render(scene, camera);
});

let car: RaceCar | undefined;
let worn: THREE.Texture | undefined;
/** What the car wears, and the livery whose details are open. An example has none. */
let look: Look = EXAMPLES[0];
let open: Item | undefined;
/** Counts what was asked for, so that a slow image can't replace a newer choice. */
let asked = 0;

const twoColours = () => {
  const canvas = Object.assign(document.createElement('canvas'), { width: LAYOUT.width, height: LAYOUT.height });
  drawFallbackLivery(canvas.getContext('2d')!, LAYOUT, colour1.value, colour2.value);
  return new THREE.CanvasTexture(canvas);
};

/** Put a texture on the car and let go of the last one: each is 8 MB on the graphics card. */
function wear(texture: THREE.Texture): void {
  car!.setLiveryTexture(configureLiveryTexture(texture));
  worn?.dispose();
  worn = texture;
}
function setColours(): void {
  car?.setColours(colour1.value, colour2.value);
  if (car && !look.image) wear(twoColours());
}
function setNumber(): void {
  const style = plate.value as PlateStyle;
  car?.setNumber(number.value, look.number?.plate === style ? look.number : { plate: style });
}

async function show(wanted: Look, item?: Item, text = 'Drag to turn, scroll or pinch to zoom.'): Promise<void> {
  if (!car) return;
  const mine = ++asked;
  let texture: THREE.Texture | undefined;
  if (wanted.image) {
    texture = await new THREE.TextureLoader().loadAsync(wanted.image).catch(() => undefined);
    if (mine !== asked) return texture?.dispose();
    if (!texture) return void (note.textContent = `${wanted.name} couldn't be loaded. Are you online? The car still wears the last livery.`);
  }
  [look, open] = [wanted, item];
  if (wanted.paint && wanted.paint2) [colour1.value, colour2.value] = [wanted.paint, wanted.paint2];
  if (wanted.number) {
    if (![...plate.options].some((o) => o.value === wanted.number!.plate)) plate.add(new Option('The livery’s own', wanted.number.plate));
    plate.value = wanted.number.plate;
  }
  if (texture) wear(texture);
  setColours();
  setNumber();
  note.textContent = `${wanted.name}. ${text}`;
  showDetails();
  list();
}

// The library.
const words = $<HTMLInputElement>('words');
const [byTag, byColour, byStatus, byRating] = ['by-tag', 'by-colour', 'by-status', 'by-rating'].map((id) => $<HTMLSelectElement>(id));
const grid = $('grid');
const stars = (n: number) => '★'.repeat(n) + '☆'.repeat(5 - n);
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Offer the tags in use, and keep the one that was chosen. */
function listTags(): void {
  const before = byTag.value;
  const tags = [...new Set(items.flatMap((i) => i.tags))].sort();
  byTag.replaceChildren(new Option('Any tag', ''), ...tags.map((t) => new Option(t, t)));
  byTag.value = tags.includes(before) ? before : '';
  $('known-tags').replaceChildren(...tags.map((t) => new Option(t, t)));
}

function list(): void {
  const found = items.filter((i) => matches(i, { words: words.value, tag: byTag.value, colour: byColour.value, status: byStatus.value, rating: +byRating.value }));
  const focused = (document.activeElement as HTMLElement | null)?.dataset.id;
  grid.replaceChildren(
    ...found.map((item) => {
      const card = button('', () => void show(item, item));
      card.dataset.id = item.id;
      card.setAttribute('aria-pressed', String(item === open));
      const image = Object.assign(new Image(256, 144), { src: item.thumb, alt: '', loading: 'lazy' });
      const line = Object.assign(document.createElement('small'), { textContent: `${item.rating ? `${item.rating}★ · ` : ''}${item.file ? 'draft · ' : ''}${item.status}` });
      card.append(image, Object.assign(document.createElement('span'), { textContent: item.name }), line);
      return card;
    }),
  );
  if (focused) grid.querySelector<HTMLElement>(`[data-id="${CSS.escape(focused)}"]`)?.focus();
  $('count').textContent = !items.length ? 'No liveries yet. Drop in a painted PNG to start.' : found.length === items.length ? `${items.length} ${items.length === 1 ? 'livery' : 'liveries'}` : `${found.length} of ${items.length}${found.length ? '' : '. Nothing matches these filters.'}`;
  const unsaved = items.filter((i) => i.changed).length;
  $('save').hidden = !unsaved;
  $('unsaved').textContent = `${unsaved} ${unsaved === 1 ? 'livery has' : 'liveries have'} work that is only in this browser.`;
}
words.oninput = list;
for (const s of [byTag, byColour, byStatus, byRating]) s.onchange = list;
byColour.append(...Object.keys(COLOURS).map((c) => new Option(capital(c), c)));
byStatus.append(...STATUSES.map((s) => new Option(capital(s), s)));

const form = $<HTMLFormElement>('details');
const [title, tags, notes] = [$<HTMLInputElement>('name'), $<HTMLInputElement>('tags'), $<HTMLTextAreaElement>('notes')];
const status = $<HTMLSelectElement>('status');
status.append(...STATUSES.map((s) => new Option(capital(s), s)));
const rate = [1, 2, 3, 4, 5].map((n) => button('★', () => edit({ rating: open?.rating === n ? 0 : n })));
rate.forEach((b, i) => b.setAttribute('aria-label', `${i + 1} ${i ? 'stars' : 'star'}`));
$('rating').append(...rate);
const undoButton = button('', async () => {
  const item = open!;
  if (item.file && !confirm(`Delete the draft "${item.name}"? Its painting stays only where you saved it.`)) return;
  await undo(item);
  listTags();
  await (item.file ? show(EXAMPLES[0]) : show(item, item));
});
form.append(undoButton);
form.onsubmit = (e) => e.preventDefault();

function showDetails(): void {
  form.hidden = !open;
  examples.forEach((b, i) => b.setAttribute('aria-pressed', String(look === EXAMPLES[i])));
  if (!open) return;
  title.value = open.name;
  tags.value = open.tags.join(', ');
  notes.value = open.notes;
  status.value = open.status;
  showState();
}
function showState(): void {
  rate.forEach((b, i) => b.setAttribute('aria-pressed', String(i < open!.rating)));
  $('rating').title = stars(open!.rating);
  undoButton.textContent = open!.file ? 'Delete draft' : 'Undo my changes';
  undoButton.hidden = !open!.changed;
}
async function edit(to: Partial<Details>): Promise<void> {
  const item = open;
  if (!item) return;
  const stored = await change(item, to);
  if (!stored) note.textContent = "This browser can't store the change. It is lost when you leave the page.";
  if (to.tags) listTags();
  if (item === open) showState();
  list();
}
title.onchange = () => {
  title.value = title.value.trim() || open!.name;
  void edit({ name: title.value });
};
tags.onchange = () => {
  const now = tagsFrom(tags.value);
  tags.value = now.join(', ');
  void edit({ tags: now });
};
notes.onchange = () => void edit({ notes: notes.value.trim() });
status.onchange = () => void edit({ status: status.value as Status });
for (const input of [colour1, colour2]) {
  input.oninput = setColours;
  input.onchange = () => void edit({ paint: colour1.value, paint2: colour2.value });
}
for (const input of [number, plate]) input.oninput = setNumber;

const examples = EXAMPLES.map((e) => button(e.name, () => void show(e)));
$('examples').append(...examples);

$('save-button').onclick = () => {
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(detailsFile()), download: 'liveries.json' });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
};

/** Paintings from outside become drafts; the last one goes on the car. */
async function useFiles(files: File[]): Promise<void> {
  if (!car) return;
  const wrong: string[] = [];
  let last: Item | undefined;
  for (const file of files) {
    if (files.length > 1) note.textContent = `Adding ${file.name}…`;
    try {
      const { item, size, kept } = await addDraft(file);
      last = item;
      if (size[0] !== LAYOUT.width || size[1] !== LAYOUT.height) wrong.push(`${file.name} is ${size[0]} × ${size[1]}, not ${LAYOUT.width} × ${LAYOUT.height}, so it is stretched to fit.`);
      if (!kept) wrong.push(`This browser can't store ${file.name}. It is lost when you leave the page.`);
    } catch {
      wrong.push(`${file.name} couldn't be opened. Is it a PNG?`);
    }
  }
  if (last) await show(last, last, wrong.join(' ') || undefined);
  else if (wrong.length) note.textContent = wrong.join(' ');
}
picker.onchange = () => {
  void useFiles([...(picker.files ?? [])]);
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
  void useFiles([...(e.dataTransfer?.files ?? [])]);
});

try {
  const template = await loadCar(carUrl, GT3);
  setLamps(template, true);
  const drafts = await load();
  listTags();
  car = new RaceCar(template);
  car.object.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true;
  });
  scene.add(car.object);
  await (items[0] ? show(items[0], items[0]) : show(EXAMPLES[0]));
  if (!drafts) note.textContent = "This browser can't keep drafts, so they are lost when you leave the page.";
} catch (error) {
  console.error(error);
  note.textContent = "The car couldn't be loaded. Reload the page to try again.";
}
