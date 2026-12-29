// node camp-said.mjs [en|he]: what is said to a player who walks into people, in every place where nobody stands on Har Habayis: the Mishkan in its five places and the camp of Yisrael around it,
// reached the way a player gets there, after Bayis Sheini. Nobody there may speak of a mountain or of olives in the midbar. In Bayis Sheini the line about the mountain has to be there.
process.env.LANGUAGE_ON = process.argv[2] || 'en'; const { open } = await import('./play.mjs'), { b, p } = await open(900, 560); let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', n, x); }; p.on('pageerror', e => ok('no error', 0, e.message));
await p.evaluate(() => { __game.ctl.capture = () => {}; });
for (const at of ['sheini', 'midbar', 'machane', 'gilgal', 'shiloh', 'nov', 'givon']) {
  await p.evaluate(at => { const G = __game, own = ['sheini', 'machane'].includes(at); if (at !== 'machane') G.w.pick.home(); if (!own) G.w.ui.on.stands({ id: 'mishkan-place' }, at); G.w.pick.walk(own ? at : 'mishkan'); }, at);
  const r = await p.evaluate(() => { const G = __game, c = G.crowd, run = n => { for (let i = 0; i < n; i++) { G.step(1 / 60); G.camera(); } }, said = new Set(), men = new Set(), was = c.on.bump; let hits = 0; c.on.bump = (g, line) => { said.add(line.text); hits++; was(g, line); }; run(200);
    const own = []; const l = c.people.filter(a => a.kind === 'man' && a.look.age <= .62 && !['yisrael', 'kohanim'].includes(c.phys.zone(a.x, a.z)?.id));
    for (let n = 0; n < 60 && hits < 12; n++) { const a = l[n % l.length]; if (!a) break; a.hit = 0; const y = G.floor(a.x + 4, a.z); if (c.phys.hit(a.x + 4, a.z, y, 1)) continue; Object.assign(G.me, { x: a.x + 4, z: a.z, y, eyeY: y, v: 0 });
      for (let i = 0; i < 90; i++) { G.ctl.yaw = Math.atan2(G.me.x - a.x, G.me.z - a.z); G.ctl.keys.add('KeyW'); run(1); if (a.hit) { run(40); break; } } G.ctl.keys.clear(); run(5); { const z = c.phys.zone(a.x, a.z)?.id || '', m = /-at-(.+)/.exec(z); if (m && a.g && !a.path) own.push(G.people.who(a.g).town?.toLowerCase().endsWith(m[1])); } men.add(G.people.title(a.g || a.stub)); }
    c.on.bump = was; return { own, hits, said: [...said], men: [...men], zone: G.w.zone }; });
  const all = r.said.join(' | '); ok(`${at}: ${r.hits} bumps`, r.hits > 5 && /mountain|\bהר\b/.test(all) === (at === 'sheini') && !(['midbar', 'machane', 'gilgal'].includes(at) && /olive|זית/.test(all)), all);
  if (at === 'machane') ok('machane: his own shevet', r.own.every(Boolean), r.own.length); ok(`${at}: homes`, at === 'sheini' || !/Lod|Yavneh|Usha|Tzippori|Chevron|לוד|יבנה/.test(r.men.join()), r.men.slice(0, 5).join(' | '));
}
console.log(bad ? 'BAD' : 'all ok'); await b.close(); process.exit(bad ? 1 : 0);
