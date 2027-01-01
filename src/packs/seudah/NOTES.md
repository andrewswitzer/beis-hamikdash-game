# The meals of the korbanos

Five optional missions, in the group "The meals". They work from the list of things to do. `after` names the korbanos that a meal follows, so that another pack can offer it when one of them is finished.

| id | building | role | what |
|---|---|---|---|
| seudah-todah | sheini | Yisrael | invites people from the street to his todah, and it is all eaten by midnight |
| seudah-shelamim | sheini | Yisrael | his family and a Levi eat shelamim, on both days |
| seudah-kohen | sheini | Kohen | the chest and thigh in the family of a kohen |
| seudah-azarah | sheini, rishon, shlishi | Kohen | the kohanim of the beis av eat a chatas |
| seudah-mishkan | mishkan | Kohen | the same, in the courtyard of the Mishkan |

`table.js` has the courtyard (the guests' courtyard of the city), the seats, who follows the player, and the food that gets less. `things.js` has the breads, pots and scenes. `sheini.js` and `azarah.js` have the missions.

## Rules
- No jokes about the korban or eating it, only about people. Every funny line has its row in `src/tone/lines.js`.
- The scene for speaking (`seudah-talk`) has no handshake, because it is also used with women and with a man who is tamei.
- Hashem's Name isn't said in the brocha on eating. The text only says that it is made.
- Men guests and women guests sit apart. The family sits together.

## From sources
Who eats, where and until when: Rambam, Ma'aseh Hakorbanos 9 to 11. The reason for much bread and little time: Netziv, Haamek Davar, Vayikra 7:13. Flour: twenty esronos for forty breads (9:17-18). Two go to the kohanim (one chametz bread and three matzos), so eighteen are left. An omer is what one person eats in a day (Shemos 16:16, Eruvin 83b).

A kohen with a mum may not go between the Ulam and the Mizbeach (Kelim 1:9), so the pot stands in the south-east of the Azarah.

## Guesses
- GUESS: who comes along the street, what they say, and what happened to the player. The four stories are the four who have to thank (Berachos 54b).
- GUESS: that the family of a kohen stays in Yerushalayim while his group is on duty.
- GUESS: the pot on an open fire in the Azarah, and its place. Yechezkel 46:20 has kitchens for the kohanim in Bayis Shlishi, and 42:13 rooms in which they eat. The kohanim could also eat in rooms that open into the Azarah (Rambam, Beis Habechirah 6:8).
- GUESS: the kohanim eat in bigdei kehunah, without the avnet, which is only worn for the avodah (Rambam, Klei Hamikdash 8:11-12).
- RAV: what the Rambam writes about Yom Tov (Chagigah 2:14), to gladden the poor and the Levi, is brought at an ordinary day as something to learn from, not as an obligation.
- Not done: meals of a family in the Mishkan's camp, in Bayis Rishon and in Bayis Shlishi. There are no houses there yet.
- GUESS: "enough for eighteen people" is our own reckoning from the flour and the omer. No source says it of the todah.
- RAV: sitting in the Azarah to eat kodashim. The Rambam (Beis Habechirah 7:6) forbids sitting without speaking of eating; Tosafos (Yoma 25a) have answers that allow it. The game stands, says both, and doesn't count sitting as a mistake.
- The brocha on eating the korban is from Tosefta Berachos 5:23. The Rambam doesn't bring it for ordinary shelamim.
- `seudah-kohen` speaks of shelamim, with two days. It isn't offered after a todah, of which the kohanim eat only until midnight.

## The food (from Google's Antigravity, checked)
`src/packs/scenery/food.js` makes the breads, a roast leg, ribs, a portion, the pots, cups, a jug and olives; `made.js` keeps one of each and hands out copies. Platters have three stages (`'full'`, `'half'`, `'nearly'`), and `fill(n)` in table.js shows the one that fits. The shape of the breads isn't given in the sources, only how they are made. No milk or fish beside the meat.
