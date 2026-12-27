# Going up for the regel

A journey in eight missions: home, five days on the road, Shabbos at the well, and the arrival in Yerushalayim. The road missions are in a building of their own, `road`, that is marked `aside`, so it isn't offered on the first screen. The button is "Go up for the regel".

## Files
- `trip.js`: the state of one journey (home, regel, days left, water, food, spirits, animals, load). It travels in the options of the missions (`{ trip }`).
- `days.js`: every day as data: roads, fields, houses, people, and what can be done there. `land.js` makes the ground and everything on it from that.
- `stage.js`: what happens while he walks: meetings, water, dusk and night, the panel. `party.js`: the family and the animals. `scenes.js`: what he does with his hands. `city.js`: Yerushalayim from afar. `arrival.js`: into the city.
- Test: `node tools/tests/regel.mjs play '{"from":"peras"}'`. Its first lines say what else it can do.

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

## Guesses
- The land, the roads, the villages, the names of people, and how long each day is. No source gives the way a family walked. From the north one sees Yerushalayim from a hill; which hill, and what one sees from it, is a guess.
- One day can be lost on the way to the well and one after it. The second time people come with torches and bring the family in, so that nobody is ever on the road on Shabbos or on Yom Tov, and nobody comes late for the regel.
- From the Galil they leave on a Tuesday, eight days before the regel, and from Nehar Peras on a Sunday, seventeen days before. Everybody is at the well on Friday before midday (Shabbos 30:11), and the caravan along the river rests on Shabbos.
- The family from Nehar Peras was sprinkled on the third and the seventh day (Tumas Mes 11). The strip of land between the Galil and Yehudah is left open, as Tosafos leaves it (Chagigah 25a).
- Gadya, the neighbor, comes from somewhere else, as in Yerushalmi Peah 3:7.
- The mother (Shifra) and the daughter (Rivka) walk along. With `WOMEN.shown = false` in party.js they are hidden, and the text says that they went ahead with her sister's family.
