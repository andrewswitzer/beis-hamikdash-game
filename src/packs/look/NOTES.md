# Looking around without being a person

"Look around" on the first screen, in the list of things to do and in the list of every activity. A page before it says that it is only for looking. From there one press leads to the Kodesh Hakodashim, or he starts at the entrance.

## What is different
A walk with `guest: true` (`walk(choice, seed, { guest: true })` in src/data/catalog.js, begun with `w.pick.guest(building)`):
- `may()` in main.js says yes to every zone, so there are no warnings, no witnesses and no chase. Walls stay walls, and doors open by themselves.
- No figure, footsteps, jumping, crouching, ladders, falling, points or things to do. People don't see him, and nobody waits for him.
- In the holy places (`plan.holy`) he goes at a walk, also with Shift.
- The card at the top says all the time that he only looks. In the Heichal and the Kodesh Hakodashim it says who goes in there.
- The button "What do I do now?" (Y) is "Where to look": a list of places to be brought to, the other buildings, and a way to take part. On the large map a place has "Take me there".

`w.explore`: `ask(building, back)`, `list()`, `stand(place)`, `go(place)`, `places()`.

## Sources
- The Kohen Gadol alone goes into the Kodesh Hakodashim, on Yom Kippur for the avodah: Rambam, Bias Hamikdash 2:1. The words are those of src/packs/court/texts.js.
- A Kohen goes into the Heichal for an avodah or to bow: Rambam, Bias Hamikdash 2:4, also from there.
- That a view without a person raises no question of going in is how the game is made, and not a ruling.

## Test
`node tools/tests/look.mjs [phone] [building,...]`
