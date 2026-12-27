// The meals of the korbanos, for whoever wants to sit down and eat: a todah with guests from the street, a family with its shelamim, the family of a kohen, and the kohanim in the Azarah.
import { day } from '../days/kit.js';
import { missions as city } from './sheini.js';
import { missions as azarah } from './azarah.js';
import { props, scenes, shows } from './things.js';
export default day('seudah', { missions: [...city, ...azarah], props, scenes, shows, stageEffects: ['join', 'table', 'food', 'cook', 'hour', 'night', 'late', 'next', 'out'] });
