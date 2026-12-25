/** The Class 1 page. What it does is in seriesPage.ts. */
import { CLASS1, CLASS1_BOX } from './class1';
import { seriesPage } from './seriesPage';

const files = import.meta.glob<string>('../assets/class-1/**/*.{glb,png}', { eager: true, query: '?url', import: 'default' });
const liveries = import.meta.glob<string>('../liveries/class-1/*.webp', { eager: true, query: '?url', import: 'default' });

await seriesPage({
  id: 'class-1',
  name: 'Class 1',
  box: CLASS1_BOX,
  cars: CLASS1,
  colours: { mazda: ['#1f55b5', '#e9e7e0'], lamborghini: ['#6fae1c', '#16181b'], peugeot: ['#1c2f63', '#e9e7e0'], volvo: ['#1b57a6', '#16181b'], polestar: ['#d3d6d8', '#16181b'], 'lynk-co': ['#2a86ee', '#0a1a3a'], renault: ['#f2b705', '#16181b'], alpine: ['#1673c9', '#e9e7e0'], mg: ['#1b57bd', '#f5f5f3'], wuling: ['#1fa893', '#e9e7e0'], mercedes: ['#e4501c', '#16181b'], jaguar: ['#12707a', '#16181b'], kia: ['#b5121f', '#16181b'], bmw: ['#1b3a8f', '#16181b'], toyota: ['#c3131f', '#16181b'], nissan: ['#1f56a8', '#16181b'], honda: ['#d3202a', '#16181b'], citroen: ['#eceae4', '#3c5f8f'], maserati: ['#1c3fae', '#16181b'], 'alfa-romeo': ['#a3101c', '#16181b'], 'aston-martin': ['#15506e', '#16181b'], 'dodge-viper': ['#b4b8bd', '#16181b'], ford: ['#1c4fb0', '#16181b'], porsche: ['#e3e6e8', '#1d6fc4'], audi: ['#12306b', '#16181b'], lancia: ['#2a86c8', '#16181b'], dacia: ['#b3191f', '#16181b'], lotus: ['#e0601a', '#16181b'], byd: ['#a8112a', '#16181b'], ferrari: ['#c3131f', '#16181b'], mclaren: ['#f08a1c', '#16181b'], cupra: ['#2b3a5e', '#16181b'], mitsubishi: ['#c01a20', '#16181b'] },
  asset: (name) => files[`../assets/class-1/${name}`],
  painting: (id) => liveries[`../liveries/class-1/${id}.webp`],
});
