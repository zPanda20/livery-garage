/** The LMP900 page. What it does is in seriesPage.ts. */
import { LMP900, LMP900_BOX, LMP900_COLOURS } from './lmp900';
import { seriesPage } from './seriesPage';

const files = import.meta.glob<string>('../assets/lmp900/**/*.{glb,png}', { eager: true, query: '?url', import: 'default' });
const liveries = import.meta.glob<string>('../liveries/lmp900/*.webp', { eager: true, query: '?url', import: 'default' });

await seriesPage({
  id: 'lmp900',
  name: 'LMP900',
  box: LMP900_BOX,
  cars: LMP900,
  colours: LMP900_COLOURS,
  asset: (name) => files[`../assets/lmp900/${name}`],
  painting: (id) => liveries[`../liveries/lmp900/${id}.webp`],
});
