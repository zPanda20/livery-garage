/** The loaded paintings by address. Each is 8 MB on the graphics card, so a page keeps only those it needs. */
import * as THREE from 'three';
import { configureLiveryTexture } from 'race-manager-3d-engine/render';
import { MOST } from './lineup';

interface Entry {
  loading: Promise<THREE.Texture | undefined>;
  texture?: THREE.Texture;
}
const paintings = new Map<string, Entry>();

/** Gives nothing if the painting can't be loaded, or if nobody wants it any more by then. */
export function painting(url: string): Promise<THREE.Texture | undefined> {
  const known = paintings.get(url);
  if (known) return known.loading;
  const entry: Entry = {
    loading: new THREE.TextureLoader().loadAsync(url).then(
      (t) => {
        if (paintings.get(url) !== entry) return void t.dispose();
        return (entry.texture = configureLiveryTexture(t));
      },
      () => void paintings.delete(url),
    ),
  };
  paintings.set(url, entry);
  return entry.loading;
}

/** Let go of every painting that isn't worn and isn't wanted. */
export function tidy(wanted: Set<string>, worn: THREE.Texture[]): void {
  for (const [url, { texture }] of paintings) {
    if (wanted.has(url) || (texture && worn.includes(texture))) continue;
    texture?.dispose();
    paintings.delete(url);
  }
}

export const isPainting = (texture: THREE.Texture) => [...paintings.values()].some((p) => p.texture === texture);

/** A big field at full size would fill the graphics card: half the size is a quarter of the memory. */
export const sizeFor = (cars: number) => (cars > (matchMedia('(pointer: coarse)').matches ? 8 : MOST + 2) ? 0.5 : 1);
/** A painting that the caller keeps and lets go of, at `size` times its own size. */
export async function load(url: string, size: number): Promise<THREE.Texture> {
  if (size === 1) return configureLiveryTexture(await new THREE.TextureLoader().loadAsync(url));
  const image = await new THREE.ImageLoader().loadAsync(url);
  const canvas = Object.assign(document.createElement('canvas'), { width: image.width * size, height: image.height * size });
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return configureLiveryTexture(new THREE.CanvasTexture(canvas));
}
