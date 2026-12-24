/** The preview page: a painted PNG on the GT3 car, with the engine's own shader and number plates. After Parc Fermé's liveries/preview. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { configureLiveryTexture, drawFallbackLivery, loadCar, type NumberStyle, type PlateStyle, RaceCar, setLamps } from 'race-manager-3d-engine/render';
import carUrl from '../assets/gt3.glb?url';
import templateUrl from '../assets/livery-template.png?url';
import testUrl from '../assets/test-livery.png?url';
import { GT3, LAYOUT } from './car';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const stage = $('stage');
const note = $('note');
const picker = $<HTMLInputElement>('file');
const livery = $<HTMLSelectElement>('livery');
const [colour1, colour2, number] = [$<HTMLInputElement>('colour1'), $<HTMLInputElement>('colour2'), $<HTMLInputElement>('number')];
const plate = $<HTMLSelectElement>('plate');
$<HTMLImageElement>('template').src = $<HTMLAnchorElement>('download').href = templateUrl;

interface Choice {
  name: string;
  /** Without one, the engine's two-colour design. */
  image?: string;
  paint?: [string, string];
  number?: NumberStyle & { plate: PlateStyle };
}
// The RallyX livery is fetched from its own repository, never copied into this one.
const RALLYX = 'https://raw.githubusercontent.com/zPanda20/RallyX-manager/bbbca9a29d2a9d9457bd6269a79eda7eae57c111/liveries/';
const choices: Record<string, Choice | undefined> = {
  colours: { name: 'Two colours' },
  rallyx: { name: 'ToxiForge Racing (RallyX)', image: `${RALLYX}toxiforge-racing-1.png`, paint: ['#532099', '#79ed18'], number: { plate: '#79ED18', color: '#111111' } },
  test: { name: 'Test livery', image: testUrl },
};
const OWN = 'own';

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
const viewButtons = (Object.keys(VIEWS) as View[]).map((name) => button(name, () => look(name)));
const spin = button('Turntable', () => {
  controls.autoRotate = !controls.autoRotate;
  look(null);
});
$('views').append(...viewButtons, spin);

/** Go to a set view, or with null leave the camera to the mouse and the turntable. */
function look(name: View | null): void {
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
controls.addEventListener('start', () => look(null));
new ResizeObserver(() => {
  renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  camera.aspect = stage.clientWidth / stage.clientHeight;
  camera.updateProjectionMatrix();
  look(view);
}).observe(stage);
renderer.setAnimationLoop(() => {
  controls.update();
  renderer.render(scene, camera);
});

let car: RaceCar | undefined;
let worn: THREE.Texture | undefined;
let wornId = 'colours';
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
  if (car && livery.value === 'colours') wear(twoColours());
}
function setNumber(): void {
  const wanted = choices[livery.value]?.number;
  const style = plate.value as PlateStyle;
  car?.setNumber(number.value, wanted?.plate === style ? wanted : { plate: style });
}

/** Dress the car. False if the image can't be loaded: then it keeps what it had on. */
async function show(id: string): Promise<boolean> {
  const mine = ++asked;
  const { name, image, paint, number: style } = choices[id]!;
  let texture: THREE.Texture;
  let text = `${name}. Drag to turn, scroll or pinch to zoom.`;
  try {
    texture = image ? await new THREE.TextureLoader().loadAsync(image) : twoColours();
  } catch {
    if (mine === asked) {
      note.textContent = `${name} couldn't be loaded. ${id === OWN ? 'Is it a PNG?' : 'Are you online?'} The car still wears the last livery.`;
      livery.value = wornId;
    }
    return false;
  }
  if (mine !== asked) {
    texture.dispose();
    return true;
  }
  if (image) {
    const { naturalWidth: w, naturalHeight: h } = texture.image as HTMLImageElement;
    if (w !== LAYOUT.width || h !== LAYOUT.height) text = `${name} is ${w} × ${h}, not ${LAYOUT.width} × ${LAYOUT.height}, so it is stretched to fit.`;
  }
  if (![...livery.options].some((o) => o.value === id)) livery.add(new Option('', id), 0);
  [...livery.options].find((o) => o.value === id)!.textContent = name;
  livery.value = wornId = id;
  if (paint) [colour1.value, colour2.value] = paint;
  if (style) {
    if (![...plate.options].some((o) => o.value === style.plate)) plate.add(new Option('The livery’s own', style.plate));
    plate.value = style.plate;
  }
  wear(texture);
  setColours();
  setNumber();
  note.textContent = text;
  return true;
}

/** A PNG from outside. */
async function useFile(file: File | undefined): Promise<void> {
  if (!file || !car) return;
  const before = choices[OWN];
  const own: Choice = { name: file.name, image: URL.createObjectURL(file) };
  choices[OWN] = own;
  const worked = await show(OWN);
  if (!worked && choices[OWN] === own) choices[OWN] = before;
  const gone = worked ? before : own;
  if (gone?.image) URL.revokeObjectURL(gone.image);
}

for (const [id, choice] of Object.entries(choices)) livery.add(new Option(choice!.name, id));
livery.onchange = () => void show(livery.value);
for (const input of [colour1, colour2]) input.oninput = setColours;
for (const input of [number, plate]) input.oninput = setNumber;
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
  const template = await loadCar(carUrl, GT3);
  setLamps(template, true);
  car = new RaceCar(template);
  car.object.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true;
  });
  scene.add(car.object);
  await show('colours');
} catch (error) {
  console.error(error);
  note.textContent = "The car couldn't be loaded. Reload the page to try again.";
}
