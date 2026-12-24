/** npm run template: draws the livery template of the GT3 and of every Class 1 car. */
import { writeFileSync } from 'node:fs';
import { GT3, LAYOUT } from '../src/car';
import { CLASS1 } from '../src/class1';
import { gt3 } from './car/gt3';
import { class1 } from './car/class1';
import { drawTemplate } from './template';

const write = (file: string, png: Buffer) => {
  writeFileSync(new URL(`../assets/${file}`, import.meta.url), png);
  console.log(`wrote assets/${file}`);
};
write('livery-template.png', drawTemplate({ nodes: gt3('near'), spec: { ...GT3, layout: LAYOUT }, title: 'GT3 CAR · LIVERY TEMPLATE 2048 × 1024', note: "The panels are the same as RallyX's." }));
for (const { id, name, spec, spaces } of CLASS1)
  write(`class-1/${id}-template.png`, drawTemplate({ nodes: class1[id]('near'), spec, spaces, title: `${name.toUpperCase()} · CLASS 1 LIVERY TEMPLATE 2048 × 1024`, note: 'It is for this car only.' }));
