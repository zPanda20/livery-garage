/** The LMP1 page. What it does is in seriesPage.ts. */
import { LMP1, LMP1_BOX, LMP1_COLOURS } from './lmp1';
import { seriesPage } from './seriesPage';

const files = import.meta.glob<string>('../assets/lmp1/**/*.{glb,png}', { eager: true, query: '?url', import: 'default' });
const liveries = import.meta.glob<string>('../liveries/lmp1/*.webp', { eager: true, query: '?url', import: 'default' });

await seriesPage({
  id: 'lmp1',
  name: 'LMP1',
  box: LMP1_BOX,
  cars: LMP1,
  colours: LMP1_COLOURS,
  asset: (name) => files[`../assets/lmp1/${name}`],
  painting: (id) => liveries[`../liveries/lmp1/${id}.webp`],
});
