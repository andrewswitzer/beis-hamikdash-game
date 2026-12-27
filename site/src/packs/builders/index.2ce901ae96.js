// Two ways to be in the Kodesh Hakodashim with permission: building it before it is sanctified, and mending it afterward, in a box. NOTES.md has the reasons and the guesses.
import { day } from '../days/kit.js';
import * as dvir from './dvir.js';
import * as loft from './loft.js';
import { MEIL, B, MID } from './refs.js';
import { CARRY } from '../../people/hold.js';
CARRY['builders-sheet'] = { at: [.75, 2.2, 0], size: 1.1 }; CARRY['builders-plate'] = { at: [.75, 2.1, 0], size: 1 };
const pack = day('builders', {
  props: { 'builders-sheet': dvir.sheet, 'builders-plate': loft.plate }, shows: { ...dvir.shows, ...loft.shows }, scenes: { ...dvir.scenes, ...loft.scenes }, games: [loft.boxGame],
  stageEffects: ['took', 'put', 'swept', 'out', 'inside', 'back'],
  sources: {
    'builders-room': { ref: 'Meilah 14a; Rambam, Beis HaBechirah 6:14 and 7:22; Zevachim 24a, with Tosafos', status: 'read', say: 'Shmuel says that they build first and sanctify afterward, and the Rambam writes that Shlomo sanctified the Azarah and Yerushalayim. So before that the builders go in and out. That this also holds for looking around in the innermost room is a conclusion of the game, and nobody has reviewed it. Tosafos write that David had already sanctified the floor.' },
    'builders-loft': { ref: 'Middos 4:5-6; Rambam, Beis HaBechirah 7:23', status: 'read', say: 'Over the Heichal and the Kodesh Hakodashim was an upper floor, with its door on the south. The ends of beams in it showed where the Kodesh Hakodashim began. The part over it was entered once in seven years, to see what needed strengthening. Its look is a guess, and it is drawn lower than its 40 amos.' },
    'builders-boxes': { ref: 'Middos 4:5; Pesachim 26a; Rambam, Beis HaBechirah 7:23', status: 'read', say: 'Openings led from the upper floor into the Kodesh Hakodashim. Through them the workers were let down in boxes, so that their eyes should not feast on it. How a box was made is a guess: boards on three sides, and open toward the wall.' },
  },
  missions: [
    { id: 'builders-dvir', building: 'rishon', role: ['yisrael', 'levi', 'kohen'], day: 'chol', name: 'Build the Kodesh Hakodashim', what: 'Go in with permission, before it is sanctified, and see all of it', make: dvir.make },
    { id: 'builders-box', building: 'sheini', role: 'kohen', day: 'chol', name: 'Mend a wall in the Kodesh Hakodashim', what: 'Be let down in a box, and see only the wall', make: loft.make },
  ] });
// Whoever is about to run into the Heichal or the Kodesh Hakodashim is told that there is a way with permission.
const WAYS = [['builders-dvir', 'rishon', 'Build it, in Bayis Rishon'], ['builders-box', 'sheini', 'Mend a wall, in Bayis Sheini']];
pack.systems.push({ id: 'builders-ways', start(w) {
  w.permitted = (zone, stay) => ['heichal', 'kodesh', 'traksin', 'mishkan-kodesh'].includes(zone) ? [{ text: 'Is there a way to go in with permission?', go: () => w.ask('Going in with permission', 'Yes: as somebody who has work to do there. In Bayis Rishon you can finish the Kodesh Hakodashim before it is sanctified, and see the whole room. In Bayis Sheini you can be a kohen who is let down in a box to mend a wall, and see only the wall.', [...WAYS.map(([id, b, text]) => ({ text, go: () => { stay?.(); w.pick.mission(id, b, () => w.pick.home()); } })), { text: 'Stay here', esc: true, go: () => stay?.() }], null, [MEIL, B(7, 23), MID(4, 5)]) }] : null;
} });
export default pack;
