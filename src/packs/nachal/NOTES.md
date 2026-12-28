# The stream of Bayis Shlishi

Yechezkel 47:1-12. Read in Hebrew: the pesukim with Rashi, Radak, Malbim and Metzudas David; Yoma 77b-78a; Tosefta Sukkah 3:3; Yerushalmi Shekalim 6:2; Sanhedrin 100a. The translations are our own.

## What has a source
- The water comes from under the threshold, passes south of the Mizbeach and shows at the south side of the eastern gate (47:1-2). Rashi (47:2): the gate of the outer court. With `s3har: 500` (the Radak) it is measured from the eastern gate of Har Habayis.
- Yechezkel is led out by the north and around on the outside (47:2).
- As thin as the horns of a locust, and at the gate as wide as the mouth of a small jug (Yoma 77b).
- After 1,000, 2,000 and 3,000 amos: ankles, knees, waist. After 4,000 it can't be crossed, on foot or swimming (47:3-5; Yoma 77b). Up to the waist one crosses. The amos are at their true length.
- Very many trees on both banks, every kind of fruit, new fruit every month, leaves for healing (47:7, 47:12; Radak and Metzudas David: laid on a wound).
- It goes on east to the Aravah and the sea, which is healed (47:8).

## Guesses
- How wide the stream is, its bends, how steeply the land falls, and the hills. How deep the water is between the marks.
- How it passes the wall of Har Habayis: an opening next to the gate.
- That there is earth with trees along the water on Har Habayis too. They start 210 amos from the gate, far outside the courts. The pasuk doesn't say where the trees start.
- Which trees stand where. The poles and heaps of stones at the marks. The friend and the measuring line.
- That the player's Yisrael has no staff, pouch or shoes on the way, since he comes from Har Habayis.

## Left out on purpose
- The man with the line, whom Yechezkel saw, is not shown.
- The fishermen (47:10), who are at the sea. The purposes of the water in Zechariah 13:1 and 14:8. Shehecheyanu on the new fruit.

## For a rav
- May trees grow on Har Habayis outside the courts? The game shows them there.
- Is the fruit on the banks free for everybody, without terumos and maasros? The game only mentions the brachah.

## How it works
`layout.js` has the course (`plan.nachal`), and cuts the paving and the wall of Bayis Shlishi. `draw.js` is fetched when the player comes near. The walk outside is a floor with an open height, which the search for the arrows doesn't know, so along the water the arrows go by `plan.routes`. Water deeper than the waist takes the player 40 amos along (`swept`). The button passes over a part of the way. The trees use the shapes of `regel/land.js`.

Tests: `node tools/tests/nachal.mjs [phone]`, and `auto.mjs 8 - shlishi nachal`.
