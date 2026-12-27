# The large map
- Opens from the small round map, with the key "." and from "What do I do now?". Drawn from the plan, so a new room or building is on it by itself: its zones, `spots.altarFire`, `spots.kiyor`, and doors whose `say` begins with "This is Shaar ...". Two more gates are named in `places.js`.
- Red stripes: where the player may not go now, by the same rule as at the entrance itself (role, day, building, and the task he is doing). The map never leads him there, and never through there.
- "Lead me there" works in a free walk and in the middle of a task. After it the arrows of the task come back. The core asks `w.toward(me)` before the arrows of the task; null means nothing was picked.
- No map where finding the way is the task: the journey for the regel, and steps with `find`. On the harder levels the names are there, but not the place of the task.
- Tunnels and roofs aren't drawn, because they lie over or under other places.
- Test: `node tools/tests/map.mjs [phone|side] [en|he|mixed] [buildings|task]`.
