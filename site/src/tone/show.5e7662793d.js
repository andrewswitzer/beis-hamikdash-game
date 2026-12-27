// "See the jokes": what each humor level lets through, word for word, before anybody picks it. The lines come from lines.js, so the page can't
// promise something else than the game. `back` is where the page returns to. `only` keeps it to one level, for a player whose parent chose it.
import { asIs, T } from '../engine/lang.js';
import { KINDS, LEVELS } from './index.js';
import { LINES } from './lines.js';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = T(x); return e; };
// A few of each kind to begin with. tools/tests/tone.mjs checks that they are still in the game.
export const FIRST = {
  warm: ['I looked for something to correct. I did not find it.', 'The Rambam really does discuss the dog.', 'Out and back, up and down. You didn’t drop anything. You are the most surprised of all.', 'Shut. Your partner gives it a pat, like a donkey that behaved well.'],
  joke: ['My cousin said that he has room for us. He also said that to eleven other cousins.', 'I packed everything. Bread, olives, more olives. I forgot my cloak.', 'Oy. At my age, I fall in installments.', 'Slow down! I guard the gate, not the goalposts.', 'Very fine log. There is a small worm in it, but he is quiet.'],
  geo: ['You know him? That donkey wakes up the whole town. The baker is married to my mother’s cousin!', 'Shimon the tall one? Then you are the neighbor with the ladder! He says that he will give it back.', 'You are connected by your neighbor, his partner and a lot of clapping.', 'He fixed it in one morning. Then somebody borrowed the ladder. You see the problem.', 'So there are fourteen after all! I will tell them at home. No, I will not. They will want him to come for supper, and there is no more soup.'],
  stray: ['Fifteen steps. I counted sixteen. I will not mention it to anyone.', 'These sandals were a terrible idea for three days of walking.', 'He looks like someone from Lod. I always say Lod. I have never been right.'],
  tender: ['I am sorry. I told myself that I would not cry. I also told that to my wife, and she gave me a cloth to take along.', 'Now I bring my own lunch. My wife packs it. Bread, olives, and a note that says: this is yours.', 'You lost your voice, your scarf and your neighbor. It was the best day of the year.', 'So you do listen. I will be careful what I say from now on.'],
  prank: ['Say that the recount was rigged too', 'Don’t be sad. Somebody has to come in second, third and fourth!', 'I went to the left. Everybody went to the left. And then came you.', 'Eight in the air was easy. It is the floor that I never practiced.'] };
const DO = 'You can also do silly things yourself: taunt the others in the race, break up the dancing, clown around, or jump into the fire on the Mizbeach. Each of them has its price.';
const whole = kind => Object.keys(LINES[kind]).filter(t => !/\{\w+\}/.test(t) && t.length > 14);
const list = lines => { const u = el('ul', 'jokes'); for (const t of lines) { const i = el('li'); i.textContent = asIs(t); u.append(i); } return u; };
export function show(ui, n, back, only) {
  const now = LEVELS.find(l => l.n === n);
  ui.sheet(s => {
    s.append(el('h2', '', 'What you hear at each level'));
    if (!only) { const tabs = el('div', 'tones'); for (const l of LEVELS) { const b = ui.button(l.name, () => show(ui, l.n, back)); b.setAttribute('aria-pressed', l.n === n); tabs.append(b); } s.append(tabs); } else s.append(el('h3', '', now.name));
    s.append(el('p', '', now.what));
    if (!now.kinds.length) s.append(el('p', 'note', 'Nobody jokes. In the place of each joke somebody says a plain line, such as these:'), list(FIRST.joke.map(t => LINES.joke[t]).filter(Boolean)));
    for (const k of [...now.kinds].sort((a, b) => (a === 'warm') - (b === 'warm'))) { // the jokes first
      const all = whole(k), box = el('section', 'kind'); let some = list(FIRST[k]); box.append(el('h3', '', KINDS[k])); if (k === 'prank') box.append(el('p', 'note', DO)); box.append(some);
      if (all.length > FIRST[k].length) { const b = ui.button(`Show all ${all.length}`, () => { const every = list([...FIRST[k], ...all.filter(t => !FIRST[k].includes(t))]); some.replaceWith(every); some = every; b.remove(); }, 'more'); box.append(b); } s.append(box);
    }
    const out = Object.keys(KINDS).filter(k => !now.kinds.includes(k)); if (out.length) { const box = el('section', 'kind'), u = el('ul'); for (const k of out) u.append(el('li', '', KINDS[k])); box.append(el('h3', '', 'Left out at this level'), u); s.append(box); }
    s.append(el('p', 'note', 'At every level, the jokes are about people, and never about Hashem, the avodah or the korbanos.'));
    const a = el('div', 'acts'), b = ui.button('Back', back, 'go'); b.dataset.esc = ''; a.append(b); s.append(a);
  }, 'menu wide');
}
