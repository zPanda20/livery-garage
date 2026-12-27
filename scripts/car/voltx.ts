/** VoltX's cars for the scripts. They are not made here but read from the game's own files, which src/voltx.ts explains. */
import { readFileSync } from 'node:fs';
import type { VoltxId } from '../../src/voltx';
import { type Detail, type Mat, MATERIALS, Mesh, type Node, normalOf, type P } from './mesh';

/** What the garage calls the materials that have another name there. */
const RENAMED: Record<string, Mat> = { Tire: 'Tyre', Metal: 'Steel' };

interface Gltf {
  nodes: { name: string; mesh?: number; translation?: P }[];
  meshes: { primitives: { attributes: { POSITION: number }; indices?: number; material: number }[] }[];
  materials: { name: string }[];
  accessors: { bufferView: number; byteOffset?: number; componentType: number; count: number }[];
  bufferViews: { byteOffset?: number; byteStride?: number }[];
}

export function readGlb(file: string): Node[] {
  const glb = readFileSync(new URL(`../../assets/${file}`, import.meta.url));
  const size = glb.readUInt32LE(12);
  const gltf = JSON.parse(glb.toString('utf8', 20, 20 + size)) as Gltf;
  const data = glb.subarray(28 + size);
  return gltf.nodes.flatMap(({ name, mesh: at, translation }): Node[] => {
    if (at === undefined) return [];
    const mesh = new Mesh();
    for (const { attributes, indices, material } of gltf.meshes[at].primitives) {
      const own = gltf.materials[material].name;
      const mat = RENAMED[own] ?? own;
      if (!(mat in MATERIALS)) throw new Error(`${file}: the material ${own} is not known here`);
      const { bufferView, byteOffset = 0, componentType, count } = gltf.accessors[attributes.POSITION];
      const view = gltf.bufferViews[bufferView];
      if (indices !== undefined || componentType !== 5126 || view.byteStride) throw new Error(`${file}: only plain triangles can be read`);
      const point = (i: number) => [0, 4, 8].map((k) => data.readFloatLE((view.byteOffset ?? 0) + byteOffset + i * 12 + k)) as P;
      for (let i = 0; i < count; i += 3) {
        const p: [P, P, P] = [point(i), point(i + 1), point(i + 2)];
        if (Math.hypot(...normalOf(p)) > 0) mesh.tris.push({ mat: mat as Mat, p });
      }
    }
    return [{ name, mesh, at: translation }];
  });
}

const read = (id: VoltxId) => (detail: Detail) => readGlb(`voltx/${id}${detail === 'far' ? '-far' : ''}.glb`);
export const voltx: Record<VoltxId, (detail: Detail) => Node[]> = { arrow: read('arrow'), bruiser: read('bruiser'), delta: read('delta') };
