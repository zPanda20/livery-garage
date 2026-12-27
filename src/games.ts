/** What the garage shows: the lists the games publish (garage.json) and the studio's own liveries. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { type CarTemplate, liveryLayout, prepareCar, RaceCar } from 'race-manager-3d-engine/render';
import gt3Url from '../assets/gt3.glb?url';
import saved from '../liveries/liveries.json';
import { giveBigNumbers } from './bigNumbers';
import { GT3 } from './car';
import type { Entry as StudioLivery } from './library';
import { type GameCar, type GameList, loadLists } from './lists';

export { type GameCar, type GameList, loadLists } from './lists';

/** A livery in the garage, with addresses that work from here. */
export interface Exhibit {
  key: string;
  list: GameList;
  livery: GameList['liveries'][number];
  team?: GameList['teams'][number];
  /** The cars that can wear it. */
  cars: GameCar[];
  image: string;
  picture: string;
}

function exhibits(list: GameList): Exhibit[] {
  return list.liveries.map((livery) => {
    const team = list.teams.find((t) => t.id === livery.team);
    const own = list.cars.filter((c) => c.id === team?.car);
    return { key: `${list.game.id}/${livery.id}`, list, livery, team, cars: own.length ? own : list.cars, image: new URL(livery.image, list.files).href, picture: livery.picture };
  });
}

const pictures = import.meta.glob<string>('../liveries/**/*.webp', { eager: true, query: '?url', import: 'default' });
/** The studio's own car and liveries, in the same form. */
export const STUDIO: GameList = {
  format: 1,
  game: { id: 'studio', name: 'Studio' },
  files: location.href,
  template: { length: 4.3, width: 1.95, height: 1.65 },
  cars: [{ id: 'gt3', name: 'GT3', file: gt3Url, livery: GT3.livery, plates: GT3.plates, lamps: GT3.lamps }],
  teams: [],
  liveries: (saved as { liveries: StudioLivery[] }).liveries.map(({ id, name, paint, paint2 }) => ({ id, name, paint, paint2, image: pictures[`../liveries/${id}.webp`], picture: pictures[`../liveries/thumbs/${id}.webp`], number: { value: '27' } })),
};

/** The GT3 class has the cars after real makes and the studio's own car, which has a livery box of its own. */
export const withStudioCar = (list: GameList): GameList => ({ ...list, cars: [...list.cars, { ...STUDIO.cars[0], template: STUDIO.template }] });

/** Everything there is to see. */
export async function loadGames(): Promise<{ all: Exhibit[]; missing: string[] }> {
  const { lists, missing } = await loadLists();
  return { all: [...lists, STUDIO].flatMap(exhibits), missing };
}

/** What the list says about a loaded model. */
export const madeFrom = new WeakMap<CarTemplate, GameCar>();
const models = new Map<string, Promise<CarTemplate>>();
/** Each model is fetched once, when it is first shown. */
export function loadModel(list: GameList, car: GameCar): Promise<CarTemplate> {
  const url = new URL(car.file, list.files).href;
  let loading = models.get(url);
  if (!loading) {
    loading = (async () => {
      const { scene } = await new GLTFLoader().loadAsync(url);
      const template = prepareCar(scene, { livery: car.livery, layout: liveryLayout(car.template ?? list.template), plates: car.bigNumbers ? [] : car.plates, lamps: car.lamps });
      if (car.badge) await addBadges(template, new URL(car.badge.image, list.files).href, car.badge.spots).catch((error) => console.warn(error));
      madeFrom.set(template, car);
      return template;
    })();
    models.set(url, loading);
    loading.catch(() => models.delete(url));
  }
  return loading;
}

async function addBadges({ root }: CarTemplate, url: string, spots: NonNullable<GameCar['badge']>['spots']): Promise<void> {
  const map = await new THREE.TextureLoader().loadAsync(url);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const material = new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.4, metalness: 0.1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  for (const { center, normal, width, height } of spots) {
    const badge = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
    badge.position.set(...center);
    badge.lookAt(new THREE.Vector3(...center).add(new THREE.Vector3(...normal)));
    root.add(badge);
  }
}

/** Make the engine's livery shader take the paint of one material from where the model says. After Parc Fermé's `followPaint`. */
export function takePaintFrom(material: THREE.Material, geometry: THREE.BufferGeometry, { position, normal }: NonNullable<GameCar['paintFrom']>): void {
  const swaps = [
    ['vLiveryPos = position;', 'vLiveryPos = ', position],
    ['vLiveryNormal = normal;', 'vLiveryNormal = ', normal],
  ] as const;
  const wanted = swaps.filter(([, , name]) => name && geometry.hasAttribute(name));
  if (!wanted.length || material.userData.paintFrom) return;
  material.userData.paintFrom = true;
  const { onBeforeCompile } = material;
  const key = `${material.customProgramCacheKey()} from ${wanted.map(([, , name]) => name).join()}`;
  material.onBeforeCompile = (shader, renderer) => {
    onBeforeCompile.call(material, shader, renderer);
    for (const [from, to, name] of wanted) {
      if (!shader.vertexShader.includes(from)) console.warn("The engine's livery shader has changed: some liveries sit a little off.");
      shader.vertexShader = `attribute vec3 ${name};\n${shader.vertexShader.replace(from, `${to}${name};`)}`;
    }
  };
  material.customProgramCacheKey = () => key;
}
function followPaint(car: RaceCar, paintFrom: NonNullable<GameCar['paintFrom']>): void {
  car.object.traverse((o) => {
    const { geometry, material } = o as Partial<THREE.Mesh>;
    if (geometry && material instanceof THREE.Material && material.userData.livery) takePaintFrom(material, geometry, paintFrom);
  });
}

/** A new car of this model, still without its livery. */
export async function buildCar(list: GameList, car: GameCar): Promise<RaceCar> {
  const template = await loadModel(list, car);
  const built = new RaceCar(template);
  if (car.paintFrom) followPaint(built, car.paintFrom);
  if (car.bigNumbers) giveBigNumbers(built, template, car.plates);
  return built;
}
