/** The page of VoltX's cars. What it does is in seriesPage.ts. */
import { HELMETS } from './helmets';
import { seriesPage } from './seriesPage';
import { VOLTX, VOLTX_BOX, VOLTX_COLOURS } from './voltx';

const files = import.meta.glob<string>('../assets/voltx/*.{glb,png}', { eager: true, query: '?url', import: 'default' });
const liveries = import.meta.glob<string>('../liveries/voltx/*.webp', { eager: true, query: '?url', import: 'default' });
const helmets = import.meta.glob<string>('../liveries/helmets/*.webp', { eager: true, query: '?url', import: 'default' });

await seriesPage({
  id: 'voltx',
  name: 'VoltX',
  box: VOLTX_BOX,
  cars: VOLTX,
  colours: VOLTX_COLOURS,
  asset: (name) => files[`../assets/voltx/${name}`],
  helmets: HELMETS.map(({ id, name }) => ({ name, url: helmets[`../liveries/helmets/${id}.webp`] })),
  painting: (id) => liveries[`../liveries/voltx/${id}.webp`],
});
