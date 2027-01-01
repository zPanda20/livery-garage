import type { Gt3Id } from '../../../src/gt3';
import type { Detail, Node } from '../mesh';
import { astonMartinV12 } from './astonMartinV12';
import { astonMartinVantage } from './astonMartinVantage';
import { audiR8 } from './audiR8';
import { audiR8Second } from './audiR8Second';
import { bentleyContinental } from './bentleyContinental';
import { bmwM4 } from './bmwM4';
import { bmwM6 } from './bmwM6';
import { bmwZ4 } from './bmwZ4';
import { cadillacATSV } from './cadillacATSV';
import { ferrari458 } from './ferrari458';
import { jaguarEmilFrey } from './jaguarEmilFrey';
import { jaguarXKR } from './jaguarXKR';
import { lamborghiniGallardo } from './lamborghiniGallardo';
import { lamborghiniHuracan } from './lamborghiniHuracan';
import { mclaren12C } from './mclaren12C';
import { mercedesAMG } from './mercedesAMG';
import { mercedesSLS } from './mercedesSLS';
import { nissanGTR } from './nissanGTR';
import { nissanGTRNismo } from './nissanGTRNismo';
import { nsx } from './nsx';
import { porsche991 } from './porsche991';
import { porsche997 } from './porsche997';

/** Every GT3 car after a real make, by its generator. What the engine needs to know about each is in src/gt3.ts. */
export const gt3Makes: Record<Gt3Id, (detail: Detail) => Node[]> = {
  'aston-martin-vantage': astonMartinVantage,
  'porsche-997-gt3': porsche997,
  'porsche-991-gt3': porsche991,
  'ferrari-458-gt3': ferrari458,
  'mclaren-12c-gt3': mclaren12C,
  'lamborghini-gallardo-gt3': lamborghiniGallardo,
  'audi-r8-gt3': audiR8,
  'mercedes-sls': mercedesSLS,
  'bmw-z4': bmwZ4,
  'jaguar-xkr': jaguarXKR,
  'nissan-gtr-gt3': nissanGTR,
  'aston-martin-v12-gt3': astonMartinV12,
  'bentley-continental': bentleyContinental,
  'mercedes-amg-gt3': mercedesAMG,
  'bmw-m6': bmwM6,
  'bmw-m4-gt3': bmwM4,
  'cadillac-ats-v-gt3': cadillacATSV,
  'nissan-gtr-nismo-gt3': nissanGTRNismo,
  'lamborghini-huracan-gt3': lamborghiniHuracan,
  'audi-r8-2015-gt3': audiR8Second,
  'emil-frey-jaguar': jaguarEmilFrey,
  // One body: only the badge differs.
  'honda-nsx': nsx,
  'acura-nsx': nsx,
};
