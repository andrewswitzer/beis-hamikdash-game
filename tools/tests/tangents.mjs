// node tangents.mjs [phone|x] [en|mixed|he]: Jewish geography that goes further. Each of the four long talks by its first and its last answers, with the chain
// as it grows, that every man gets the talk of his own voice, and the owner's talk, which ends back at his korban. Pictures in /tmp/tangent-*.jpg
import { open } from './play.mjs'; const [size, lang] = process.argv.slice(2), phone = size === 'phone'; process.env.LANGUAGE_ON = lang || 'en'; let bad = 0; const is = (what, ok, more = '') => { if (!ok) bad++; console.log(ok ? 'ok ' : 'BAD', what, more); };
const { b, p } = await open(phone ? 390 : 900, phone ? 780 : 560, phone), pic = n => p.screenshot({ path: `/tmp/tangent-${lang || 'en'}-${phone ? 'phone-' : ''}${n}.jpg`, type: 'jpeg', quality: 85 });
await p.evaluate(() => { const s = __game.sound; window.heard = []; s.say = l => { heard.push([s.cast && s.voiceOf(l.who), l.text]); return Promise.resolve(); }; });
await p.evaluate(() => { const G = __game; G.day.on.play(G.make('korban-olah', 5), true); }); await p.waitForTimeout(300);
await p.evaluate(async () => { document.querySelector('#sheet .go')?.click(); await __game.sound.index(); });
const run = s => p.evaluate(s => { for (let i = 0; i < s * 60; i++) __game.step(1 / 60); }, s), box = () => p.evaluate(() => { const s = document.getElementById('sheet'), open = !!s.innerText.trim() && getComputedStyle(s).display !== 'none' && !s.hidden; return open ? { all: s.innerText, notes: [...s.querySelectorAll('.note')].map(n => n.textContent), opts: [...s.querySelectorAll('.opt')].map(o => o.textContent), wide: s.scrollWidth > s.clientWidth + 1, links: s.querySelectorAll('a').length } : null; });
const press = i => p.evaluate(i => { const o = [...document.querySelectorAll('#sheet .opt')]; o.at(i).click(); }, i), next = async () => { for (let i = 0; i < 12; i++) { const q = await box(); if (q) return q; await run(1); } return null; };
const men = await p.evaluate(async () => { const { NAMES } = await import('/src/data/people.js'); return Object.entries(Object.groupBy([...NAMES, 'Elazar ben Shimon', 'Yehuda ben Levi', 'Chananya ben Yosef', 'Matisyahu ben Dan'], n => __game.sound.voiceOf(n))).map(([v, l]) => [v, l[0]]); }); is('four voices', men.length === 4, men.join(' '));
for (const [voice, name] of men) for (const last of [0, 1]) {
  await p.evaluate(async ([name, last]) => { const { People } = await import('/src/engine/people.js'); window.over = 0; heard.length = 0; const G = __game, f = G.folk().find(q => q.userData.kind === 'man'); (window.talks ||= new People(G.w.ui, { speak: (n, t) => G.sound.say({ who: n, text: t }), answer: t => G.sound.say({ who: 'me', text: t }), voice: n => G.sound.voiceOf(n), scene: (s, q, then) => then(), bonus: (id, n, t) => (window.got ||= []).push(id), role: () => '', zone: () => 'har', allowed: () => false, quietly: () => false })).geo(f, name, { name, town: 'Lod' }, () => window.over++, last); }, [name, last]);
  let q, n = 0; while ((q = await next()) && n++ < 30) {
    if (q.wide) is('fits the width', false); if (q.opts.length === 1) break; // one button: the end of the long talk
    if (q.opts.length === 2) { await pic('offer'); await press(0); continue; } // the end of the short one: further, or stop
    if (n === 6 + last) await pic(`${voice}-${last}`); await press(last);
  }
  await pic(`${voice}-${last}-end`); const h = await p.evaluate(() => heard), his = h.filter(l => l[0] !== 'me'); is(`${name}, way ${last}: to the end in one voice`, q?.opts.length === 1 && his.every(l => l[0] === voice), `${h.length} lines`); console.log('   ', q?.notes.join(' | '));
  await press(0); await p.waitForTimeout(100); is('goes back to what he was doing', await p.evaluate(() => over) === 1);
}
is('points for both', await p.evaluate(() => got.includes('geo') && got.includes('geo-far')));
// the owner, in the real game: the short talk, the long one, and back to the korban
await p.evaluate(() => { const m = __game.mission(); m.go(m.def.steps.findIndex(s => s.talk)); m.close(); }); await run(1);
await p.evaluate(() => { const s = __game.sound; s.stop?.(); }); const pick = async re => { for (let i = 0; i < 20; i++) { const q = await box(), at = q ? q.opts.findIndex(o => re.test(o)) : -1; if (at >= 0) return press(at), true; await run(1); } return false; };
is('the owner offers it', await pick(/geography|קרובים/)); const score = await p.evaluate(() => __game.mission().total ?? document.getElementById('score').textContent); let went = 0, q; for (let i = 0; i < 25 && (q = await next()); i++) { if (!went && q.opts.length === 2 && !q.notes.some(t => /→|←/.test(t))) went = 1; if (went && q.opts.length === 1) { await pic('owner-end'); await press(0); break; } await press(0); }
q = await next(); is('and is back at the korban', !!q && /back to the korban|נחזור לקרבן|קרבן/.test(q.all), q?.all.slice(0, 90).replace(/\n/g, ' / ')); console.log('score', score, '=>', await p.evaluate(() => document.getElementById('score').textContent));
console.log(bad ? `${bad} PROBLEMS` : 'all well'); await b.close(); process.exit(bad ? 1 : 0);
