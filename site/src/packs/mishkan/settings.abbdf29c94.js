// The Mishkan's own settings. Ids begin with the pack's id. `view` is where the camera goes to show the change.
export const settings = [
  { id: 'mishkan-place', first: true, name: 'Where the Mishkan stands', source: 'mishkan-shiloh', options: [
    { id: 'midbar', name: 'In the midbar', who: 'Thirty-nine years, from the second year after leaving Mitzrayim (Zevachim 118b)', effect: 'Planks and curtains, with the camp around it and the cloud above' },
    { id: 'gilgal', name: 'In Gilgal', who: 'Rambam, Beis HaBechirah 1:2, and Mishnah Zevachim 14:5. Fourteen years, while the land was conquered and divided', effect: 'The same Mishkan, on the plain east of Yericho, with the twelve stones from the Yarden nearby' },
    { id: 'shiloh', name: 'In Shiloh', who: 'Mishnah Zevachim 14:6, and Rambam, Beis HaBechirah 1:2. It stood there 369 years', effect: 'Walls of stone below and the curtains spread above, in the hills of Efraim' },
    { id: 'nov', name: 'In Nov', who: 'Rambam, Beis HaBechirah 1:2, and Mishnah Zevachim 14:7. Nov and Givon together were 57 years', effect: 'The Mishkan in the city of the kohanim. The aron is not in it' },
    { id: 'givon', name: 'In Givon', who: 'Divrei Hayamim II 1:3-5, and Mishnah Zevachim 14:7', effect: 'The Ohel Moed that Moshe made and the Mizbeach of copper, at the great bamah. The aron is not in it' } ],
    view: { pos: [30, 26, 70], look: [-62, 5, 25] } },
  { id: 'mishkan-court', name: 'Hangings and the Mizbeach', source: 'mishkan-altar', options: [
    { id: 'yosei', name: 'Hangings 15 high, Mizbeach 10 high', who: 'Rabbi Yosei, Zevachim 59b-60a. Rambam rules that the Mizbeach was 10 high', effect: 'The Mizbeach is 5 by 5, and the hangings hide the courtyard' },
    { id: 'yehuda', name: 'Hangings 5 high, Mizbeach 3 high', who: 'Rabbi Yehuda, Zevachim 59b-60a', effect: 'The Mizbeach is 10 by 10, and the kohen on it is seen from outside' } ],
    view: { pos: [38, 22, 66], look: [-30, 6, 25] } },
  { id: 'mishkan-planks', name: 'Thickness of the planks', source: 'mishkan-planks', options: [
    { id: 'nechemya', name: 'An amah thick all the way up', who: 'Rabbi Nechemya, Shabbos 98b', effect: 'The goat-hair curtains stop an amah above the ground' },
    { id: 'yehuda', name: 'Narrowing to a fingerbreadth', who: 'Rabbi Yehuda, Shabbos 98b', effect: 'The walls lean in, and the goat-hair curtains reach the ground' } ],
    view: { pos: [-96, 8, 5], look: [-70, 4, 22] } },
  { id: 'mishkan-covers', name: 'Covers of skin on the roof', source: 'mishkan-covers', options: [
    { id: 'two', name: 'Two covers', who: 'Rashi on Shemos 26:14, in the name of Rabbi Nechemya. In our text of Shabbos 28a the names are the other way', effect: 'Rams\' skins dyed red, and tachash skins over them' },
    { id: 'half', name: 'One cover, half of each', who: 'Rashi on Shemos 26:14, in the name of Rabbi Yehuda. In our text of Shabbos 28a the names are the other way, and the one cover is of many colors', effect: 'Half is rams\' skins and half is tachash' } ],
    view: { pos: [-36, 40, 58], look: [-66, 9, 25] } },
  { id: 'mishkan-view', name: 'The covers of the Ohel Moed', source: 'mishkan-planks', options: [
    { id: 'covered', name: 'In place', who: 'As it stood', effect: 'Curtains and skins cover the planks' },
    { id: 'frame', name: 'Taken off', who: 'Not a shita, only a way to see inside', effect: 'The planks, their bars and rings, and the vessels can be seen' } ],
    view: { pos: [-44, 30, 52], look: [-66, 4, 25] } },
];
export const defaults = { 'mishkan-place': 'midbar', 'mishkan-court': 'yosei', 'mishkan-planks': 'nechemya', 'mishkan-covers': 'two', 'mishkan-view': 'covered' };
// Plain data that the game turns into materials. `like` copies one of the usual materials first.
export const materials = {
  'mishkan-linen': { color: '#f3eee0', rough: .95, metal: 0 }, 'mishkan-goat': { color: '#6a5139', rough: 1, metal: 0 }, 'mishkan-ram': { color: '#8c2b20', rough: .85, metal: 0 },
  'mishkan-tachash': { color: '#5f6f86', rough: .7, metal: 0 }, 'mishkan-wood': { like: 'cedar', color: '#d8b78c', rough: .8 }, 'mishkan-earth': { like: 'plaster', color: '#cdb083', rough: 1 },
  'mishkan-stone': { color: '#cfc3a8', rough: .95, metal: 0 }, 'mishkan-sand': { color: '#dcc494', rough: 1, metal: 0 }, 'mishkan-net': { like: 'lattice', color: '#c57a3a', rough: .5, metal: .8 },
};
