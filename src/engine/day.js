import { JOBS, LOTS, NEXT, jobOf } from '../data/missions/avodos.js';
import { RANKS, TASKS, LOST, LEAD, STEADY, THUMB, NOTE, ASKED, ASKS, APART, FIRST_DAY, ORDINARY, WHEN, GADOL, GADOL_NOTE, GADOL_SRC, rank, rankOf, opened, special } from '../data/adventure.js';
import { SRC, COMPLAINTS, SORRY } from '../data/goral.js';
import { allows } from '../tone/index.js';
import { NEW, save } from './save.js';
import { T } from './lang.js';
// What the kohen does today: a Yisrael's korban, or an avodah that he wins in the goral. It also keeps the adventure's experience.
// `on` gives {play(def), goral(opts), home(), hub(sheet), rand()}.
// Offered above the list to somebody who has not finished anything there yet.
const FIRST = ['korban-olah', 'mishkan-kohen-olah', 'olah', 'levi-singer', 'gadol-morning'];
export class Day {
  constructor(ui, on) { Object.assign(this, { ui, on, adventure: false, task: null, a: save.adventure() || NEW() }); }
  keep() { save.setAdventure(this.a); }
  // ---- the adventure's own screen
  hub() {
    this.on.rest();
    this.adventure = true; const a = this.a, r = rank(a.xp), next = RANKS[r + 1], open = opened(a.xp), gadol = a.gadol = a.gadol && open.has('gadol'), groups = [];
    if (a.kind !== 'chol' && !this.found(a.kind).length) a.kind = 'chol'; const chol = a.kind === 'chol', wait = this.waiting();
    groups.push({ name: this.on.dayName(a.kind), note: (gadol && GADOL[a.kind]) || WHEN[a.kind], items: [...wait.map((m, i) => { const did = a.did.includes(m.id), ok = did || !(gadol && a.kind === 'yk') || !i || a.did.includes(wait[i - 1].id); return { name: m.name, what: m.what, did, ok, why: 'After the part before it', go: () => this.offer(m) }; }), ...this.asker(), ...this.dare()] });
    if (chol && !gadol) groups.push({ name: 'Every day', items: TASKS.filter(t => open.has(t.from || t.id)).map(t => ({ name: t.name, what: t.what, ok: true, go: () => this.go(t) })) });
    if (chol && gadol) groups.push({ name: 'Once a year', items: [{ name: 'Prepare for Yom Kippur', what: 'The whole story of the Kohen Gadol, in seven parts', ok: true, go: () => { a.kind = 'yk'; a.did = []; this.keep(); this.hub(); } }] });
    const turn = open.has('gadol') ? { text: gadol ? 'Serve as an ordinary kohen' : 'Serve as the Kohen Gadol', go: () => { a.gadol = !gadol; a.kind = 'chol'; a.offers = null; a.did = []; this.keep(); this.hub(); } } : null; this.keep();
    this.ui.hub({ day: a.day, name: RANKS[r].name, level: r + 1, xp: a.xp, from: RANKS[r].xp, to: next?.xp, next: next?.name, note: gadol ? GADOL_NOTE : NOTE, src: gadol ? GADOL_SRC : null, groups, turn, sleep: () => this.over(), rested: groups[0].items.every(t => t.did),
      ahead: RANKS.slice(r + 1).map(q => ({ name: q.name, xp: q.xp, what: q.brings })),
      text: () => save.toText(this.a), load: t => { const d = save.fromText(t); if (!d) return false; this.a = d.adventure; this.keep(); if (Object.keys(d.prefs).length) save.setPrefs(d.prefs); return true; }, fresh: () => { this.a = NEW(); this.keep(); }, again: () => this.hub(), back: () => { this.adventure = false; this.on.leave(); } });
  }
  // ---- what a day brings. `found` is everything that there is to do in Bayis Sheini on such a day.
  found(kind) { return this.on.found(kind, this.a.gadol ? 'gadol' : 'kohen').filter(m => !APART.test(m.id)); }
  // On an ordinary day three things wait, and what he has never done comes first. They stay the same until he sleeps.
  waiting() {
    const a = this.a, all = this.found(a.kind); if (a.kind !== 'chol') return all; const get = l => l.map(id => all.find(m => m.id === id)).filter(Boolean); let l = a.offers && get(a.offers); if (l?.length) return l;
    const mine = a.gadol ? all : all.filter(m => rankOf(m.id) <= rank(a.xp)), often = m => Math.max(a.done[m.id] || 0, this.on.done(m.key || m.id)), mixed = mine.map(m => ({ m, n: often(m), k: Math.random() })).sort((p, q) => p.n - q.n || p.k - q.k).map(q => q.m);
    l = a.day === 1 && !a.gadol ? get(FIRST_DAY) : []; if (!l.length) l = mixed.slice(0, 3); a.offers = l.map(m => m.id); return l;
  }
  offer(m) { this.task = { id: 'offer' }; this.on.play(this.on.make(m.id, this.on.rand(), m.choose?.any), false, null, { day: this.a.kind, role: this.a.gadol ? 'gadol' : 'kohen' }); }
  did(id) { if (!this.a.did.includes(id)) this.a.did.push(id); this.keep(); }
  // Somebody who stops him with a question, once on every ordinary day.
  asker() {
    const a = this.a; if (a.kind !== 'chol') return []; const q = ASKS[(a.day - 1) % ASKS.length], did = a.did.includes('asked');
    return [{ name: q.who, what: did ? 'You answered him' : 'He stops you, and wants to ask you something', did, ok: !did, go: () => {
      const end = right => { const up = right ? this.gain(ASKED) : ''; this.did('asked'); this.ui.ask(right ? 'Well said' : 'Not quite', q.so, [{ text: 'Go on with the day', esc: true, go: () => this.hub() }], right ? [`You gain ${ASKED} experience.`, ...(up ? [`You have a new rank: ${up}`] : [])] : [`${T('The right answer:')} ${T(q.answers[0])}`], q.src); };
      const k = a.day % 3, l = q.answers.map((text, i) => ({ text, go: () => end(!i) })); this.ui.ask(q.who, q.says, [...l.slice(k), ...l.slice(0, k), { text: 'Not now', esc: true, go: () => this.hub() }]);
    } }];
  }
  // One of the small games of a kohen, another one each ordinary day.
  dare() { const a = this.a, all = a.kind === 'chol' && !a.gadol ? this.on.dares() : [], g = all[(a.day - 1) % all.length]; return g ? [{ name: g.name, what: g.what, kind: 'A challenge', did: a.did.includes(`game-${g.id}`), ok: true, go: () => this.on.dare(g.id) }] : []; }
  dared(id) { if (this.adventure) this.did(`game-${id}`); return this.adventure ? { text: 'Go on with the day', go: () => this.hub() } : null; }
  // The night. After a few ordinary days comes the next special one. A special day that lasts longer, such as a Yom Kippur in seven parts, also ends here.
  turn() {
    const a = this.a; a.day++; a.did = []; a.offers = null; if (a.kind === 'chol') a.plain++; else a.plain = 0; a.kind = 'chol'; if (a.gadol || a.plain < ORDINARY) return this.keep();
    for (let i = 0; i < 24; i++) { const k = special(a.round++); if (this.found(k).length) { a.kind = k; break; } } this.keep();
  }
  // A new morning that came by itself, in the middle of what he was doing. A special day goes on until he sleeps.
  passed() { if (this.adventure && !this.asleep && this.a.kind === 'chol') { this.a.day++; this.a.did = []; this.a.offers = null; this.a.plain++; this.keep(); } }
  go(t) {
    this.task = t; if (t.types) return this.on.play(this.on.make(`korban-${t.types[Math.floor(Math.random() * t.types.length)]}`, this.on.rand(), { animal: 'any', mum: 'maybe' })); if (t.id === 'lead') return this.lead();
    const open = opened(this.a.xp); this.lots = LOTS.filter(l => open.has(l.id)); this.lot();
  }
  play(m, o = m.choose?.any) { this.task = null; this.on.play(this.on.make(m.id, this.on.rand(), o), true); }
  // One mission, after the page where the player chooses which kind of it, if it has one. `ready` runs just before it begins.
  start(m, back = () => this.pick(), ready, go) {
    const play = o => { if (go) return go(o); ready?.(); this.play(m, o); }; if (!m.choose) return play();
    this.ui.menu({ title: m.choose.title, note: m.choose.note, top: [], groups: [{ name: '', items: m.choose.options.map(q => ({ text: q.text, what: q.what, go: () => play(q.opts) })) }], back });
  }
  // ---- free play: everything that the building, role and day offer. The packs decide what is in it.
  pick() {
    this.on.rest(); this.adventure = false; const all = this.on.missions(), groups = new Map(), start = m => this.start(m), first = all.length > 1 && !all.some(m => this.on.done(m.key || m.id)) && FIRST.map(id => all.find(m => m.id === id)).find(Boolean);
    for (const m of all) { const g = m.group || ''; if (!groups.has(g)) groups.set(g, []); groups.get(g).push({ text: m.name, what: m.what, done: this.on.done(m.key || m.id), go: () => start(m) }); }
    const games = this.on.games?.() || []; if (games.length) groups.set('Games', games.map(g => ({ text: g.name, what: g.what, go: () => this.on.game(g.id) }))); // those that belong to this building and role. All the others are under Games on the first screen
    if (this.on.served()) groups.set('The goralos', [{ text: 'Join the morning goralos', what: 'Put out your fingers, and win an avodah of the daily tamid', go: () => this.first() }, { text: 'Run the goral as the memuneh', what: 'Work out who won', go: () => { this.task = { id: 'lead' }; this.lead(); } }]);
    const more = this.on.elsewhere(); groups.set('See more', [...more.map(q => ({ text: q.text, what: q.what, go: () => { this.on.move(q); this.pick(); } })), { text: 'What isn’t here, and why', what: 'Activities that are only in another building', go: () => this.on.gaps(() => this.pick()) }]);
    this.ui.menu({ title: this.on.title() || 'What do you want to do today?', note: all.length || games.length ? '' : `Nothing is ready yet for a ${this.on.who()} here. It is on the way. Until then you can walk around and look, or go where there is more to do.`, groups: [...groups].map(([name, items]) => ({ name, items })), back: () => this.on.home(),
      top: [...(first ? [{ text: first.name, what: `A good one to start with. ${first.what || ''}`.trim(), lead: true, go: () => start(first) }] : []), ...(all.length > 1 ? [{ text: 'Surprise me', what: 'One of these, and you find out on the way', go: () => this.play(all[Math.floor(Math.random() * all.length)]) }] : []), { text: 'Just walk around', what: 'As one of the people there, with no task and no arrows', go: () => this.on.walk() }, { text: 'Look around', what: 'Not as a person. See every place, also the Kodesh Hakodashim', go: () => this.on.look() }] });
  }
  // The first goral of the morning, for a game that leads into it.
  first() { this.adventure = false; this.task = { id: 'morning' }; this.lots = [...LOTS]; this.lot(); }
  // ---- the goral
  lot() {
    const l = this.lots.shift(); if (!l) return this.over(); if (l.id === 'lot3' && this.adventure && this.a.ketores) return this.ui.ask('The third goral is for the ketores', '“Whoever has never offered it, come and take part.” You have already done it once, so you leave this one to the others.', [{ text: 'Go on', go: () => this.lot() }], null, l.src);
    this.on.goral({ lot: l, done: r => { const job = l.jobs[r.place]; if (r.fined) this.gain(THUMB); if (job) { const j = JOBS[job]; this.ui.ask('You won!', `The count of ${r.total} ${r.place ? `ended with ${r.name}, and you stand ${ORDER[r.place]} after him. So you get job ${r.place + 1} of the thirteen` : 'ended with you'}: ${j.name[0].toLowerCase()}${j.name.slice(1)}.`, [{ text: 'Go and do it', go: () => this.on.play(this.on.make(`avodah-${job}`, this.on.rand())) }], null, l.src); return; }
      const more = this.lots[0], xp = this.adventure ? ` You gain ${LOST} experience for taking part.` : ''; if (this.adventure) this.gain(LOST); let tries = 0;
      const panel = (title, text, sorry) => { const c = COMPLAINTS[Math.min(tries, COMPLAINTS.length - 1)]; this.ui.ask(title, text, [...(sorry ? [{ text: SORRY.ask, go: () => this.sorry(r, tries, panel) }] : []), ...ways(), ...(sorry !== false && this.ui.on.allowed() && allows('prank') ? [{ text: c.ask, mark: [c.ask], go: () => { tries++; const lost = -this.pay(-c.cost); this.on.recount(c.says, () => panel(`Still ${r.name}`, `${c.after}${lost ? ` You accused him for nothing, and it costs you ${lost} experience.` : ' You accused him for nothing.'}`, true)); } }] : [])], null, SRC.how); };
      const ways = () => [...(more ? [{ text: `Stay for ${more.name.toLowerCase()}`, go: () => this.lot() }] : []), { text: this.adventure ? 'Come back tomorrow' : 'Draw again from the first goral', go: () => { if (this.adventure) this.over(); else { this.lots = [...LOTS]; this.lot(); } } }, ...(this.adventure ? [] : [{ text: 'Main menu', esc: true, go: () => this.on.home() }])];
      panel(`${r.name} won`, `${l.jobs.length > 1 ? 'The jobs went to him and to the twelve after him, and they did not reach you.' : `He gets ${JOBS[l.jobs[0]].name[0].toLowerCase()}${JOBS[l.jobs[0]].name.slice(1)}.`}${xp}`); } });
  }
  lead() {
    this.on.goral({ lot: LOTS[0], lead: true, done: r => { const xp = (r.right ? LEAD : LOST) + (r.steady ? STEADY : 0), up = this.adventure && this.gain(xp); this.ui.ask(r.right ? 'You counted correctly' : `The count ended with ${r.name}`, `${r.right ? `${r.name} wins the terumas hadeshen.` : 'You go around over the fingers, so a man who puts out two is counted twice.'}${r.steady ? ' You counted with a steady beat, and nobody’s finger was skipped.' : ''}${this.adventure ? ` You gain ${xp} experience.${up ? ` You are now: ${up}.` : ''}` : ''}`, [{ text: 'Run another goral', go: () => this.lead() }, { text: this.adventure ? 'Finish the day' : 'Main menu', esc: true, go: () => this.adventure ? this.over() : this.on.home() }], null, SRC.officer); } });
  }
  // Changes the experience by n, and returns what really changed, because a rank is never lost.
  pay(n) { const was = this.a.xp; this.gain(n); return this.a.xp - was; }
  sorry(r, tries, panel) { const got = this.pay(SORRY.gain); this.on.sorry(SORRY, () => panel('Well said', `${tries > 1 ? `After ${tries} complaints, that took courage.` : 'You said it at once, and you meant it.'} You gain ${got} experience for kindness.`, false)); }
  over() { if (!this.adventure) return this.on.home(); this.asleep = true; this.on.sleep(); this.asleep = false; this.turn(); this.hub(); }
  gain(n) { const was = rank(this.a.xp); this.a.xp = Math.max(RANKS[was].xp, this.a.xp + n); this.keep(); const now = rank(this.a.xp); return now > was ? RANKS[now].name : ''; } // a rank is never lost
  // ---- after a mission: what the last page adds
  finished(m) {
    if (!this.adventure) { const f = m.def.from, { washed, look, ...opts } = f?.opts || {}, on = NEXT[jobOf(f?.id)] || m.def.next, to = n => n?.job && { text: n.text, go: () => { this.task = null; this.on.play(this.on.make(f.id.replace(/avodah-.+$/, `avodah-${n.job}`), this.on.rand(), { washed: true }), true, { watch: !!m.results.at(-1)?.watched, say: `You are now the kohen who ${m.def.given ? 'was given' : 'won'} this: ${JOBS[n.job].name}. He washed his hands and feet earlier this morning.` }); } }, q = this.on.missions().find(o => o.id === f?.id), part = id => { const o = id && this.on.missions().find(q => q.id === id); return o && { text: `Next: ${o.name}`, go: () => { this.task = null; this.on.play(this.on.make(id, this.on.rand()), true, { check: true, watch: !!m.results.at(-1)?.watched }); /* the next part may be in a room without a door, so he stays only where he can walk on from */ } }; }; return { again: m.seen ? 'Now do it yourself' : this.task?.id === 'morning' ? 'Go to the goralos again' : q?.again || 'Do it again', go: () => this.task?.id === 'morning' && !m.seen ? this.first() : f ? this.on.play(this.on.make(f.id, this.on.rand(), m.seen ? { ...opts, washed: false } : opts), true) : this.pick(), next: m.outcome?.stop ? null : to(on) || part(m.def.next), also: to(on?.also), menu: () => this.on.roam(true) }; }
    if (!m.seen && !m.outcome?.stop && m.def.from) this.did(m.def.from.id);
    if (m.paid && m.score > m.paid.xp) { m.paid.up = this.gain(m.score - m.paid.xp); m.paid.xp = m.score; } if (!m.paid) { m.paid = { xp: Math.max(0, m.score) }; m.paid.up = this.gain(m.paid.xp); if (!m.seen) { this.a.done[m.def.id] = (this.a.done[m.def.id] || 0) + 1; if (m.def.id === 'ketores') this.a.ketores = true; } this.keep(); }
    const r = rank(this.a.xp), next = RANKS[r + 1]; return { lines: [`You gain ${m.paid.xp} experience.${next ? ` ${next.xp - this.a.xp} more to reach: ${next.name}.` : ''}`], up: m.paid.up, again: 'Go on with the day', go: () => this.hub() };
  }
}
const ORDER = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
