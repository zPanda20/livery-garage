/** The GT1 page. What it does is in seriesPage.ts. */
import { GT1, GT1_BOX, GT1_COLOURS } from './gt1';
import { seriesPage } from './seriesPage';

const files = import.meta.glob<string>('../assets/gt1/**/*.{glb,png}', { eager: true, query: '?url', import: 'default' });
const liveries = import.meta.glob<string>('../liveries/gt1/*.webp', { eager: true, query: '?url', import: 'default' });

await seriesPage({
  id: 'gt1',
  name: 'GT1',
  box: GT1_BOX,
  cars: GT1,
  colours: GT1_COLOURS,
  asset: (name) => files[`../assets/gt1/${name}`],
  painting: (id) => liveries[`../liveries/gt1/${id}.webp`],
});
