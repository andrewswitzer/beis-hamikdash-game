# Bayis Rishon: what is sourced, what is guessed

The pack adds one building, `rishon`. `layout.js` is the plan in amos, `decorate.js` draws the copper vessels, and `index.js` holds the settings and the sources shown in the game. Defaults follow the Rambam where he rules. Of the settings particular to Bayis Rishon he rules only on the wall before the Dvir. For the others each default says why it was chosen.

## From the sources (all opened and read)
| Part | What is built | Source |
|---|---|---|
| Bayis, inside | 60 long, 20 wide, 30 high. Heichal 40, Dvir 20, with the wall of one amah inside the 60 | Melachim I 6:2, 6:16-20; Rambam, Beis HaBechirah 4:2 |
| Wall before the Dvir | 1 amah thick and 30 high (Bava Basra 3a), one paroches, doors of olive wood | Rambam, Beis HaBechirah 4:2; Melachim I 6:31; Divrei Hayamim II 3:14 |
| Ulam | 20 across, 10 deep, gold inside | Melachim I 6:3; Divrei Hayamim II 3:4 |
| Yatzia | three floors on the north, west and south, 5, 6 and 7 wide, each 5 high besides its ceiling, door on the south in the middle room of five. The rooms are in `src/packs/rooms/tzelaos.js` | Melachim I 6:5-10, Rashi |
| Inside of the Heichal | gold over cedar on the walls, gold over cypress on the floor | Melachim I 6:15-22, 6:30 |
| Tables and menoros | ten of each beside those of Moshe, tables in the north in two rows with Moshe's to their west, menoros in the south, all in the inner half | Menachos 98b-99a |
| Yachin and Boaz | 18 high, 12 around, capital of 5: lower 2 amos plain, nets on the upper 3, two rows of pomegranates, lily work. Yachin on the south | Melachim I 7:15-22, Rashi and Radak on 7:16; Yirmiyahu 52:21-23 |
| Yam | 10 across, 5 high, lower 3 amos square and upper 2 round, on twelve oxen facing outward | Melachim I 7:23-26; Eruvin 14b |
| Stands | ten, 4 by 4 by 3, on wheels of 1.5, basin of 4 amos, five on each side of the Bayis | Melachim I 7:27-39 |
| Kiyor of Moshe | still in use, between the Ulam and the Mizbeach | commentary printed as Rashi, Divrei Hayamim II 4:6. Two spouts, as before Ben Katin (Yoma 37a) |
| Mizbeach | 28 by 28 at the base, 20 by 20 at the fire (Rabbi Yosei), 10 high, of stone | Middos 3:1; Zevachim 61b; Rambam, Beis HaBechirah 1:13 (stone), 2:5 (height); Rashi, Melachim I 8:64 (stone only: he gives another size for the fire). Radak, by the plain sense: of copper |
| Wine of the nesachim | runs down beside the Mizbeach into the pit at its south-west corner. The holes through the Mizbeach came with Bayis Sheini | Zevachim 61b, one of two opinions there (Ravin in the name of Bar Kappara), with Rashi |
| Wall of the inner court | three rows of hewn stone and a row of cedar beams | Melachim I 6:36, Radak |
| Doors of the court | overlaid with copper | Divrei Hayamim II 4:9 |
| Chamber of Gemaryahu | in the upper court by the new gate | Yirmiyahu 36:10 |
| Guards of the gates | east 6, north 4, south 4, west at Shaar Shalleches | Divrei Hayamim I 26:13-18 |

