// node issur-mishkan.mjs: an issur in the Mishkan is told in the words of the Mishkan, with why it is said there and where that comes from.
process.env.LANGUAGE_ON = 'en'; const { open } = await import('./play.mjs'), { b, p } = await open(1000, 700); let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', n, x); }; p.on('pageerror', e => ok('no error', 0, e.message));
await p.evaluate(() => { __game.ctl.capture = () => {}; });
const read = () => p.evaluate(() => { const s = document.getElementById('sheet'); return s.hidden ? '' : s.innerText.replace(/\s+/g, ' ') + ' ## ' + [...s.querySelectorAll('a')].map(a => a.href).join(' '); }), press = t => p.evaluate(t => { const o = [...document.querySelectorAll('#sheet .opt, #sheet .go, #sheet button')].find(o => o.textContent.includes(t)); o?.click(); return !!o; }, t);
for (const [id, want] of [['yisrael-36', /courtyard.*same machaneh Shechinah.*Chosen_Temple\.7\.11/], ['yisrael-42', /outside the courtyard.*Leviticus\.17/], ['yisrael-22', /Enter the Ohel Moed.*Numbers\.18/]]) {
  await p.evaluate(() => { const G = __game; G.w.pick.home(); G.w.ui.on.stands({ id: 'mishkan-place' }, 'midbar'); G.w.pick.walk('mishkan'); });
  await p.evaluate(id => { const D = __game.deeds; D.on.act = (a, h, then) => then(); D.on.outside = then => then(); window.__law = D.on.law; D.on.law = () => null; D.attempt(id, { verb: 'Test', anim: 'stoop' }, () => {}); }, id);
  let all = await read(); for (let i = 0; i < 4 && !want.test(all); i++) { if (!await press('I know, and I am doing')) await press('Go in anyway'); await p.waitForTimeout(400); all += ' ' + await read(); }
  ok(id, want.test(all) && !/undefined/.test(all), all.slice(0, 900)); await p.evaluate(() => { __game.deeds.on.law = window.__law; });
}
console.log(bad ? 'BAD' : 'all ok'); await b.close(); process.exit(bad ? 1 : 0);
