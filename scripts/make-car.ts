/** npm run car: writes assets/gt3.glb and assets/gt3-far.glb. */
import { writeFileSync } from 'node:fs';
import { gt3 } from './car/gt3';
import { writeGlb } from './car/mesh';

for (const [file, detail] of [['gt3', 'near'], ['gt3-far', 'far']] as const) {
  const parts = gt3(detail);
  const glb = writeGlb('GT3', parts);
  writeFileSync(new URL(`../assets/${file}.glb`, import.meta.url), glb);
  console.log(`${file}.glb: ${parts.reduce((n, p) => n + p.mesh.tris.length, 0)} triangles, ${Math.round(glb.length / 1024)} KB`);
}
