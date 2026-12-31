/** A car for the race show. Its parts are joined by material, so that a hall full of cars is quick to draw, also on a phone. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { type BigNumberStyle, numberMaterial, numberShape, PLAIN_NUMBER } from './bigNumbers';
import { madeFrom, takePaintFrom } from './games';
import { type CarTemplate, configureLiveryTexture, createLiveryMaterial, NumberPlates, type NumberStyle, setLiveryTexture } from 'race-manager-3d-engine/render';

interface Baked {
  /** Everything that all cars of the model share. */
  shared: { geometry: THREE.BufferGeometry; material: THREE.Material }[];
  livery: { geometry: THREE.BufferGeometry; material: THREE.Material; slot: number }[];
  plates: THREE.BufferGeometry;
}
const baked = new Map<CarTemplate, Baked>();
/** Far cars: the paint aside, every part takes its colour from its corners, so that it is one piece. */
const plain = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });

function bake(template: CarTemplate, far: boolean): Baked {
  const known = baked.get(template);
  if (known) return known;
  template.root.updateMatrixWorld(true);
  const inverse = template.root.matrixWorld.clone().invert();
  const { bigNumbers, paintFrom, plates: spots = [] } = madeFrom.get(template) ?? {};
  const kept = ['position', 'normal', ...Object.values(paintFrom ?? {})];
  const parts = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const take = (mesh: THREE.Mesh, material: THREE.Material, uv: boolean) => {
    const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    for (const name of Object.keys(geometry.attributes)) if (![...kept, ...(uv ? ['uv'] : [])].includes(name)) geometry.deleteAttribute(name);
    geometry.applyMatrix4(inverse.clone().multiply(mesh.matrixWorld));
    if (material === plain) {
      const { color } = mesh.material as THREE.MeshStandardMaterial;
      geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geometry.attributes.position.count * 3).map((_, i) => color.toArray()[i % 3]), 3));
    }
    parts.set(material, [...(parts.get(material) ?? []), geometry]);
  };
  template.root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const material = o.material as THREE.MeshStandardMaterial;
    // A see-through windscreen stays one.
    take(o, far && !(material.name in template.spec.livery) && !material.map && !material.transparent ? plain : material, !!material.map);
  });
  const plates = new NumberPlates(template.plates);
  plates.group.updateMatrixWorld(true);
  const quads = plates.group.children.map((o) => (o as THREE.Mesh).geometry.toNonIndexed().applyMatrix4(o.matrixWorld));
  plates.dispose();
  const made: Baked = { shared: [], livery: [], plates: bigNumbers ? numberShape(template, spots).clone() : mergeGeometries(quads) };
  for (const [material, geometries] of parts) {
    const geometry = mergeGeometries(geometries);
    const slot = template.spec.livery[material.name];
    if (slot) made.livery.push({ geometry, material, slot });
    else made.shared.push({ geometry, material });
  }
  baked.set(template, made);
  return made;
}

/** Lets go of the models on the graphics card, once none of their cars is shown. */
export function forgetModels(): void {
  for (const { shared, livery, plates } of baked.values()) for (const geometry of [plates, ...[...shared, ...livery].map((p) => p.geometry)]) geometry.dispose();
  baked.clear();
}

/** The plates with a number are the same on every car, and big numbers of one style too. */
const numbers = new Map<string, THREE.Material>();
function plateWith(number: string, big?: BigNumberStyle, plate: NumberStyle = { plate: 'white' }): THREE.Material {
  const key = `${JSON.stringify(big ?? plate)}${number}`;
  let material = numbers.get(key);
  if (!material && big) numbers.set(key, (material = numberMaterial(number, big)));
  if (!material) {
    const plates = new NumberPlates([{ name: 'one', center: [0, 0, 0], normal: [0, 0, 1], up: [0, 1, 0], width: 1 }]);
    plates.set(number, plate);
    material = (plates.group.children[0] as THREE.Mesh).material as THREE.Material;
    numbers.set(key, material);
  }
  return material;
}

export class ShowCar {
  readonly object = new THREE.Group();
  private readonly own: THREE.Material[] = [];
  constructor(template: CarTemplate, far: boolean, [paint, paint2]: [string, string], number: string, private readonly painting: THREE.Texture | undefined, style = PLAIN_NUMBER, plate?: NumberStyle) {
    const { shared, livery, plates } = bake(template, far);
    for (const { geometry, material } of shared) this.object.add(new THREE.Mesh(geometry, material));
    for (const { geometry, material, slot } of livery) {
      const own = createLiveryMaterial(material as THREE.MeshStandardMaterial, template.layout);
      own.color.set(slot === 1 ? paint : paint2);
      const { paintFrom } = madeFrom.get(template) ?? {};
      if (paintFrom) takePaintFrom(own, geometry, paintFrom);
      if (painting) setLiveryTexture(own, painting);
      this.own.push(own);
      this.object.add(new THREE.Mesh(geometry, own));
    }
    this.object.add(new THREE.Mesh(plates, plateWith(number, madeFrom.get(template)?.bigNumbers ? style : undefined, plate)));
  }
  dispose(): void {
    for (const material of this.own) material.dispose();
    this.painting?.dispose();
  }
}

/** The pixels of a painting, few enough to count its colours. */
export function pixelsOf(painting: THREE.Texture): Uint8ClampedArray {
  const canvas = Object.assign(document.createElement('canvas'), { width: 128, height: 64 });
  const c = canvas.getContext('2d', { willReadFrequently: true })!;
  c.drawImage(painting.image as HTMLCanvasElement, 0, 0, 128, 64);
  return c.getImageData(0, 0, 128, 64).data;
}

/** A painting at `width` pixels. It is decoded beside the page's own work, so that walking stays smooth. */
export async function loadPainting(url: string, width: number): Promise<THREE.Texture> {
  const answer = await fetch(url);
  if (!answer.ok) throw new Error(`${url}: ${answer.status}`);
  const image = await createImageBitmap(await answer.blob());
  const canvas = Object.assign(document.createElement('canvas'), { width, height: (width * image.height) / image.width });
  const c = canvas.getContext('2d')!;
  c.imageSmoothingQuality = 'high';
  c.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return configureLiveryTexture(new THREE.CanvasTexture(canvas));
}
