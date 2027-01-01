import worms from './worms.js';
import { moked } from './moked.js';
import { life } from './life.js';
import { nightMission, effects } from './night.js';
import * as av from './avtinas.js';
import * as wood from './wood.js';
import * as pin from './dresser.js';
import * as wet from './parvah.js';
import * as bakers from './bakers.js';
import * as well from './golah.js';
import * as nashim from './nashim.js';
import * as stores from './stores.js';
import { tzelaos } from './tzelaos.js';
import { taim } from './taim.js';
import * as mend from './mend.js';
import * as size from './measure.js';
import { telaim, lechem, stones, more } from './chambers.js';
import { scenes, shows, props } from './scenes.js';
// Rooms of the Beis Hamikdash that the player can walk into. What is a guess, and what needs a rav, is in NOTES.md.
const s = (book, at) => `https://www.sefaria.org/${book}.${at}`;
export default {
  id: 'rooms', games: [worms], missions: [nightMission, telaim, lechem, stones, av.ketores, wood.etzim, pin.dressing, wet.hides, well.water, nashim.nazirDay, nashim.eighthDay, stores.wine, stores.salting, mend.mending, ...size.missions], effects: { ...effects, ...more, ...av.effects, ...wood.effects, ...pin.effects, ...wet.effects, ...mend.effects, ...size.effects }, scenes: { ...scenes, ...av.scenes, ...wood.scenes, ...pin.scenes, ...wet.scenes, ...well.scenes, ...nashim.scenes, ...stores.scenes, ...mend.scenes, ...size.scenes }, shows: { ...shows, ...av.shows, ...wood.shows, ...pin.shows, ...wet.shows, ...well.shows, ...nashim.shows, ...stores.shows, ...mend.shows, ...size.shows }, props: { ...props, ...pin.props, ...well.props, ...nashim.props, ...stores.props, ...mend.props, ...size.props },
  rooms: [{ building: 'sheini', place(p, prefs, w) { moked(p, prefs, w); av.avtinas(p, prefs); wood.chamber(p); pin.chamber(p); wet.chamber(p); well.chamber(p); bakers.chamber(p); nashim.chamber(p); stores.chamber(p); taim(p, prefs, w); torchlight(p, w); } }, { building: 'rishon', place: tzelaos }, { building: 'shlishi', place: tzelaos }],
  systems: [life, av.works, wood.yard, pin.wardrobe, wet.works, well.works, bakers.works, nashim.rooms, stores.rooms, mend.round, size.works, { id: 'rooms-torches', tick(dt, w) { if (!['moked-night', 'rooms-telaim'].includes(w.def?.id)) return; for (const id of ['east', 'west', 'torch']) { const q = w.helper(id); if (!q || id !== 'torch' && !q.g.userData.torch) continue; let t = q.g.userData.flame; if (!t) { t = q.g.userData.flame = props['rooms-torch'](); t.position.set(.72, 2.35, .5); q.g.add(t); } w.acts.reach(q.g, 'R', q.g.localToWorld(new w.THREE.Vector3(.72, 2.2, .5)), 1); } } }],
  sources: {
    avtinas: { ref: 'Tamid 1:1; Rambam 8:5; Yoma 19a and 38a; Yerushalmi Yoma 1:5', status: 'read', say: 'The family of Avtinas made the ketores, and had an upper room beside one of the gates of the Azarah. It is in the south here, by the Yerushalmi. The Bavli leans to the north. The Rambam writes that all the work of the ketores was done inside the Azarah, so how much was done up here is not clear. Young kohanim kept guard there at night.' },
    parvah: { ref: 'Middos 5:3; Yoma 3:3; Rambam 5:17', status: 'read', say: 'The hides of the korbanos were salted in Lishkas HaParvah. On its roof was the place where the Kohen Gadol immersed on Yom Kippur, and a winding stair went up to it from Lishkas HaMedichin, where the insides of the korbanos were washed.' },
    chavitin: { ref: 'Middos 1:4; Rambam 5:17', status: 'read', say: 'Every day the Kohen Gadol brings chavitin, half in the morning and half in the evening. The chamber of those who make them was at Shaar Nikanor, across from the chamber of Pinchas the dresser.' },
    golah: { ref: 'Middos 5:4; Rambam 5:17', status: 'read', say: 'A well was dug here, with a wheel over it, and from it there was water for the whole Azarah. The Bartenura explains the name: those who came back from the golah dug it.' },
    pinchas: { ref: 'Middos 1:4; Rambam 5:17; Klei Hamikdash 8:8', status: 'read', say: 'Two chambers were at Shaar Nikanor, one on each side: the chamber of Pinchas, who was in charge of the garments, and the chamber of the makers of the chavitin. The Rambam writes of ninety-six windows in the Mikdash for the garments, four for each mishmar.' },
    etzim: { ref: 'Middos 2:5; Rambam 5:8', status: 'read', say: 'In the northeast corner of the Ezras Nashim, kohanim with a mum looked through the wood for the Mizbeach. A log with a worm in it was not fit. The four corner chambers had no roof.' },
    nezirim: { ref: 'Middos 2:5; Rambam 5:8; Nezirus 8:3', status: 'read', say: 'In the southeast corner of the Ezras Nashim the nezirim cooked their shelamim, shaved their hair, and threw it on the fire under the pot. The chamber had no roof.' },
    metzoraim: { ref: 'Middos 2:5; Rambam 5:8; Mechusrei Kapparah 4:1', status: 'read', say: 'In the northwest corner of the Ezras Nashim was the chamber of the metzoraim. They immersed here on the eighth day, before they went to stand at Shaar Nikanor.' },
    shmanya: { ref: 'Middos 2:5; Rambam 5:8; Divrei Hayamim I 9:29', status: 'read', say: 'In the southwest corner of the Ezras Nashim they kept the wine and the oil, and it was called Lishkas Beis Shmanya. Rabbi Eliezer ben Yaakov said that he had forgotten what this chamber was for, and Abba Shaul said it. Leviim were in charge of the wine and the oil.' },
    melach: { ref: 'Middos 5:3; Rambam 5:17; Menachos 21b; Issurei Mizbeach 5:13', status: 'read', say: 'In Lishkas HaMelach they kept the salt for the korbanos, and the public paid for it. Salt was given in three places: here, on the ramp, and on the top of the Mizbeach. The Gemara has the hides salted here, and the Mishnah in Middos has them salted in Lishkas HaParvah. The Rambam writes both.' },
    mokedrooms: { ref: 'Middos 1:6; Rambam 5:10', status: 'read', say: 'Four chambers opened into the Beis HaMoked, two on the holy side and two not: the lambs in the southwest, the makers of the lechem hapanim in the southeast, the stones of the Mizbeach in the northeast, and the way down to the immersion in the northwest. Tamid 3:3 lists them differently.' },
    mokedline: { ref: 'Middos 1:6 with the commentaries', status: 'read', say: 'Something called pispasin divided the holy part from the rest. The Rambam describes a small lattice of reeds or wood set on the floor, and the Bartenura the ends of beams. That half of the hall itself was holy is from Rashi (Yoma 15b).' },
    mokeddoors: { ref: 'Middos 1:7', status: 'read', say: 'The Beis HaMoked had two gates, one to the Cheil and one to the Azarah. The gate to the Azarah had a small door in it, and they went in through that to look over the Azarah.' },
    mokedguard: { ref: 'Tamid 1:1; Rambam 8:5-6', status: 'read', say: 'The elders of the beis av slept on the tiers of stone around the hall, with the keys of the Azarah, and the young kohanim on the floor. Nobody slept in a bed or in the bigdei kehunah.' },
    mesibah: { ref: 'Tamid 1:1; Rambam 5:11', status: 'read', say: 'A winding tunnel went under the Beis Hamikdash to the place of immersion, with lamps burning on both sides. A fire was there to get warm. Its exact path here is a guess.' },
    telaim: { ref: 'Arachin 2:5', status: 'read', say: 'There were never fewer than six lambs here that had been checked for the tamid.' },
    taim: { ref: 'Middos 4:3-5; Rambam, Beis HaBechirah 4:10-12', status: 'read', say: 'Thirty-eight small rooms, called ta’im, were around the Heichal: fifteen in the north, fifteen in the south and eight in the west, in three stories. Each had an opening to the one on its right, one to the one on its left, and one to the one above it. How long they were and how high is not written, so that is a guess here.' },
    taimrambam: { ref: 'Rambam, Beis HaBechirah 4:4-5 and 4:10; Bartenura, Middos 4:3', status: 'read', say: 'By the Rambam the Mishnah counts six walls on each side, one inside another. The five spaces between them are the five small rooms, so they are long and narrow.' },
    taimrashi: { ref: 'Rashi, Yechezkel 41:6 and Melachim I 6:6', status: 'read', say: 'By Rashi the five small rooms of each side stand in a row along the wall, and each is 12 amos long. The lowest are 5 amos wide, the middle ones 6 and the top ones 7, because the wall of the Heichal steps back at each story.' },
    taimdoor: { ref: 'Middos 4:2-3; Tamid 3:7; Rambam, Beis HaBechirah 4:6', status: 'read', say: 'Beside the great gate of the Heichal were two small doors. Nobody ever went in through the one in the south. In the morning a kohen opened the one in the north, went into the small room, and from there into the Heichal, to open the great gate from inside. In the room in the northeast corner there were five openings.' },
    taimway: { ref: 'Middos 4:5; Rambam, Beis HaBechirah 4:12-13; Rabbeinu Shemaya, Middos 4:5', status: 'read', say: 'The mesibah went up along the north, turned along the west, and turned again along the south, as far as the door of the upper floor. By it they went up to the roofs of the small rooms. Rabbeinu Shemaya explains why: to see whether the building needs mending.' },
    taimuse: { ref: 'Middos 4:3-7', status: 'read', say: 'The Mishnah doesn’t say what was kept in these rooms, so they are empty here. We know that the space in the south, where the water of the roofs went down, was called Beis Horadas HaMayim.' },
    yatzia: { ref: 'Melachim I 6:5-10; Rashi 6:6, 6:8', status: 'read', say: 'Shlomo built small rooms around the Heichal and the Dvir, on the north, the west and the south, in three stories of five amos each. How long they were the pasuk doesn’t say. Rashi brings from the Mishnah (Middos 4:3) that there were 38: fifteen in the north, fifteen in the south and eight in the west.' },
    yatziawidth: { ref: 'Melachim I 6:6, with Rashi', status: 'read', say: 'The lowest story is 5 amos wide, the middle one 6 and the top one 7. At each story the wall of the Bayis is an amah thinner. The ends of the beams lie on the step that this leaves, so that no holes were made for them in the wall of the Bayis.' },
    yatziadoor: { ref: 'Melachim I 6:8, with Rashi', status: 'read', say: 'The door to the outside was on the right side of the Bayis, the south, in the middle one of the five lowest rooms. By it one came in to all of them. Each room also had an opening to the one on its right, to the one on its left and to the one above it.' },
    yatziastair: { ref: 'Melachim I 6:8, with Rashi', status: 'read', say: 'They went up by lulim. Yonasan translates it as a mesibah, and Rashi explains: a pillar built of stones, made with steps, and whoever goes up walks around it. That it is square here, and where in the room it stands, is a guess.' },
    yatziause: { ref: 'Melachim I 6:5-10', status: 'read', say: 'The pasuk doesn’t say what was kept in these rooms, so they are empty here.' },
    tzela: { ref: 'Yechezkel 41:5-9; Rashi 41:6', status: 'read', say: 'Thirty-three small rooms, eleven in each of three stories. Rashi explains: five in the north and five in the south, each 12 amos long with walls of 5 between them, and one in the west, 20 amos long. The outer wall is 5 amos thick. How high the stories are is a guess.' },
    tzelawidth: { ref: 'Yechezkel 41:5-7, with Rashi', status: 'read', say: 'The lowest rooms are 4 amos wide. The rooms grow wider toward the top, and Rashi explains that each story is an amah wider than the one below it, as in the building of Shlomo.' },
    tzeladoor: { ref: 'Yechezkel 41:9, 41:11, with Rashi', status: 'read', say: 'An open place of five amos is left at the two eastern corners. The doors of the rooms at the corners open to it, one in the north and one in the south, and from there one goes from room to room. In another explanation Rashi writes that the open place is between the rooms and the Bayis, so that they don’t touch it at all. Both can’t be so, and here it is built by the first. The steps up to it are a guess.' },
    tzelastair: { ref: 'Yechezkel 41:7, with Rashi', status: 'read', say: 'A winding stair of stone goes up from the lowest story by the middle one to the top one. Where it stands, and that there is one on each side, is a guess.' },
    tzelause: { ref: 'Yechezkel 41:5-11', status: 'read', say: 'The pasuk doesn’t say what these rooms are for, so they are empty here.' },
    avanim: { ref: 'Middos 1:6', status: 'read', say: 'The Chashmonaim put away the stones of the Mizbeach here, after the kings of Greece had defiled them.' },
  },
};
// Whoever carries a torch has light around him in the Azarah. The game has one light for all the rooms, so this one takes its turn only while the torch is lit.
function torchlight(p, w) {
  if (!w) return;
  // While the two torches are waiting inside the small door, the light is by them.
  p.glow.unshift({ get zone() { return w.def?.id === 'moked-night' && w.mission?.step?.id === 'torch' ? w.zone : ''; }, get x() { return p.moked.x; }, y: p.levels.EK + 6, z: 7, color: '#ffa65a', power: 80, dark: .95 });
  const lit = () => w.carry === 'rooms-torch' && w.def?.id === 'moked-night';
  for (const z of ['kohanim', 'between', 'yisrael', 'south']) p.glow.unshift({ get zone() { return lit() ? z : ''; }, get x() { return w.me.x + Math.cos(w.me.face) * .8 - Math.sin(w.me.face) * .8; }, get y() { return w.me.y + 4.6; }, get z() { return w.me.z - Math.sin(w.me.face) * .8 - Math.cos(w.me.face) * .8; }, color: '#ffa65a', power: 55, dark: .95 });
}