## Settings (machlokes)
| id | Default | Other | Why this default |
|---|---|---|---|
| `rishonHeight` | `all`: the whole Bayis 120 (commentary printed as Rashi, and Malbim, on Divrei Hayamim II 3:4) | `ulam`: only the Ulam 120 (Radak) | more of the meforshim that were read explain it this way |
| `rishonPillars` | `inside` the Ulam (Rashi, Radak) | `front` (Malbim) | the earlier meforshim |
| `rishonYam` | `south`, toward the east (Radak, Melachim I 7:39) | `north`, by the north-east corner (Rashi there) | the plain words of Divrei Hayamim II 4:10 |
| `rishonLit` | `moshe`: only Moshe's menorah and table were used | `all` eleven (Rabbi Elazar ben Shamua) | the first opinion in the baraisa, Menachos 99a |
| `rishonWindows` | `chazal`: narrow inside, wide outside | `targum`: open inside, closed outside | Chazal, as Rashi brings |
| `rishonWall` | `within`: the wall's amah is inside the 60 (Rambam, Beis HaBechirah 4:2) | `beside`: 61 in all (a reading raised in Yoma 52a) | the Rambam |

Shared settings that this building reads: `altar`, `size`, `step`, `cheil`, `roof`, `treads`, `amah`.
Not made into settings yet: the height of the Dvir's ceiling (drawn at 20, as Rashi; Radak brings 30) and the way the large keruvim face (drawn toward the Heichal, as Divrei Hayamim II 3:13; Bava Basra 99a brings that they faced each other).

## The Kodesh Hakodashim
It was closed at first. It was opened and drawn because the owner of the project asked that a player be able to run in and be chased, and that the inside be seen. The zone is `kodesh` with `needs: 'kodesh'`, so nobody may go in without a mission that allows it. The Aron is in the west on the stone (Rambam, Beis HaBechirah 4:1), its poles reach the paroches (Melachim I 8:8; Yoma 54a), and Shlomo's two keruvim stand over it (Melachim I 6:23-28). All keruvim are forms with wings and no faces, on purpose, as in the Mishkan pack. The jar of mahn and the staff of Aharon lie before the Aron (Rambam 4:1), drawn as in the Mishkan. Their places, one on each side of the poles, and their looks are a guess.

## GUESS: nothing was found, so it was chosen
- The doorway of the Dvir, 8 wide and 14 high. How far the Aron stands from the west wall (4.5 amos to its middle). The shape of the large keruvim, and that their wings come from the shoulders.
- **All the courtyards.** The pesukim name an inner court, a court of the kohanim and a great court (Melachim I 6:36, 7:12; Divrei Hayamim II 4:9) and give no sizes. The Azarah of 187 by 135, the outer court of 135 by 135, the steps of 12 and 15, the levels, the soreg, the Cheil and Har Habayis of 500 by 500 with its roof on columns are those of Bayis Sheini. The reason: Rambam, Beis HaBechirah 1:4, says Bayis Sheini was built like the building of Shlomo. Rashi on Melachim I 6:36 speaks of an Ezras Nashim in Bayis Rishon.
- Where the Azarah stands on Har Habayis (as in Bayis Sheini, itself an example of the Tosafos Yom Tov).
- The court walls are 27 amos high: three sets of three rows of stone and one of cedar.
- One gate on the north and one on the south of the inner court. The number and places of the gates are not written. Shaar HaElyon is not put on either: the pasuk says it faces north (Yechezkel 9:2), and Chazal, as Radak brings, say it is the eastern gate.
- Two gates on the south of Har Habayis, and that the watches of Divrei Hayamim I 26 stood at the gates of Har Habayis.
- Walls of the Bayis 6 amos, of the Ulam 5, outer wall of the yatzia 5 (from Middos 4:7).
- The amah of the dividing wall is taken from the side of the Dvir, which is not drawn. From which side it came is the doubt that Bayis Sheini had.
- The entrance of the Ulam, 14 wide and 30 high. The entrance of the Heichal, 10 by 20.
- From the Ulam to the Mizbeach 22 amos, and twelve steps up to the Ulam (Middos 3:6).
- The Mizbeach stands in the north-east part of the place of Bayis Sheini's Mizbeach, because the 4 amos were added on the south and west. With the other choices of the `altar` setting its north edge is kept as in Bayis Sheini. The ramp is that of Middos 3:3, and the yesod, sovev, horns and red line are those of Middos 3:1.
- The two tables west of the ramp, from Bayis Sheini (Shekalim 6:4), kept so that what a kohen uses is taken from a real place.
- That the windows are above the yatzia: an inference from the heights, not from Rashi or Radak.
- Gold inside the Ulam follows the Malbim on Divrei Hayamim II 3:4. The commentary printed as Rashi says the Ulam had none.
- The pillars are drawn 18 with 5 on top. Rashi has the pillar go 2 amos into the capital, and Radak half an amah.
- `rishonLit: all` shows all eleven at once, as Radak reads Rabbi Elazar ben Shamua. Rashi reads it as by turns.
- The menoros in two rows like the tables. The Gemara describes rows only for the tables.
- The stands in a row along each side of the Bayis, 8 amos apart. The other reading, right and left of Moshe's kiyor, is not offered.
- The exact places of the Yam and of Moshe's kiyor, and the shape of the kiyor.
- Eight tables north of the Mizbeach (from Yechezkel 40:41).
- The look of the oxen, the wheels, the capitals and the nets. Fewer knobs and pomegranates are drawn than the pesukim count. The lions, oxen and keruvim on the panels of the stands are not drawn.
- Windows of the upper floors when the whole Bayis is 120 high.
- A chamber for the goral, as Lishkas HaGazis in Bayis Sheini, so that the goral can be played here.
- The place and size of the chamber of Gemaryahu.

