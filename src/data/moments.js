// The same hour from more than one side: the missions that show one korban or one day, and when each step of theirs happens.
// A step has the moment at which it begins, or [begins, ends] when it goes on while the others work. The numbers only have to be in order inside one group.
// A step that isn't listed belongs to the moment of the step before it, and `null` means that from there nobody can change over.
// `lamb` is for missions that also come with another animal: the other side brings a lamb, so it fits only then. `korban` says that both sides work on one korban, so what happened to it is true on both.
// Ids are written without the "mishkan-" in front, as in flip.js.
const owner = { staff: 0, court: 1, semichah: 2, viduy: 2, shechitah: 3, stand: [3.2, 6], leave: 7, out: 8 };
const kohen = { kiyor: 0, meet: 1, check: 1.2, mizrak: 1.4, semichah: 2, shechitah: 3, kabbalah: 3.2, holachah: 3.4, zerikah: 3.6, zerikah2: 3.7, shirayim: 4, hang: 4.2, flay: 4.4, open: 4.6, emurim: 5, ramp: 5, salt: 5.2, haktarah: 5.4, jug: 5.6, nesachim: 5.8 };
// The morning tamid. In Bayis Rishon the same missions have "rishon-" in front.
const tamid = { 'avodah-shechitah': { kiyor: 2, drink: 2.4, shechitah: 3 }, 'avodah-dam': { kiyor: 3.1, catch: 3.2, ne: 3.4, rest: 3.8 }, 'avodah-ketores': { kiyor: 4.8, enter: 5, bow: 5.2 }, 'avodah-toFire': { kiyor: 5.3, take: 5.4 }, 'avodah-wine': { kiyor: 5.9, take: 6 } };
// Yom Kippur. In Bayis Rishon the same missions have "rishon-" in front.
const yk = {
    'yk-yisrael': { room: 0, see1: 1, bow1: 1, see2: [2, 2.1], bow2: [2.1, 2.9], in: [3, 3.9], long: [3, 3.9], see3: [4, 5.9], see4: 7, bow3: [7, 8.8], nashim: 9, read: 10, sefer: 10.2, home: [11, 13] },
    'yk-bull': { wash1: 0, viduy1: 1, lots: 2, wool: 2.1, viduy2: 2.4, dam: 2.6, coals: 3, daven: 3.8, leave: 4 }, 'yk-blood': { take: 5, pour: 5.8 }, 'yk-goat': { viduy3: 7, send: 8, wait: 8.8, nashim: 9, sefer: 9.8, read: 10 }, 'yk-end': { gold1: 11, nashim: 12.8, home: 13 },
    'yk-lead': { take: 8, gate: 8.1, push: 8.2, wool: 8.7, signal: 8.8, dark: [9, 12] } };
