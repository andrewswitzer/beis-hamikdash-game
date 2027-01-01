// The adventure: a kohen who gains experience. `xp` is what a rank takes, and `opens` is what it lets the player choose.
// These ranks belong to the game. In halachah, experience never makes anyone fit for avodah, and the hub says so.
// `more` are activities of the packs that can be among the three things of a day from this rank on, and `brings` tells the player what a rank will open.
export const RANKS = [
  { name: 'New to the avodah', xp: 0, opens: ['olah'], more: ['story-fit', 'rooms-pinchas', 'rooms-salt', 'rooms-etzim', 'rooms-water'] },
  { name: 'Trusted with shelamim', xp: 140, opens: ['shelamim'], more: ['minchah', 'bird-olah', 'rooms-parvah', 'seudah-kohen', 'court-visit-kohen'], brings: 'Shelamim and a todah, menachos, birds, and the meal at home' },
  { name: 'Trusted with chatas and asham', xp: 320, opens: ['sin'], more: ['bird-pair', 'own-chatas', 'seudah-azarah', 'asham-taluy'], brings: 'Chatas and asham, a korban of your own, and the meal in the Azarah' },
  { name: 'Called to the first goral', xp: 500, opens: ['lot1'], more: ['moked-night', 'rooms-telaim', 'stubborn-ox', 'handful-of-flour', 'story-oil'], brings: 'The first goral, a night in the Beis Hamoked, and korbanos with a story' },
  { name: 'Called to the second goral', xp: 640, opens: ['lot2'], more: ['rooms-avtinas', 'rooms-lechem', 'rooms-taim', 'captain-olah'], brings: 'The second goral, Beis Avtinas, Beis Garmu, and the small rooms around the Heichal' },
  { name: 'Called to every goral', xp: 820, opens: ['lot3', 'lot4'], more: ['metzora', 'shepherd-nazir', 'choni-bull', 'hidden-omer'], brings: 'Every goral, and people who come with an unusual korban' },
  { name: 'Memuneh over the goralos', xp: 1100, opens: ['lead'], more: ['bar-kamtza', 'hillels-tail', 'nasis-goat'], brings: 'Running the goral yourself, and the korban of a king' },
  { name: 'Trusted with the rarest avodos', xp: 1600, opens: [], more: ['par-helem', 'ezras-goats', 'builders-box'], brings: 'The korban of a whole people, and a wall in the Kodesh Hakodashim that has to be mended' },
  { name: 'Kohen Gadol', xp: 2400, opens: ['gadol'], more: [], brings: 'The eight garments, any avodah you wish, and Yom Kippur' },
];
export const TASKS = [
  { id: 'olah', name: "Bring a Yisrael's olah", types: ['olah'] },
  { id: 'shelamim', name: 'Bring shelamim or a todah', types: ['shelamim', 'todah'] },
  { id: 'sin', name: 'Bring a chatas or an asham', types: ['chatas', 'asham'] },
  { id: 'morning', name: 'Go to the morning goralos', from: 'lot1', what: 'Win an avodah of the daily tamid, and then do it' },
  { id: 'lead', name: 'Run the goral as the memuneh', what: 'Work out who won, and count it before everyone' },
];
export const ASKED = 10; // experience for a good answer to somebody who asks
export const LOST = 15, LEAD = 40, STEADY = 5, THUMB = -10; // experience for joining a goral and not winning, for running one correctly, for counting it with a steady beat, and for a thumb
export const NOTE = 'The ranks are only part of the game. In halachah, experience does not make a kohen fit, and every kohen of the beis av may join the goralos.';
export const rank = xp => RANKS.findLastIndex(r => xp >= r.xp);
export const opened = xp => new Set(RANKS.slice(0, rank(xp) + 1).flatMap(r => r.opens));
export const needs = id => RANKS.find(r => r.opens.includes(id))?.xp ?? 0;
const LATER = 4; // an activity that no rank names, such as a new one, comes in from this rank on
export const rankOf = id => { const i = RANKS.findIndex(r => r.more.includes(id)); return i < 0 ? LATER : i; };
// What is offered in another way, or leads out of the avodah for days.
export const APART = /^(korban|avodah|regel)-/;
export const FIRST_DAY = ['story-fit', 'rooms-pinchas', 'rooms-salt'];

