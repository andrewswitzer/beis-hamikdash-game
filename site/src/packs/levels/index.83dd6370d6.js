import { Mission } from '../../engine/mission.js';
import { PLACES } from '../../data/places.js';
import { GRADES, STEPS, BEFORE, AFTER, RUINED, NOTICED, HINT, WRONG_MUM } from './data.js';
// The levels of difficulty. On the first one the game is as it always was. On the others nothing says what comes next: the player presses E, sees what one could do where he stands, and picks.
// The steps are those of the mission itself, but here they can be done in any order that is possible, or be forgotten. What that does to the korban is in data.js.
const SW = PLACES['zerikah-order'], BLOOD = ['zerikah', 'zerikah2'], TABLES = { mizrak: 'bowl', measure: 'flour', emurim: 'portion' };
// While he only walks around, no step is chosen. This stands in for one.
const FREE = { id: 'open', type: 'open', points: 0, title: '' };
const known = def => def?.type === 'olah' && def.id === 'kohen-korban' && !!def.owner && !!def.from && def.steps.every(s => STEPS[s.id]);
// Whether this mission can be played on the harder levels here, and on which one it is played.
export const levelled = (def, building) => building === 'sheini' && known(def);
export const gradeOf = def => def?.from?.opts?.level || 1;
export const setGrade = (def, n) => { def.from = { ...def.from, opts: { ...def.from.opts, level: n } }; };
export const runner = (def, building, ...rest) => levelled(def, building) && gradeOf(def) > 1 ? new Open(def, ...rest) : new Mission(def, ...rest);
export const grade = n => GRADES.find(g => g.n === n) || GRADES[0];
const mixed = (list, seed) => { const l = [...list]; let s = seed % 9973 + 7; for (let i = l.length - 1; i > 0; i--) { s = s * 48271 % 2147483647; const j = s % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };

export class Open extends Mission {
  // `did` is what was done, in order: {id, part, note}. `cur` is the step he has chosen. `ledger` is what he only hears about at the end.
  constructor(...a) { super(...a); Object.assign(this, { open: true, level: gradeOf(this.def), did: [], cur: null, told: [], ledger: [], over: false, hints: 0, back: false, reported: null }); this.worth = grade(this.level).worth; }
  at(id) { return this.def.steps.findIndex(s => s.id === id); }
  has(id) { return this.at(id) >= 0; }
  done(id) { return this.did.some(d => d.id === id); }
  // How far the korban itself has got. Everything that is drawn goes by this, as in a mission that runs in order.
  get reached() { return Math.min(this.def.steps.length - 1, this.did.reduce((a, d) => Math.max(a, this.at(d.id) + 1), 0)); }
  // For what is drawn of one step only: before it, in it, or after it.
  passed(id) { return this.at(id) + (this.done(id) ? 1 : this.cur === id ? 0 : -1); }
  // What was really done until now, in order.
  get past() { return this.did.map(d => this.shown(this.def.steps[this.at(d.id)])); }
  get step() { return this.over || this.i < 0 ? undefined : this.cur ? this.shown(this.def.steps[this.at(this.cur)]) : FREE; }
  get max() { return super.max * this.worth; }
  get blind() { return this.level > 2; } // he isn't told anything until the end
  get mum() { return !!this.def.mum?.real && !this.done('swap'); }
  save() { return { ...super.save(), open: { did: this.did, cur: this.busy ? null : this.cur, told: this.told, ledger: this.ledger, hints: this.hints, back: this.back, over: this.over } }; }
  load(d) { const o = d.open; if (!o) return false; Object.assign(this, { results: d.results, flags: new Set(d.flags), fines: d.fines || [], picks: d.picks || [], after: d.after || null, order: d.order || [0, 1, 2, 3], outcome: d.outcome || null, wrongAt: d.wrongAt ?? null, met: d.met, kind: new Set(d.kind), busy: false, lost: false, thought: null, reported: null, did: o.did, told: o.told, ledger: o.ledger, hints: o.hints, back: this.back || o.back, over: false }); this.paid ||= d.paid; this.logged ||= d.logged; this.rest(); if (o.cur) this.arm(o.cur); return true; }
  // ---- choosing
  go(i) { if (i >= this.def.steps.length && this.outcome?.stop) return this.close0(); this.rest(); }
  rest() { if (this.flags.has('swap') && !this.done('zerikah')) this.flags.delete('swap'); Object.assign(this, { cur: null, i: this.reached, thought: null, missed: false, held: 0, wait: 0, busy: false }); this.sign(); this.ui.note(null); }
  sign() { this.ui.goal({ title: this.def.title }, { i: 0, def: this.def }); this.ui.banner(this.def.title, grade(this.level).name); }
  arm(id) { Object.assign(this, { cur: id, i: Math.max(this.reached, this.at(id)), thought: null, missed: false, held: 0, wait: 0, fresh: false }); }
  get wet() { return !!this.def.from.opts?.washed; } // he washed earlier today, and that lasts for the whole day
  close0() { this.over = true; this.cur = null; this.i = this.def.steps.length; this.ui.goal(null); if (this.ledger.length || this.results.some(r => r.hidden)) this.unveil(); this.reckon(); return this.end(); }
  route() { return []; }
  near(p, s, more = 2.5) { const q = this.spots[s.at]; if (!q) return false; if (p.y != null && q.y != null && Math.abs(p.y - q.y) > 2.4) return false; if (q.any && Math.hypot(p.x - this.plan.aims[s.aim].x, p.z - this.plan.aims[s.aim].z) < 4.4) return true; return q.hw ? Math.abs(p.x - q.x) < q.r + more && Math.abs(p.z - q.z) < q.hw : Math.hypot(p.x - q.x, p.z - q.z) < (q.r || 2) + more; }
  // Whether a step is possible at all now. `hands` is asked apart from it, since whoever has his hands full is told so when he tries.
  can(id) {
    const d = q => this.done(q), beast = this.fx.beast() === 'north', live = d('meet') && beast && !d('shechitah'), again = this.def.mum?.real && d('swap'); if (d(id)) return false;
    switch (id) {
      case 'kiyor': case 'meet': return true;
      case 'check': return live && !again; case 'check2': return live && !!again; case 'redeem': return live && d('check'); case 'swap': return false;
      case 'mizrak': case 'measure': return true;
      case 'semichah': case 'shechitah': return live; case 'kabbalah': case 'holachah': return false;
      case 'zerikah': return this.fx.blood(); case 'zerikah2': return d('zerikah') && this.fx.blood(); case 'shirayim': return d('zerikah') && this.fx.blood();
      case 'hang': return d('shechitah'); case 'flay': return this.has('hang') ? d('hang') : d('shechitah'); case 'open': return d('flay'); case 'emurim': return d('open');
      case 'salt': return this.fx.carry() === 'portion' && !d('haktarah'); case 'haktarah': return this.fx.carry() === 'portion'; case 'minchah': return this.fx.carry() === 'flour';
      case 'jug': return d('haktarah'); case 'nesachim': return this.fx.carry() === 'jug';
    } return false;
  }
  // What he must have in his hands for it: nothing, or what the list says.
  hands(id) { const c = this.fx.carry(); if (['kiyor', 'meet', 'check', 'check2', 'redeem', 'semichah', 'shechitah'].includes(id)) return !c || c === 'bowl' && !this.fx.blood(); if (['mizrak', 'hang', 'flay', 'open', 'emurim', 'measure', 'jug'].includes(id)) return !c; return true; }
  verb(s) { return STEPS[s.id].verb || s.verb; }
  // What one could do here, right or wrong. Nothing says which is which, and the order is mixed.
  options(p) {
    const l = [], add = (text, go) => { if (!l.some(o => o.text === text)) l.push({ text, go }); };
    for (const q of this.def.steps) { const s = this.shown(q); if (this.can(q.id) && this.near(p, s)) add(this.verb(s), () => this.pick(q.id)); }
    if (this.can('zerikah') && !this.flags.has('swap') && this.near(p, { at: 'swCorner', aim: 'swCorner' })) add('Throw the blood', () => { this.flags.add('swap'); this.pick('zerikah'); });
    if (!this.def.mum?.real && this.done('check') && !this.done('shechitah') && this.fx.beast() === 'north' && this.near(p, this.def.steps[this.at('check')]) && !this.flags.has('nomum')) add(STEPS.redeem.verb, () => this.noMum());
    const held = this.fx.carry(), from = Object.keys(TABLES).find(k => TABLES[k] === held && this.done(k)); if (from && !this.fx.blood() && !(from === 'emurim' && this.done('salt')) && !(from === 'mizrak' && this.done('shechitah')) && this.near(p, this.def.steps[this.at(from)])) add('Put it back', () => this.putBack(from));
    for (const q of this.fx.astray(this.strays())) add(q.verb, () => { this.arm(q.step.id); this.fx.goAstray(q); });
    return mixed(l, (this.def.seed || 1) + this.did.length * 7);
  }
  // The steps that what he holds could be used for in a wrong place.
  strays() { const c = this.fx.carry(), d = id => this.done(id), ids = this.fx.blood() ? d('zerikah') ? ['zerikah2', 'shirayim'] : ['zerikah'] : c === 'portion' ? d('salt') ? ['haktarah'] : ['salt', 'haktarah'] : c === 'flour' ? ['minchah'] : c === 'jug' ? ['nesachim'] : !d('shechitah') && d('meet') && this.fx.beast() === 'north' && (!c || c === 'bowl') ? ['shechitah'] : []; return ids.filter(id => this.has(id) && !d(id)).map(id => this.shown(this.def.steps[this.at(id)])); }
  // The list itself. `others` is what the game adds to it: the people who stand here.
  menu(p, others = {}) {
    const list = [...this.options(p), ...(others.talk ? [{ text: 'Talk to the man here', go: others.talk }] : [])]; if (this.level === 3 && others.kohen) list.push({ text: HINT.ask, go: () => this.hint(others.kohen) }); if (this.done('shechitah')) list.push({ text: 'Say that the korban is finished', go: () => this.finished() });
    if (!list.length) return this.ui.say('There is nothing that you can do here.'); this.ui.ask('What will you do?', '', [...list, { text: 'Nothing', esc: true, go: () => {} }]);
  }
  pick(id) {
    if (!this.hands(id)) { this.flags.delete('swap'); return this.ui.say('Your hands are full.'); } const go = () => this.take(id);
    if (this.level === 2) { const l = this.lacking(STEPS[id].needs || []); if (l.length) return this.remind(l, go, 'Go on anyway'); } go();
  }
  // What was forgotten of these. A step that isn't possible any more, or that this korban doesn't have, is not on it.
  lacking(ids) { return ids.filter(id => this.has(id) && !this.done(id) && !(id === 'check2' && !this.done('swap')) && !(id === 'redeem' && !(this.mum && this.done('check')))); }
  remind(ids, go, on) { this.told.push(...ids.filter(id => !this.told.includes(id))); this.flags.delete('swap'); this.ui.ask('Wait, you forgot something', '', [{ text: 'Go back and do it', esc: true, go: () => {} }, { text: on, go }], ids.map(id => this.titleOf(id))); }
  titleOf(id) { return this.shown(this.def.steps[this.at(id)]).title.replace(/, right here and right away$/, ''); }
  take(id) { const s = this.shown(this.def.steps[this.at(id)]); this.arm(id); this.fx.stand(this.spots[s.at], this.plan.aims[s.aim]); if (s.effect0) this.fx.run(s.effect0); if (!s.mind) this.act(s); } // a step with a thought waits, so that he can choose what to have in mind
  act(s) { if (s.show === 'throwBlood' && this.flags.has('swap') && !this.flags.has('swapped')) { this.flags.add('swapped'); this.note(SW.points, 'Began at the southwest corner', [SW.what, SW.fix].filter(Boolean).join(' '), SW.src); } super.act(s); }
  putBack(id) { const s = this.def.steps[this.at(id)]; this.busy = true; this.arm(id); this.fx.perform({ show: 'setDown', aim: s.aim, what: this.fx.carry(), hold: 1 }, () => { this.did = this.did.filter(d => d.id !== id); this.results = this.results.filter(r => r.id !== id); this.fx.run('carry:none'); this.fx.lay(s); this.ui.score(this); this.rest(); }); }
  noMum() { this.flags.add('nomum'); this.note(WRONG_MUM.points, WRONG_MUM.act, WRONG_MUM.act, WRONG_MUM.src, true); this.ui.say(WRONG_MUM.say); }
  tick(p, yaw, dt, moved, press) {
    if (!this.step || this.busy) return; if (!this.cur) return this.watch(p); const s = this.step; super.tick(p, yaw, dt, moved, press); if (this.busy || this.cur !== s.id || this.near(p, s, 4)) return;
    if (s.id === 'holachah') return this.close(); if (s.id === 'kabbalah') return this.tooLate(); this.rest(); // whoever walks off with the blood has begun to carry it
  }
  // ---- what is noticed, and by whom
  watch(p) {
    if (this.fx.carry() === 'portion' && !this.done('salt') && !this.flags.has('eyed') && this.near(p, this.def.steps[this.at('haktarah')], 5)) { this.flags.add('eyed'); if (!this.told.includes('salt')) this.told.push('salt'); if (this.level === 3) this.ui.say(NOTICED.salt.say); }
    if (this.level === 3 && this.done('holachah') && !this.done('semichah') && !this.flags.has('leant')) { this.flags.add('leant'); this.fx.owner(NOTICED.semichah.text); }
  }
  hint(p) { const id = [...BEFORE, ...AFTER].find(k => this.has(k) && !this.done(k) && this.lacking([k]).length && !this.gone(k)), t = id && STEPS[id].hint; if (id) { this.hints++; if (!this.told.includes(id)) this.told.push(id); this.fine(HINT.points, HINT.act); } this.fx.says(p, t || HINT.none); }
  // What can't be done any more.
  gone(id) { if (BEFORE.includes(id) && id !== 'kiyor') return this.done('shechitah'); if (id === 'kiyor') return this.done('kabbalah'); if (['swap', 'kabbalah', 'holachah'].includes(id)) return true; if ([...BLOOD, 'shirayim'].includes(id)) return this.done('shechitah') && !this.fx.blood(); return id === 'salt' && this.done('haktarah'); }
  // Something wrong that costs points. On the higher levels he hears about it only at the end.
  note(points, act, text, src, soft) { if (this.blind) return this.ledger.push({ points, act, text, src }); this.fine(points, act, src); if (!soft) this.ui.say(text, src); }
  quiet(points, act, text, src) { if (!this.blind) return false; if (points) this.ledger.push({ points, act, text, src }); return true; }
  stray(r, then) {
    const lines = r.lines.filter(t => !t.startsWith('The next thing to do')); if (r.stop || !this.blind) return super.stray({ ...r, lines: lines.length ? lines : ['You pick it up again.'] }, then);
    this.ledger.push({ points: r.points, act: r.title, text: lines.join(' '), src: r.src }); then();
  }
  forgo() { const s = this.step; this.record(s, 0, 'It did not get to its place.'); if (s.effect) this.fx.run(s.effect); this.rest(); }
  // ---- doing
  close() {
    const s = this.step; if (s.talk || s.mind || !s.choices) return super.close(); this.busy = true; const done = () => s.perform ? this.fx.perform(s, () => { this.busy = false; this.finish(); }, () => this.tooLate()) : (this.busy = false, this.finish());
    // Every answer is carried out as he gave it. Whether it was right is told at once on the second level, and otherwise at the end.
    const l = mixed(s.choices.filter(c => !(s.id === 'salt' && c.rule)), (this.def.seed || 1) + this.at(s.id)); this.ui.ask(s.ask, '', l.map(c => ({ text: c.text, go: () => { if (/^“[^”]+”$/.test(c.text)) this.fx.answer?.(c.text.replace(/[“”]/g, '')); const no = c.miss || c.rule && STEPS.salt.forgot.replace('The pieces', 'The flour'); if (!no) return done(); this.wrong = no; if (this.blind) return done(); this.ui.ask('Not like that', no, [{ text: 'Go on', go: done }]); } })));
  }
  record(s, part, note) { const got = this.fx.watching?.() ? 0 : Math.round(s.points * this.worth * part); this.did.push({ id: s.id, part, note }); this.results.push({ id: s.id, got, of: s.points * this.worth, hidden: this.blind || !!s.mind, mind: s.mind }); this.ui.score(this); this.fx.emit?.('step', { step: s, got, of: s.points * this.worth, hidden: this.blind || !!s.mind }); return got; }
  finish(say) {
    const s = this.step, id = s.id, none = s.mind && this.picks.at(-1)?.step === id && this.picks.at(-1).none, late = this.told.includes(id), after = id === 'kiyor' && this.done('kabbalah'), wrong = this.wrong; this.wrong = null; const thought = this.lost && s.mind ? this.thought?.text : '', lost = this.lost || !!wrong || after; this.lost = false;
    const got = this.record(s, lost ? 0 : late ? .5 : none ? .75 : 1, after ? 'You washed only after you had begun the avodah, and that was too late.' : wrong || (thought ? `You had in mind: ${thought}` : late ? 'You did it after you were reminded.' : none ? 'You had nothing in mind.' : '')); const line = say || STEPS[id].said; this.fx.narrate?.(line); this.ui.say(line, this.blind ? null : s.src, this.blind || s.mind || !s.points ? null : got); this.fx.run('chime'); if (s.effect) this.fx.run(s.effect);
    this.rest(); if (id === 'redeem' && !(wrong && this.blind)) { this.arm('swap'); return this.act(this.step); }
    if (id === 'shechitah') { if (this.fx.carry() === 'bowl') return this.arm('kabbalah'); this.arm('kabbalah'); this.busy = true; this.ui.beat('The blood runs onto the floor!', true); return this.fx.after(() => { this.ui.beat(null); this.tooLate(); }); }
    if (id === 'kabbalah') this.arm('holachah');
    if (this.level === 2) this.judge(id);
  }
  // The second level is told as soon as something is fixed.
  judge(id) { if (this.outcome || !(id === 'zerikah2' || id === 'shirayim' || id === 'kabbalah' && (this.mum || !this.wet && !this.done('kiyor')))) return; this.busy = true; this.fx.after(() => this.verdict(() => { if (this.outcome.stop) this.go(this.def.steps.length); else this.rest(); })); }
  // ---- the end
  finished() { if (this.level === 2) { const l = this.lacking(AFTER.filter(id => !['kabbalah', 'holachah'].includes(id))).filter(id => !this.gone(id)); if (l.length) return this.remind(l.slice(0, 1), () => this.conclude(), 'Leave it, I am finished'); } this.ui.ask('Is the korban finished?', 'After this you find out how it went.', [{ text: 'Yes, everything is done', go: () => this.conclude() }, { text: 'No, wait', esc: true, go: () => {} }]); }
  conclude() { const end = () => this.close0(); if (this.outcome) return end(); this.verdict(end); }
  // The result of the korban: what ruined it first, and otherwise what he had in mind.
  verdict(then) {
    const washed = this.did.findIndex(d => d.id === 'kiyor'), caught = this.did.findIndex(d => d.id === 'kabbalah'), at = (id, r) => { this.wrongAt = this.at(id); return { stop: true, ...r }; }; let r;
    if (this.mum) r = at('shechitah', { ...RUINED.mum, lines: [`${this.def.mum.see}.`, ...RUINED.mum.lines] }); else if (!this.wet && (washed < 0 || caught >= 0 && washed > caught)) r = at('kabbalah', RUINED.kiyor); else if (!this.done('zerikah')) r = at('holachah', RUINED.blood); else r = this.def.settle(this.picks);
    this.outcome = r; this.unveil(); const late = this.after?.length ? this.after : null; if (late) this.fine(-10, 'A wrong thought about a korban', [['Rambam, Pesulei Hamukdashin 18:1', 'https://www.sefaria.org/Mishneh_Torah%2C_Sacrifices_Rendered_Unfit.18.1']]); if (r.points) this.fine(r.points, r.title, r.src); this.busy = true; this.ui.outcome(r, () => { this.busy = false; then(); });
  }
  unveil() { if (this.blind || this.over) for (const q of this.results) q.hidden = false; else for (const q of this.results) if (q.mind) q.hidden = false; this.fx.emit?.('settled'); for (const f of this.ledger.splice(0)) { this.fine(f.points, f.act, f.src); this.fines.at(-1).text = f.text; } this.ui.score(this); }
  tooLate() { this.reported = null; super.tooLate(); }
  // The account: every step, what became of it, and where that is written.
  reckon() {
    if (this.reported) return this.reported; for (const q of this.results) q.hidden = false; const stop = this.outcome?.stop && !this.done('zerikah'), rows = [];
    for (const s of this.def.steps) { const d = this.did.find(q => q.id === s.id), i = STEPS[s.id], of = s.points * this.worth; if (!s.points) continue; const got = this.results.findLast(r => r.id === s.id)?.got ?? 0;
      if (d) { rows.push({ title: this.shown(s).title, text: d.note || '', state: !d.note ? 'did' : d.part ? 'late' : 'bad', got, of, src: d.part ? s.src : i.src || s.src }); continue; }
      if (!this.lacking([s.id]).length || !i.forgot || stop && AFTER.includes(s.id)) continue; rows.push({ title: this.shown(s).title, text: s.id === 'minchah' && this.done('measure') || s.id === 'nesachim' && this.done('jug') ? i.begun : i.forgot, state: 'forgot', got: 0, of, src: i.src }); }
    this.heart = this.level === 4 && !this.outcome?.stop && this.outcome?.code === 'valid_credited' && !this.back && !this.hints && !this.fines.some(f => f.points < 0) && rows.every(r => r.state === 'did') && this.results.every(r => r.got >= r.of); if (this.heart) this.fx.mark?.(this.def.type); return this.reported = rows;
  }
  // For the last page: {title, text, state, points, src}, what was forgotten first.
  get rows() { const l = this.reckon(), order = { forgot: 0, bad: 1, late: 2, did: 3 }; return [...l].sort((a, b) => order[a.state] - order[b.state]); }
  // What the last page is called when the korban is valid and not everything was done.
  get headline() { const l = this.reckon().filter(r => r.state === 'forgot').map(r => r.text); return this.outcome?.stop || this.outcome?.points < 0 ? '' : l.includes(STEPS.haktarah.forgot) ? 'The olah is not finished yet' : l.includes(STEPS.minchah.forgot) || l.includes(STEPS.minchah.begun) ? 'The olah is complete, but not everything that goes with it' : ''; }
  get praise() { const l = this.reckon(), n = l.filter(r => r.state === 'forgot').length; return this.heart ? 'By heart: nothing forgotten, no hints, and no going back.' : this.outcome?.stop && !this.done('zerikah') ? '' : n ? n === 1 ? 'You forgot one thing.' : `You forgot ${n} things.` : 'You forgot nothing.'; }
}
// By heart there are no names of places: not on the button, and not on the plates over the gates.
let bare = false; const plates = (w, off) => { bare = off; w.scene.traverse(o => { if (o.name === 'plate') o.visible = !off; }); };
const system = {
  id: 'levels', start(w) { w.on('rewind', () => { if (w.mission?.open) w.mission.back = true; }); w.on('build', () => { bare = false; }); },
  tick(dt, w) { const n = w.mission?.open && w.mission.step ? w.mission.level : 0; if (document.body.dataset.level !== String(n)) document.body.dataset.level = n; if (bare !== (n === 4)) plates(w, n === 4); },
};
export default { id: 'levels', systems: [system] };
