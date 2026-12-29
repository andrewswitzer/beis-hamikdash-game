import { BYE, FOLK, suits, SRC, LINES, QUIET, KOHEN, LEVI, WAY, THANKS, MOURNER, WRONGS, GEO, NO_GOSSIP } from '../data/people.js';
import { FURTHER, TANGENTS } from '../data/tangents.js';
import { T } from './lang.js';
import { SORRY } from '../people/words.js';
import { talk, gesture } from './actors.js';
// Things to do with the people the player meets. `on` gives {zone(), role(), allowed(), scene(show, person, then), bonus(id, points, text), wrong(rule), hit(rule, verb), quietly()}.
const fill = (t, w) => t.replace('{town}', w.town).replace('{side}', w.side).replace('{name}', w.name);
export class People {
  constructor(ui, on) { Object.assign(this, { ui, on, n: 0 }); }
  get mourning() { return MOURNER.line.text; }
  speak(p, name, text) { if (p?.userData.kind === 'woman') return; if (p?.userData.act) { const secs = Math.min(7, 1 + text.length * .06); talk(p, secs); gesture(p, ['talk', 'explain', 'talk'][text.length % 3], { len: secs }); } this.on.speak(name, text); } // only the men have voices
  next(list) { return list[this.n++ % list.length]; }
  // What fits the building or the place he is in (FOLK). The crowd tells it to everybody in it.
  folk(p) { return p?.userData.folk || this.on.folk?.() || FOLK.other; }
  // The town of a mission, when people come from there to this building. Otherwise another one that stays the same for him.
  home(p, town, n) { const { from } = this.folk(p); return from.some(q => q.town === town) ? town : from[Math.abs(n || 0) % from.length].town; }
  fit(p, list) { return list.filter(l => suits(this.folk(p), l)); }
  few(p) { return p.userData.kind === 'kohen' && !!this.folk(p).few; }
  // In the camp of Yisrael people talk as they do just outside the Mishkan.
  place() { const z = this.on.zone(); return z?.startsWith('machane') ? 'har' : z; }
  // Everyone has a name and a home, and keeps them.
  who(p) { const u = p.userData, i = u.id, { names, from, levi } = this.folk(p); return u.who ||= { name: names[(i * (names.length % 7 ? 7 : 5) + 3) % names.length], ...(levi && u.kind === 'levi' ? { town: levi } : u.camp && from.find(q => q.town.toLowerCase().endsWith(` ${u.camp}`)) || from[(i * 7 + 1) % from.length]) }; }
  title(p) { const w = this.who(p); if (this.few(p)) return this.folk(p).few; return { woman: this.folk(p).guest, kohen: `${w.name}, a kohen on duty`, levi: `${w.name}, a levi` }[p.userData.kind] || `${w.name}, from ${w.town}`; }
  // What he may say, with his home filled in. A line about the side of the camp is only for those who camp on one, so not for the leviim.
  lines(p) { const z = this.place(), w = this.who(p); if (this.few(p)) return [{ id: 'shalom', text: 'Shalom.' }]; if (p.userData.grief) return [p.userData.grief.line]; return this.fit(p, p.userData.kind === 'kohen' || ['yisrael', 'kohanim', 'south', 'between'].includes(z) ? QUIET : LINES.filter(l => l.at.includes(z) && (w.side || !l.text.includes('{side}')))).map(l => ({ ...l, text: fill(l.text, w) })); }
  say(p, line, src) { const w = this.who(p), text = fill(line.text, w); this.speak(p, w.name, text); this.ui.ask(this.title(p), text, [{ text: 'Go on', esc: true, go: () => {} }], null, src); }
  menu(p) {
    const k = p.userData.kind, z = this.place(), inside = this.on.quietly(), open = ['har', 'out', 'nashim', 'cheil'].includes(z), on = this.on, few = this.few(p), list = [], add = (text, go) => list.push({ text, go });
    if (p.userData.bumped != null && on.forgive) add('Say you are sorry', () => { on.answer(SORRY.text); on.scene('shalom', p, () => { on.bonus('sorry', 5, 'Said sorry'); this.say(p, on.forgive(p)); }); });
    if (k === 'woman') add(`Point out the way to ${this.folk(p).gate}`, () => on.scene('showway', p, () => { on.bonus('way', 5, 'Showed someone the way'); this.say(p, this.next(this.fit(p, THANKS.way)), SRC.way); }));
    else {
      add('Say shalom', () => on.scene('shalom', p, () => { on.bonus('shalom', 3, 'Was first to say shalom'); this.say(p, this.next(this.lines(p).length ? this.lines(p) : this.fit(p, QUIET)), SRC.shalom); }));
      if (p.userData.grief) add(p.userData.grief.ask, () => this.comfort(p)); if (!few) add('Play Jewish geography', () => this.geo(p, this.title(p), this.who(p)));
      if (k === 'kohen' && this.fit(p, KOHEN).length) add('Ask what he is doing today', () => this.say(p, this.next(this.fit(p, KOHEN)))); if (k === 'levi' && this.fit(p, LEVI).length) add('Ask him about the song', () => this.say(p, this.next(this.fit(p, LEVI)), SRC.shir));
      if (!few) add('Ask him the way', () => on.scene('point', p, () => this.say(p, this.next(this.fit(p, WAY)))));
      if (open && k === 'man') { if (this.fit(p, THANKS.water).length) add('Give him water to drink', () => on.scene('water', p, () => { on.bonus('water', 5, 'Gave a traveler water'); this.say(p, this.next(this.fit(p, THANKS.water)), SRC.water); })); add('Help him with his load', () => on.scene('load', p, () => { on.bonus('load', 5, 'Helped someone with his load'); this.say(p, this.next(this.fit(p, THANKS.load)), SRC.load); })); }
    }
    if (on.allowed()) { add('Tell gossip about somebody', () => on.scene('gossip', p, () => on.wrong(WRONGS.gossip))); if (k !== 'woman' && k !== 'boy') { add('Shame him in front of everybody', () => on.scene('shame', p, () => on.wrong(WRONGS.shame))); add('Raise your hand to hit him', () => on.hit('yisrael-59')); add('Hit him', () => on.hit('yisrael-60')); } }
    this.ui.choose(this.title(p), inside ? 'He speaks quietly here.' : '', list, 'Walk on');
  }
  // The way out of any talk. It is the last choice, Esc picks it, and it costs nothing. `back` goes on with what the player was doing.
  bye(p, w, back) { const [text, answer] = this.next(back ? BYE.work : BYE.free); return { text, esc: true, go: () => { this.on.answer(text); this.speak(p, w.name, answer); this.ui.say(`“${answer}”`); back?.(true); } }; }
  comfort(p) { const m = p.userData.grief; this.speak(p, this.who(p).name, m.said.text); this.ui.ask(this.title(p), `“${m.said.text}”`, [{ text: m.right.text, mark: ['comfort you'], go: () => (this.on.answer(m.right.text), this.on.scene('comfort', p, () => { this.on.bonus('mourner', 10, 'Comforted a mourner'); this.ui.ask(this.title(p), m.after.text, [{ text: 'Go on', esc: true, go: () => {} }], null, m.src); })) }, { text: m.wrong.text, go: () => (this.on.answer(m.wrong.text), this.ui.ask('Those are the words for someone else', m.nidui, [{ text: 'Say it the right way', go: () => this.comfort(p) }], null, m.src)) }, this.bye(p, this.who(p))], m.about, m.src); }
  // The game of finding out how two people are connected. `back` runs when it is over.
  geo(p, title, w, back, seed) { const list = this.fit(p, GEO); this.connect(list[(seed ?? this.n++) % list.length], p, title, w, back); }
  // One talk. A short one may go on into a long one (`far`): then `steps` counts on, and the chain of everybody who comes into it is shown as it grows.
  connect(g, p, title, w, back, steps = 0, far) {
    const met = new Set(), first = steps, chain = end => `${T('From him to you:')} ${[w.name, ...met, end ? 'you' : '…'].map(q => T(q)).join(document.body.dir === 'rtl' ? ' ← ' : ' → ')}`;
    const on = { text: back ? 'Get back to the korban' : 'Go on', esc: !back, go: () => back?.() }, further = { text: FURTHER, go: () => { this.on.answer(FURTHER); this.connect(this.tangent(p, w), p, title, w, back, steps - 1, true); } };
    const at = (key, note) => {
      const q = g[key], text = fill(q.text, w); steps++; for (const n of q.so || []) met.add(n);
      if (q.link) return this.on.scene('shalom', p, () => { this.on.bonus(far ? 'geo-far' : 'geo', 5, far ? 'Followed the family to the end' : 'Found a connection'); this.speak(p, w.name, text); this.ui.ask('You are connected!', `“${text}”`, far || !this.tangent(p, w, true) ? [on] : [further, on], [...(far ? [chain(true)] : []), `It took ${steps - 1} questions. ${q.link}`, ...(q.tell ? [q.tell] : [])], g.src); });
      this.speak(p, w.name, note && key === 'start' ? 'Stories about people, no. Relatives, yes. Who do you know?' : text);
      this.ui.ask(title, `“${text}”`, [...(far ? q.opts : q.opts.map(([text, to]) => ({ text, to }))).map(({ text, to, so }) => ({ text, go: () => { if (so) met.add(so); this.on.answer(text); at(to); } })), ...(key === 'start' && !note && !far ? [{ text: NO_GOSSIP.opt, go: () => { this.on.answer(NO_GOSSIP.opt); at(key, NO_GOSSIP.text); } }] : []), this.bye(p, w, back)], note || (far ? chain() : steps === first + 1 ? 'Find out how the two of you are connected.' : null), note ? SRC.gossip : null);
    }; at('start');
  }
  // Every man has his own long talk, the one that is recorded in his voice. Without voices they take turns. Where his own doesn't fit, he has none.
  tangent(p, w, look) { const v = this.on.voice?.(w.name), list = this.fit(p, TANGENTS); return v ? list.find(g => g.voice === v) : look ? list[0] : this.next(list); }
}
