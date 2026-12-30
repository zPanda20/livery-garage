/** The R500 page. What it does is in seriesPage.ts. */
import { HELMETS } from './helmets';
import { R500, R500_BOX, R500_COLOURS } from './r500';
import { seriesPage } from './seriesPage';

const files = import.meta.glob<string>('../assets/r500/**/*.{glb,png}', { eager: true, query: '?url', import: 'default' });
const liveries = import.meta.glob<string>('../liveries/r500/*.webp', { eager: true, query: '?url', import: 'default' });
const helmets = import.meta.glob<string>('../liveries/helmets/*.webp', { eager: true, query: '?url', import: 'default' });

await seriesPage({
  id: 'r500',
  name: 'R500',
  box: R500_BOX,
  cars: R500,
  colours: R500_COLOURS,
  asset: (name) => files[`../assets/r500/${name}`],
  helmets: HELMETS.map(({ id, name }) => ({ name, url: helmets[`../liveries/helmets/${id}.webp`] })),
  painting: (id) => liveries[`../liveries/r500/${id}.webp`],
});
