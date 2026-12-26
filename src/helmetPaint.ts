import * as THREE from 'three';
import { createLiveryMaterial, setLiveryTexture } from 'race-manager-3d-engine/render';
import { helmetLayout } from './helmets';

/** Paint the helmet in a model, or make it plain again. `at` is the middle of the helmet in the model. */
export function wearHelmet(model: THREE.Object3D, at: [number, number, number], texture?: THREE.Texture): void {
  model.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !(o.material instanceof THREE.Material) || o.material.name !== 'Helmet') return;
    const plain: THREE.MeshStandardMaterial = o.userData.plainHelmet ?? (o.userData.plainHelmet = o.material);
    if (o.material !== plain) o.material.dispose();
    o.material = plain;
    if (!texture) return;
    const painted = createLiveryMaterial(plain, helmetLayout(at));
    setLiveryTexture(painted, texture);
    o.material = painted;
  });
}
