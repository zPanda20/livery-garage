/** npm run car: writes the GT3, the Class 1 cars, the LMP900 and LMP1 cars, the Hypercars, the GT1, GTE and GT3 cars, the Single Seaters, the GP2 and R500 cars, the Stock Cars the driver's helmet and the trophies into assets/, each with a light version for far away. */
import { writeFileSync } from 'node:fs';
import { CLASS1 } from '../src/class1';
import { GT1 } from '../src/gt1';
import { GT3_CARS } from '../src/gt3';
import { GTE } from '../src/gte';
import { HYPERCARS } from '../src/hypercar';
import { LMP1 } from '../src/lmp1';
import { LMP900 } from '../src/lmp900';
import { GP2 } from '../src/gp2';
import { R500 } from '../src/r500';
import { SINGLE } from '../src/singleSeater';
import { STOCK } from '../src/stockCar';
import { gt3 } from './car/gt3';
import { type Detail, type Node, writeGlb } from './car/mesh';
import { class1 } from './car/class1';
import { gt1 } from './car/gt1';
import { gt3Makes } from './car/gt3-makes';
import { gte } from './car/gte';
import { helmetAlone } from './car/helmet';
import { hypercar } from './car/hypercar';
import { lmp1 } from './car/lmp1';
import { lmp900 } from './car/lmp900';
import { gp2 } from './car/gp2';
import { r500 } from './car/r500';
import { singleSeater } from './car/single-seater';
import { stock } from './car/stock';
import { trophies } from './trophies';
import { TROPHIES } from '../src/trophies';

function write(file: string, name: string, car: (detail: Detail) => Node[], onlyUsed = false) {
  for (const [end, detail] of [['', 'near'], ['-far', 'far']] as const) {
    const parts = car(detail);
    const glb = writeGlb(name, parts, onlyUsed);
    writeFileSync(new URL(`../assets/${file}${end}.glb`, import.meta.url), glb);
    console.log(`${file}${end}.glb: ${parts.reduce((n, p) => n + p.mesh.tris.length, 0)} triangles, ${Math.round(glb.length / 1024)} KB`);
  }
}
write('gt3', 'GT3', gt3);
for (const { id, name } of CLASS1) write(`class-1/${id}`, name, class1[id]);
for (const { id, name } of LMP900) write(`lmp900/${id}`, name, lmp900[id]);
for (const { id, name } of LMP1) write(`lmp1/${id}`, name, lmp1[id]);
for (const { id, name } of HYPERCARS) write(`hypercar/${id}`, name, hypercar[id]);
for (const { id, name } of GT1) write(`gt1/${id}`, name, gt1[id]);
for (const { id, name } of GTE) write(`gte/${id}`, name, gte[id]);
for (const { id, name } of GT3_CARS) write(`gt3/${id}`, name, gt3Makes[id]);
for (const { id, name } of SINGLE) write(`single-seater/${id}`, name, singleSeater[id]);
for (const { id, name } of GP2) write(`gp2/${id}`, name, gp2[id]);
for (const { id, name } of R500) write(`r500/${id}`, name, r500[id]);
for (const { id, name } of STOCK) write(`stock-car/${id}`, name, stock[id]);
write('helmet', 'Helmet', helmetAlone);
for (const { id, name } of TROPHIES) write(`trophies/${id}`, name, trophies[id], true);
