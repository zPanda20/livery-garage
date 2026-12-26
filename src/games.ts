/** What the garage shows: the lists the games publish (garage.json) and the studio's own liveries. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { type CarTemplate, liveryLayout, prepareCar, RaceCar } from 'race-manager-3d-engine/render';
import gt3Url from '../assets/gt3.glb?url';
import saved from '../liveries/liveries.json';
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

/** Everything there is to see. */
export async function loadGames(): Promise<{ all: Exhibit[]; missing: string[] }> {
  const { lists, missing } = await loadLists();
  return { all: [...lists, STUDIO].flatMap(exhibits), missing };
}

const models = new Map<string, Promise<CarTemplate>>();
/** Each model is fetched once, when it is first shown. */
export function loadModel(list: GameList, car: GameCar): Promise<CarTemplate> {
  const url = new URL(car.file, list.files).href;
  let loading = models.get(url);
  if (!loading) {
    loading = (async () => {
      const { scene } = await new GLTFLoader().loadAsync(url);
      const template = prepareCar(scene, { livery: car.livery, layout: liveryLayout(list.template), plates: car.plates, lamps: car.lamps });
      if (car.badge) await addBadges(template, new URL(car.badge.image, list.files).href, car.badge.spots).catch((error) => console.warn(error));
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

/** Make the engine's livery shader take the paint from where the model says. After Parc Fermé's `followPaint`. */
function followPaint(car: RaceCar, { position, normal }: NonNullable<GameCar['paintFrom']>): void {
  const swaps = [
    ['vLiveryPos = position;', 'vLiveryPos = ', position],
    ['vLiveryNormal = normal;', 'vLiveryNormal = ', normal],
  ] as const;
  const done = new Set<THREE.Material>();
  car.object.traverse((o) => {
    const { geometry, material } = o as Partial<THREE.Mesh>;
    if (!geometry || !(material instanceof THREE.Material) || !material.userData.livery || done.has(material)) return;
    const wanted = swaps.filter(([, , name]) => name && geometry.hasAttribute(name));
    if (!wanted.length) return;
    done.add(material);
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
  });
}

/** A new car of this model, still without its livery. */
export async function buildCar(list: GameList, car: GameCar): Promise<RaceCar> {
  const built = new RaceCar(await loadModel(list, car));
  if (car.paintFrom) followPaint(built, car.paintFrom);
  return built;
}
