/** A picture of a livery on a car from four sides, apart from the picture on the page. */
import * as THREE from 'three';
import { configureLiveryTexture, type PlateStyle } from 'race-manager-3d-engine/render';
import { buildCar, type GameCar, type GameList } from './games';

const [WIDTH, HEIGHT] = [800, 450];
const SIDES: [number, number, number][] = [
  [3.4, 1.9, 5.2],
  [-3.4, 1.9, -5.2],
  [7.2, 0.6, 0],
  [-7.2, 0.6, 0],
];
let studio: { renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera } | undefined;
function setUp() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(WIDTH, HEIGHT, false);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#a9b4b8');
  const sun = new THREE.DirectionalLight('#fff3dc', 2);
  sun.position.set(4, 8, 5);
  const back = new THREE.DirectionalLight('#dfe9f5', 1.4);
  back.position.set(-5, 4, -6);
  scene.add(sun, back, new THREE.HemisphereLight('#dfe9f5', '#6a6a60', 1.8));
  return { renderer, scene, camera: new THREE.PerspectiveCamera(26, WIDTH / HEIGHT, 0.1, 100) };
}

export async function snapshot(list: GameList, model: GameCar, image: string, colours: [string, string], number: string, plate: PlateStyle): Promise<HTMLCanvasElement> {
  const { renderer, scene, camera } = (studio ??= setUp());
  const [car, texture] = await Promise.all([buildCar(list, model), new THREE.TextureLoader().loadAsync(image).then(configureLiveryTexture)]);
  car.setColours(...colours);
  car.setLiveryTexture(texture);
  car.setNumber(number, { plate });
  const sheet = Object.assign(document.createElement('canvas'), { width: WIDTH * 2, height: HEIGHT * 2 });
  const ctx = sheet.getContext('2d')!;
  // Nothing waits from here on, so two pictures at once can't get into each other.
  scene.add(car.object);
  SIDES.forEach((side, i) => {
    camera.position.set(...side);
    camera.lookAt(0, 0.75, 0);
    renderer.render(scene, camera);
    ctx.drawImage(renderer.domElement, (i % 2) * WIDTH, Math.floor(i / 2) * HEIGHT);
  });
  scene.remove(car.object);
  car.dispose();
  texture.dispose();
  return sheet;
}
