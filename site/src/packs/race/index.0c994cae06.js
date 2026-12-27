// The race to Yerushalayim: a father says that he slaughters the korban pesach for whichever of his children comes up first (Mishnah Pesachim 8:3). See NOTES.md.
import game from './game.js';
export default { id: 'race', games: [game], systems: [{ id: 'race', start(o) { game.world = o; } }] };
