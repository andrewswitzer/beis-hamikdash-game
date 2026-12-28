// node folk-seen.mjs [en|mixed|he] [midbar,rishon,…]: a man in the crowd of the Mishkan (in each of its places), of Bayis Rishon and of Bayis Sheini, as the game itself makes him: his name and home, whether
// somebody goes around as a mourner, and the remarks of passers-by over a few minutes. Pictures of the talk in /tmp/folk-*.jpg. The full list of lines is folk.mjs.
process.env.LANGUAGE_ON = process.argv[2] || 'en'; const { open } = await import('./play.mjs'), { b, p } = await open(1000, 640); let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', n, x); }; p.on('pageerror', e => ok('no error', 0, e.message));
await p.evaluate(() => { __game.ctl.capture = () => {}; });
for (const [id, place] of [['mishkan', 'midbar'], ['mishkan', 'gilgal'], ['mishkan', 'shiloh'], ['mishkan', 'nov'], ['mishkan', 'givon'], ['rishon'], ['sheini']]) {
  const at = place || id; if (process.argv[3] && !process.argv[3].split(',').includes(at)) continue; await p.evaluate(([id, place]) => { const G = __game; G.w.pick.home(); if (place) G.w.ui.on.stands({ id: 'mishkan-place' }, place); G.w.pick.walk(id); }, [id, place]);
  const r = await p.evaluate(() => { const G = __game, P = G.people, c = G.crowd, run = n => { for (let i = 0; i < n; i++) G.step(1 / 30); }; run(200);
    const z = G.plan().zones.find(q => q.id === 'har'), l = c.people.filter(a => a.kind === 'man' && a.on && a.x > z.x0 && a.x < z.x1), barks = new Set();
    for (let i = 0; i < 7; i++) { const a = l[(i * 5) % l.length], y = G.floor(a.x + 7, a.z); if (y == null) continue; Object.assign(G.me, { x: a.x + 7, z: a.z + 1, y, eyeY: y, v: 0 }); G.ctl.yaw = Math.PI / 2; for (let k = 0; k < 60; k++) { run(15); G.camera(); const q = document.getElementById('bubble'); if (q && !q.hidden && q.textContent) barks.add(q.textContent); } }
    const g = c.all.find(q => q.userData.kind === 'man'); G.camera(); G.render(); if (g) G.talkTo(g);
    return { place: G.plan().measures?.place, title: g && P.title(g), mourners: c.people.filter(a => a.mourner).length, barks: [...barks], opts: [...document.querySelectorAll('#sheet .opt')].map(o => o.textContent) }; });
  await p.screenshot({ path: `/tmp/folk-${at}.jpg`, type: 'jpeg', quality: 80 }); const text = JSON.stringify(r);
  ok(`${at}: the right place`, !place || r.place === place, r.place); ok(`${at}: a mourner only in the Beis Hamikdash`, !!r.mourners === !place, r.mourners); ok(`${at}: his home`, r.title && (place ? /shevet|land of|city of|שבט|ארץ|עיר/.test(r.title) : !/undefined/.test(r.title)), r.title);
  ok(`${at}: remarks`, !/\{|undefined/.test(r.barks.join()) && (!place || !/Yerushalayim|steps|ירושלים|Lod/.test(text)), r.barks.join(' | ')); console.log('     ', r.opts.join(' | ')); await p.evaluate(() => __game.w.ui.close());
}
console.log(bad ? 'BAD' : 'all ok'); await b.close(); process.exit(bad ? 1 : 0);
