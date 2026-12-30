import type { Gt3Id } from '../../../src/gt3';
import type { Detail, Node } from '../mesh';
import { astonMartinVantage } from './astonMartinVantage';
import { ferrari458 } from './ferrari458';
import { mclaren12C } from './mclaren12C';
import { porsche997 } from './porsche997';

/** Every GT3 car after a real make, by its generator. What the engine needs to know about each is in src/gt3.ts. */
export const gt3Makes: Record<Gt3Id, (detail: Detail) => Node[]> = { 'aston-martin-vantage': astonMartinVantage, 'porsche-997-gt3': porsche997, 'ferrari-458-gt3': ferrari458, 'mclaren-12c-gt3': mclaren12C };
