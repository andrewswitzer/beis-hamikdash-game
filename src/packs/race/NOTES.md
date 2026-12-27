# The race to Yerushalayim

Mishnah Pesachim 8:3: a father tells his children that he slaughters the korban pesach for whichever of them comes up first to Yerushalayim. In the game it is a real race, on four roads and seven rides, and the player learns to get better. It opens from the list of games (`race-up`).

## Files
- `drive.js`: how a ride moves, and `pilot()`, who drives by himself. No drawing in it, so a race can be run without a picture (`solo()`).
- `rides.js`: the numbers of each ride. `tracks.js`: the four roads as bends and heights, and the line that a good driver takes.
- `world.js`: the land, the gate, the boards at the bends. `beasts.js`: what is ridden. `game.js`: the race itself. `refs.js`: the sources.
- The camel is `src/figures/camel.js`, made by `tools/sculpt/make.mjs`.
- Test: `node tools/tests/game-up.mjs tag phone|desk road ride who level how`. It drives a whole race with the buttons, and prints the place, the time and the last page.

## Where the skill is
- Turning and slowing down share one grip. Whoever is too fast in a bend slides wide and falls, and a high cart tips over.
- Slow down before the bend, come from the outside, pass close to the inside. The sign of the next bend turns red when it is too late to go on like this.
- Urging costs breath. Whoever uses all of it has to go slowly for a while, and a donkey stands still.
- Measured without a picture, on all four roads and all seven rides: never slowing down, always urging, and staying in the middle of the road each lose to good driving. A driver with keys who dares a little too much is slower than a careful one.
- The brothers and sisters move by the same rules as the player. The level changes only how strong their ride is and how much they dare.
- After the race the page says at which bend the most time was lost, and why.

## Sources
Read for this: Mishnah Pesachim 8:3 and Pesachim 89a with Rashi (his own head and most of his body; Rabbi Yochanan: he said it to make them quick for mitzvos; the Gemara and Rashi: all of them were counted on the korban from the start; it happened that the daughters came first, and were found quick); Rambam, Korban Pesach 5:3 and 5:8–9 (whoever is fifteen mil or more from the wall at sunrise is too far away, so the race is only the last stretch, and the road from Yafo begins at Beis Choron); Sanhedrin 32b with Rashi, and Rambam, Rotzeach 13:11–12 (two camels on the climb of Beis Choron: the loaded one goes first); Mishnah Tamid 3:8 (the smell of the ketores as far as Yericho); Rambam, Rotzeach 13:1–2 (unloading an animal that lies under its load, helping it up, and loading it again).
The Rambam doesn’t bring this mishnah in Hilchos Korban Pesach.

## Our own, not from a source
- The names and characters of the four brothers and sisters, everything they say, and what they ride.
- The bends, heights and lengths of the roads. Only the narrow climb of Beis Choron is from the Gemara.
- That Abba and Imma stand inside the gate. The Mishnah doesn't say where the father waits.
- That the race waits while the player helps the man with the donkey, and that the medal is one better for it.
- Playing as a daughter belongs to this game only.
- Jokes are about people, animals and the road, never about the korban or the city.

## Not done
Nothing: the Hebrew is in, and the narrator, the men on the road and the brothers and sisters are recorded in both languages.
