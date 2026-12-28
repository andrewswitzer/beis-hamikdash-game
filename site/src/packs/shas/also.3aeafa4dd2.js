// Where an activity stands in Shas when its own steps don't say it: the missions whose steps name only the Rambam or a pasuk, and the games, which keep their sources to themselves.
// { id: [[address on Sefaria, the step of the mission that it is about, if there is one], ...] }. What a step already names needs no line here. Every address was opened and read.
const m = (book, at, step) => [`Mishnah_${book}.${at}`, step], g = (book, at, step) => [`${book}.${at}`, step];
const incense = [m('Tamid', '5.4', 'kaf'), m('Tamid', '6.3', 'burn'), m('Yoma', '2.4')], flour = [m('Tamid', '3.1'), m('Tamid', '4.3'), m('Yoma', '2.3')], kemitzah = [m('Menachot', '1.2', 'kemitzah'), m('Menachot', '5.5', 'hagashah'), m('Menachot', '6.3', 'oil')], sanhedrin = [m('Sanhedrin', '11.2', 'court-come'), m('Middot', '5.4', 'court-come')];
export const ALSO = {
  // missions
  'court-visit-yisrael': sanhedrin, 'court-visit-kohen': sanhedrin,
  'gadol-ketores': incense, 'avodah-ketores': incense,
  'gadol-soles': flour, 'avodah-soles': flour, 'avodah-chavitin': [...flour, m('Menachot', '4.5')], 'gadol-chavitin': [m('Menachot', '4.5')],
  'gadol-wine': [...flour, m('Tamid', '7.3', 'pour')], 'avodah-wine': [...flour, m('Tamid', '7.3', 'pour')],
  'avodah-toFire': [m('Tamid', '5.2'), m('Tamid', '7.3', 'burn'), m('Yoma', '2.4')],
  'maamad-day': [m('Taanit', '4.2', 'stand'), m('Taanit', '4.3', 'read')],
  minchah: kemitzah, 'handful-of-flour': [...kemitzah, m('Menachot', '13.11')],
  metzora: [m('Negaim', '14.8', 'shechitah'), m('Negaim', '14.9', 'ear'), m('Negaim', '14.10', 'pour')],
  'rishon-rinse': [m('Tamid', '4.2', 'innards')],
  // the same avodos in the Mishkan. The mishnah tells how they were done in the Beis Hamikdash
  'mishkan-kohen-lamps': [m('Tamid', '3.9', 'five')], 'mishkan-gadol-lamps': [m('Tamid', '3.9', 'five')], 'mishkan-gadol-ketores': [m('Tamid', '6.3', 'burn')], 'mishkan-kohen-limbs': [m('Tamid', '7.3', 'burn')],
  'shlishi-cooks': [m('Zevachim', '5.7', 's3-cook')],
  // the morning goralos
  goral: [m('Yoma', '2.2'), m('Yoma', '2.3'), m('Yoma', '2.4'), m('Tamid', '1.2'), m('Tamid', '3.1'), m('Tamid', '5.2')],
  // games
  'ramp-race': [m('Yoma', '2.1'), m('Yoma', '2.2'), g('Yoma', '22a')],
  'magreifah-run': [m('Tamid', '5.6'), m('Tamid', '3.8')], 'magreifah-levi': [m('Tamid', '5.6'), m('Tamid', '3.8')],
  'race-up': [m('Pesachim', '8.3')],
  'before-the-gates': [m('Pesachim', '5.5'), m('Pesachim', '5.7'), g('Pesachim', '64b')],
  'bikkurim-line': [m('Bikkurim', '3.3'), m('Bikkurim', '3.4')],
  'carry-the-water': [m('Sukkah', '4.9'), m('Sukkah', '4.10')], 'water-on-feet': [m('Sukkah', '4.9'), g('Sukkah', '48b')],
  'eight-torches': [m('Sukkah', '5.4'), g('Sukkah', '53a')],
  ketores: [m('Yoma', '1.3'), g('Yoma', '49b'), g('Yoma', '52b')],
  'two-throws': [m('Tamid', '4.1'), m('Middot', '3.1')],
  'bow-together': [m('Tamid', '7.3')],
  'seal-rush': [m('Shekalim', '5.3'), m('Shekalim', '5.4')], 'lost-seal': [m('Shekalim', '5.4'), m('Shekalim', '5.5')],
  'thirteen-bows': [m('Shekalim', '6.1'), m('Shekalim', '6.3'), m('Middot', '2.3')],
  'shortcut-gang': [m('Berakhot', '9.5')],
  'which-flame': [m('Tamid', '3.9')],
  'one-jug': [g('Shabbat', '21b')],
  'found-animal': [m('Shekalim', '7.4')],
  worms: [m('Middot', '2.5')],
  'whole-stones': [m('Middot', '3.4')],
  'beis-garmu': [m('Yoma', '3.11'), g('Yoma', '38a'), m('Menachot', '11.4')],
  'open-before-dawn': [m('Tamid', '1.4'), m('Tamid', '3.6'), m('Tamid', '3.7'), m('Middot', '1.8'), m('Middot', '1.9'), g('Yoma', '37a')],
  ravens: [m('Middot', '4.6')],
  'build-the-fire': [m('Tamid', '2.3'), m('Tamid', '2.4')],
  'three-sickles': [m('Menachot', '10.3')],
  'straight-as-a-stick': [g('Yoma', '38a')],
  'moon-witness': [m('Rosh_Hashanah', '2.6'), g('Rosh_Hashanah', '22b')], 'false-fires': [m('Rosh_Hashanah', '2.2'), m('Rosh_Hashanah', '2.3'), m('Rosh_Hashanah', '2.4')],
  strongmen: [g('Pesachim', '57a')],
  'levi-shir': [m('Tamid', '7.4')], 'levi-gate': [m('Tamid', '3.8')],
  'maamad-days': [m('Taanit', '4.3')],
  'mishkan-trek': [m('Shabbat', '12.3')], 'mishkan-sight': [m('Zevachim', '14.6'), g('Zevachim', '118a')],
};
