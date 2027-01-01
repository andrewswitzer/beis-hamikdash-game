# Going up for the regel

A journey in missions: home, the days on the road, and the arrival. It leads to each of the four buildings, for a Yisrael, a Levi or a Kohen. The road missions are in buildings of their own (`road`, `road-mishkan`, `road-rishon`, `road-shlishi`), each marked `aside`, so that they aren't offered on the first screen and going home leads back to the right building. The button is "Go up for the regel".

- Bayis Sheini: from the Galil or from Nehar Peras, with Shabbos at the well.
- Shiloh: home, the Galil, the valley, the vineyards, and the turn after Levonah.
- Bayis Rishon, in the days of Yeravam: home, the Galil, the valley, the guards, and the last hills.
- Bayis Shlishi: home, the Galil, the valley, and the land of the shevatim. In the clothes of today.

## Files
- `trip.js`: the state of one journey (home, regel, days left, water, food, spirits, animals, load). It travels in the options of the missions (`{ trip }`).
- `days.js`: every day as data: roads, fields, houses, people, and what can be done there. `land.js` makes the ground and everything on it from that.
- `stage.js`: what happens while he walks: meetings, water, dusk and night, the panel. `party.js`: the family and the animals. `scenes.js`: what he does with his hands. `city.js`: Yerushalayim from afar. `arrival.js`: into the city.
- Test: `node tools/tests/regel.mjs play '{"from":"peras"}'`. Its first lines say what else it can do.

- `ways.js`: the days that belong to one of the four, and `dayFor`, which puts a day together. `words.js`: the lines of days.js that sound different on another way (a place of another name, something that hasn't happened yet). `roles.js`: what only a Levi or a Kohen meets.
- `node tools/tests/regel.mjs words` finds a line of words.js that is no longer in days.js. When a line there changes, its other forms have to change too.

## The harder ways (hard.js)

`trip.level`: 1 easy (the journey as it always was), 2 hard, 3 very hard. The player is asked before setting out. stage.js calls `S.more` wherever a harder way is different, and everything for it is in `hard.js`.

- **Choosing the animals:** he looks at each part and decides himself. Which two have a mum depends on the journey's seed, and some of the others have something that only looks like one. Whoever takes one with a mum hears of it in the evening. Rambam, Bias Hamikdash 7:2, 7:5, 7:7, 7:9, 7:10; and that this list counts for an animal: Issurei Mizbeach 2:1.
- **Loading the donkey:** everything hangs left or right. If one side is more than one heavier, the load slips on the road.
- **Drawing water:** hold the button to pull, and stay in the green. What spills is missing in the skins.
- **An animal runs off** once a day. It runs again from whoever runs, and it lets itself be taken by whoever walks. On level 2 a child notices it, and on level 3 nobody does before the evening.
- **Something lies on the road** once a day: does it have to be called out, or does it belong to the finder? Mishnah Bava Metzia 2:1–2; Rambam, Gezeilah Va'aveidah 11:1, 15:8, 15:9, 15:11, 16:2–3. On the regel he calls it out, and says only what it is: 13:2, 13:8. Everything lies there plainly lost, because what looks put down on purpose may not be touched (15:1–2).
- **Tefillas haderech** isn't said before he is on the way (Berachos 30a). That this begins at the edge of the town is how later poskim read it, and it wasn't looked up here. The Rambam doesn't bring this tefillah in the Gemara's words; he has one on leaving a walled city (Berachos 10:25). Nobody reminds him of it before the evening.
- The answers stand in another order, nothing is marked in red, the evening doesn't say that the animals eat first, and asking the family takes a quarter of an hour (on level 3 they can't be asked). Water runs out faster.
- Nobody loses here either: whatever goes wrong costs points, time or an animal.
- While he watches ("Watch it done"), none of this happens.
- Guesses: that the other olei regel look at his animals, and who the owners of the lost things are.
- Tests: `regel.mjs play '{"level":2}'`, with BAD=1, CROOKED=1, LOSE=1 or SPILL=1 to get things wrong.

## Hooks in the core
- `aside: 'sheini'` on a building: it stays out of the choices, and its missions are listed under that building.
- `w.offer = () => ({ verb, fn })`: something to do where the player stands, outside the steps. E and the button on a phone do it.
- `find: true` on a step: no arrows, unless the game plays it by itself.

