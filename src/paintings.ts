/** The loaded paintings by address. Each is 8 MB on the graphics card, so a page keeps only those it needs. */
import * as THREE from 'three';
import { configureLiveryTexture } from 'race-manager-3d-engine/render';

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
