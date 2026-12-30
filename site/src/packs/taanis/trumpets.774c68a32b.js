// Blowing on a public fast. The chazan hakneses calls “tik’u”, and it is tekiah, teruah, tekiah; then “hari’u”, and it is teruah, tekiah, teruah, and so on for seven brachos. Between the call and the trumpets the one who davens says “Mi she’anah” (Rambam, Taaniyos 4:15-17; the words 4:6-13). The shofar stops first and the trumpets go on, since the mitzvah of the day is the trumpets (1:4).
// How long each one lasts here is a guess for the game.
import { T } from '../../engine/lang.js';
import { looks, pads as makePads, tally, later, el, clamp, tall } from '../../games/kit.js';
import { from, rh, taan, shofarSound } from '../days/more.js';
const F = from('Rambam, Taaniyos', 'Mishneh Torah, Fasts'), PX = 74, LINE = 74, LEN = 1.8, GAP = .55, CALL = 9.3, SETS = 7, KIND = { tekiah: 'Long', teruah: 'Broken' };
export const band = { list: [], horns: [], mine: null }; // those who blow beside the player, from the stage of the mission
const ANSWERED = ['Avraham on Har Hamoriah', 'Moshe and our fathers at Yam Suf', 'Yehoshua in Gilgal', 'Shmuel in Mitzpah', 'Eliyahu on Har Hakarmel', 'Yonah in the fish', 'David and his son Shlomo in Yerushalayim'];
export const fastGame = {
  id: 'taanis-trumpet', name: 'Seven times the trumpets', what: 'Listen what he calls, and blow long or broken', goal: 'Hold for a long sound, and press quickly for a broken one', kind: 'skill', role: 'kohen', music: 'none', hidden: true,
  start(api) {
    const css = el('link'); css.rel = 'stylesheet'; css.href = new URL('../levi/levi.55d04b3920.css', import.meta.url).href; looks(api); api.layer.append(css);
    const card = el('div', 'levi-card'), word = el('b'), strip = el('div', 'levi-strip'), roll = el('div', 'levi-roll'), line = el('i'), note = el('small'); strip.append(roll, line); card.append(word, strip, note); api.layer.append(card); note.textContent = T('Tik’u: long, broken, long. Hari’u: broken, long, broken.');
    let t = 0, i = 0, ok = 0, over = false, voice = 0, presses = 0, at = CALL; const all = [], calls = [], pads = makePads(api, [{ id: 'blow', text: 'Blow', key: ['Space', 'KeyD'], label: 'Space', press: () => { presses++; } }]), sum = tally(api, pads), wait = later();
    const bar = (cls, a, b, low, high = 26) => { const e = el('span', cls); e.style.cssText = `left:${a * PX}px;width:${(b - a) * PX}px;bottom:${low}px;height:${high}px`; roll.append(e); return e; };
    for (let set = 0; set < SETS; set++) {
      const up = set % 2 === 0; calls.push({ at: at - CALL + .3, text: up ? 'Tik’u, bnei Aharon, tik’u!' : 'Hari’u, bnei Aharon, hari’u!' }, { at: at - CALL + 3.1, text: `He who answered ${ANSWERED[set]}, He will answer you` }); for (let k = 0; k < 3; k++) { const kind = (k === 1) === up ? 'teruah' : 'tekiah', q = { a: at, b: at + LEN, kind, set, held: 0, n: 0 }; q.top = bar('', q.a, q.a + LEN * .5, 66); q.bars = set > 1 ? [bar('high', q.a, q.b, 14)] : kind === 'tekiah' ? [bar('high', q.a, q.b, 14)] : Array.from({ length: 5 }, (_, j) => bar('high', q.a + j * LEN / 5, q.a + (j + .62) * LEN / 5, 14)); if (set > 1) { q.bars[0].textContent = '?'; Object.assign(q.bars[0].style, { color: '#fff', textAlign: 'center', fontWeight: 700, lineHeight: '26px' }); } all.push(q); at = q.b + GAP; } at += CALL - GAP; }
    const d = api.plan.spots['taanis-stand'], s = api.scale, y = api.floor(d.x, d.z), thin = tall(); api.walk(false); api.put(d.x, d.z, -Math.PI / 2); api.camera({ pos: [d.x + (thin ? 11 : 8.6) * s, y + 3.9 * s, d.z + (thin ? 2 : 3.6) * s], look: [d.x, y + (thin ? 1.4 : 4) * s, d.z + (thin ? .4 : 1) * s] }); word.textContent = T('Listen…');
    return {
      tick(dt) {
        if (over) return; t += dt; wait.tick(dt); roll.style.transform = `translateX(${LINE - t * PX}px)`; const q = all[i], down = pads.held('blow'); api.pose(down ? 'trumpet' : null, 1); band.mine?.(down);
        if (down && (voice -= dt) <= 0) { voice = .2; for (const f of [440, 660]) api.sound.tone?.(f, .26, .035, 'sawtooth'); } if (!down) voice = 0;
        const c = calls[0]; if (c && t >= c.at) { calls.shift(); const { text } = c; word.textContent = T(text); api.speak(text); }
        if (!q) { over = true; return done(); }
        if (t >= q.a && !q.on) { q.on = true; presses = down ? 1 : 0; [q.top, ...q.bars].forEach(e => e.classList.add('now')); shofarSound({ sound: api.sound }, [[0, LEN * .5, q.kind]], .1); band.horns.forEach(f => f.toot(LEN * .5)); band.list.forEach(f => f.toot(LEN)); const soft = q.set > 3 ? 0 : .016; if (soft) for (let j = 0; j < (q.kind === 'teruah' ? 5 : 1); j++) wait(j * LEN / 5, () => { for (const f of [444, 664]) api.sound.tone?.(f, q.kind === 'teruah' ? .2 : LEN * .9, soft, 'sawtooth'); }); }
        if (q.on && down) q.held += dt; if (q.on) q.n = presses;
        if (t >= q.b) {
          const long = q.held > LEN * .6 && q.n <= 2, broken = q.n >= 3, good = q.kind === 'tekiah' ? long && !broken : broken; if (good) { ok++; sum.right('blow'); } else sum.wrong(null, ['blow']); for (const e of q.bars) { e.className += good ? ' yes' : ' no'; if (e.textContent) e.textContent = T(KIND[q.kind]); }
          word.textContent = T(good ? 'Just right' : q.held < .15 ? 'Blow with them' : q.kind === 'tekiah' ? 'This one was long. Hold it' : 'This one was broken. Press quickly'); i++; presses = 0; }
      },
      end() { api.pose(null); band.mine?.(false); }, debug: () => ({ t, i, on: !!all[i]?.on, kind: all[i]?.kind, ok }),
    };
    function done() { api.pose(null); band.mine?.(false); pads.show(false); card.hidden = true; const n = ok / all.length; api.finish({ part: clamp(n), medal: n >= .88 ? 'gold' : n >= .66 ? 'silver' : n >= .4 ? 'bronze' : null, title: n >= .88 ? 'All of Har Habayis heard you' : n >= .4 ? 'It went up from the whole mountain' : 'The others blew loudly enough for you too', lines: [`${ok} of ${all.length} were just right.`, 'Today the trumpets are long and the shofar is short. On Rosh Hashanah, in the Mikdash, it is the other way around.'], src: [F(1, 4), F(4, 17), taan(2, 5), rh(3, 4), rh(3, 3)], score: sum.points, show: `${sum.points} points` }); }
  },
};
