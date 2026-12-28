# The road to the city of Bayis Shlishi

Yechezkel 48. Read in Hebrew: the pesukim with Rashi, Radak, Malbim and Metzudas David, and Rashi on 40:5 and 45:4. The translations are our own.

## What has a source
- The Bayis is in the north and the city in the south (Rashi 40:5). From Har Habayis to the city is 45 mil, 90,000 amos (Malbim 48:35, and the numbers of 48:8-20).
- South of Har Habayis the rest of the kohanim's strip, "a place for houses" (45:4, 48:10): 4,750 kanim. Then the strip of the Leviim, 10,000 kanim, which is not sold and not exchanged (48:13-14). Then the open belt, 250 kanim (48:17), and the city, 4,500 kanim on each side (48:16, 48:30).
- No houses and no fields in the belt (Rashi 48:17), no sowing and no planting (Radak 48:17), and it is there for the beauty of the city (Metzudas David 48:15).
- Food for the workers of the city, who come from all the shevatim (48:18-19, Radak, Metzudas David).
- Twelve gates by the names of the shevatim (48:31-34), in the order of the Malbim (48:31).
- The name of the city (48:35, Radak). The game doesn't write the name, because it contains the Shem. It only says where it stands.

## Guesses
- The road itself, its bends and hills, the houses, trees and fields. Its length: about 740 amos for 90,000. The button shows the real distance, on a scale that differs for each strip.
- The heaps of stones at the borders.
- How the wall, the towers and the gate look, and their height. The houses that can be seen through the gate. The city itself is not built: the road ends in the gate.
- The people, and what they say.

## For a rav
- The game shows the walls of the future city from outside, and a street through the open gate. Is that acceptable?
- The Radak and the Rambam read some of these chapters differently. The road follows Rashi and the Malbim only.

## How it works
A place of its own beside the building (`aside: 'shlishi'`), made with the land of `regel/land.js`. The missions are listed in Bayis Shlishi and play here: `site: 'derech'`. This needs a small change of `fit` in `src/main.js`, which goes with this branch. The button on Har Habayis (south of z = 300) leads here in the free walk, and the button here passes over a part of the way.

Tests: `node tools/tests/derech.mjs [phone]`, `auto.mjs 8 - derech derech-levi`, and `arrows.mjs` with `ONLY=derech`.
