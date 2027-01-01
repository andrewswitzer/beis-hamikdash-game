// The adventure: a kohen who gains experience. `xp` is what a rank takes, and `opens` is what it lets the player choose.
// These ranks belong to the game. In halachah, experience never makes anyone fit for avodah, and the hub says so.
// `more` are activities of the packs that can be among the three things of a day from this rank on, and `brings` tells the player what a rank will open.
export const RANKS = [
  { name: 'New to the avodah', xp: 0, opens: ['olah'], more: ['people-gate', 'story-fit', 'rooms-pinchas', 'rooms-salt', 'rooms-etzim', 'rooms-water'] },
  { name: 'Trusted with shelamim', xp: 140, opens: ['shelamim'], more: ['people-nashim', 'minchah', 'bird-olah', 'rooms-parvah', 'seudah-kohen', 'court-visit-kohen'], brings: 'Shelamim and a todah, menachos, birds, and the meal at home' },
  { name: 'Trusted with chatas and asham', xp: 320, opens: ['sin'], more: ['people-azarah', 'bird-pair', 'own-chatas', 'seudah-azarah', 'asham-taluy'], brings: 'Chatas and asham, a korban of your own, and the meal in the Azarah' },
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
  shabbos: 'It is Shabbos. Nobody brings a neder or a nedavah today, or any korban that can wait for tomorrow, and the avodah of Shabbos is waiting.',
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
const K = 'Mishneh_Torah%2C_Vessels_of_the_Sanctuary_and_Those_Who_Serve_Therein', A = 'Mishneh_Torah%2C_Admission_into_the_Sanctuary', at = (n, b, r) => [`${n} ${r}`, `https://www.sefaria.org/${b}.${r.replace(':', '.')}`];
export const WHEN_SRC = { shabbos: [at('Rambam, Bias Hamikdash', A, '4:9')] };
export const GADOL_SRC = [at('Rambam, Klei Hamikdash', K, '4:15'), at('Rambam, Klei Hamikdash', K, '5:12')];