// The year. After every ORDINARY days on which he sleeps comes a special one: a Shabbos, then the next of YEAR, and so on around. The days between are passed over.
export const ORDINARY = 2, YEAR = ['chodesh', 'pesach', 'shavuos', 'rosh', 'yk', 'sukkos', 'hakhel', 'taanis', 'chanukah', 'purim'];
export const special = n => n % 2 ? YEAR[(n - 1) / 2 % YEAR.length] : 'shabbos';
export const WHEN = {
  chol: 'This is waiting for you today.',
  shabbos: 'It is Shabbos. Nobody brings a korban of his own today, and the avodah of Shabbos is waiting.',
  chodesh: 'It is Rosh Chodesh. There is a musaf to bring.',
  pesach: 'It is Erev Pesach, and all of Yisrael is at the gates.',
  shavuos: 'It is the time of Shavuos, and of bread from the new wheat.',
  rosh: 'It is Rosh Hashanah.',
  yk: 'It is Yom Kippur. Everybody looks at the Kohen Gadol, and there is a goat to lead to the desert.',
  sukkos: 'It is Sukkos, the busiest week of the year.',
  hakhel: 'It is Sukkos after the year of shemittah, and the king will read to everybody.',
  taanis: 'There is no rain, and a fast was called.',
  chanukah: 'It is Chanukah. Come back to the days of the Chashmonaim.',
  purim: 'It is Purim.',
};
export const GADOL = { chol: 'You are the Kohen Gadol. You take any avodah you wish, without a goral.', yk: 'Yom Kippur, from the seven days before it until the feast after it. One part follows the other.' };
export const GADOL_NOTE = 'In halachah the beis din of seventy-one appoints a Kohen Gadol. He takes part in no goral, and brings whatever he wishes, whenever he wishes.';
const K = 'Mishneh_Torah%2C_Vessels_of_the_Sanctuary_and_Those_Who_Serve_Therein', B = 'Mishneh_Torah%2C_The_Chosen_Temple', A = 'Mishneh_Torah%2C_Admission_into_the_Sanctuary', at = (n, b, r) => [`${n} ${r}`, `https://www.sefaria.org/${b}.${r.replace(':', '.')}`];
export const GADOL_SRC = [at('Rambam, Klei Hamikdash', K, '4:15'), at('Rambam, Klei Hamikdash', K, '5:12')];

