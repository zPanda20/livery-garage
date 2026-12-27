import type { GteId } from '../../../src/gte';
import type { Detail, Node } from '../mesh';
import { astonMartinAMR } from './astonMartinAMR';
import { astonMartinV8 } from './astonMartinV8';
import { bmwM3 } from './bmwM3';
import { bmwM8 } from './bmwM8';
import { corvetteC6R } from './corvetteC6R';
import { corvetteC7R } from './corvetteC7R';
import { ferrari458 } from './ferrari458';
import { ferrari488 } from './ferrari488';
import { fordGTEarly } from './fordGTEarly';
import { fordGTLate } from './fordGTLate';
import { porsche911RSR } from './porsche911RSR';
import { porsche997 } from './porsche997';

/** Every GTE car's generator. What the engine needs to know about each is in src/gte.ts. */
export const gte: Record<GteId, (detail: Detail) => Node[]> = { 'ferrari-458': ferrari458, 'ferrari-488': ferrari488, 'corvette-c6r': corvetteC6R, 'corvette-c7r': corvetteC7R, 'porsche-997': porsche997, 'porsche-911-rsr': porsche911RSR, 'ford-gt-early': fordGTEarly, 'ford-gt-late': fordGTLate, 'aston-martin-v8': astonMartinV8, 'aston-martin-amr': astonMartinAMR, 'bmw-m3': bmwM3, 'bmw-m8': bmwM8 };
