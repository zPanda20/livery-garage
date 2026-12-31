/** The GP2 page. What it does is in seriesPage.ts. */
import { HELMETS } from './helmets';
import { GP2, GP2_BOX, GP2_COLOURS } from './gp2';
import { seriesPage } from './seriesPage';

const files = import.meta.glob<string>('../assets/gp2/**/*.{glb,png}', { eager: true, query: '?url', import: 'default' });
const liveries = import.meta.glob<string>('../liveries/gp2/*.webp', { eager: true, query: '?url', import: 'default' });
const helmets = import.meta.glob<string>('../liveries/helmets/*.webp', { eager: true, query: '?url', import: 'default' });

await seriesPage({
  id: 'gp2',
  name: 'GP2',
  box: GP2_BOX,
  cars: GP2,
  colours: GP2_COLOURS,
  asset: (name) => files[`../assets/gp2/${name}`],
  helmets: HELMETS.map(({ id, name }) => ({ name, url: helmets[`../liveries/helmets/${id}.webp`] })),
  painting: (id) => liveries[`../liveries/gp2/${id}.webp`],
});
