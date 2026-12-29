// Why an activity isn't in a building. The page "Every activity" shows it behind each empty place, and "What isn't here yet" shows it for one building.
// `as` is what we know:
//   no    it doesn't belong in that building, and `src` says so
//   soon  there is a source for it there, and the activity is still to come
//   ask   we looked, and didn't find how it was there. `src` is what we do have
//   open  nobody has looked yet. This is also the answer for every place that isn't in the list, so nothing has to be written for a new activity
// `ids` are missions, `in` the buildings. The first line that fits is the answer. `like` is something close to it that can be played there: { building: mission id }.
// Write only what was read in the source itself. A guess is not a reason: leave it out, and it says that nobody has looked yet.
const S = (name, ref) => [name, `https://www.sefaria.org/${ref}`];
const M = 'mishkan', R = 'rishon', B = 'sheini', H = 'shlishi', all = [M, R, B, H], w = s => s.split(' ');
const DAILY = w('avodah-shechitah avodah-dam avodah-ash avodah-menorah avodah-head avodah-arms avodah-tail avodah-chest avodah-sides avodah-innards avodah-soles avodah-chavitin avodah-wine avodah-ketores avodah-toFire avodah-deshen');
const LIMBS = w('avodah-toFire avodah-head avodah-arms avodah-tail avodah-chest avodah-sides avodah-innards');
const close = (ids, like) => ids.map(id => [id, like]);
const LIKE = Object.fromEntries([
  ...close(LIMBS, { [M]: 'mishkan-kohen-limbs' }), ['avodah-menorah', { [M]: 'mishkan-kohen-lamps' }], ['avodah-ketores', { [M]: 'mishkan-gadol-ketores' }],
  ['mishkan-kohen-limbs', { [R]: 'rishon-avodah-toFire', [B]: 'avodah-toFire', [H]: 'avodah-toFire' }], ['mishkan-kohen-lamps', { [R]: 'rishon-avodah-menorah', [B]: 'avodah-menorah', [H]: 'avodah-menorah' }],
  ['mishkan-gadol-lamps', { [R]: 'rishon-gadol-menorah', [B]: 'gadol-menorah', [H]: 'avodah-menorah' }], ['mishkan-gadol-ketores', { [R]: 'rishon-gadol-ketores', [B]: 'gadol-ketores', [H]: 'avodah-ketores' }],
  ['gadol-menorah', { [M]: 'mishkan-gadol-lamps', [H]: 'avodah-menorah' }], ['gadol-ketores', { [M]: 'mishkan-gadol-ketores', [H]: 'avodah-ketores' }], ['gadol-dam', { [H]: 'avodah-dam' }], ['gadol-ash', { [H]: 'avodah-ash' }], ['gadol-soles', { [H]: 'avodah-soles' }], ['gadol-wine', { [H]: 'avodah-wine' }], ['gadol-chavitin', { [R]: 'rishon-avodah-chavitin', [H]: 'avodah-chavitin' }],
  ...['shelamim', 'todah', 'chatas', 'asham'].flatMap(k => [[`mishkan-kohen-${k}`, { [R]: `korban-${k}`, [B]: `korban-${k}`, [H]: `korban-${k}` }], [`korban-${k}`, { [M]: `mishkan-kohen-${k}` }]]),
  ['mishkan-yisrael-shelamim', { [R]: 'rishon-olah', [B]: 'seudah-shelamim', [H]: 'shlishi-yisrael-olah' }], ['seudah-mishkan', { [R]: 'seudah-azarah', [B]: 'seudah-azarah', [H]: 'seudah-azarah' }], ['seudah-azarah', { [M]: 'seudah-mishkan' }],
  ['levi-singer', { [R]: 'rishon-shir' }], ['rishon-shir', { [B]: 'levi-singer' }], ['levi-gates', { [M]: 'story-shmuel', [H]: 'shlishi-gates' }], ['levi-closing', { [H]: 'shlishi-gates' }], ['shlishi-gates', { [B]: 'levi-gates' }], ['sukkos-lulav', { [H]: 'shlishi-moed' }], ['shlishi-moed', { [B]: 'sukkos-lulav' }], ['pesach-bring', { [R]: 'yoshi-bring' }], ['pesach-kohen', { [R]: 'yoshi-kohen' }], ['pesach-row', { [R]: 'yoshi-kohen' }], ['yoshi-bring', { [B]: 'pesach-bring' }], ['yoshi-kohen', { [B]: 'pesach-kohen' }],
]);

