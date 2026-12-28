// node bump-gadol.mjs [phone] : whoever the Kohen Gadol bumps into notices at once, or complains first and then apologizes. Nobody else hears those lines.
import { open } from './play.mjs'; const phone = process.argv.includes('phone'), { b, p } = await open(phone ? 390 : 900, phone ? 780 : 560, phone); let bad = 0; const ok = (what, yes, more = '') => { if (!yes) bad++; console.log(yes ? 'ok  ' : 'BAD ', what, more); };
p.on('pageerror', e => ok('no error', false, e.message));
for (const role of ['gadol', 'kohen']) {
  const r = await p.evaluate(async role => {
    const G = __game, C = await import('/src/data/catalog.js'), W = await import('/src/people/words.js'), ids = o => Object.values(o).flat().map(l => l.text), at = ids(W.GADOL), late = ids(W.GADOL_LATE); G.w.ui.on.pick('building', C.BUILDINGS.find(x => x.id === 'sheini')); G.w.ui.on.pick('role', C.ROLES.find(r => r.id === role)); G.w.pick.walk('sheini'); G.stop(); G.choice.role = C.ROLES.find(r => r.id === role); document.querySelector('#sheet button.go')?.click(); const tk = n => { for (let i = 0; i < n; i++) { G.step(1 / 60); G.camera(); } }; tk(60);
    const c = G.crowd, on = c.on.bump, out = []; let heard = null; c.on.bump = (g, l, o) => { heard?.push(l.text); on(g, l, o); };
    const l = c.people.filter(a => a.on && !['woman', 'girl'].includes(a.kind) && !a.path && !a.with).sort((a, b) => a.id - b.id), step = Math.max(1, Math.floor(l.length / 16));
    for (let i = 0; i < l.length && out.length < 14; i += step) for (const twice of i % (step * 5) ? [0] : [0, 1]) { const a = l[i]; heard = []; let side = null; for (let k = 0; k < 8 && !side; k++) { const s = Math.sin(k * .785), d = Math.cos(k * .785); if (!c.phys.hit(a.x + s * 5, a.z + d * 5, a.y, 1)) side = [s, d]; } if (!side) break; a.hit = 0; G.me.v = 0; G.w.put(a.x + side[0] * 5, a.z + side[1] * 5); tk(30); a.hit = 0;
      for (let k = 0; k < 160 && !heard.length; k++) { const dx = a.x - G.me.x, dz = a.z - G.me.z, d = Math.hypot(dx, dz) || 1; if (!a.back) { G.me.x += dx / d * .1; G.me.z += dz / d * .1; } G.me.dx = dx / d * 6; G.me.dz = dz / d * 6; G.me.speed = 6; c.solid(1 / 60, { me: G.me, busy: false }); G.me.v = 0; tk(1); } tk(400);
      if (heard.length) out.push({ kind: a.kind, twice, said: heard, at: at.includes(heard[0]), late: heard.some(t => late.includes(t)) }); }
    const g = c.pool.find(q => q.visible && q.userData.kind === 'man'), sorry = c.forgive(g).text; return { out, sorry, live: G.choice.role.id };
  }, role);
  console.log(role, r.live, r.out.map(o => `${o.kind}${o.twice ? ' again' : ''}: ${o.said.join(' … ')}`).join('\n  '));
  if (role === 'gadol') { ok('enough people', r.out.length > 7, r.out.length); ok('some notice at once', r.out.some(o => o.at)); ok('some complain first', r.out.some(o => !o.at && o.late)); ok('everybody notices in the end', r.out.every(o => o.at || o.late)); ok('whoever noticed once knows him', r.out.filter(o => o.twice).every(o => o.at)); }
  else ok('nobody takes another kohen for him', r.out.length && r.out.every(o => !o.at && !o.late)); ok('his sorry', (r.sorry.includes('Ishi')) === (role === 'gadol'), r.sorry);
}
console.log(bad ? `${bad} wrong` : 'all right'); await b.close(); process.exit(bad ? 1 : 0);
