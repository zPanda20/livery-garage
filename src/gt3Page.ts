/** The page of the GT3 cars after real makes. The studio's own GT3 is on studio.html. What it does is in seriesPage.ts. */
import { GT3_BOX, GT3_CARS, GT3_COLOURS } from './gt3';
import { seriesPage } from './seriesPage';

const files = import.meta.glob<string>('../assets/gt3/**/*.{glb,png}', { eager: true, query: '?url', import: 'default' });
const liveries = import.meta.glob<string>('../liveries/gt3/*.webp', { eager: true, query: '?url', import: 'default' });

await seriesPage({
  id: 'gt3',
  name: 'GT3',
  box: GT3_BOX,
  cars: GT3_CARS,
  colours: GT3_COLOURS,
  asset: (name) => files[`../assets/gt3/${name}`],
  painting: (id) => liveries[`../liveries/gt3/${id}.webp`],
});
