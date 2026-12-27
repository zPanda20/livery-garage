/** The GTE page. What it does is in seriesPage.ts. */
import { GTE, GTE_BOX, GTE_COLOURS } from './gte';
import { seriesPage } from './seriesPage';

const files = import.meta.glob<string>('../assets/gte/**/*.{glb,png}', { eager: true, query: '?url', import: 'default' });
const liveries = import.meta.glob<string>('../liveries/gte/*.webp', { eager: true, query: '?url', import: 'default' });

await seriesPage({
  id: 'gte',
  name: 'GTE',
  box: GTE_BOX,
  cars: GTE,
  colours: GTE_COLOURS,
  asset: (name) => files[`../assets/gte/${name}`],
  painting: (id) => liveries[`../liveries/gte/${id}.webp`],
});
