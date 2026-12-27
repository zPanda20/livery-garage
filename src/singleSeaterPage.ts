/** The Single Seater page. What it does is in seriesPage.ts. */
import { HELMETS } from './helmets';
import { SINGLE, SINGLE_BOX, SINGLE_COLOURS } from './singleSeater';
import { seriesPage } from './seriesPage';

const files = import.meta.glob<string>('../assets/single-seater/**/*.{glb,png}', { eager: true, query: '?url', import: 'default' });
const liveries = import.meta.glob<string>('../liveries/single-seater/*.webp', { eager: true, query: '?url', import: 'default' });
const helmets = import.meta.glob<string>('../liveries/helmets/*.webp', { eager: true, query: '?url', import: 'default' });

await seriesPage({
  id: 'single-seater',
  name: 'Single Seater',
  box: SINGLE_BOX,
  cars: SINGLE,
  colours: SINGLE_COLOURS,
  asset: (name) => files[`../assets/single-seater/${name}`],
  helmets: HELMETS.map(({ id, name }) => ({ name, url: helmets[`../liveries/helmets/${id}.webp`] })),
  painting: (id) => liveries[`../liveries/single-seater/${id}.webp`],
});