export const GAPS = [
  { ids: w('gadol-chavitin avodah-chavitin'), in: [M], as: 'soon', why: 'The Torah gives the chavitin to Aharon and to the kohen who comes after him.', src: [S('Vayikra 6:12-16', 'Leviticus.6.12-16')] },
  // The daily avodah
  { ids: LIMBS, in: [M], as: 'have', why: 'The limbs of the tamid are here as one activity, and not as one for each kohen who carried them.' , src: [S('Shemos 29:38-42', 'Exodus.29.38-42')] },
  { ids: w('avodah-menorah avodah-ketores gadol-menorah gadol-ketores'), in: [M], as: 'have', why: 'The Mishkan has its own activity for this avodah.', src: [S('Shemos 30:7-8', 'Exodus.30.7-8')] },
  { ids: DAILY, in: [M], as: 'soon', why: 'The tamid was brought every day in the Mishkan too, in the morning and in the afternoon.', src: [S('Shemos 29:38-42', 'Exodus.29.38-42')] },
  { ids: w('goralos'), in: [M, R], as: 'ask', why: 'The Mishnah tells of a time before the goral for clearing the ashes, when the kohanim ran up the ramp. We did not find when the goral began.', src: [S('Mishnah Yoma 2:1-2', 'Mishnah_Yoma.2.1-2')] },
  { ids: w('mishkan-kohen-limbs mishkan-kohen-lamps mishkan-gadol-lamps mishkan-gadol-ketores gadol-menorah gadol-ketores gadol-dam gadol-ash gadol-soles gadol-wine gadol-chavitin'), in: [R, B, H], as: 'have', why: 'The same avodah is here as an activity of its own.' },
  // Korbanos
  { ids: w('mishkan-kohen-shelamim mishkan-kohen-todah mishkan-kohen-chatas mishkan-kohen-asham korban-shelamim korban-todah korban-chatas korban-asham seudah-mishkan seudah-azarah'), in: all, as: 'have', why: 'The same avodah is here as an activity of its own.' },
  { ids: w('mishkan-yisrael-shelamim'), in: [R, B, H], as: 'soon', why: 'A Yisrael could bring a shelamim here too. For now this side of it is only in the Mishkan.', src: [S('Vayikra 3:1-2', 'Leviticus.3.1-2')] },
  { ids: w('bird-olah bird-pair'), in: [M, R, H], as: 'soon', why: 'The Torah lets a person bring a bird. These verses do not limit it to one building.', src: [S('Vayikra 1:14-17', 'Leviticus.1.14-17')] },
  { ids: w('minchah handful-of-flour'), in: [M, R, H], as: 'soon', why: 'The Torah lets a person bring flour. These verses do not limit it to one building.', src: [S('Vayikra 2:1-3', 'Leviticus.2.1-3')] },
  { ids: w('own-chatas'), in: [M, R, H], as: 'soon', why: 'A kohen who sinned by mistake brings a chatas, like anybody else. These verses do not limit it to one building.', src: [S('Vayikra 4:27-31', 'Leviticus.4.27-31')] },
  { ids: w('par-helem'), in: [M], as: 'soon', why: 'The Torah gives this korban when the whole community sins by mistake.', src: [S('Vayikra 4:13-21', 'Leviticus.4.13-21')] },
  { ids: w('nasis-goat'), in: [M], as: 'soon', why: 'The Torah gives this korban for a nasi who sinned by mistake.', src: [S('Vayikra 4:22-26', 'Leviticus.4.22-26')] },
  { ids: w('asham-taluy'), in: [M, R, H], as: 'soon', why: 'The Torah gives this korban for somebody who does not know whether he sinned. These verses do not limit it to one building.', src: [S('Vayikra 5:17-19', 'Leviticus.5.17-19')] },
  { ids: w('rooms-eighth metzora'), in: [M], as: 'soon', why: 'The Torah tells what a metzora does on the eighth day, at the entrance of the Ohel Moed.', src: [S('Vayikra 14:10-20', 'Leviticus.14.10-20')] },
  { ids: w('rooms-nazir'), in: [M], as: 'soon', why: 'The Torah tells how a nazir finishes his days, at the entrance of the Ohel Moed.', src: [S('Bamidbar 6:13-20', 'Numbers.6.13-20')] },
  { ids: w('seudah-todah seudah-shelamim'), in: [M], as: 'soon', why: 'The Torah tells when the meat of a todah and of a shelamim is eaten.', src: [S('Vayikra 7:15-16', 'Leviticus.7.15-16')] },
  // Shabbos and the moadim
  { ids: w('shabbos-lechem'), in: [M], as: 'soon', why: 'In the Mishkan too, the lechem hapanim was set out every Shabbos.', src: [S('Vayikra 24:5-9', 'Leviticus.24.5-9')] },
  { ids: w('rooms-lechem'), in: [R], as: 'soon', why: 'There was lechem hapanim on the Shulchan in Bayis Rishon too.', src: [S('Divrei Hayamim II 13:10-11', 'II_Chronicles.13.10-11')] },
  { ids: w('shabbos-musaf chodesh-musaf'), in: [M], as: 'soon', why: 'The Torah gives the korbanos of Shabbos and of Rosh Chodesh in the midbar.', src: [S('Bamidbar 28:9-15', 'Numbers.28.9-15')] },
  { ids: w('chodesh-musaf'), in: [R], as: 'soon', why: 'Shlomo brought the korbanos of Shabbos, of Rosh Chodesh and of the moadim.', src: [S('Divrei Hayamim II 8:12-13', 'II_Chronicles.8.12-13')] },
  { ids: w('rishon-shabbos-shir'), in: [B], as: 'soon', why: 'On Shabbos the Leviim sang perek 92 of Tehillim at the tamid, and a part of Haazinu at the musaf.', src: [S('Rambam, Temidin Umusafin 6:9', 'Mishneh_Torah%2C_Daily_Offerings_and_Additional_Offerings.6.9')] },
  { ids: w('shabbos-musaf'), in: [H], as: 'soon', why: 'Yechezkel tells which korbanos the nasi will bring on Shabbos.', src: [S('Yechezkel 46:4-5', 'Ezekiel.46.4-5')] },
  { ids: w('chodesh-musaf'), in: [H], as: 'soon', why: 'Yechezkel tells which korbanos there will be on Rosh Chodesh.', src: [S('Yechezkel 46:6-7', 'Ezekiel.46.6-7')] },
  { ids: w('pesach-bring pesach-kohen pesach-row'), in: [M], as: 'soon', why: 'Bnei Yisrael brought the korban pesach at Har Sinai, in the second year. Rashi says that it was the only one in the midbar.', src: [S('Bamidbar 9:1-5', 'Numbers.9.1-5'), S('Rashi there', 'Rashi_on_Numbers.9.1.1')] },
  { ids: w('pesach-bring pesach-kohen pesach-row'), in: [R], as: 'have', why: 'The great Pesach of King Yoshiyahu is here as an activity of its own.', src: [S('Divrei Hayamim II 35:1-16', 'II_Chronicles.35.1-16')] },
  { ids: w('pesach-bring pesach-kohen pesach-row'), in: [H], as: 'ask', why: 'Yechezkel says that there will be a Pesach on the fourteenth of the first month. He does not tell how it will be brought, and we did not find it in the sources we read.', src: [S('Yechezkel 45:21', 'Ezekiel.45.21')] },
  { ids: w('yoshi-bring yoshi-kohen yoshi-levi'), in: [M, B, H], as: 'no', why: 'King Yoshiyahu lived in the time of Bayis Rishon.', src: [S('Divrei Hayamim II 35:1-3', 'II_Chronicles.35.1-3')] },
  { ids: w('shavuos-bikkurim'), in: [M], as: 'no', name: 'Not in the midbar', why: 'In the midbar there were no bikkurim yet. They began after the land was conquered and divided. We have not looked up yet how it was in Shiloh, in Nov and in Givon.', src: [S('Devarim 26:1', 'Deuteronomy.26.1'), S('Rashi there', 'Rashi_on_Deuteronomy.26.1.1')] },
  { ids: w('shavuos-bake shavuos-wave hidden-omer'), in: [M], as: 'no', name: 'Not in the midbar', why: 'The two loaves were not brought in the midbar, and the omer begins “when you come to the land”. We have not looked up yet how it was in Shiloh, in Nov and in Givon.', src: [S('Mishnah Menachos 4:3', 'Mishnah_Menachot.4.3'), S('Vayikra 23:10', 'Leviticus.23.10')] },
  { ids: w('yk-yisrael yk-lead yk-bull yk-blood yk-goat yk-end'), in: [M], as: 'soon', why: 'The Torah gives the whole avodah of Yom Kippur in the Mishkan.', src: [S('Vayikra 16', 'Leviticus.16')] },
  { ids: w('yk-lead'), in: [R], as: 'ask', why: 'The Torah says that a man who was prepared for it leads the goat to the desert. The Mishnah tells about the raised way and the ten booths, and we did not find whether they were already there in Bayis Rishon.', src: [S('Vayikra 16:21-22', 'Leviticus.16.21-22'), S('Mishnah Yoma 6:4', 'Mishnah_Yoma.6.4')] },
  { ids: w('yk-yisrael yk-lead yk-week yk-night yk-bull yk-blood yk-goat yk-end yk-feast'), in: [H], as: 'ask', why: 'Yechezkel tells about the korbanos of Pesach and Sukkos. In these verses he does not speak of Yom Kippur, and we did not find in the sources we read how it will be.', src: [S('Yechezkel 45:17-25', 'Ezekiel.45.17-25')] },
  { ids: w('sukkos-water'), in: [M, H], as: 'soon', why: 'Pouring the water is a halacha that Moshe received at Sinai. We have not looked up yet how it was done here.', src: [S('Rambam, Temidin Umusafin 10:6', 'Mishneh_Torah%2C_Daily_Offerings_and_Additional_Offerings.10.6')] },
  { ids: w('sukkos-simcha sukkos-lights sukkos-steps'), in: [R], as: 'ask', why: 'The Torah speaks of being happy before Hashem for the seven days of Sukkos. How the nights of the Simchas Beis Hashoevah looked, the Mishnah tells about Bayis Sheini. We did not find how it was here.', src: [S('Vayikra 23:40', 'Leviticus.23.40'), S('Mishnah Sukkah 5:1-4', 'Mishnah_Sukkah.5.1-4')] },
  // One building only
  { ids: w('nachal shlishi-cooks shlishi-shabbos shlishi-moed'), in: [M, R, B], as: 'no', why: 'Yechezkel tells this about Bayis Shlishi.', src: [S('Yechezkel 46:1-10', 'Ezekiel.46.1-10'), S('Yechezkel 46:19-24', 'Ezekiel.46.19-24'), S('Yechezkel 47:1-5', 'Ezekiel.47.1-5')] },
  { ids: w('machane'), in: [R, B, H], as: 'no', why: 'The shevatim camped around the Mishkan by their flags in the midbar.', src: [S('Bamidbar 2:2', 'Numbers.2.2')] },
  { ids: w('armon'), in: [M, B, H], as: 'no', why: 'Shlomo built his house in the time of Bayis Rishon.', src: [S('Melachim I 7:1-8', 'I_Kings.7.1-8')] },
  { ids: w('rishon-rinse'), in: [M, B, H], as: 'no', why: 'The ten kiyoros for rinsing the olah are told about the building of Shlomo.', src: [S('Divrei Hayamim II 4:6', 'II_Chronicles.4.6')] },
  { ids: w('levi-gates levi-closing shlishi-gates'), in: [M], as: 'no', name: 'Not in the midbar', why: 'In the midbar there were no gates to open and close. A curtain hung at the entrance of the chatzer. In Shiloh there were doors, and Shmuel opened them in the morning.', src: [S('Shmuel I 3:15', 'I_Samuel.3.15'), S('Shemos 27:16', 'Exodus.27.16')] },
  { ids: w('levi-watch'), in: [M], as: 'soon', why: 'The Leviim kept a watch around the Mishkan too.', src: [S('Bamidbar 18:2-4', 'Numbers.18.2-4')] },
  { ids: w('levi-gates levi-closing levi-singer'), in: [R], as: 'soon', why: 'Shlomo set up the Leviim to sing and to stand at each gate, as Dovid had told him.', src: [S('Divrei Hayamim II 8:14', 'II_Chronicles.8.14')] },
  { ids: w('levi-singer'), in: [M], as: 'soon', why: 'From when the Aron came to rest, Leviim whom Dovid chose sang before the Mishkan, until Shlomo built the Bayis.', src: [S('Divrei Hayamim I 6:16-17', 'I_Chronicles.6.16-17')] },
  { ids: w('gadol-urim'), in: [B], as: 'no', why: 'In Bayis Sheini they made the Urim VeTumim, but nobody asked them, because there was no ruach hakodesh.', src: [S('Rambam, Klei Hamikdash 10:10', 'Mishneh_Torah%2C_Vessels_of_the_Sanctuary_and_Those_who_Serve_Therein.10.10')] },
  { ids: w('gadol-urim'), in: [M], as: 'soon', why: 'Yehoshua was told to stand before Elazar, who would ask the Urim for him.', src: [S('Bamidbar 27:21', 'Numbers.27.21')] },
  { ids: w('maamad-day'), in: [M], as: 'no', name: 'Not in the midbar', why: "The ma'amados were not there yet in the midbar. The early nevi'im set them up later, one for each of the twenty-four mishmaros. Moshe had set up eight, and it was Dovid who made them twenty-four.", src: [S('Mishnah Taanis 4:2', 'Mishnah_Taanit.4.2'), S('Taanis 27a', 'Taanit.27a'), S('Rambam, Klei Hamikdash 6:1', 'Mishneh_Torah%2C_Vessels_of_the_Sanctuary_and_Those_who_Serve_Therein.6.1')] },
  { ids: w('court-visit-yisrael court-visit-kohen'), in: [R], as: 'soon', why: 'When the Beis Hamikdash was first built, the Sanhedrin sat in the Lishkas Hagazis.', src: [S('Rambam, Sanhedrin 14:12', 'Mishneh_Torah%2C_The_Sanhedrin_and_the_Penalties_within_their_Jurisdiction.14.12')] },
  { ids: w('moked-night rooms-avtinas rooms-pinchas rooms-parvah rooms-telaim rooms-etzim rooms-wine rooms-stones'), in: [M], as: 'no', name: 'Not in the midbar', why: 'The Torah tells what the chatzer of the Mishkan was made of, and there are no such rooms in it. We have not looked up yet how it was in Shiloh, in Nov and in Givon.', src: [S('Shemos 27:9-19', 'Exodus.27.9-19')] },
  { ids: w('rooms-etzim rooms-wine rooms-nazir'), in: [H], as: 'soon', why: 'The Mishnah says of the four rooms in the corners of the Ezras Nashim that they will be there in the time to come too, and brings it from Yechezkel. What each will be used for is told only about Bayis Sheini.', src: [S('Mishnah Middos 2:5', 'Mishnah_Middot.2.5'), S('Yechezkel 46:21-22', 'Ezekiel.46.21-22')] },
  { ids: w('moked-night rooms-avtinas rooms-pinchas rooms-parvah rooms-telaim rooms-etzim rooms-wine rooms-stones'), in: [R, H], as: 'ask', why: 'We know these rooms from Bayis Sheini. For Bayis Rishon the Rambam sends us to Melachim, and he says that what Yechezkel wrote about the building to come is not explained. We did not find these rooms there in the sources we read.', src: [S('Rambam, Beis Habechirah 1:4', 'Mishneh_Torah%2C_The_Chosen_Temple.1.4')] },
  { ids: w('atzim-ladder'), in: [M, R], as: 'no', why: 'These days began when the people came back from Bavel. They found no wood in the lishkah, and families gave of their own.', src: [S('Taanis 28a', 'Taanit.28a')] },
  { ids: w('chanukah-night chanukah-jug story-oil'), in: [M, R], as: 'no', why: 'The neis of Chanukah was in the time of Bayis Sheini.', src: [S('Rambam, Megillah VeChanukah 3:1', 'Mishneh_Torah%2C_Scroll_of_Esther_and_Hanukkah.3.1')] },
  { ids: w('purim-gifts purim-megillah'), in: [M, R], as: 'no', why: 'The story of Purim happened after Bayis Rishon was destroyed.', src: [S('Esther 2:5-6', 'Esther.2.5-6')] },
  { ids: w('story-doves story-nadav story-tehom story-shlomo story-stone story-hillel story-chana story-shmuel story-galus choni-bull hillels-tail shepherd-nazir ezras-goats stubborn-ox hidden-omer story-oil bar-kamtza'), in: all, as: 'no', why: 'This story happened once, at its own time. Its sources are inside the story.' },
];
const OPEN = { as: 'open', why: 'Nobody has looked yet how this was here. If you know a source, tell us.' };
const GAME = { as: 'game', why: 'A game is played in one building. This says nothing about what was done here.' };
// What the page calls each answer, and the mark in the table.
export const KINDS = {
  no: { mark: '–', name: 'Not in this building' }, have: { mark: '≈', name: 'Here in another way' }, soon: { mark: '…', name: 'Still to come' }, ask: { mark: '?', name: 'No source found yet' }, open: { mark: '?', name: 'Not looked up yet' }, game: { mark: '–', name: 'A game of one building' },
};
// `ids`: the missions of one activity, in whichever buildings it is. `game`: it is a game.
export function gap(ids, building, game) { const g = game ? GAME : GAPS.find(q => q.in.includes(building) && ids.some(id => q.ids.includes(id))) || OPEN; return { ...g, like: ids.map(id => LIKE[id]?.[building]).find(Boolean) || null }; }