// A shelamim is not finished when it is on the fire: its owner is called for the tenufah, and afterward he gets his meat.
const guest = { gate: 0, staff: 0, court: 1, semichah: 2, praise: 2, shechitah: 3, wait: [3.2, 4.8], tenufah: 5, stand: [5.2, 5.9], part: 7, leave: 8, out: 9 }, host = { ...kohen, emurim: 4.8, tenufah: 5, measure: 5.6, minchah: 5.7, share: 6, give: 7 }, thankful = { ...guest, bread: 1.5, loaves: 4.9 }, giver = { staff: 0, court: 1, measure: 1.5, oil: 2, vessel: 2.5, handover: 3, watch: [3.2, 5.9], eaten: 6, leave: 7, out: 8 };
// The owner of a chatas waits outside until its meat is with the kohanim.
const sorry = { staff: 0, court: 1, purpose: 1, heart: 1.9, semichah: 2, viduy: 2, shechitah: 3, stand: [3.2, 5.9], told: 6, leave: 7, out: 8 };
// Before an asham he pays back what he took, down below.
const payer = { pay: 0, forgive: 0, peace: 0, gate: 0, ...sorry };
export const MOMENTS = [
  { id: 'olah', korban: true, lamb: true, missions: { olah: owner, 'rishon-olah': owner, 'mishkan-yisrael-olah': { gate: 0, ...owner }, 'shlishi-yisrael-olah': { gate: 0, ...owner }, 'korban-olah': kohen, 'mishkan-kohen-olah': kohen } },
  { id: 'shelamim', korban: true, lamb: true, missions: { 'yisrael-shelamim': guest, 'rishon-yisrael-shelamim': guest, 'mishkan-yisrael-shelamim': guest, 'shlishi-yisrael-shelamim': guest, 'korban-shelamim': host, 'mishkan-kohen-shelamim': host } },
  { id: 'todah', korban: true, lamb: true, missions: { 'yisrael-todah': thankful, 'rishon-yisrael-todah': thankful, 'mishkan-yisrael-todah': thankful, 'shlishi-yisrael-todah': thankful, 'korban-todah': host, 'mishkan-kohen-todah': host } },
  // Only a minchah of flour. The four other kinds are baked or fried, or are for an aveirah, and have only the Kohen's side.
  { id: 'minchah', korban: true, flour: true, missions: { 'yisrael-minchah': giver, minchah: { kiyor: 0, meet: 1.4, take: 1.6, oil: 2, vessel: 2.5, hagashah: 3.2, kemitzah: 3.4, kli: 3.6, carry: 4, salt: 5, burn: 5.2, eat: 6 } } },
  { id: 'chatas', korban: true, lamb: true, beast: 'ewe', missions: { 'yisrael-chatas': sorry, 'rishon-yisrael-chatas': sorry, 'mishkan-yisrael-chatas': { gate: 0, ...sorry }, 'shlishi-yisrael-chatas': { gate: 0, ...sorry }, 'korban-chatas': { ...kohen, share: 6 }, 'mishkan-kohen-chatas': { ...kohen, share: 6 } } },
  { id: 'asham', korban: true, lamb: true, beast: 'ram', missions: { 'yisrael-asham': payer, 'rishon-yisrael-asham': payer, 'mishkan-yisrael-asham': payer, 'shlishi-yisrael-asham': payer, 'korban-asham': { ...kohen, share: 6 }, 'mishkan-kohen-asham': { ...kohen, share: 6 } } },
  { id: 'pesach', korban: true, missions: {
    'pesach-bring': { chametz: 0, group: 0, in: 1, blow: 1.2, place: 2, shecht: 3, row: [3.2, 3.9], sticks: [4, 4.9], give: 5, out: 7, roast: 8 },
    'pesach-kohen': { kiyor: 0, meet: 2, stand: 3, catch: 3.2, hand: 3.4, pour: 3.6, hang: 4, flay: 4.2, open: 4.4, emurim: 5, burn: 5.2, back: 6 },
    'pesach-row': { kiyor: 0, one: 3.2, two: 3.4, three: 3.5, pour: 3.6, tray: 5, burn: 5.2, flood: null } } },
  { id: 'yoshiyahu', korban: true, missions: {
    'yoshi-bring': { family: 0, gift: 0, ready: 0, in: 1, song: 1.2, place: 2, count: 2, shecht: 3, bowls: [3.2, 3.9], flay: [4, 4.9], mine: 5, out: 7, roast: 8 },
    'yoshi-kohen': { kiyor: 0, meet: 2, stand: 3, catch: 3.2, pour: 3.6, bowl: 3.7, second: 3.8, flay: 4, emurim: 5, young: 5.1, burn: 5.2, own: 6 },
    'yoshi-levi': { order: 0, ready: 0, in: 1, meet: 2, shecht: 3, hold: 3.7, still: 3.8, flay: 4, give: 5, family: 5.1, out: 7, roast: 8, pot: 8.2, run: 8.4, own: 9, song: 9.2 } } },
  { id: 'yk', missions: yk }, { id: 'rishon-yk', missions: Object.fromEntries(Object.entries(yk).filter(([id]) => id !== 'yk-lead').map(([id, t]) => [`rishon-${id}`, t])) },
  // Before he goes into the Azarah it is a story of its own, and the Levi's story is on another day of the week.
  { id: 'rosh', missions: { 'rosh-hear': { boy: null, court: 1, hear: 2, late: 3 }, 'rosh-shofar': { horn: 1, blow: 2 } } },
  { id: 'simcha', missions: {
    'sukkos-simcha': { up: [0, 1], lamps: [2, 3.8], light: 4, eight: 4.2, steps: 5, band: 5.2, sleep: 6, east: 8, west: 9 },
    'sukkos-lights': { wicks: 0, climb: 2, kindle: 3, down: 3.8, nikanor: [4, 7], one: 7.2, two: 7.4, three: 7.6, east: 8, west: 9 },
    'sukkos-steps': { pick: 0, step: 2, play: 4, dance: 4.2, loud: 5, again: [5.2, 6.9], path: 7.2, end: [8, 9] } } },
  { id: 'water', missions: { 'sukkos-lulav': { friend: 0, court: 1, next: 2, water: 3, out: 4 }, 'sukkos-water': { fill: 0, toot: 1, ramp: 2, raise: 3 } } },
  { id: 'rishon-water', missions: { 'rishon-sukkos-lulav': { friend: 0, court: 1, next: 2, water: 3, out: 4 }, 'rishon-sukkos-water': { fill: 0, toot: 1, ramp: 2, pour: 3 } } },
  { id: 'tamid', missions: {
    'maamad-day': { rosh: 0, call: 1, stand: 2, mind: 3, tamid: [3.2, 6.5], read: 8, neilah: 9 },
    'levi-singer': { call: 1, kinor: 1.2, gate: 1.6, crash: 5, duchan: 5.4, signal: 6, shir: 6.5, leave: 7 },
    'rishon-shir': { in: 1, duchan: 5, olah: [5.4, 5.9], shir: 6.5, leave: 7 },
    ...tamid, ...Object.fromEntries(Object.entries(tamid).map(([id, t]) => [`rishon-${id}`, t])) } },
  // Shabbos in Bayis Rishon: the shir of the tamid, the musaf, and the levonah of the lechem hapanim between the limbs of the musaf and its wine.
  { id: 'shabbos', missions: {
    'rishon-shabbos-shir': { in: 0, duchan: .5, olah: .8, shir: 1, which: 2, musaf: 6, bow: 6.5, next: 7 },
    'rishon-shabbos-musaf': { kiyor: 2, catch: 2.2, limbs: 3, burn: 4, jug: 5.5, wine: 6 },
    'rishon-shabbos-lechem': { bless: 2, kiyor: 2.5, change: 3, bow: 3.5, bazach: 4.5, burn: 5, share: 7 } } },
];
