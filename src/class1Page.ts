/** The Class 1 page: pick a car, see it in its factory team's livery, in two colours, in its test livery or in a painted PNG, and get its template. */
import { configureLiveryTexture, drawFallbackLivery, type PlateStyle, type RaceCar } from 'race-manager-3d-engine/render';
import * as THREE from 'three';
import { buildCar, type GameList } from './games';
import { arrange, button, setCars } from './scene';
import { CLASS1, CLASS1_BOX, CLASS1_LAYOUT as LAYOUT, type Class1Car, type Class1Id } from './class1';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const note = $('note');
const [colour1, colour2, number] = [$<HTMLInputElement>('colour1'), $<HTMLInputElement>('colour2'), $<HTMLInputElement>('number')];
const plate = $<HTMLSelectElement>('plate');
const picker = $<HTMLInputElement>('file');

const files = import.meta.glob<string>('../assets/class-1/**/*.{glb,png}', { eager: true, query: '?url', import: 'default' });
const asset = (name: string) => files[`../assets/class-1/${name}`];
const liveries = import.meta.glob<string>('../liveries/class-1/*.webp', { eager: true, query: '?url', import: 'default' });

/** In the same form as a game's list, so that the garage's own code can build the cars. */
const LIST: GameList = {
  format: 1,
  game: { id: 'class-1', name: 'Class 1' },
  files: location.href,
  template: CLASS1_BOX,
  cars: CLASS1.map(({ id, name, spec, badge }) => ({ id, name, file: asset(`${id}.glb`), livery: spec.livery, plates: spec.plates, lamps: spec.lamps, badge: { image: asset(`badges/${id}.png`), spots: badge } })),
  teams: [],
  liveries: [],
};

/** Two colours to start with, after the pictures the cars were drawn from. */
const COLOURS: Record<Class1Id, [string, string]> = { mazda: ['#1f55b5', '#e9e7e0'], lamborghini: ['#6fae1c', '#16181b'], peugeot: ['#1c2f63', '#e9e7e0'], volvo: ['#1b57a6', '#16181b'], polestar: ['#d3d6d8', '#16181b'], 'lynk-co': ['#0f8f86', '#16181b'], renault: ['#f2b705', '#16181b'], alpine: ['#1673c9', '#e9e7e0'], mg: ['#e3b21c', '#16181b'], wuling: ['#1fa893', '#e9e7e0'] };

type Look = 'factory' | 'colours' | 'test' | 'painting';
let look: Look = 'factory';
/** The PNG from outside, and the car it was dropped on: a livery is for one car. */
let dropped: { image: ImageBitmap; car: Class1Id } | undefined;
let shown: Class1Car[] = [];
let built: RaceCar[] = [];
let worn: THREE.Texture[] = [];
/** Counts what was asked for, so that a slow answer can't replace a newer choice. */
let asked = 0;

const alone = () => shown.length === 1;
const coloursOf = ({ id }: Class1Car): [string, string] => (alone() ? [colour1.value, colour2.value] : COLOURS[id]);

async function paint(car: Class1Car): Promise<THREE.Texture> {
  const url = look === 'test' ? asset(`${car.id}-test.png`) : look === 'factory' && car.livery ? liveries[`../liveries/class-1/${car.livery.id}.webp`] : undefined;
  if (url) return configureLiveryTexture(await new THREE.TextureLoader().loadAsync(url));
  const canvas = Object.assign(document.createElement('canvas'), { width: LAYOUT.width, height: LAYOUT.height });
  const ctx = canvas.getContext('2d')!;
  if (look === 'painting' && dropped?.car === car.id) ctx.drawImage(dropped.image, 0, 0, LAYOUT.width, LAYOUT.height);
  else if (look === 'factory') {
    // No factory livery yet: plain paint.
    ctx.fillStyle = coloursOf(car)[0];
    ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);
  } else drawFallbackLivery(ctx, LAYOUT, ...coloursOf(car));
  return configureLiveryTexture(new THREE.CanvasTexture(canvas));
}

