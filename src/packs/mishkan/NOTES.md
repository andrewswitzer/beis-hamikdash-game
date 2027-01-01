# The Mishkan pack

A walkable Mishkan as it stood in the midbar. One building, four settings, and one mission (a Yisrael's olah).

## Files
- `layout.js`: every number, in `measures(prefs)`, and the Plan: floors, solids, places, zones, people.
- `decorate.js`: `decorate` draws cloth, pillars, planks, covers, the aron, the kiyor, the fire and the cloud. `tick` draws the screens aside and moves the flames. `land` is the sand, the tents of the Leviim and the far camps.
- `settings.js`: the settings, their defaults, and the pack's materials as plain data.
- `sources.js`: each source with its status (`read`, `recall`, `guess`, `rav`). Zones point here by id.
- `missions.js`: the Yisrael's olah, and the Kohen's olah. The Kohen's is the game's own korban mission with its words changed for the midbar, no talk about towns, no nesachim, and a step to the foot of the ramp.
- `journey.js`: a small game, "The camp travels". Ten parts of the Mishkan come up, and each goes to Kehas, Gershon or Merari (Bamidbar 3, 4 and 7). The cords and the pegs are left out, because both Gershon and Merari have some (Rashi, Bamidbar 4:32), and the kiyor because the pesukim do not name it. While a question is about the planks, their bars or their sockets, the covers are lifted so that they can be seen.
- `check.mjs`: `node src/packs/mishkan/check.mjs` walks the needed ways in every setting, and checks that barriers hold and that every zone and step has a source.

## Plan
+x is east, +z is south. The courtyard is x -100..0, z 0..50. The Ohel Moed is x -80..-50, z 20..30 inside. The paroches is at x -70. The Mizbeach is centered on x -25, z 25.
Zone ids are those of Bayis Sheini where the rule is the same (`heichal`, `between`, `yisrael`, `har`), so that the roles' lists work. `mishkan-kodesh` is the Kodesh HaKodashim.
Spots with Bayis Sheini's names: `start`, `kohenStart`, `lamb`, `lambSide`, `kiyor`, `rampFoot`, `heichalOut`, `innerAltar`, `menorah`, `bowing`. No mission of Bayis Sheini has been tried here yet.

## Settings
| id | default | other |
|---|---|---|
| `mishkan-court` | `yosei`: hangings 15, Mizbeach 5 by 5 by 10 (Rambam, Beis HaBechirah 2:5, rules 10 high) | `yehuda`: hangings 5, Mizbeach 10 by 10 by 3 |
| `mishkan-planks` | `nechemya`: an amah thick throughout (no ruling found) | `yehuda`: narrowing to a fingerbreadth |
| `mishkan-covers` | `two`: rams' skins, tachash above | `half`: one cover, half of each |
| `mishkan-view` | `covered` | `frame`: covers off. Not a shita, only a way to look |

## Read on Sefaria while building
Rashi on Shemos 26:5, 26:9, 26:12-14, 26:17, 26:26, 26:35, 27:5, 27:10, 27:13-14, 27:18, 30:18; Shemos 38:18; Zevachim 59b-60a; Shabbos 98b; Rambam, Beis HaBechirah 2:5 and 7:11; Rambam, Maaseh HaKorbanos 3:6, 3:11-15; Keilim 1:9; Taanis 4:2.

## More to do (added 25 Dec 2026)
- Kohen: shelamim, todah, chatas and asham, through `kohenHere(seed, type)` in `missions.js`, which wraps the game's own korban as the olah did. Only a lamb or goat as the game picks; choosing the animal is not offered here yet. Tenufah is east of the Mizbeach (spot `tenufah`, aim `east`). For the chatas the plan has `corners`, spots `corner0` to `corner3` and aims `horn0` to `horn3`: the kohen goes up the ramp and walks between the horns and the fire.
- Kohen: "The limbs of the tamid" and "The lamps of the menorah". Kohen Gadol: the lamps and the ketores, as Aharon (Shemos 30:7-8). These wrap the game's avodos (`fit` in `missions.js`) and take out what belongs only to the Mikdash: the goralos, the stone with three steps, the memuneh, the split into five lamps and two.
- Yisrael: a shelamim (`shelamim` in `missions.js`). No viduy (Rambam, Maaseh HaKorbanos 3:15, "it seems to me"), tenufah with the kohen (Vayikra 7:30, Rambam 9:6-7), eaten in the camp (Zevachim 14:4).
- Small games: `cover.js`, where a Kohen carries each cloth from a pile inside the entrance and spreads it over the aron, shulchan, menorah and golden Mizbeach (Bamidbar 4:5-12). Nothing is asked: a wrong cloth is carried back. The paroches comes down for it (`look.veil`). The covers are drawn as plain blocks. `setup.js` (a Levi says what is set up next) is not in the game, because it asks questions.

## GUESS
- The place of the Mizbeach along the courtyard (25 amos from the entrance), and of the kiyor (10 amos east of the entrance of the Ohel, clear of the line to the Mizbeach on the south).
- The stated height of the Mizbeach counts its horns, as in the Mikdash, and each horn is an amah high. So the top is at 9 (or 2). Rashi's 3 amos (Shemos 27:5) are counted here from the tips of the horns, so the band is at 6 to 7 and the net at 5 to 6. By the Rambam's count for the Mikdash (Beis HaBechirah 2:5, 2:8: 3 amos without the horns) the ledge would be at 6. Either can be defended.
- For a Mizbeach 3 high no source places the band and the net. Half an amah each is drawn. The place of its fire is 6 by 6, by the rule of an amah for the horns and an amah to walk (Zevachim 62a).
- The ramp is 3 amos wide and made of earth. The poles of the Mizbeach rest on its east and west.
- How far into the inner half the shulchan, menorah and golden Mizbeach stand. The 2.5 amos of the menorah are measured to its middle. The paroches hangs on the eastern side of its pillars. Which five pillars of the east count as the screen's four is not decided here, and matters only for bumping into them. The spacing of the five pillars of the entrance and the four of the paroches.
- The pillars of the courtyard are round and of wood, with one silver band near the top. Cords and pegs: one outside each pillar.
- The goat-hair fold hangs just east of the screen, 0.9 amah past the planks. With planks that narrow, cloth wraps the ends of the western wall.
- Which half of the single cover is tachash (the western). The color of the tachash. The shape of the kiyor, and its two spouts (said of the Mikdash before Ben Katin, Yoma 37a).
- The poles of the aron reach the paroches (said of the Mikdash, Menachos 98b). The keruvim are shown only as two small forms with wings. That the aron lies north to south with its poles east and west is not a guess: Menachos 98a-b, Rambam, Beis HaBechirah 3:12.
- The lamps of the menorah stand from north to south and the shulchan lies along the Ohel, as the Rambam writes (3:12). It is a machlokes in Menachos 98b.
- Only about eighteen of the fifty clasps are drawn, those over the inside. The spacing, 28 amos divided by fifty, is an inference.
- The cloud is a soft column of light, kept faint on purpose. Tents of the Leviim begin about 100 amos out. The camps of Yisrael are drawn 2000 amos away.
- Only two kohanim stand in the courtyard, because in the midbar there were Aharon and his sons.

- A plain table stands north of the Mizbeach for the vessels and the pieces, so that nothing appears from nowhere. No source says where they waited.
- The kohen washes at the southern spout of the kiyor.
- Only an olah is offered to the Kohen so far. A chatas needs the walk between the horns, and shelamim need the rules of eating in the camp.

- Behind the paroches: the aron has a rim (Rashi, Shemos 25:11) and two keruvim drawn as forms with wings and no faces, on purpose. Their height of ten tefachim is from memory of Sukkah 5a-b. A jar of mahn stands north of the poles and the staff of Aharon lies south of them (Shemos 16:33-34, Bamidbar 17:25). Their places and looks are guesses, and the staff was there only after Korach. The sefer Torah of Moshe is left out, because it was put there at the end of the forty years (Devarim 31:26, from memory).
- A person can push past the paroches between its two middle pillars, which leads between the poles of the aron. No source says where it was passed. The cloth moves aside only while someone is in that gap. The poles and the aron are barriers, so he stays between the poles. Spots `mishkan-veil` and `mishkan-aron`, aim `aron`.

## RAV
- The tenufah, the bow on leaving the Ohel Moed, the washing before every avodah as the Rambam words it, and the limbs waiting on the ramp are taken from the Rambam's halachos of the Mikdash.
- In the pasuk Aharon offers the ketores. Here only the Kohen Gadol is offered it. The lamps are offered to a Kohen too, since the pasuk says Aharon and his sons (Shemos 27:21).
- "Set up the Mishkan" asks the order of Shemos 40, in which Moshe set it up. That the Leviim kept that order on each journey is not stated, and the game says so.
- The kohen's hand under the owner's at tenufah is said in the text of the Yisrael's shelamim, but the picture may show only the owner.
- The covers of skin: Rashi on Shemos 26:14 names Rabbi Nechemya for two covers and Rabbi Yehuda for one. Our text of Shabbos 28a has the names the other way, and its one cover is of many colors, not half and half. The setting follows Rashi and says so.
- The shechitah: the owner may do it (Rambam, Maaseh HaKorbanos 5:1). Here a kohen does it, and the text says both.
- Nesachim are left out of the Kohen's olah, because it is a machlokes whether they were brought in the midbar (Kiddushin 37b, from memory).
- May a Yisrael walk everywhere in the courtyard of the Mishkan, apart from between the Ohel Moed and the Mizbeach? Here he may, because no Ezras Yisrael is recorded for the Mishkan.
- Is a Yisrael kept from between the Ohel Moed and the Mizbeach as from between the Ulam and the Mizbeach? Here he is.
- The owner's semichah, viduy and standing by are taken from the Rambam's halachos, which are written about the Mikdash.

## Not built yet
A Kohen's chatas, shelamim and daily avodos in the Mishkan, the covering of the vessels by their colors (Bamidbar 4:5-14), setting the Mishkan up in the order of Shemos 40, and night with the fire over it.

## The game "The Mishkan travels" (trek.js)

One game in three parts for a Levi: take the Mishkan down, travel after the cloud, set it up again. Nothing is asked. The player walks to the wagons of the sons of Gershon or of Merari and joins that family, and then does its work by hand: take a part down, carry it to the wagon, load it. The other family's work is done beside him by two Leviim.

How it is built
- `decorate.js` keeps each part in a named group, and `look.off` (a Set) names what is down: gate, hangings, pillars, tachash, ram, goat, woven, door, bars, planks, sockets, posts, aron, altar, cloud, fire, tents. `look.cloud = [x, z, lift, opacity]` moves the cloud. `decorate` resets all of it.
- The lower curtains seen from inside as the roof are now drawn by this pack, so that they can come down. The plan keeps only a solid for the camera.
- The vessels and the Mizbeach are drawn by the engine. The game finds them by where they stand (every mesh inside the courtyard that is not this pack's and not a person) and hides them while the camp is away.
- `plan.open` gets 'between' for the length of the game, so that the Leviim can pass the Mizbeach. The place of the Ohel Moed stays closed, so the player never comes to the covered vessels.
- The road is a wide bow of about 750 amos that comes back to the same place, because the building cannot move. The tents of the Leviim are hidden on the road and stand again at the arrival.

Sources
- Whose work each part is: Bamidbar 4:24-26 (Gershon), 4:31-32 (Merari). Wagons and oxen: 7:7-8. Kehas on the shoulder: 7:9.
- The vessels are covered first, and nobody comes to them: 4:5-15, 4:20.
- The Mishkan is taken down and Gershon and Merari set out, and Kehas later, so that the Mishkan stands when they arrive: 10:17, 10:21.
- The cloud and the trumpets: 9:17-23, 10:5-6. The Leviim take down and set up, and camp around: 1:51, 1:53.
- The order of setting up: Shemos 40:18-19 (sockets, planks, bars, pillars, the tent, its cover), 40:21 (aron and paroches), 40:28 (screen of the entrance), 40:33 (courtyard and screen of the gate), 40:34 (the cloud).

GUESS
- The order of taking down (gate, hangings, courtyard pillars, skins, goat hair, curtains, bars, planks, sockets). The Torah gives no order for it. It is the order of Shemos 40 turned round.
- Which loads went on which wagon, and what a wagon looked like (an open wagon here).
- That the courtyard is set up after the vessels arrive. Shemos 40 has that order on the day the Mishkan was first set up. Bamidbar 10:21 says only that "the Mishkan" stood before Kehas came.
- Two rests of the cloud on one journey, and their length.
- The kiyor has no cover in Bamidbar 4. It is simply gone with the rest while the camp travels, and nothing is said about it.

RAV
- The covered vessels are shown as plain covered shapes (techeiles on the aron, tachash on the others). The owner of the project chose to show the sons of Kehas carrying them: each on two poles on the shoulders of four Leviim (eight for the Mizbeach of copper), seen behind the camp once on the road, and walking in at the arrival. The player never touches them. Under Rabbi Yosei the covered Mizbeach is ten amos high as it is carried.
- The game lets a Levi walk between the Ohel Moed and the Mizbeach while the Mishkan is being taken down and set up.

Not done
- The pillar of fire at night, the order of the tribes on the road, and the two silver trumpets as things to see.
- The older ask-style games journey.js and setup.js could be dropped once this is released: it covers both.
- GUESS: the order in which the sons of Kehas walk (aron, golden Mizbeach, shulchan, menorah, Mizbeach of copper), four bearers to a vessel, and the menorah on two poles like the others (Bamidbar 4:10 has it on a carrying frame).
- After the halacha check (2026-12-27): the pillars are stood after the bars (Shemos 40:18), Gershon's line names the cords (4:26), Rashi on 10:17 is cited for Kehas setting out later, and the player is told once that the order of setting up is that of the day Moshe first set it up.

## The Mishkan in Shiloh (setting `mishkan-place`)

The Mishkan stood in the midbar, in Gilgal, in Shiloh, in Nov and in Givon. The setting "Where the Mishkan stands" has two values so far: midbar (default) and Shiloh.

In Shiloh
- Walls of stone in place of the planks, sockets and bars, and the curtains and skins spread above as the roof (Mishnah Zevachim 14:6; Rambam, Beis HaBechirah 1:2). The courtyard, the vessels and the avodah are as in the midbar.
- No cloud above, no tents of the Leviim and no camps. The land is hills with olive trees, vineyards (Shoftim 21:20-21) and stone houses.
- `land()` builds both lands once, and `decorate()` shows the one that fits, because the game builds a building's land only once.
- The game "Where Shiloh is seen" (sight.js): a Yisrael takes his shelamim out and must sit down to eat where Shiloh can be seen. Three of his family call him to places, two of them hidden behind houses or a rise. He finds out by looking back. An activity (mission, story or game) with `prefs: { 'mishkan-place': … }` gets that place for as long as it runs, and the player's own choice stays as it was. The game needs Shiloh, and so do the stories of Chana and of Shmuel. The travels, the covering, the two korbanos of a Yisrael from the camp, and Nadav and Avihu need the midbar.

GUESS
- The height of the stone walls (10 amos, as the planks), the size of the stones, and that the entrance and the paroches kept their pillars.
- That the curtains hung down no further than the top of the walls.
- Everything about the land and the town.
- What counts as "seeing Shiloh" in the game: a straight line from the eyes to the top of the Mishkan. The Gemara (Zevachim 118a-b) discusses it, and nothing of that is in the game.

RAV
- Whether the Mizbeach in Shiloh was still the Mizbeach of copper from the midbar, as drawn.

Not done
- Gilgal, Nov and Givon. The plan for them is linked in the handbook page.
- The trees are not solid. 

## Gilgal, Nov and Givon (setting `mishkan-place`)

The setting now has all five places, in order: midbar, Gilgal, Shiloh, Nov, Givon (Rambam, Beis HaBechirah 1:2).
- Gilgal: the Mishkan as in the midbar, on a plain with date palms, and the twelve stones from the Yarden nearby (Yehoshua 4:19-20). No cloud and no camps.
- Nov and Givon: the Mishkan as in the midbar ("the Ohel Moed that Moshe made in the midbar" was in Givon with the Mizbeach of copper: Divrei Hayamim II 1:3-5, I 21:29), in the hills. The aron, the jar and the staff are not there (II 1:4), and the Kodesh HaKodashim is empty. Its zone still lets nobody in.
- `layout` sets `m.aron = false` for Nov and Givon and leaves out the aron's guards. `land()` builds three lands (desert camp, hills, plain) and shows one.

GUESS
- That the building in Nov looked like the one in Givon. The Rambam says of both that "they built a Mikdash there"; the pasuk about the tent of Moshe speaks of Givon. For planks to the end: the Ohel Moed was hidden with its planks, bars and sockets when the Beis Hamikdash was built (Sotah 9a). Against: "they built a Mikdash" could mean a built house.
- The look of each land, where the twelve stones stood, and how they were set.
- Nov and Givon share one land for now.

RAV
- Whether the jar of mahn and the staff of Aharon were with the aron in those years, as assumed here. The halacha check found no source either way, so nothing is said of them to the player.

Not done
- Anything to do that belongs to these places: the first Pesach in Gilgal, David and the lechem hapanim in Nov, Shlomo's thousand olos in Givon, and a private bamah (the owner of the project has not yet said whether a player may offer on one).
- RAV: did the Kohen Gadol go into the Kodesh HaKodashim on Yom Kippur in Nov and Givon, when the aron was not there? No source was found. In those two places the zone says only "The Kodesh HaKodashim. Nobody goes in here."

## A bamah in Givon (bamah.js; the owner of the project approved its words on 2026-12-28)

A Yisrael builds a private bamah of stones and brings his own shelamim on it. The owner of the project chose that a player may do this. It says at the start and at the end that a bamah is assur today.

Sources
- Allowed in Gilgal, Nov and Givon, assur for good since Yerushalayim: Mishnah Zevachim 14:5, 14:7, 14:8; Rambam, Beis HaBechirah 1:3.
- No semichah, no north, no blood all around, no tenufah, no kohen, no bigdei kehunah, no kli shares: Mishnah Zevachim 14:10. No horns, ramp, base or square: 108b, 120a. A non-kohen: 118a.
- Only an olah or a shelamim: 117a (the Chachamim). The chest and thigh are not given to a kohen: 117b.
- Shechitah is needed, the blood permits the meat, and its time, piggul and tumah are as in the Mishkan: 120a and Mishnah 14:10.

GUESS
- The size and look of the bamah, and how the blood was put on it.
- A shelamim was chosen and not an olah, because Rav and Rabbi Yochanan disagree whether an olah of a bamah is skinned and cut (120a).

Halacha check, 2026-12-28: read, and its changes are in. The meal beside the bamah is fine, because kodashim kalim were eaten in every city (14:7). Salt and nesachim are not mentioned: no source for the first, a machlokes on the second (111a). The game stays by day, because shechitah at night on a bamah is a machlokes (120a).

## The bread in Nov (nov.js)
The player is a young kohen who runs for Achimelech. At hand are terumah and the lechem hapanim that was already taken off the shulchan. He brings the second, because it is the lighter issur. Achimelech decides and gives it. The player is never David or Achimelech, and they say nothing that is not in the pesukim.

Sources
- The story: Shmuel I 21:2-8. David was in danger from hunger: Menachos 95b-96a, Rashi 21:6, Yoma 83b.
- Nobody goes looking for permitted food in such a danger, what is at hand is given at once: Rambam, Ma'achalos Asuros 14:16. An earlier version had a search through the houses, and the halacha check of 2026-12-28 showed that it taught the opposite.
- No other bread, because Nov was all kohanim and had terumah: Radak 21:7.
- After the levonah is burned there is no me'ilah in the bread: Rashi 21:6. The lighter issur first: Yoma 83a. Terumah is the heavier one, because a zar who eats it is chayav misah: Radak 21:7.
- The shape of the loaf: Rambam, Temidin Umusafin 5:9.

GUESS
- The houses, the basket of terumah in the courtyard, the wooden table (not a table of the Mishkan) in the courtyard where the removed bread lies, and two loaves in the hand. The pasuk says five "or what is found", and not how many were given.
- That a young kohen fetched the bread.

Left out on purpose
- Which day it was: a machlokes in Menachos 95b. The Radak's father holds that it was the bread of a todah; the game follows Rabboseinu.
- What David said about being sent by the king, the sword of Golyas, and what Shaul did to Nov (only a pointer to chapter 22).

Halacha check, 2026-12-28: read twice, and its changes are in. No source was found for or against terumah standing in the courtyard. The terumah is left where the player stands, because walking back would spend time on a life in danger.

## The new grain in Gilgal (gilgal.js)
Two days after the first Pesach in Eretz Yisrael. The player shares out the last of the man, reaps and roasts new barley, and waits for the omer before his family eats. The korban pesach itself is played in the packs `pesach` and `seudah`, so it is only mentioned here.

Sources
- The korban pesach in Gilgal, the grain of the land, and the end of the man: Yehoshua 5:10-12. The omer first: Rosh Hashanah 13a. The same, and man left in the jars since Moshe died on the 7th of Adar: Rashi 5:11, Kiddushin 37b-38a.
- "The day after the Pesach" is the 16th of Nisan: Rambam, Temidin Umusafin 7:11, from this very pasuk. The Radak (5:11) holds the 15th, with old grain; the last screen says so.
- The omer is cut at night, and before that nobody reaps: Temidin 7:6, 7:13. The game is by day, so reaping is allowed. Grain was prepared before the omer was brought, so that it was ready at once: Rabbi Yehudah in Mishnah Menachos 10:5. Rabbi Meir says that this was not as the Chachamim wished.
- Chadash is assur until the omer is brought, and today for the whole 16th: Vayikra 23:14; Ma'achalos Asuros 10:2.

GUESS
- The field beside the camp, the tent, the fire, and the people who come out with the news. A kohen would not come out in his bigdei kehunah.
- That this family still had man on the last day, and that the Mishkan already stood in Gilgal on the 16th, six days after they came.

Left out on purpose
- The day of the week, the milah in Gilgal (Yehoshua 5:2-9), and whether chadash applied before the land was divided (Kiddushin 37b).

Halacha check, 2026-12-28: read, nothing wrong, and its small changes are in. The field is not called the family's own planting, because that omer came from grain of the land (Rosh Hashanah 13a).

## Where a Kohen's korbanos are eaten, by place (`EATEN` in missions.js)
- Kodashim kalim: anywhere in the camp of Yisrael in the midbar, anywhere in Gilgal, wherever Shiloh can be seen, and in every city of Yisrael in the time of Nov and Givon (Mishnah Zevachim 14:4-7). Kodshei kodashim were eaten inside the hangings in every place.
- Wrong thoughts about place: in Shiloh as in the midbar, with "where Shiloh is not seen" for eating (Pesulei Hamukdashin 13:1). In Gilgal, Nov and Givon a private bamah was allowed outside, and no source was found on whether a thought of eating or burning outside makes a korban pasul there. So an olah, shelamim and todah have only thoughts about time there, which are the same everywhere (Mishnah Zevachim 14:10). A chatas and an asham keep the thought of eating outside the hangings.
- The texts change when the place does. A Yisrael's own olah and shelamim always run in the midbar.

## The wagons (from Google's Antigravity, checked)
`src/packs/scenery/wagons.js`. They are covered (Rashi, Bamidbar 7:3). The planks lie across the wagon, on its sides, and stick out on both sides (Rashi, Shabbos 99a), so that wagon has a cloth over the planks and no hoops. Which of Merari's four wagons carried what, and how a wagon was built, isn't given. In the game a wagon is a little narrower than the five amos of that Gemara. No holy vessel is ever on a wagon.
