/** What passes by when the cars drive: kerbs, boards and trees, all in one repeating stretch of road. */
import * as THREE from 'three';

/** Everything repeats after this many metres. */
const PERIOD = 96;
const [BEHIND, AHEAD] = [-480, 288];

function many(geometry: THREE.BufferGeometry, places: [x: number, y: number, z: number, size: number, colour: string][]): THREE.InstancedMesh {
  const copies = (AHEAD - BEHIND) / PERIOD;
  const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial({ roughness: 0.8, flatShading: true }), places.length * copies);
  const matrix = new THREE.Matrix4();
  for (let c = 0; c < copies; c++)
    places.forEach(([x, y, z, size, colour], i) => {
      mesh.setMatrixAt(c * places.length + i, matrix.makeScale(size, size, size).setPosition(x, y, BEHIND + c * PERIOD + z));
      mesh.setColorAt(c * places.length + i, new THREE.Color(colour));
    });
  mesh.frustumCulled = false;
  return mesh;
}

export function roadside(): { group: THREE.Group; drive(metres: number): void } {
  const group = new THREE.Group();
  const sides = [1, -1];
  const kerbs = sides.flatMap((s) => Array.from({ length: PERIOD / 2 }, (_, i): [number, number, number, number, string] => [s * 6.35, 0.03, i * 2 + 1, 1, i % 2 ? '#c9252b' : '#eceae4']));
  const boards = sides.flatMap((s) => Array.from({ length: PERIOD / 8 }, (_, i): [number, number, number, number, string] => [s * 13, 0.5, i * 8 + 4, 1, ['#1b3a8f', '#eceae4', '#c9252b', '#eceae4', '#f2b705', '#17181b'][(i + (s > 0 ? 0 : 3)) % 6]]));
  // A fixed scatter: the same trees every time.
  const trees = sides.flatMap((s) => Array.from({ length: 16 }, (_, i): [number, number, number, number, string] => {
    const size = 0.8 + ((i * 37) % 10) / 12;
    return [s * (20 + ((i * 53) % 34)), 2.6 * size, (i * 41) % PERIOD, size, ['#3f5a36', '#4a6a3c', '#35503a'][i % 3]];
  }));
  const near = many(new THREE.BoxGeometry(0.7, 0.06, 2), kerbs);
  const wall = many(new THREE.BoxGeometry(0.15, 1, 7.8), boards);
  const wood = many(new THREE.ConeGeometry(1.7, 5.2, 6), trees);
  near.receiveShadow = true;
  group.add(near, wall, wood);
  return { group, drive: (metres) => void (group.position.z = -(metres % PERIOD)) };
}