## Sources
- Korbanos of the regel, and who is exempt: Rambam, Chagigah 1–2. One comes with an animal or with money, not with goods to sell: Chagigah 1:3. A child who can hold his father's hand: 2:3. Those who are alone at the table: 2:14. Latecomers bring on the other days: 1:4.
- Animals are brought as chullin and made holy in the Azarah: Pesachim 66b, told of Hillel himself. Making them holy at home is allowed too. No mum: Devarim 17:1; Rambam, Issurei Mizbeach 1:1.
- Fifteen days to Nehar Peras: Taanis 1:3. Setting out and arriving by daylight: Taanis 10b.
- Nobody will covet your land: Shemos 34:24. The neighbor who saw them at home the whole time: Yerushalmi Peah 3:7.
- Tefillas haderech, in the plural: Berachos 29b–30a. Only its request is heard, without any Name.
- Animals eat first: Berachos 40a. A donkey under its load, and somebody one hates: Rambam, Rotzeach 13; Bava Metzia 32. An owner who only sits there: 32a, 32b; Rotzeach 13:8. Walking on then costs no points.
- Lost among vineyards, one of the conditions of Yehoshua: Bava Kamma 81b. Short and long: Eruvin 53b. Why the hot springs aren't in Yerushalayim: Pesachim 8b. Oil of the Galil and the strip of the Kusim: Chagigah 25a.
- The boards around the well: Eruvin 2:1–4, 20b–21a; Rambam, Shabbos 17:27–33. Techum: Shabbos 27:1. The animal rests: Devarim 5:14.
- Elkana, who took people along and went by another road each year: Tanna Debei Eliyahu Rabbah 8.
- No rent in Yerushalayim, and the hides: Yoma 12a. Pure for the regel: Rambam, Tumas Ochlin 16:10. The craftsmen who greet those with bikkurim: Bikkurim 3:3. Smoke that no wind bends: Avos 5:5.

- Where Shiloh is: Shoftim 21:19. A house of stones with curtains over it, and shelamim eaten wherever one sees it: Zevachim 14:6; Megillah 1:11; Rambam, Beis Habechirah 1:2. Elkana and his other road each year: Shmuel I 1:3 with Rashi.
- "It is too much for you to go up", the Leviim who left their fields, and those who came from all the shevatim: Melachim I 12:26–28; Divrei Hayamim II 11:13–16. Guards on the roads, figs and a pestle: Taanis 28a.
- The land of the shevatim in strips, and the Kohanim around the Mikdash: Yechezkel 48:1–13, 23. In by one gate and out by the other: 46:9. The mountain: Yechezkel 40:2; Yeshayahu 2:2. No envy and no quarrel: Rambam, Melachim 12:5.
- A Levi separates terumas maaser: Bamidbar 18:26; Rambam, Terumos 3:12; before that it is tevel: Maachalos Asuros 10:19. Ezra, in his time, took maaser from the Leviim as a penalty (Maaser 1:4), so in Bayis Sheini he has another visitor: a singer and a gatekeeper don't do each other's work, Klei Hamikdash 3:10.
- A Kohen: terumah is not for guests, Vayikra 22:10; Terumos 6:1 (who eats it) and 6:5 (who doesn't). A field with a lost grave, marked with lime: Avel 3:1; Tumas Mes 8:9. On the regel all the mishmaros are equal: Klei Hamikdash 4:4–6. In Shiloh the game doesn't ask about it: Moshe had divided the Kohanim into eight mishmaros, and Shmuel and David made twenty-four (4:3), and we don't know how the eight served on the regel.

## Guesses
- Everything on the way to Bayis Shlishi, and the game says so at the beginning and at the end of it. Only the order of the shevatim, the mountain and the gates have a source. Real distances aren't shown.
- That people hid from Yeravam's guards with figs and a pestle. The Gemara tells it about a later time, and compares the guards to his. That a guard looked away is made up.
- How Shiloh, Bayis Rishon and Bayis Shlishi look from afar. The roads around Levonah.
- A Kohen who lives in the Galil: his wife is from there. The towns of the Kohanim were in the south (Yehoshua 21:4).
- On the three new ways they leave on a Sunday, five days before the regel (four to Bayis Shlishi), so there is no Shabbos on the way. One day can be lost.
- The land, the roads, the villages, the names of people, and how long each day is. No source gives the way a family walked. From the north one sees Yerushalayim from a hill; which hill, and what one sees from it, is a guess.
- To Bayis Sheini, one day can be lost on the way to the well and one after it. The second time people come with torches and bring the family in, so that nobody is ever on the road on Shabbos or on Yom Tov, and nobody comes late for the regel.
- From the Galil they leave on a Tuesday, eight days before the regel, and from Nehar Peras on a Sunday, seventeen days before. Everybody is at the well on Friday before midday (Shabbos 30:11), and the caravan along the river rests on Shabbos.
- The family from Nehar Peras was sprinkled on the third and the seventh day (Tumas Mes 11). The strip of land between the Galil and Yehudah is left open, as Tosafos leaves it (Chagigah 25a).
- Gadya, the neighbor, comes from somewhere else, as in Yerushalmi Peah 3:7.
- The mother (Shifra) and the daughter (Rivka) walk along. With `WOMEN.shown = false` in party.js they are hidden, and the text says that they went ahead with her sister's family.
