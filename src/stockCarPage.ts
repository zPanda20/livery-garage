/** The Stock Car page. What it does is in seriesPage.ts. */
import { STOCK, STOCK_BOX, STOCK_COLOURS } from './stockCar';
import { seriesPage } from './seriesPage';

const files = import.meta.glob<string>('../assets/stock-car/**/*.{glb,png}', { eager: true, query: '?url', import: 'default' });
const liveries = import.meta.glob<string>('../liveries/stock-car/*.webp', { eager: true, query: '?url', import: 'default' });

await seriesPage({
  id: 'stock-car',
  name: 'Stock Car',
  box: STOCK_BOX,
  cars: STOCK,
  colours: STOCK_COLOURS,
  asset: (name) => files[`../assets/stock-car/${name}`],
  painting: (id) => liveries[`../liveries/stock-car/${id}.webp`],
});
