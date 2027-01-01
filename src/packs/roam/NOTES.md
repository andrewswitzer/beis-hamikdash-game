# Walking on between two activities

After an activity the player stays where he is, at the same hour. People stand waiting with something to do (`waiting.js` decides who, `index.js` places them), and a list inside the game (Y, or the button) holds everything else and the other roles.

## Sources
- A kohen who washed serves all day, and also the night after it, as long as he does not go out, sleep, relieve himself or take his mind off it: Rambam, Bias Hamikdash 5:3. So the washing at the start is left out while he stays in the Azarah.
- Whoever goes out of the Azarah and comes back washes again: 5:3 and 5:5. A new day needs a new washing: 5:8.
- For the avodos of every day a goral decided who does which: Yoma 2:1-2; Rambam, Temidin 4:1. A korban of a Yisrael had no goral.

## Choices, read against the sources
- 5:3 also counts taking his mind off it. The game does not judge that, and it takes small games and a night's sleep as needing a new washing.
- Whoever went out to stay outside needs tevilah (5:4, 5:5). The game shows only the washing, and the line on the screen says that he immerses first. Whoever went beyond Har Habayis counts as having gone out to stay; on Har Habayis and in the Ezras Nashim it counts as a short step outside.
- 5:3 also asks that he did not take his mind off it. So whoever was somebody else in between washes again when he becomes a kohen again.
- The washing is left out however the next activity begins: from the walk, the day of the adventure, the list on the first screen, or the last page. `rinse()` in `src/main.js` asks `w.pick.washed(def)` here, and `turns()` of the clock says whether the day turns. On the harder levels he counts as washed too.
- When a kohen who has washed must wash again, the game says why: a new day, going out of the Azarah, or taking his mind off it. On the harder levels it does not say so, because he has to know it by himself.
- Starting the same activity over, and doing by himself what he only watched, bring the whole activity with its washing.
- A Yisrael with a korban waits only until the end of the eighth hour. This is a safe margin of the game before the afternoon tamid, which is slaughtered at eight and a half hours; no korban follows it except the Pesach (Temidin 1:3).
- The people with a korban stand near the place where the owner waits, each with his own animal.

## For other packs
- A mission with `after: ['id', ...]` is the first one to be offered when one of those ids has just been finished. If it belongs to another role, it stands at the top of the list and changes the role in the same press.
- `make(id, seed, { washed, look })`: `washed: true` is without the washing at the start, `washed: false` always with it, and with the owner looking like the person the player spoke to.
- `w.pick.roam({ role })`, `w.pick.list()` and `w.pick.begin(mission, { seed, look, back })`.

Tests: `tools/tests/roam.mjs [phone]`, and `tools/tests/roam-all.mjs` (every activity from a free walk; `WATCH=1` plays each to its end).

## How the player gets to talk
- After an activity the arrows lead to somebody with something new, without asking. After "Not now" they lead to the next one. "Just walk around" from the first page stays without arrows, as it says there, and so does a walk of whoever turned the arrows off.
- Close by, a sign on the person says "E, Talk to him". A click or a tap on him works too, from up to 30 amos when he can be walked to directly. From farther the arrows lead there.
- What is picked from the list begins at once.
- Test: `tools/tests/talk.mjs [phone]`.
- Test of the washing: `tools/tests/wash.mjs [phone]`.
