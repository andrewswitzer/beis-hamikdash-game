# The owner's side of the korbanos
What a Yisrael does himself with a korban of his from which he eats. The first one is the shelamim: `yisrael-shelamim`, `rishon-yisrael-shelamim`, `shlishi-yisrael-shelamim`, and `mishkan-yisrael-shelamim` in the Mishkan's own pack.
- `steps.js` makes the steps out of those of his olah in the same building. A change in the way up or out is made once, in the olah.
- `index.js` has the scene of the tenufah, the two kohanim and what they hold. Where they are follows from the step, so skipping and going back work.
- Changing to the Kohen in the middle: the group `shelamim` in src/data/moments.js. Changing the building: PAIRS in src/engine/flip.js.

- `todah` in steps.js is the shelamim with two more steps, and its own tenufah (`owner-tenufah4`). The stand with the forty breads is made by the system `owner-breads`; `PLACES` says where each one lies.

- `minchah.js` is the minchah of fine flour, with its own table, dish and kohen. The scenes of the oil and the levonah are the Kohen's (korbanos/minchahscenes.js). Only a minchah of flour can change over to the Kohen, and only in Bayis Sheini, because the Kohen's minchah is only there.

- `chatas.js` is the chatas. `src/data/missions/aveiros.js` holds the aveiros: a Yisrael picks one (`choose` in the menu), and the Kohen's side draws one of the same list. `def.sin` goes along when the player changes person or building. It is `grave`: the mentor and passers-by keep quiet. The tears are in src/packs/viduy/tears.js.
- `asham.js` is the asham, made out of the chatas. `src/data/missions/ashamos.js` holds what it is for: three false oaths about money (asham gezelos) and three times hekdesh by mistake (asham me'ilos). He first pays back (`pay`), and a person he also asks to forgive him (`forgive`), who answers in his own voice (`peace`). He does so after he has put down his staff, so that both hands are free.

- `errs.js` lets the kohen make an honest mistake now and then (`CHANCE`, one time in four) while the owner waits, in the olah, shelamim, todah, minchah, chatas and asham of the three Batei Mikdash. He comes and tells, asks to be forgiven, and the owner learns whether he owes another. `force(id)` sets the mistake for a test, and tools/tests/play.mjs turns chance off. Never while somebody only watches, never twice in one activity.

## Sources
- The mistakes of the kohen: blood that ran from the neck or out of the bowl, Pesulei Hamukdashin 1:25; the left hand, Bias Hamikdash 5:18 and Menachos 1:2; no washing at the Kiyor, 5:1; a small stone in the kometz, Pesulei Hamukdashin 11:3. While lifeblood remains, a fit kohen can receive again (Pesulei Hamukdashin 1:27-28), so the kohen says that the blood was already thrown. What is owed: Maaseh Hakorbanos 1:7 and 14:4-5. The animal is burned (Pesulei Hamukdashin 19:1), but a korban that is pasul in its blood only after it is left overnight (Korban Pesach 4:3). Forgiving: De'os 6:6.
- The chatas: Vayikra 4:27-35 and 6:18-19, Shegagos 1:4 (the forty-three), Teshuvah 1:1, 2:2-5, 7:4, Maaseh Hakorbanos 3:12-15, 4:11, 5:7, 10:3. The viduy is said with the lips and names the aveirah (Teshuvah 2:2-3, Maaseh Hakorbanos 3:15). No source was found that it was loud, and Sotah 32b points the other way: the chatas has the place of the olah so that nobody is put to shame. So he says it softly, and nobody around him reacts. A female lamb can't be told from a male one there, and a goat can, so here it is always a lamb.
- The minchah: Vayikra 2:1-3, Maaseh Hakorbanos 12:5-14, 13:5, 13:12, 14:2, 17:2. The owner may pour and mix: Rashi, Vayikra 2:1 (Toras Kohanim), Maaseh Hakorbanos 12:23 and 13:12, and Pesulei Hamukdashin 11:7. Bias Hamikdash 9:5 reads otherwise: it lists pouring and mixing among what a zar is warned about. That is a known difficulty in the Rambam, and the game follows 12:23 and 13:12. He stands where a Yisrael may stand: Rashi, Vayikra 2:2. The mixing is inside the Azarah: 11:6. Who eats the rest, where and until when: 10:3, 10:7-8.
- Semichah and shechitah anywhere in the Azarah, no viduy but words of praise: Rambam, Maaseh Hakorbanos 3:12-15, 5:4. He writes the last one with "it seems to me".
- The tenufah: Vayikra 7:30, Maaseh Hakorbanos 9:6-8. When the kohanim get the chest and the thigh: 9:11. Where and until when it is eaten: 10:4-6. The hide: 5:19.

- The todah: Vayikra 7:12-15, Maaseh Hakorbanos 9:5-8, 9:12, 9:17-24 and 10:7-8. When the breads become kodesh: Pesulei Hamukdashin 12:16-17. Who brings one: Rashi, Vayikra 7:12.

## Guesses and choices
- The mistakes are all by accident. A kohen with a wrong thought isn't shown here, because that would be an aveirah of his. In the Mishkan nobody makes one: the kohanim there were Aharon and his sons.
- The game assumes that the left hand and the Kiyor were noticed too late. That whoever said “this lamb is an olah” owes nothing after a pesul is our inference: Maaseh Hakorbanos 14:5 speaks of an animal that died or was stolen, and Rashi (Gittin 53a) of a nedavah that became pigul.
- No source was found on whether a kohen pays for blood that spilled, or for the left hand, by mistake. By pigul he is exempt (Chovel Umazik 7:4), and the game says just that.
- That somebody who said "this lamb is an olah" doesn't owe another when the kohen made it pasul rests on Rashi, Gittin 53a, and on Maaseh Hakorbanos 14:5, which speaks of an animal that died or was stolen.
- With a todah that became pasul after the shechitah he brings forty new breads too. The first ones became kodesh by the shechitah. No source was found that says it of these mistakes.
- After a mistake he begins again with the semichah and the viduy, because it is another animal. An asham of money isn't paid back twice.
- The chatas: that a kohen asks him first for what it comes, and in these words, is invented (that the kohen has it in mind: Zevachim 4:6). So is that the kohen comes back to tell him. That a kohen beside the owner hears the viduy, on the Kohen's side, is the game's own. In the midbar he doesn't pick chametz on Pesach (they kept it only once), chelev or blood (what meat they ate there is a machlokes).
- By 13:5 some of the oil is in the dish before the flour. The game says so, but shows only the second and the third pouring.
- The table for the minchah stands in the part of the court where he may be. No source says where the owners prepared it. That the kohen measures it there before he begins is the game's choice too.
- The dish waits on the bench of the staffs, so that his hands are free for the shoes and the feet.
- The questions of the kohen are the game's own. The hagashah, the kemitzah and the burning are told and not shown on this side.
- The Rambam doesn't give the words of praise. Tehillim 100:4 is the game's choice, as on the Kohen's side.
- The lamb stands in the north, as on the Kohen's side, though a shelamim may stand anywhere. That is where the rings are.
- He waits in the Ezras Yisrael between the shechitah and the tenufah. The source is only that he goes further in when he is needed (Kelim 1:8).
- Which kohen brings him the meat, and where, wasn't found. A second kohen cuts it up, which isn't shown.
- In Bayis Shlishi and in the Mishkan the staff, the shoes and the money are left behind before the activity begins (Beis HaBechirah 7:2, Berachos 54a). For the Mishkan no source says so. It is inferred from the camp of the Leviim being like Har Habayis.
- No dish at the tenufah: the Rambam puts it all on the hands of the owner (9:8), and no source for a vessel was found.
- The kohen asks for the breads before the semichah. The Rambam gives no such talk. It can't be later, because the shechitah follows the semichah at once.
- The brothers of the owner keep the breads outside the Azarah until the shechitah, and then they are brought in. The stand of wood is the game's own. No source says where the breads lie.
- The kohen lays the four breads on the hands of the owner one after the other, and the order among the four is a choice.
- When the four breads belong to the kohanim isn't said, only that they do.
- In the Mishkan the owner was sick, because nobody crossed the sea there, and for the breads the wall of Beis Pagi isn't mentioned.
- That an individual brought a todah with forty breads in the midbar is the game's assumption. Nothing was found against it, and nothing that says it. The game says nothing about where the flour came from.
- All forty are brought into the Azarah, which is the game's choice. Only the four have to come to the tenufah.
- The asham: Vayikra 5:14-26 and 7:1-7, Shegagos 9:1-8, Gezeilah 7:1-10 and 8:13, Me'ilah 1:3-5, Teshuvah 1:1 and 2:9-10, Maaseh Hakorbanos 3:6, 3:12-15, 4:11, 5:6, 9:1, 10:3, Pesulei Hamukdashin 4:22 (a ram in its second year, worth two selaim). Left out: a shifchah charufah, the nazir and the metzora (Shegagos 9:1). The asham taluy is a mission of its own.
- The asham: that the person who gets his money back waits below, and that the treasurer of hekdesh does, is invented, and so are all their words. By the Rambam the money only has to be given back before the asham is offered, and it doesn't matter where. In the midbar he can't pick the worker's wages (a wall) or the figs (work in the Beis Hamikdash). The tears are the game's own, as with the chatas.
