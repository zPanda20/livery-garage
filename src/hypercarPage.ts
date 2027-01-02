/** The Hypercar page. What it does is in seriesPage.ts. */
import { HYPERCARS, HYPERCAR_BOX, HYPERCAR_COLOURS } from './hypercar';
import { seriesPage } from './seriesPage';

const files = import.meta.glob<string>('../assets/hypercar/**/*.{glb,png}', { eager: true, query: '?url', import: 'default' });
const liveries = import.meta.glob<string>('../liveries/hypercar/*.webp', { eager: true, query: '?url', import: 'default' });

await seriesPage({
  id: 'hypercar',
  name: 'Hypercar',
  box: HYPERCAR_BOX,
  cars: HYPERCARS,
  colours: HYPERCAR_COLOURS,
  asset: (name) => files[`../assets/hypercar/${name}`],
  painting: (id) => liveries[`../liveries/hypercar/${id}.webp`],
});
