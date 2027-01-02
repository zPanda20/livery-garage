/** npm run template: draws the livery template of the GT3, of every Class 1, LMP900, LMP1, Hypercar, GT1, GTE, GT3, Single Seater, GP2, R500, Stock Car and VoltX car and of the driver's helmet. */
import { writeFileSync } from 'node:fs';
import { GT3, LAYOUT } from '../src/car';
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
import { VOLTX } from '../src/voltx';
import { WHEEL_AT, WHEEL_PX } from '../src/stockWheel';
import { gt3 } from './car/gt3';
import { gt3Makes } from './car/gt3-makes';
import { class1 } from './car/class1';
import { gt1 } from './car/gt1';
import { gte } from './car/gte';
import { HELMET_SPEC, helmetAlone } from './car/helmet';
import { hypercar } from './car/hypercar';
import { lmp1 } from './car/lmp1';
import { lmp900 } from './car/lmp900';
import { gp2 } from './car/gp2';
import { r500 } from './car/r500';
import { singleSeater } from './car/single-seater';
import { stock } from './car/stock';
import { voltx } from './car/voltx';
import { drawTemplate } from './template';

const write = (file: string, png: Buffer) => {
  writeFileSync(new URL(`../assets/${file}`, import.meta.url), png);
  console.log(`wrote assets/${file}`);
};
write('livery-template.png', drawTemplate({ nodes: gt3('near'), spec: { ...GT3, layout: LAYOUT }, title: 'GT3 CAR · LIVERY TEMPLATE 2048 × 1024', note: "The panels are the same as RallyX's." }));
for (const { id, name, spec, spaces } of CLASS1)
  write(`class-1/${id}-template.png`, drawTemplate({ nodes: class1[id]('near'), spec, spaces, title: `${name.toUpperCase()} · CLASS 1 LIVERY TEMPLATE 2048 × 1024`, note: 'It is for this car only.' }));
for (const { id, name, spec, spaces } of LMP900)
  write(`lmp900/${id}-template.png`, drawTemplate({ nodes: lmp900[id]('near'), spec, spaces, title: `${name.toUpperCase()} · LMP900 LIVERY TEMPLATE 2048 × 1024`, note: 'It is for this car only.' }));
for (const { id, name, spec, spaces, paintFrom } of LMP1)
  write(`lmp1/${id}-template.png`, drawTemplate({ nodes: lmp1[id]('near'), spec, spaces, title: `${name.toUpperCase()} · LMP1 LIVERY TEMPLATE 2048 × 1024`, note: 'It is for this car only.', ...(paintFrom && { wheel: { at: WHEEL_AT, pxPerM: WHEEL_PX } }) }));
for (const { id, name, spec, spaces } of HYPERCARS)
  write(`hypercar/${id}-template.png`, drawTemplate({ nodes: hypercar[id]('near'), spec, spaces, title: `${name.toUpperCase()} · HYPERCAR LIVERY TEMPLATE 2048 × 1024`, note: 'It is for this car only.', wheel: { at: WHEEL_AT, pxPerM: WHEEL_PX }, hint: 'Transparent pixels show the two car colours. The wheel at the bottom left paints all four wheels.' }));
for (const { id, name, spec, spaces } of GT1)
  write(`gt1/${id}-template.png`, drawTemplate({ nodes: gt1[id]('near'), spec, spaces, title: `${name.toUpperCase()} · GT1 LIVERY TEMPLATE 2048 × 1024`, note: 'It is for this car only.' }));
for (const { id, name, spec, spaces } of GTE)
  write(`gte/${id}-template.png`, drawTemplate({ nodes: gte[id]('near'), spec, spaces, title: `${name.toUpperCase()} · GTE LIVERY TEMPLATE 2048 × 1024`, note: 'It is for this car only.' }));
for (const { id, name, spec, spaces } of GT3_CARS)
  write(`gt3/${id}-template.png`, drawTemplate({ nodes: gt3Makes[id]('near'), spec, spaces, title: `${name.toUpperCase()} · GT3 LIVERY TEMPLATE 2048 × 1024`, note: 'It is for this car only.' }));
for (const { id, name, spec, spaces } of SINGLE)
  write(`single-seater/${id}-template.png`, drawTemplate({ nodes: singleSeater[id]('near'), spec, spaces, title: `${name.toUpperCase()} · SINGLE SEATER LIVERY TEMPLATE 2048 × 1024`, note: id === 'early-2010s-fin' ? 'It fits the car without the fin too.' : id === 'early-2010s' ? 'For the car with the shark fin, use its own.' : 'It is for this car only.' }));
for (const { id, name, spec, spaces } of GP2)
  write(`gp2/${id}-template.png`, drawTemplate({ nodes: gp2[id]('near'), spec, spaces, title: `${name.toUpperCase()} · GP2 LIVERY TEMPLATE 2048 × 1024`, note: 'Every team races this car. It is for this era only.' }));
for (const { id, name, spec, spaces } of R500)
  write(`r500/${id}-template.png`, drawTemplate({ nodes: r500[id]('near'), spec, spaces, title: `${name.toUpperCase()} · R500 LIVERY TEMPLATE 2048 × 1024`, note: id.endsWith('road') ? 'It fits the oval car too: only the wings differ.' : 'Paint on the road car\u2019s template: it fits both.' }));
for (const { id, name, spec, spaces } of STOCK)
  write(`stock-car/${id}-template.png`, drawTemplate({ nodes: stock[id]('near'), spec, spaces, title: `${name.toUpperCase()} · STOCK CAR LIVERY TEMPLATE 2048 × 1024`, note: 'It is for this car only.', bigNumbers: true, wheel: { at: WHEEL_AT, pxPerM: WHEEL_PX }, hint: 'Transparent pixels show the two car colours. The spoiler takes its paint from FRONT and REAR, where the windows are.' }));
for (const { id, name, spec, spaces } of VOLTX)
  write(`voltx/${id}-template.png`, drawTemplate({ nodes: voltx[id]('near'), spec, spaces, title: `${name.toUpperCase()} · VOLTX LIVERY TEMPLATE 2048 × 1024`, note: 'It is for this car only.', hint: 'Transparent pixels show the two car colours. The windscreen, the driver and the wheels are never painted.' }));
write('helmet-template.png', drawTemplate({ nodes: helmetAlone('near'), spec: HELMET_SPEC, title: 'DRIVER\u2019S HELMET \u00b7 PAINT TEMPLATE 2048 \u00d7 1024', note: 'It fits the driver of every open LMP900 car, Single Seater and R500 car.', hint: 'Transparent pixels stay white. The visor, its strip, the hinges and the slots are never painted.', at: [1035, 72] }));
