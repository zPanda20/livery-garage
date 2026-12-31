import type { Detail, Node } from '../car/mesh';
import type { TrophyId } from '../../src/trophies';
import { bathurst } from './bathurst';
import { charlotte } from './charlotte';
import { daytona } from './daytona';
import { gp1Drivers } from './gp1Drivers';
import { indianapolis } from './indianapolis';
import { interlagos } from './interlagos';
import { leMans } from './leMans';
import { monaco } from './monaco';
import { nurburgring } from './nurburgring';
import { spa } from './spa';
import { winner } from './winner';

/** The trophies of the Triple Crown and of other crown jewels, each with a light version for far away. */
export const trophies: Record<TrophyId, (detail: Detail) => Node[]> = { monaco, 'le-mans': leMans, 'indy-500': indianapolis, spa, daytona, charlotte, 'mount-panorama': bathurst, nurburgring, interlagos, 'gp1-drivers': gp1Drivers, winner };
