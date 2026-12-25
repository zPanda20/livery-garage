/** The Class 1 page. What it does is in seriesPage.ts. */
import { CLASS1, CLASS1_BOX, CLASS1_COLOURS } from './class1';
import { seriesPage } from './seriesPage';

const files = import.meta.glob<string>('../assets/class-1/**/*.{glb,png}', { eager: true, query: '?url', import: 'default' });
const liveries = import.meta.glob<string>('../liveries/class-1/*.webp', { eager: true, query: '?url', import: 'default' });

await seriesPage({
  id: 'class-1',
  name: 'Class 1',
  box: CLASS1_BOX,
  cars: CLASS1,
  colours: CLASS1_COLOURS,
  asset: (name) => files[`../assets/class-1/${name}`],
  painting: (id) => liveries[`../liveries/class-1/${id}.webp`],
});
