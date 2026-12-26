import type { StockId } from '../../../src/stockCar';
import type { Detail, Node } from '../mesh';
import { bmw, cadillac, chevrolet, dodge, ford, honda, hyundai, lexus, nissan, toyota } from './faces';

/** Every Stock Car's generator. What the engine needs to know about each is in src/stockCar.ts. */
export const stock: Record<StockId, (detail: Detail) => Node[]> = { chevrolet, ford, dodge, toyota, honda, nissan, hyundai, bmw, cadillac, lexus };