## Left out on purpose, because they belong to Bayis Sheini
The seals and their officers (Shekalim 5), the breaches of the soreg and the bowing at them (Middos 2:3), the rings north of the Mizbeach (Sotah 48a), the balcony and the four chambers of the Ezras Nashim (Middos 2:5), the twelve spouts of the kiyor (Yoma 37a), the golden vine, a curtain in the entrance of the Heichal (the pesukim speak only of doors there), the names Nikanor, Kiponus, Tadi and Chuldah, and the spikes on the roof. So the spots `seals`, `achiyah` and `breach` do not exist here, and a mission that needs them is not offered.

## RAV: for a rav to decide
- May the game show the Dvir, the Aron and the keruvim? It now does, at the owner's wish, with keruvim that have no faces. A rav has not been asked.
- Carved keruvim on the walls and doors of the Heichal (Melachim I 6:29) are not drawn. Flowers and palms stand in for them.
- The kohanim immersed in the Yam (Rashi, Melachim I 7:23; Radak, Divrei Hayamim II 4:6, with Yerushalmi Yoma 3:8). No mission uses it yet, and one should not without a rav.
- May a mission of Bayis Sheini, such as the goral, be played in Bayis Rishon as it is?

## Missions
The Kohen's korban of Bayis Sheini runs here as it is: every spot and aim it names exists with the same name. Wine of the nesachim is aimed at the pit beside the Mizbeach. The Yisrael's olah needs the seals, so it needs its own first steps for Bayis Rishon.

## Testing
A walk through every part with each setting both ways, at computer and phone size, and the Kohen's olah from beginning to end (170 of 170 points).

## Things to do (missions.js)

- **A Yisrael brings his olah.** The olah of Bayis Sheini, without the bow at the soreg, the seals for the nesachim and the names of the gates of Bayis Sheini. GUESS: the bench, the basin, the gates and the steps, which are borrowed with the courts.
- **A Levi sings east of the Mizbeach.** Divrei Hayamim I 23:30 (every morning and evening), II 5:12 (east of the Mizbeach, with cymbals, nevalim and kinoros; the kohanim with trumpets), II 29:25-30 (the shir begins when the olah begins; all bow). The perek of each day is from Mishnah Tamid 7:4, and Arachin 11b speaks of the shir of the day in Bayis Rishon. GUESS: the exact place east of the Mizbeach (the place of the duchan of Bayis Sheini is used). The Levi with the trumpet is invented.
- **A Kohen rinses an olah at the stands.** Divrei Hayamim II 4:6 (the ten basins are for what belongs to the olah, the Yam is for the kohanim); Vayikra 1:9, 1:13; Rambam, Ma'aseh Hakorbanos 6:4-6 (three times, in water only, then salted at the ramp). GUESS: how the water was drawn from a basin that high, which is not shown; and that the pieces are taken from the marble tables borrowed from Bayis Sheini.
- Left out on purpose: the daily avodos by goral, since the game has not found when the goral began.
- The large keruvim are plain upright forms with wings, with no head, face or limbs. Only their height and their wings are from the pesukim.