/** Put the liveries, colours and numbers on the cars in the picture. */
async function dress(): Promise<void> {
  const mine = ++asked;
  const textures = await Promise.all(shown.map(paint));
  if (mine !== asked) return textures.forEach((t) => t.dispose());
  built.forEach((c, i) => {
    c.setColours(...coloursOf(shown[i]));
    c.setLiveryTexture(textures[i]);
  });
  worn.forEach((t) => t.dispose());
  worn = textures;
  setNumbers();
  examples.forEach(([l, b]) => {
    b.setAttribute('aria-pressed', String(l === look));
    if (l === 'factory') b.textContent = shown.some((c) => c.livery) ? 'Factory team' : 'Plain paint';
    if (l === 'painting') b.hidden = dropped?.car !== shown[0].id || !alone();
  });
}
function setNumbers(): void {
  for (const c of built) c.setNumber(number.value, { plate: plate.value as PlateStyle });
}

async function show(cars: Class1Car[]): Promise<void> {
  const mine = ++asked;
  note.textContent = 'Loading…';
  try {
    const next = await Promise.all(cars.map((c) => buildCar(LIST, LIST.cars.find(({ id }) => id === c.id)!)));
    if (mine !== asked) return next.forEach((c) => c.dispose());
    [shown, built] = [cars, next];
    setCars(next);
    if (look === 'painting' && (!alone() || dropped?.car !== cars[0].id)) look = 'factory';
    if (alone()) [colour1.value, colour2.value] = COLOURS[cars[0].id];
    colour1.disabled = colour2.disabled = !alone();
    arrange(alone() ? 'one' : 'grid', cars.length);
    await dress();
  } catch (error) {
    console.error(error);
    note.textContent = "The car couldn't be loaded. Reload the page to try again.";
    return;
  }
  note.textContent = `${cars.map((c) => ((look === 'factory' && c.livery?.name) || c.name)).join(', ')}. Drag to turn, scroll or pinch to zoom.`;
  carButtons.forEach(([list, b]) => b.setAttribute('aria-pressed', String(list.length === cars.length && list[0] === cars[0])));
  document.querySelector('figure')!.hidden = !alone();
  if (alone()) {
    const { id, name } = cars[0];
    $<HTMLImageElement>('template').src = asset(`${id}-template.png`);
    Object.assign($<HTMLAnchorElement>('download'), { href: asset(`${id}-template.png`), download: `${id}-livery-template.png`, textContent: `Download the ${name} template` });
    $('file-label').textContent = `Show a PNG painted for the ${name}`;
  }
  history.replaceState(null, '', alone() ? `#${cars[0].id}` : '#all');
}

const carButtons = [...CLASS1.map((c) => [c]), CLASS1].map((list) => [list, button(list.length === 1 ? list[0].name : 'All', () => void show(list))] as const);
$('modes').append(...carButtons.map(([, b]) => b));
const LOOKS: [Look, string][] = [['factory', 'Factory team'], ['colours', 'Two colours'], ['test', 'Test livery'], ['painting', 'Your PNG']];
const examples = LOOKS.map(([l, name]) => {
  const b = button(name, () => {
    look = l;
    void dress();
  });
  return [l, b] as const;
});
$('examples').append(...examples.map(([, b]) => b));

for (const input of [colour1, colour2])
  input.oninput = () => {
    if (look === 'factory' && (shown[0].livery || input === colour2)) look = 'colours';
    void dress();
  };
for (const input of [number, plate]) input.oninput = setNumbers;

async function useFile(file: File | undefined): Promise<void> {
  if (!file) return;
  if (!alone()) return void (note.textContent = 'Pick one car first: a livery is painted for one car.');
  const car = shown[0].id;
  let image: ImageBitmap;
  try {
    image = await createImageBitmap(file);
  } catch {
    note.textContent = `${file.name} couldn't be opened. Is it a PNG?`;
    return;
  }
  if (shown[0].id !== car) return image.close();
  dropped?.image.close();
  dropped = { image, car };
  look = 'painting';
  await dress();
  const right = image.width === LAYOUT.width && image.height === LAYOUT.height;
  note.textContent = right ? file.name : `${file.name} is ${image.width} × ${image.height}, not ${LAYOUT.width} × ${LAYOUT.height}, so it is stretched to fit.`;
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

await show((carButtons.find(([list]) => location.hash === (list.length === 1 ? `#${list[0].id}` : '#all')) ?? carButtons[0])[0]);