// People who stop him with a question, one each ordinary day, in this order. The first answer is the right one; the page mixes them. `who` and `says` are ours, and `so` is what the source teaches.
export const ASKS = [
  { id: 'shoes', who: 'A man at the gate of Har Habayis', says: '“I came straight from the road. Here is my stick, here is my money belt, and these are my good shoes. May I go in?”', answers: ['Leave all three outside, and then come in', 'Leave the shoes, and keep the rest', 'Go in, but walk quietly'], so: 'Nobody goes onto Har Habayis with his stick, his shoes or his money belt, or with dust on his feet.', src: [at('Berachos', 'Mishnah_Berakhot', '9:5'), at('Rambam, Beis HaBechirah', B, '7:2')] },
  { id: 'left', who: 'A man who walks the other way', says: 'Everybody comes in and goes around to the right. One man goes around to the left, with his eyes on the floor. You ask him why. “Because I am an avel,” he says.', answers: ['“May He who dwells in this house comfort you”', '“You are going the wrong way”', 'Say nothing, and look away'], so: 'Whoever had something happen to him goes around to the left, so that people ask him and comfort him. These are the words that they say to an avel.', src: [at('Middos', 'Mishnah_Middot', '2:2'), at('Rambam, Beis HaBechirah', B, '7:3')] },
  { id: 'cloth', who: 'A young kohen with cold feet', says: '“This floor is like ice! I will stand on a folded cloth when I receive the blood. Is that all right?”', answers: ['No. Nothing may be between your feet and the floor', 'Yes, if the cloth is clean', 'Yes, but only in the winter'], so: 'A kohen stands on the floor itself during the avodah. If he stands on something else, the avodah is pasul.', src: [at('Zevachim', 'Mishnah_Zevachim', '2:1'), at('Rambam, Bias Hamikdash', A, '5:17')] },
  { id: 'shekel', who: 'A man with a coin in his hand', says: '“I am ashamed to say it. I never gave my half shekel last year. Thirteen chests! Where does it go?”', answers: ['Into the chest for the shekalim of last year', 'Into the chest for the shekalim of this year', 'Nowhere. It is too late now'], so: 'Two of the thirteen chests are for shekalim: one for this year’s, and one for whoever did not give last year.', src: [at('Shekalim', 'Mishnah_Shekalim', '6:5'), at('Rambam, Shekalim', 'Mishneh_Torah%2C_Sheqel_Dues', '2:2')] },
  { id: 'turn', who: 'A kohen on his first day', says: '“Tomorrow I go up on the Mizbeach with the limbs. When I get to the top of the ramp, which way do I turn?”', answers: ['To the right, all the way around, and down on the left', 'To the left, and back the same way', 'Whichever way is shorter'], so: 'Whoever goes up on the Mizbeach goes up on the right, around it, and comes down on the left. Only three avodos are different.', src: [at('Zevachim', 'Mishnah_Zevachim', '6:3'), at('Rambam, Maaseh Hakorbanos', 'Mishneh_Torah%2C_Sacrificial_Procedure', '7:11')] },
  { id: 'apples', who: 'A farmer with a basket', says: '“The first apples of my orchard! Smell them! I am going to bring them as bikkurim. What do you say?”', answers: ['Bikkurim come only from the seven kinds', 'Beautiful. Bring them after Shavuos', 'Bring them, but only the largest ones'], so: 'Bikkurim are brought only from the seven kinds: wheat, barley, grapes, figs, pomegranates, olives and dates.', src: [at('Bikkurim', 'Mishnah_Bikkurim', '1:3'), at('Rambam, Bikkurim', 'Mishneh_Torah%2C_First_Fruits_and_other_Gifts_to_Priests_Outside_the_Sanctuary', '2:2')] },
  { id: 'wine', who: 'A kohen who had a good lunch', says: '“What a wine that was! A full cup, strong, and all at once. Well, now to work. Are you coming to the Mizbeach?”', answers: ['You may not serve now. You drank wine', 'Wash your hands and feet once more, and come', 'Come, but don’t carry anything that can spill'], so: 'A kohen who drank a revi’is of strong wine at once may not come in from the Mizbeach inward, and avodah that he does is pasul.', src: [['Vayikra 10:9', 'https://www.sefaria.org/Leviticus.10.9'], at('Rambam, Bias Hamikdash', A, '1:1')] },
  { id: 'poor', who: 'A man who counts his coins twice', says: '“I have to bring a korban because I was tamei, forgot it, and went into the Mikdash. A lamb I cannot buy. Two birds I cannot buy either. Is there nothing for me?”', answers: ['You can bring a tenth of an eifah of fine flour', 'Borrow the money for a lamb', 'Then you don’t have to bring anything'], so: 'For this chatas the Torah asks of each man what he can afford: an animal, or two birds, or a tenth of an eifah of fine flour.', src: [['Vayikra 5:11', 'https://www.sefaria.org/Leviticus.5.11'], at('Rambam, Shegagos', 'Mishneh_Torah%2C_Offerings_for_Unintentional_Transgressions', '10:4')] },
  { id: 'bows', who: 'A boy who counts on his fingers', says: '“My father bowed again! How many times do people bow here? I have only ten fingers.”', answers: ['Thirteen', 'Seven', 'Ten. Your fingers are enough'], so: 'Thirteen, opposite the thirteen places where the Greek kings broke through the soreg, and which were closed again.', src: [at('Shekalim', 'Mishnah_Shekalim', '6:1'), at('Middos', 'Mishnah_Middot', '2:3')] },
  { id: 'salt', who: 'A kohen at the foot of the ramp', says: '“Look at my hand. One grain of salt is left, one! And the limb is waiting. Is it enough?”', answers: ['It is kosher, but the mitzvah is to salt it well. Get more', 'Then bring it up without salt', 'No. It is pasul now, whatever you do'], so: 'Nearly everything that goes up on the Mizbeach is salted first, and well, on every side. With only one grain it is still kosher.', src: [at('Rambam, Issurei Mizbeach', 'Mishneh_Torah%2C_Things_Forbidden_on_the_Altar', '5:11')] },
];