## Shabbos (28 December 2026)
Three activities in `src/packs/shabbos/rishon.js`. The two of the kohen reuse the steps and scenes of Bayis Sheini, with the same step ids.
- **The lechem hapanim** (`rishon-shabbos-lechem`). The mishmaros that change on Shabbos: Divrei Hayamim II 23:8, Radak on Melachim II 11:5. Kehas prepares the loaves: Divrei Hayamim I 9:32. Bread on the table of Moshe: Menachos 99a, and the setting `rishonLit` changes the line. The table of silver in the Ulam: Rabbi Yosei the son of Rabbi Yehudah there. In the Mishnah (Shekalim 6:4) it is of marble, which is what Bayis Sheini shows. The warm loaves: Yoma 21a.
- **The musaf** (`rishon-shabbos-musaf`). Bamidbar 28:9-10, Divrei Hayamim II 8:12-13, the order by the Rambam.
- **The shir** (`rishon-shabbos-shir`), a Levi on the last morning of his week. Divrei Hayamim I 23:30-31, Rosh Hashanah 31a, Sukkah 56b.
- GUESS: where the mishmaros meet and divide the loaves; the size and exact place of the two tables in the Ulam; how many Leviim come in together. Not found: when the order of the shir of Shabbos began, and the game says so.
- Left out: the piece the size of a bean (Yoma 39a), which is told about Bayis Sheini after Shimon Hatzaddik.

