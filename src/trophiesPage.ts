/** The trophy page: all of them side by side, or one alone, from any side. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { TROPHIES, type TrophyId } from './trophies';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const files = import.meta.glob<string>('../assets/trophies/*.glb', { eager: true, query: '?url', import: 'default' });
const [picture, note] = [$('picture'), $('note')];

const renderer = new THREE.WebGLRenderer({ canvas: $<HTMLCanvasElement>('trophies'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#1d2229');
scene.fog = new THREE.Fog('#1d2229', 5, 12);
// Metal shows what is around it: without a room to mirror it would be black.
// This one is a dim studio with a few bright panels, which make the edges shine.
const studio = new THREE.Scene();
studio.background = new THREE.Color('#7b8592');
for (const [x, y, z, w, h, light] of [[-6, 3, 4, 3, 7, 9], [5, 4, 5, 2, 8, 7], [0, 8, 1, 8, 3, 8], [7, 1, -4, 3, 6, 5], [-5, 2, -6, 4, 5, 4], [1.6, 1, 8, 1.6, 7, 4], [-2.5, -1.5, 8, 2.5, 2, 4]]) {
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff6e8').multiplyScalar(light), side: THREE.DoubleSide }));
  panel.position.set(x, y, z);
  panel.lookAt(0, 0, 0);
  studio.add(panel);
}
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: '#5a5f66' }));
ground.rotation.x = -Math.PI / 2;
ground.position.y = -3;
studio.add(ground);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(studio, 0.02).texture;
const sun = new THREE.DirectionalLight('#fff0d6', 2);
sun.position.set(2.5, 4, 5);
const back = new THREE.DirectionalLight('#bcd4f5', 1.6);
back.position.set(-4, 2, -3);
scene.add(sun, back);
const floor = new THREE.Mesh(new THREE.CircleGeometry(12, 64), new THREE.MeshStandardMaterial({ color: '#1b1f26', roughness: 0.9, envMapIntensity: 0.5 }));
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.001;
scene.add(floor);
const camera = new THREE.PerspectiveCamera(20, 1, 0.1, 60);

const VIEWS: Record<string, [turn: number, down: number]> = { Front: [0, 5], Angle: [-32, 11], Side: [-90, 5], Rear: [180, 5], Top: [-20, 48] };
let [turned, down] = VIEWS.Angle;
interface Shown {
  id: TrophyId;
  name: string;
  height: number;
  /** How far it reaches from its middle, however it is turned. */
  reach: number;
  object: THREE.Object3D;
}
const all: Shown[] = [];
let alone: TrophyId | undefined;

function draw(): void {
  const { clientWidth: w, clientHeight: h } = picture;
  if (!all.length || !w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const shown = all.filter(({ id }) => !alone || id === alone).sort((a, b) => a.height - b.height);
  for (const s of all) s.object.visible = shown.includes(s);
  // Together they stand at their real sizes beside each other, the smallest on the left.
  const gap = 0.16;
  const row = shown.reduce((sum, { reach }) => sum + reach * 2 + gap, -gap);
  let x = -row / 2;
  shown.forEach(({ object, reach }) => {
    object.position.x = x + reach;
    x += reach * 2 + gap;
    object.rotation.y = THREE.MathUtils.degToRad(turned);
  });
  const height = Math.max(...shown.map((s) => s.height));
  const wide = shown.length > 1 ? row + gap * 2 : Math.max(height * 0.62, shown[0].reach * 2.3);
  const view = Math.max(height * 1.16, wide / camera.aspect);
  const far = view / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const a = THREE.MathUtils.degToRad(down);
  camera.position.set(0, height * 0.5 + Math.sin(a) * far, Math.cos(a) * far);
  camera.lookAt(0, height * 0.5, 0);
  Object.assign(scene.fog!, { near: far * 1.02, far: far * 1.5 });
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
}

const button = (text: string, onclick: () => void) => Object.assign(document.createElement('button'), { type: 'button', textContent: text, onclick });
const press = (id: string, on: string | undefined) => {
  for (const b of $(id).children) b.setAttribute('aria-pressed', String(b.textContent === on));
};
function show(id?: TrophyId): void {
  alone = id;
  const { name, short } = TROPHIES.find((t) => t.id === id) ?? {};
  press('modes', short ?? 'All');
  note.textContent = `${name ?? 'The trophies'}. Drag to turn.`;
  history.replaceState(null, '', id ? `#${id}` : location.pathname + location.search);
  draw();
}
const look = (name: string) => {
  [turned, down] = VIEWS[name];
  press('views', name);
  draw();
};

const canvas = renderer.domElement;
canvas.style.touchAction = 'none';
canvas.onpointerdown = (e) => canvas.setPointerCapture(e.pointerId);
canvas.onpointermove = (e) => {
  if (!canvas.hasPointerCapture(e.pointerId)) return;
  turned += e.movementX * 0.5;
  down = THREE.MathUtils.clamp(down + e.movementY * 0.3, 0, 80);
  press('views', undefined);
  draw();
};
new ResizeObserver(draw).observe(picture);

$('modes').append(button('All', () => show()), ...TROPHIES.map(({ id, short }) => button(short, () => show(id))));
$('views').append(...Object.keys(VIEWS).map((name) => button(name, () => look(name))));
for (const { id, name } of TROPHIES) $('files').append(Object.assign(document.createElement('a'), { href: files[`../assets/trophies/${id}.glb`], download: `${id}.glb`, textContent: `Download ${name}` }), document.createElement('br'));

const loader = new GLTFLoader();
Promise.all(TROPHIES.map(async (t) => ({ ...t, object: (await loader.loadAsync(files[`../assets/trophies/${t.id}.glb`])).scene as THREE.Object3D })))
  .then((loaded) => {
    for (const t of loaded) {
      let reach = 0;
      t.object.traverse((o) => {
        const p = o instanceof THREE.Mesh ? o.geometry.getAttribute('position') : undefined;
        for (let i = 0; p && i < p.count; i++) reach = Math.max(reach, Math.hypot(p.getX(i), p.getZ(i)));
      });
      all.push({ ...t, reach });
    }
    scene.add(...loaded.map(({ object }) => object));
    look('Angle');
    show(TROPHIES.find(({ id }) => id === location.hash.slice(1))?.id);
  })
  .catch((error: unknown) => {
    console.error(error);
    note.textContent = 'The trophies could not be loaded. Reload the page to try again.';
  });
