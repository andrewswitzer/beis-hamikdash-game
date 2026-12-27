# Being in the Kodesh Hakodashim with permission

Two activities and one offer. In Bayis Rishon a worker finishes the room before it is sanctified, and sees all of it (`dvir.js`). In Bayis Sheini a kohen is let down in a box to mend a wall, and sees only the wall (`loft.js`, with the small game "In the box"). Whoever is about to go in where he may not is told about both (`builders-ways` in `index.js`, shown by `src/packs/court/law.js`).

## The reasons
- Bayis Rishon: Shmuel, "they build first and sanctify afterward" (Meilah 14a; Rambam, Me'ilah 8:4). The Rambam writes that Shlomo sanctified the Azarah and Yerushalayim (Beis HaBechirah 6:11-16), and that everybody is obliged to help build (1:12).
- Bayis Sheini: whoever goes in to mend, the order is a kohen who is tahor and has no mum, then a kohen with a mum, then a Levi, then a Yisrael (Beis HaBechirah 7:23; Eruvin 105a). Through openings in the upper floor the workers were let down in boxes, so that their eyes should not feast on the Kodesh Hakodashim (Middos 4:5; Pesachim 26a).

## Where the reasons have their limits: for a rav
- Shmuel speaks about the holiness of the materials (me'ilah), and not about going in. That the workers may go in because the place isn't sanctified yet is a conclusion from the Rambam, and that they may also stay to look is a conclusion of the game. No source was found that says either in so many words.
- In Zevachim 24a the floor of the Azarah was sanctified by David. Tosafos there discuss it. By that the reason "nothing is sanctified yet" is weaker. The game says so in its source, and not on the screen.
- The reason is not used for the building of Bayis Sheini: by the Rambam the first kedushah stayed also when the place lay in ruins (6:14-16), and it is a machlokes (Eduyos 8:6; Shevuos 16a). When they built its Heichal they made curtains.
- Eruvin 105a brings one baraisa by which everybody goes in to build, and Rav Kahana's by which only kohanim do. The game follows the Rambam.
- The Rambam speaks of boxes for all who go into the Heichal to mend. If there are none, or it can't be done so, they go in through the doors. The game shows only the box.

## Guesses in Bayis Rishon
- That at the end one piece of wall was still bare, where it is, and its size. That one of the keruvim still shows its olive wood. That the rest was finished by then. The Aron isn't there yet (Melachim I 8:6), and the other vessels aren't either (7:51).
- Nails of gold are from Divrei Hayamim II 3:9. How they were driven in without a tool of iron (Melachim I 6:7) isn't told: here they are pressed in by hand.
- Scaffolds, heaps, the man in charge, the other workers and all that they say.
- The player wears ordinary clothes, a kohen too: bigdei kehunah are for the avodah.
- The keruvim have no face and no limbs, on purpose, as in the rest of the game.

## Guesses in Bayis Sheini
- The box: boards on three sides, open toward the wall, on two ropes. How many openings, and where.
- The upper floor is drawn 24 amos high and not 40, and its walls, floor and winch are made up. That it was entered once in seven years over the Kodesh Hakodashim is from the Rambam 7:23 (Pesachim 86a).
- A plate that came loose, its place, and four nails.
- The kohen's avnet is taken off for the work.

## Changed in other folders
- `src/packs/rishon/decorate.js`: `plan.rishon.dvir.unfinished` leaves out the Aron and shows one of the keruvim in wood.
- `src/packs/court/law.js`: `w.permitted(zone, stay)` may add answers to both questions before somebody goes in.
- `tools/tests/chase.mjs` presses "Go in anyway" and no longer any button with "go in".

## Tests
`tools/tests/tale-own.mjs tag builders-dvir '{}' [phone|miss]`, the same with `builders-box`, `auto.mjs 8 - rishon builders-dvir`, and `chase.mjs`. The small game was played with keys at computer and phone size: 38 of 40.