## Yom Kippur (28 December 2026)
Five activities in `src/packs/yk/rishon.js`: four parts for the Kohen Gadol and one for a Yisrael in the Azarah. They reuse the steps and scenes of Bayis Sheini, with the same step ids.
- **The Aron.** The pan stands between its two poles, and the ketores is heaped near the Aron (Rambam, Avodas Yom Hakippurim 4:1). He sprinkles between the poles, close to the kapores (3:5), toward its thickness and not on top of it, and the blood falls on the floor (Yoma 55a with Rashi; the Rambam doesn't bring that part). In Bayis Sheini he put the pan on the even hashesiyah instead. The Aron stands on that stone (Beis Habechirah 4:1), so the stone isn't seen here.
- **One paroches** and a wall of one amah (Beis Habechirah 4:2). The game follows the Rambam here. The Gemara asks whether there was a paroches in Bayis Rishon (Yoma 52b), and the pesukim tell of doors of olive wood at the Devir (Melachim I 6:31-32) and of a paroches (Divrei Hayamim II 3:14). It opens for him, and hangs closed while he sprinkles toward it from the Heichal. The view inside stays behind him or beside him, and never looks out from the place of the Aron.
- **Lots of boxwood**, until Ben Gamla made golden ones (Mishnah Yoma 3:9).
- GUESS: the chamber by the southern wall where he immerses. The Torah says "in a holy place" (Vayikra 16:24), and we did not find where that was here. The Yam isn't used for it (see RAV above).
- GUESS: the two golden stands for the bowls and their place; that the reading, the walk home and the signs from the desert were as the Mishnah tells about Bayis Sheini. The game says so in the introduction.
- Left out: the road with the ten booths (`yk-lead`), since the Mishnah says that the raised way was made because of the Bavliyim (Yoma 6:4); the seven days before, the night and the feast. Nothing is shown of the Shechinah: the only cloud is the smoke of the ketores (Vayikra 16:13).
- The mentor is silent before the Aron and at the even hashesiyah, and what he had to say there is dropped (`inmost` in `src/packs/mentor/index.js`). In the ketores game the floor is of gold plates here (Melachim I 6:30).

## Sukkos (28 December 2026)
Three activities in `src/packs/sukkos/rishon.js`: the water and the aravos for a kohen, and the lulav for a Yisrael. They reuse the steps and scenes of Bayis Sheini, with the same step ids.
- **The water** is a halacha that Moshe received at Sinai (Rambam, Temidin Umusafin 10:6), so it belongs here. It runs down beside the Mizbeach into the pit, like the wine (Zevachim 61b with Rashi, one opinion there).
- **“Raise your hand!”** isn't here (the step `raise`). It began after a Tzeduki poured the water on his feet (Rambam 10:8; Sukkah 48b), and the Tzedukim were in the time of Bayis Sheini. The game says so at the end.
- **The aravos** are a halacha that Moshe received at Sinai too (Rambam, Lulav 7:20). The Mizbeach was ten amos high here as well (Divrei Hayamim II 4:1), so eleven amos of aravah lean one amah over it (Sukkah 45a).
- **The lulav** is taken in the Mikdash on all seven days (Vayikra 23:40; Rambam, Lulav 7:13). Shlomo kept Sukkos here with all of Yisrael (Divrei Hayamim II 7:8-9).
- GUESS: that the way up with the water, the two silver cups, the trumpets, the walk around the Mizbeach and the words at the end were as the Mishnah tells about Bayis Sheini. The game says so in the introductions of the water and of the aravos.
- GUESS: that the Shiloach is where they drew the water here too. The place itself is in Yeshayahu 8:6.
- The Mizbeach is four amos smaller on the west and on the south: `shift` in `src/packs/sukkos/place.js` moves the cups, the aravos and the way around.
- Left out: the nights of the Simchas Beis Hashoevah. The Mishnah tells how they looked in Bayis Sheini (Sukkah 5:1-4), and we did not find how it was here. src/data/gaps.js says so.

## Rosh Chodesh and Shavuos (29 December 2026)
Four activities, in `src/packs/chodesh/rishon.js` and `src/packs/shavuos/rishon.js`. They reuse the steps and scenes of Bayis Sheini, with the same step ids. `change` in `src/packs/rishon/change.js` holds what they share with Sukkos.
- **The musaf of Rosh Chodesh** (`rishon-chodesh-musaf`): Bamidbar 28:11-15, Divrei Hayamim II 2:3 and 8:12-13. The trumpets: Bamidbar 10:10. The order of the blood and the limbs on top of the Mizbeach are by the Rambam (Temidin Umusafin 6:3, 9:5). Not found: when the song of Rosh Chodesh began, and the game says so.
- **The two loaves** (`rishon-shavuos-bake`, `rishon-shavuos-wave`): Vayikra 23:16-20, Divrei Hayamim II 8:13. A Levi has the sacks of wheat, because Leviim were in charge of the flour (Divrei Hayamim I 9:29). That he gave out the wheat is a guess. The twenty-four mishmaros: Divrei Hayamim I 24.
- **The bikkurim** (`rishon-shavuos-bikkurim`): Devarim 26:1-11, Rambam, Bikkurim 3-4. He reads the pesukim by himself, because beis din decided only later that they are read out for everybody (Mishnah Bikkurim 3:7). When that was, we did not find, and the game says so. King Agrippas is left out, since he lived in the time of Bayis Sheini.
- GUESS: the twelve sieves, the kneading outside and the baking inside, and the way up with the ox and the flutes, as the Mishnah tells about Bayis Sheini. The game says so in the introductions.
- GUESS: the place of the oven. It stands a little farther west than in Bayis Sheini, because of the building in the corner.
- The two tables beside the ramp are taken away during the bikkurim. They fill the way to the corner, and the game doesn't let him walk around them in the west. That strip counts here as between the Ulam and the Mizbeach. We know no source that closes it to him so far south, so this is our own caution.
- Left out: the witnesses of the new moon. It is a mitzvah to question them (Rambam, Kiddush Hachodesh 1:7). Only after the Baitusim hired false witnesses did beis din take nobody but witnesses whom they knew (2:2). We did not find how the testimony was heard in this Bayis. src/data/gaps.js says so.
- The words on the screen while the wine is poured said “onto the yesod” and “two narrow holes” in this building too. They now say that it goes down beside the Mizbeach (`rishonBeats` in `src/engine/scenes.js`).
