// Where an activity stands in Tanach when its own steps don't say it: the missions whose steps name the Mishnah or the Rambam, and the games, which keep their sources to themselves.
// { id: [[address on Sefaria, the step of the mission that it is about, if there is one], ...] }. A pasuk is here because it commands or tells what is done in the activity, or because Chazal learn it from there. Every address was compared with the Hebrew text.
const of = book => (at, step) => [`${book}.${at}`, step];
const br = of('Genesis'), sh = of('Exodus'), vy = of('Leviticus'), bm = of('Numbers'), dv = of('Deuteronomy'), m1 = of('I_Kings'), yn = of('Jonah'), yl = of('Joel'), ys = of('Isaiah'), th = of('Psalms'), es = of('Esther'), nc = of('Nehemiah'), d1 = of('I_Chronicles'), d2 = of('II_Chronicles');
const nesachim = bm('15.3-12', 'nesachim'), salt = vy('2.13', 'salt'), breast = vy('7.28-34', 'tenufah');
// It is a machlokes whether a Yisrael brought nesachim with his own korban in the desert (Kiddushin 37b), and the game leaves them out there.
const desert = list => list.filter(q => q !== nesachim);
const olah = [vy('1.3-13'), vy('1.4', 'semichah'), vy('1.5', 'shechitah'), vy('1.11', 'shechitah'), vy('1.6', 'flay'), salt, nesachim];
const shelamim = [vy('3.1-16'), vy('3.2', 'semichah'), vy('3.3-5', 'emurim'), vy('7.15-18', 'give'), breast, salt, nesachim];
const todah = [vy('7.11-15'), vy('7.15', 'give'), vy('3.1-16'), vy('3.2', 'semichah'), breast, salt, nesachim];
const chatas = [vy('4.27-35'), vy('4.29', 'semichah'), vy('4.30', 'corner1'), vy('4.31', 'emurim'), salt], chatasEaten = [...chatas, vy('6.17-23'), vy('6.19', 'share')];
const ashamDone = [vy('7.1-7'), vy('7.2', 'shechitah'), vy('7.3-5', 'emurim'), salt], asham = [vy('5.20-26'), ...ashamDone, vy('7.6-7', 'share')];
const tamid = [sh('29.38-42'), bm('28.1-8')], limbs = [...tamid, vy('1.8-9'), vy('1.12-13')], blood = [...tamid, vy('1.11', 'ne')];
const lamps = [sh('27.20-21'), sh('30.7', 'five'), vy('24.1-4'), bm('8.1-4')], incense = [sh('30.7-8', 'burn')], flour = [sh('29.40', 'burn'), bm('28.5', 'burn')], wine = [sh('29.40', 'pour'), bm('28.7', 'pour')], chavitin = [vy('6.12-16')];
const minchah = [vy('2.1-10'), vy('2.1', 'oil'), vy('2.2', 'kemitzah'), vy('2.8', 'hagashah'), salt, vy('6.7-11'), vy('6.9', 'eat')];
const court = [dv('17.8-11')], witness = [dv('19.15')], regel = [sh('34.23-24'), dv('16.16-17')], lechem = [sh('25.30'), vy('24.5-9')], moon = [sh('12.2'), vy('23.4')];
const metzora = ear => [vy('14.10-20'), vy('14.14', 'ear'), vy('14.17', ear)];
export const ALSO = {
  // korbanos of a Yisrael
  olah: [vy('1.3-13'), vy('1.4', 'semichah'), vy('1.11', 'shechitah'), bm('15.3-12', 'seal')],
  'korban-olah': olah, 'mishkan-kohen-olah': desert(olah), 'korban-shelamim': shelamim, 'mishkan-kohen-shelamim': desert(shelamim), 'korban-todah': todah, 'mishkan-kohen-todah': desert(todah),
  'korban-chatas': chatasEaten, 'mishkan-kohen-chatas': chatasEaten, 'own-chatas': chatas, 'korban-asham': asham, 'mishkan-kohen-asham': asham, 'asham-taluy': [vy('5.17-19'), ...ashamDone, vy('7.6', 'eat')],
  'bird-olah': [vy('1.14-17')], 'bird-pair': [vy('5.7-10'), vy('1.14-17')], 'story-doves': [vy('1.14-17')],
  minchah, 'handful-of-flour': minchah, 'seudah-kohen': [vy('7.34'), vy('10.14')],
  metzora: [...metzora('oil'), vy('14.12', 'wave'), vy('14.16', 'seven'), vy('14.18', 'head')], 'rooms-eighth': metzora('oil'),
  'shepherd-nazir': [bm('6.9-12'), bm('6.9', 'shave'), bm('6.10-11', 'melikah'), bm('6.12', 'check')], 'rooms-nazir': [bm('6.13-20'), bm('6.18', 'under'), bm('6.19-20', 'wave')],
  // the day in the Beis Hamikdash
  'avodah-deshen': [vy('6.3', 'scoop'), vy('6.5', 'logs')], 'ramp-race': [vy('6.3')], 'build-the-fire': [vy('1.7'), vy('6.5-6')],
  'avodah-shechitah': [...tamid, vy('1.11', 'shechitah')], 'avodah-dam': blood, 'gadol-dam': blood,
  'avodah-head': limbs, 'avodah-arms': limbs, 'avodah-tail': limbs, 'avodah-chest': limbs, 'avodah-sides': limbs, 'avodah-innards': limbs, 'avodah-toFire': [...tamid, vy('1.9', 'burn'), vy('1.13', 'burn')],
  'avodah-menorah': lamps, 'gadol-menorah': lamps, 'which-flame': lamps.map(([a]) => [a]), 'mishkan-kohen-lamps': [bm('8.1-4')], 'mishkan-gadol-lamps': [bm('8.1-4')],
  'avodah-ketores': incense, 'gadol-ketores': incense, 'rooms-avtinas': [sh('30.34-38', 'grind')],
  'avodah-soles': flour, 'gadol-soles': flour, 'avodah-wine': wine, 'gadol-wine': wine, 'avodah-chavitin': chavitin, 'gadol-chavitin': chavitin,
  'gadol-morning': [sh('28.2-39', 'dress'), ...tamid, vy('6.12-16', 'breads'), bm('6.22-27', 'bracha')],
  'maamad-day': [br('1.1-31', 'read'), br('2.1-3', 'read'), bm('28.2')], 'maamad-days': [br('1.1-31'), br('2.1-3')],
  'levi-singer': [d1('23.30'), th('24', 'shir'), th('48', 'shir'), th('81', 'shir'), th('82', 'shir'), th('93', 'shir'), th('94', 'shir')], 'rishon-shir': [th('24', 'shir'), th('81', 'shir')], 'levi-shir': [d1('23.30')],
  'levi-gates': [d1('9.27', 'open')], 'levi-closing': [d1('9.17-27')], 'levi-watch': [d1('9.27'), d1('26.12-18')], 'levi-gate': [d1('9.27')],
  // rooms and what is prepared in them
  'rooms-telaim': [bm('28.2-4'), vy('22.17-25', 'first')], 'rooms-lechem': lechem, 'beis-garmu': lechem, 'rooms-etzim': [vy('1.7')], 'atzim-ladder': [nc('10.35')],
  'rooms-pinchas': [sh('28.40-43', 'dress')], 'rooms-parvah': [vy('7.8')], strongmen: [vy('7.8')], 'rooms-water': [vy('1.9', 'stomach')], 'rooms-salt': [vy('2.13')], 'whole-stones': [sh('20.22'), dv('27.5-6')],
  'two-throws': [vy('1.5'), vy('1.11')], 'bow-together': [d2('29.28-30')], 'shortcut-gang': [vy('19.30')],
  // Shabbos and Yom Tov
  'shabbos-lechem': lechem, 'shabbos-musaf': [bm('28.9-10')], 'chodesh-musaf': [bm('28.11-15')], 'chodesh-witness': moon, 'moon-witness': moon, 'false-fires': moon,
  'pesach-bring': [sh('12.1-11'), sh('12.6', 'shecht'), sh('12.8-9', 'roast'), sh('12.15', 'chametz'), sh('12.26-27', 'son'), sh('12.43-49'), sh('12.46', 'bone'), dv('16.1-7'), th('113', 'hallel'), th('114', 'hallel'), th('115', 'hallel'), th('116', 'hallel'), th('117', 'hallel'), th('118', 'hallel')],
  'pesach-kohen': [sh('12.6'), dv('16.1-7'), d2('35.11', 'pour')], 'pesach-row': [d2('30.16'), d2('35.11')], 'before-the-gates': [sh('12.6'), dv('16.1-7')], 'race-up': [sh('12.3-4')],
  'hidden-omer': [vy('23.9-14'), vy('23.10', 'harvest'), vy('23.11', 'wave'), vy('23.14', 'market')], 'three-sickles': [vy('23.10'), dv('16.9')],
  'shavuos-bake': [vy('23.15-17'), vy('23.17', 'bake')], 'shavuos-wave': [vy('23.18-20'), vy('23.20', 'wave')], 'shavuos-bikkurim': [sh('23.19'), dv('26.1-11'), dv('26.2', 'pack'), dv('26.5-10', 'read'), dv('26.10', 'bow')], 'bikkurim-line': [sh('23.19'), dv('26.1-11')],
  'rosh-shofar': [bm('29.1'), th('98.6', 'blow')], 'rosh-hear': [vy('23.23-25'), bm('29.1')],
  'yk-week': [vy('8.34')], 'yk-night': [vy('16.4', 'tevilah'), ['Job.1', 'book']],
  'yk-bull': [vy('16.3-13'), vy('16.4', 'wash1'), vy('16.6', 'viduy1'), vy('16.7-8', 'lots'), vy('16.11', 'viduy2'), vy('16.12', 'coals'), vy('16.13', 'smoke')],
  'yk-blood': [vy('16.14-19'), vy('16.14', 'in1'), vy('16.15', 'goat'), vy('16.16', 'veil1'), vy('16.18', 'corners'), vy('16.19', 'top')],
  'yk-goat': [vy('16.20-22'), vy('16.21', 'viduy3'), bm('29.7-11', 'read')], 'yk-end': [vy('16.23-28'), vy('16.23', 'fetch'), vy('16.24', 'musaf'), vy('16.25', 'burn'), bm('29.7-11', 'musaf')], 'yk-lead': [vy('16.21-22'), vy('16.26')], 'yk-yisrael': [vy('16.29-34')], ketores: [vy('16.12-13')],
  'sukkos-lulav': [vy('23.40', 'take'), th('118.25')], 'sukkos-aravos': [vy('23.40'), th('118.25')], 'sukkos-water': [ys('12.3', 'fill')], 'carry-the-water': [ys('12.3')], 'sukkos-simcha': [vy('23.40'), dv('16.13-15')], 'sukkos-lights': [vy('23.40')],
  'sukkos-steps': Array.from({ length: 15 }, (_, i) => th(String(120 + i), 'step')), 'story-tehom': Array.from({ length: 15 }, (_, i) => th(String(120 + i), 'songs')),
  'purim-megillah': [es('9.20-32'), es('9.7-10', 'breath')], 'purim-gifts': [es('9.22')], 'taanis-rain': [bm('10.9', 'blow'), yl('2.15-17'), yn('3.5-10')],
  'regel-galil': regel, 'regel-valley': regel, 'regel-river': regel, 'regel-desert': regel, 'regel-vines': regel, 'regel-city': [...regel, th('122.2-3')],
  // the Sanhedrin and the city
  'court-visit-yisrael': court, 'court-visit-kohen': court, 'story-wheat': [vy('19.9'), dv('17.8-11')], 'story-fit': [vy('21.16-23', 'fit')], 'story-loan': [vy('5.1', 'warn'), ...witness], 'story-lamb': [sh('22.3'), ...witness], 'story-fig': [dv('13.15'), ...witness],
  'city-lost': [dv('22.1-3')], 'city-lost-levi': [dv('22.1-3')], 'bar-kamtza': [vy('22.17-25', 'lip')],
  // the Mishkan, and Bayis Rishon
  'mishkan-journey': [bm('3.21-37'), bm('4.1-33')], 'mishkan-cover': [bm('4.5-14')], 'mishkan-trek': [sh('40.17-33'), bm('4.1-33'), bm('9.15-23'), bm('10.11-28')], 'mishkan-sight': [dv('12.8-9'), ['Joshua.18.1']], 'mishkan-bamah': [dv('12.8-9'), m1('3.4'), d2('1.3')],
  uziyahu: [d2('26.16-21')], 'gadol-urim': [sh('28.30'), bm('27.21')],
};
// Pesukim that a step brings for something else: how much an omer is.
export const NOT = { 'seudah-todah': ['Exodus.16.16'] };
