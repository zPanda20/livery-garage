/** The LMP900 page. What it does is in seriesPage.ts. */
import { LMP900, LMP900_BOX } from './lmp900';
import { seriesPage } from './seriesPage';

const files = import.meta.glob<string>('../assets/lmp900/**/*.{glb,png}', { eager: true, query: '?url', import: 'default' });
const liveries = import.meta.glob<string>('../liveries/lmp900/*.webp', { eager: true, query: '?url', import: 'default' });

await seriesPage({
  id: 'lmp900',
  name: 'LMP900',
  box: LMP900_BOX,
  cars: LMP900,
  colours: { audi: ['#b9bec4', '#e8c21c'], panoz: ['#8d959c', '#e2551c'], bentley: ['#14523a', '#c9ced0'], cadillac: ['#a39e95', '#17181b'], toyota: ['#cf1f28', '#1d1f23'], acura: ['#eceef0', '#1c3f94'], chrysler: ['#aeb4c0', '#e9c51e'], nissan: ['#7d8060', '#2a2f2c'], porsche: ['#2b2e33', '#e6e8ea'], bmw: ['#f1f1ee', '#1d1f23'] },
  asset: (name) => files[`../assets/lmp900/${name}`],
  painting: (id) => liveries[`../liveries/lmp900/${id}.webp`],
});
