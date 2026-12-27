# Levels of difficulty

Four levels: Guided (the game as it was, and the default), Reminded, On your own, By heart. The halacha is the same on all of them. What changes is how much the game says, and when.
So far only the olah of a Yisrael, brought by a kohen in Bayis Sheini (every animal). `levelled()` in `index.js` decides. Any other mission is the guided `Mission`, unchanged.

## How it works
- `Open extends Mission`. The steps come from the mission itself. `did` is the list of what was done, in the order it was done; `cur` is the step that was chosen. `i` stays the furthest step reached in the usual order, because what is drawn (the animal, the blood, the kohen with the wine) goes by it. Code that asks "was this step done?" uses `m.passed?.(id) ?? ...`, never `m.i`.
- E opens a list of what can be done where he stands. It never says which is right, and it has no order. "Say that the korban is finished" is on it once the shechitah is done.
- Worth of a step: 1, 2, 3 or 4 times the guided points. Half when he was reminded. Thoughts, wrong places and spilled blood have the same results as in the guided game. On levels 3 and 4 they are told at the end.
- The mark "by heart": level 4, nothing forgotten, no fine, no hint, no going back. Saved in the preferences as `marks`.
- A new korban can be opened when each of its steps has a row in `STEPS`.

## Sources
- Kiyor: without it the avodah is pasul (Bias Hamikdash 5:1). The shechitah is kosher by anyone, and what needs a kohen begins at the kabbalah (9:6).
- Semichah left out: valid and atones, but counted as if it had not (Ma'aseh Hakorbanos 3:12).
- Mum: Issurei Mizbeach 1:4 for whoever knowingly slaughters it, and 1:1 that it is not accepted.
- One throw instead of two: atones (Pesulei Hamukdashin 2:1). The rest of the blood: Ma'aseh Hakorbanos 5:6 and 19:4.
- Salt left out: valid, and knowingly with no salt at all malkus (Issurei Mizbeach 5:11-12).
- The olah not burned yet: at night too (Ma'aseh Hakorbanos 4:2-3).
- Flour and wine left out: valid, and they can be brought even ten days later. What was already put in a kli shares is pasul after the night (2:12).

## Guesses and what isn't judged
- GUESS: nothing is said about bringing the flour before the olah is on the fire. No source was found for what follows. The wine can only be taken after the olah is on the fire, because the kohen with the jug comes then.
- Taking off the hide waits until the blood was thrown (Ma'aseh Hakorbanos 5:18). Here it cannot be done earlier, because the hands hold the bowl. What would follow was not found.
- The owner who says that he never leaned, and the kohen who raises his eyebrows about the salt, are made up. They say only what a person there could have seen.
- RAV: the kiyor left out is told at the end on levels 3 and 4 with "the korban is pasul", without saying what the owner has to bring now.

## Tests
`tools/tests/levels.mjs` plays a korban on a level, with steps left out, wrong thoughts, a mum, going back or refreshing (see its first line). `tools/tests/levels-more.mjs` checks the first page, Preferences, the sunset, watching, and the plates over the gates.
