// The large map: where the player is, what the places are called, where he may go now, and arrows to any place he picks.
// The small round map in the corner opens it. It is drawn from the plan of the building (places.js), so it is always right for the player's shitos.
import { T, mode } from '../../engine/lang.js';
import { places, zoneAt, may, why, heart, drawn, reach } from './places.js';

const s = { to: null, way: null, open: null, button: null, rect: '', t: 0 }, short = name => T(name).split(',')[0], touch = () => matchMedia('(pointer:coarse)').matches, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const lost = w => document.body.classList.contains('regel') || !!w.mission?.step?.find; // finding the way is the task itself
const can = w => w.live && !!w.mission && !lost(w), show = w => { if (can(w) && !w.ui.modal) w.open('map'); }, drop = () => { s.to = s.way = null; };
const TONE = { har: '#ddd0b0', cheil: '#e8dcbf', nashim: '#f0e4c6', out: '#cfc3a4', city: '#d5d0c3' }, SHUT = '#d9b3ab', BLUE = '#1c5fe0', INK = '#1d2433', RED = '#c4242b', GOLD = '#e2a416';

// ---- the arrows to the place that he picked. The core asks for them before those of the task (main.js), and null means that there are none
function toward(w, me) {
  const q = s.to; if (!q || lost(w)) return null; if (dist(q, me) < 3.4 && Math.abs((q.y ?? me.y) - me.y) < 4) { drop(); w.sound.fx?.('chime'); w.ui.say(w.def.free ? 'You are there.' : 'You are there. The arrows lead to your task again.'); return null; }
  const c = s.way; if (!c || Math.hypot(c.x - me.x, c.z - me.z) > 1.5) s.way = { x: me.x, z: me.z, pts: w.pick.path(me, q) }; while (s.way.pts.length && dist(s.way.pts[0], me) < 1.2) s.way.pts.shift(); return [...s.way.pts, q];
}

// ---- the page
function page(w, el) {
  const { me, plan } = w, all = places(w), here = w.phys.zone(me.x, me.z, me.y), free = !!w.def.free, crowd = w.pick.waiting?.()?.people || [], told = !w.mission.open, route = s.to ? toward(w, me) || [] : told ? free ? w.lead?.(me) || [] : w.mission.step ? w.mission.route(me) : [] : [], goal = route.at(-1), task = !free && told && w.mission.step, watching = document.body.classList.contains('watching');
  for (const p of crowd) all.unshift({ name: p.name, x: p.x, z: p.z, kind: p.fresh ? 'star' : 'dot', size: 1e6, lead: p.lead, zone: zoneAt(plan, p.x, p.z) });
  const box = el('div', 'bigmap'), left = el('div', 'bm-view'), side = el('div', 'bm-side'), c = document.createElement('canvas'), g = c.getContext('2d'), info = el('div', 'bm-info'), v = { x: 0, z: 0, k: 1 }; let W = 0, H = 0, pick = null, asked = 0, boxes = [];
  c.setAttribute('role', 'img'); c.setAttribute('aria-label', T('Map of the building. The list of places beside it has the same places.')); info.setAttribute('aria-live', 'polite');
  const X = x => (x - v.x) * v.k + W / 2, Z = z => (z - v.z) * v.k + H / 2, least = () => Math.min(W / (plan.bounds.x1 - plan.bounds.x0), H / (plan.bounds.z1 - plan.bounds.z0)) * .96, hold = () => { v.k = Math.max(least(), Math.min(14, v.k)); const b = plan.bounds; v.x = Math.max(b.x0, Math.min(b.x1, v.x)); v.z = Math.max(b.z0, Math.min(b.z1, v.z)); };
  const fit = () => { const b = { ...heart(plan) }, w1 = b.x1 - b.x0, h1 = b.z1 - b.z0, off = Math.max(b.x0 - me.x, me.x - b.x1, b.z0 - me.z, me.z - b.z1); if (off > Math.max(w1, h1)) Object.assign(b, { x0: me.x - 130, x1: me.x + 130, z0: me.z - 130, z1: me.z + 130 }); else for (const [a, z, q] of [['x0', 'x1', me.x], ['z0', 'z1', me.z]]) { b[a] = Math.min(b[a], q - 12); b[z] = Math.max(b[z], q + 12); } v.x = (b.x0 + b.x1) / 2; v.z = (b.z0 + b.z1) / 2; v.k = Math.min(W / (b.x1 - b.x0), H / (b.z1 - b.z0)) * .95; hold(); };
  const zoom = (f, x = W / 2, y = H / 2) => { const wx = (x - W / 2) / v.k + v.x, wz = (y - H / 2) / v.k + v.z; v.k *= f; hold(); v.x = wx - (x - W / 2) / v.k; v.z = wz - (y - H / 2) / v.k; hold(); again(); }, again = () => { if (!asked) asked = requestAnimationFrame(() => { asked = 0; draw(); }); };
  const hatch = (() => { const q = document.createElement('canvas'); q.width = q.height = 10; const h = q.getContext('2d'); h.fillStyle = SHUT; h.fillRect(0, 0, 10, 10); h.strokeStyle = '#b97c72'; h.lineWidth = 1.6; h.beginPath(); for (const i of [-10, 0, 10]) { h.moveTo(i, 10); h.lineTo(i + 10, 0); } h.stroke(); return g.createPattern(q, 'repeat'); })();

  // Only what stands on the floor there. The top of a gate or a roof would close on the map what is open, and so would the raised ground that the Heichal or a chamber stands on.
  const ground = q => w.phys.floor((q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2, 1e5) ?? 0, base = (q, y) => q.walk ? q.y1 <= y + .1 && q.y1 - q.y0 < 8 && (q.x1 - q.x0) * (q.z1 - q.z0) > 1100 : q.y1 < y - .2, walls = plan.solid.filter(q => { if (q.y1 > 500 || q.over || q.fire) return false; const y = ground(q); return q.y0 < y + 4 && !base(q, y); }), twice = new Set(all.map(p => short(p.name)).filter((n, i, l) => l.indexOf(n) !== i));
  function draw() {
    const d = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); } g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#c3b692'; g.fillRect(0, 0, W, H); const rect = (q, least = 0) => g.fillRect(X(q.x0), Z(q.z0), Math.max(least, (q.x1 - q.x0) * v.k), Math.max(least, (q.z1 - q.z0) * v.k));
    for (const z of drawn(plan).reverse()) { g.fillStyle = may(w, z) ? TONE[z.id] || '#faf2de' : hatch; rect(z); }
    for (const q of walls) { g.fillStyle = q.round ? '#b39f78' : '#8a7550'; if (q.round) { if (v.k * q.round.r > .8) { g.beginPath(); g.arc(X(q.round.x), Z(q.round.z), q.round.r * v.k, 0, 7); g.fill(); } } else rect(q, .7); }
    if (route.length) { g.lineJoin = g.lineCap = 'round'; for (const [n, col] of [[7, '#fff'], [4, BLUE]]) { g.lineWidth = n; g.strokeStyle = col; g.beginPath(); g.moveTo(X(me.x), Z(me.z)); for (const p of route) g.lineTo(X(p.x), Z(p.z)); g.stroke(); } }
    const disc = (p, r, col) => { g.beginPath(); g.arc(X(p.x), Z(p.z), r, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); }, star = p => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 5 : 11; g[i ? 'lineTo' : 'moveTo'](X(p.x) + Math.cos(a) * r, Z(p.z) + Math.sin(a) * r); } g.closePath(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = GOLD; g.fill(); };
    if (goal) disc(goal, 8, RED);
    // Names, the most important first. One without room is a small dot, until the player comes closer.
    const kept = [{ x0: W - 48, x1: W, y0: 0, y1: 56 }, { x0: 0, x1: tools.offsetWidth + 14, y0: H - tools.offsetHeight - 14, y1: H }], said = new Set(); boxes = []; const mine = { x0: X(me.x) - 12, x1: X(me.x) + 12, y0: Z(me.z) - 12, y1: Z(me.z) + 12 }, clash = q => [mine, ...kept, ...boxes].some(o => o.x0 < q.x1 && o.x1 > q.x0 && o.y0 < q.y1 && o.y1 > q.y0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = mode() === 'he' ? 'rtl' : 'ltr';
    const order = pick && !pick.loose ? [pick, ...all.filter(p => p !== pick)] : all;
    for (const p of order) {
      const x = X(p.x), y = Z(p.z); if (x < -40 || y < -20 || x > W + 40 || y > H + 20) continue; const on = p === pick, mark = p.kind === 'star' || p.kind === 'dot'; if (mark) { if (p.kind === 'star') star(p); else disc(p, 7, BLUE); boxes.push({ p, x0: x - 12, x1: x + 12, y0: y - 12, y1: y + 12 }); if (!on) continue; }
      const big = p.kind === 'zone' && p.size > 2500; g.font = `${on || big ? 700 : 600} ${big ? 15 : 13.5}px Assistant, sans-serif`; const text = short(p.name); if (!on && said.has(text)) continue; const n = g.measureText(text).width / 2 + 4, dot = p.kind !== 'zone'; let q = null;
      for (const [dx, dy] of mark ? [[0, -23], [0, 23]] : dot ? [[0, -13], [0, 13], [n + 8, 0], [-n - 8, 0]] : big ? [[0, 0], [0, -17], [0, 17], [0, -36], [0, 36], [0, 58], [0, -58]].filter(([, dy]) => !dy || zoneAt(plan, p.x, p.z + dy / v.k) === p.zone) : [[0, 0], [0, -17], [0, 17]]) { const cx = Math.max(n + 2, Math.min(W - n - 2, x + dx)), o = { p, x0: cx - n, x1: cx + n, y0: y + dy - 9, y1: y + dy + 9, cx, cy: y + dy }; if (Math.abs(cx - x - dx) < 60 && (on || !clash(o))) { q = o; break; } }
      if (dot && !mark || !q) { if (!q && p.kind === 'zone' && Math.sqrt(p.size) * v.k < 9) continue; const o = { p, x0: x - 5, x1: x + 5, y0: y - 5, y1: y + 5 }; if (!q && clash(o)) continue; g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fillStyle = INK; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#fff'; g.stroke(); boxes.push(o); if (!q) continue; }
      said.add(text); boxes.push(q); if (on) { g.fillStyle = BLUE; g.beginPath(); g.roundRect(q.x0 - 3, q.y0 - 2, q.x1 - q.x0 + 6, q.y1 - q.y0 + 4, 6); g.fill(); g.fillStyle = '#fff'; } else { g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = '#fffdf6e8'; g.strokeText(text, q.cx, q.cy); g.fillStyle = INK; } g.fillText(text, q.cx, q.cy);
    }
    if (pick?.loose) disc(pick, 7, BLUE);
    g.save(); g.translate(X(me.x), Z(me.z)); g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fillStyle = '#1c5fe033'; g.fill(); g.rotate(-me.face); g.beginPath(); g.moveTo(0, -13); g.lineTo(10, 11); g.lineTo(0, 6); g.lineTo(-10, 11); g.closePath(); g.fillStyle = INK; g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); g.fill(); g.restore();
    g.save(); g.translate(W - 24, 32); g.beginPath(); g.arc(0, 0, 19, 0, 7); g.fillStyle = '#fcfaf4e6'; g.fill(); g.beginPath(); g.moveTo(0, -15); g.lineTo(5, -5); g.lineTo(-5, -5); g.closePath(); g.fillStyle = RED; g.fill(); g.fillStyle = INK; g.font = '700 15px Assistant, sans-serif'; g.fillText(mode() === 'he' ? 'צ' : 'N', 0, 5); g.restore();
  }

  // ---- what he picked, and the way there
  function choose(p, move) {
    pick = p; const out = [], zone = p.zone, n = Math.round(dist(p, me)), sign = (t, cls) => out.push(el('p', cls || '', t)); out.push(el('h3', '', p.name)); let to = null; if (w.def.guest) { const at = w.explore.stand(p); sign(!at ? 'There is no floor to stand on there.' : n < 5 ? 'You are here.' : `About ${n} amos from you.`); if (at) { const b = el('button', 'go', 'Take me there'), a = el('div', 'acts'); b.type = 'button'; b.onclick = () => { w.ui.close(); w.explore.go(p); }; a.append(b); out.push(a); } info.replaceChildren(...out); again(); return; }
    if (!p.lead && !may(w, zone)) { const y = why(w, zone); sign('You may not go in here now.', 'bm-no'); sign(y.text); }
    else { if (n >= 5 && !p.lead) to = reach(w, p); sign(n < 5 ? 'You are here.' : `About ${Math.round(to?.walk || n)} amos from you.`); if (n >= 5 && !p.lead) { if (!to) sign('There is no open way there from where you are.'); else if (!to.inside) sign('The arrows lead as close as you can walk. There may be a door to open.'); } }
    const go = (text, fn) => { const b = el('button', 'go', text); b.type = 'button'; b.onclick = () => { w.ui.close(); fn(); w.sound.fx?.('chime'); const l = w.toward(w.me) || w.lead?.(w.me) || [], q = l.find(o => dist(o, w.me) > 3); if (q) w.turnTo?.(q); }; const a = el('div', 'acts'); a.append(b); out.push(a); };
    if (p.lead) go('Lead me to him', () => { drop(); p.lead(); }); else if (to && !watching) go('Lead me there', () => { s.way = null; s.to = { x: to.x, z: to.z, y: to.y, name: p.name }; });
    info.replaceChildren(...out); if (move && (X(p.x) < 30 || X(p.x) > W - 30 || Z(p.z) < 30 || Z(p.z) > H - 30)) { v.x = p.x; v.z = p.z; hold(); } if (move) c.scrollIntoView?.({ block: 'nearest' }); again();
  }
  const tap = (x, y) => { const near = boxes.map(b => ({ b, d: Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1)) })).sort((a, b) => a.d - b.d)[0]; if (near && near.d < (touch() ? 14 : 6)) return choose(near.b.p); const wx = (x - W / 2) / v.k + v.x, wz = (y - H / 2) / v.k + v.z, z = zoneAt(plan, wx, wz); if (z) choose({ name: z.name, x: wx, z: wz, zone: z, loose: true }); };
  const down = new Map(); let moved = 0, pinch = 0; const at = e => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  c.onpointerdown = e => { try { c.setPointerCapture(e.pointerId); } catch {} down.set(e.pointerId, at(e)); if (down.size === 1) moved = 0; else moved = 99; pinch = 0; };
  c.onpointermove = e => { const was = down.get(e.pointerId); if (!was) return; const q = at(e); down.set(e.pointerId, q); if (down.size === 2) { const [a, b] = [...down.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) zoom(d / pinch, (a.x + b.x) / 2, (a.y + b.y) / 2); pinch = d; return; } moved += Math.abs(q.x - was.x) + Math.abs(q.y - was.y); if (moved < 7) return; v.x -= (q.x - was.x) / v.k; v.z -= (q.y - was.y) / v.k; hold(); again(); };
  c.onpointerup = e => { const q = down.get(e.pointerId); down.delete(e.pointerId); pinch = 0; if (q && moved < 7) tap(q.x, q.y); }; c.onpointercancel = e => { down.delete(e.pointerId); pinch = 0; }; c.addEventListener('wheel', e => { e.preventDefault(); const q = at(e); zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 24 : 1))) * .004), q.x, q.y); }, { passive: false });
  const tools = el('div', 'bm-tools'); for (const [sign, name, fn] of [['+', 'Closer', () => zoom(1.5)], ['−', 'Further', () => zoom(1 / 1.5)], ['◎', 'Back to where you are', () => { fit(); again(); }]]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = sign; b.title = T(name); b.setAttribute('aria-label', T(name)); b.onclick = fn; tools.append(b); }

  // ---- beside the map
  const key = (cls, text) => { const p = el('p', 'bm-key'), i = document.createElement('i'), t = document.createElement('span'); i.className = cls; t.textContent = T(text); p.append(i, t); return p; }, keys = el('div', 'bm-keys'); keys.append(key('me', 'You are here')); if (goal) keys.append(key('goal', s.to ? 'Where you asked to go' : free ? 'Whom the arrows lead to' : 'Your task')); if (crowd.some(p => p.fresh)) keys.append(key('star', 'New for you')); if (crowd.some(p => !p.fresh)) keys.append(key('dot', 'Done before, or a choice')); if (!w.def.guest) keys.append(key('yes', 'You may go here')); if (drawn(plan).some(z => !may(w, z))) keys.append(key('no', 'You may not go in here now'));
  if (task && s.to) { const a = el('div', 'acts'), b = el('button', 'go', 'Back to my task'); b.type = 'button'; b.onclick = () => { drop(); w.ui.close(); }; a.append(b); info.append(el('p', '', `The arrows lead to: ${short(s.to.name)}`), a); } else { if (task) info.append(el('h3', '', task.title)); info.append(el('p', 'note', w.def.guest ? 'Press any place on the map, and you can go straight there.' : 'Press any place on the map, and arrows can lead you there.')); }
  const list = el('details', 'bm-list'), names = el('div'); list.append(el('summary', '', 'List of the places'), names); for (const p of [...all].sort((a, b) => dist(a, me) - dist(b, me))) { const b = el('button', may(w, p.zone) ? '' : 'no'); b.type = 'button'; b.textContent = twice.has(short(p.name)) ? T(p.name) : short(p.name); b.onclick = () => { choose(p, true); info.scrollIntoView?.({ block: 'nearest' }); }; names.append(b); }
  const top = el('div', 'bm-top'), x = el('button', '', 'Close'); x.type = 'button'; x.dataset.esc = ''; x.onclick = () => w.ui.close(); left.append(c, tools); side.append(info, keys, list); box.append(left, side);
  let first = true; new ResizeObserver(() => { if (!c.isConnected) return; W = left.clientWidth; H = left.clientHeight; if (!W || !H) return; if (first) { fit(); first = false; } else hold(); draw(); }).observe(left); s.open = { choose: n => { const p = all.find(q => q.name === n); if (p) choose(p, true); return !!p; }, tap, names: () => all.map(p => p.name), shown: () => boxes.filter(b => b.cx != null).map(b => b.p.name), at: n => { const p = all.find(q => q.name === n); return [X(p.x), Z(p.z)]; }, view: v }; document.fonts?.ready.then(again);
  const h = el('h2'); h.textContent = here ? T(here.name) : T('Map'); top.append(h, x); return [top, el('i', 'acts'), box]; // ui.js adds a Close button of its own unless something here is called acts
}

// ---- the button on the small map
function place(w) { const b = s.button, map = document.getElementById('map'), on = can(w) && map.getClientRects().length > 0; if (b.hidden === on) b.hidden = !on; if (!on) return; const r = map.getBoundingClientRect(), key = [r.left, r.top, r.width, r.height].map(Math.round).join(); if (key !== s.rect) { s.rect = key; Object.assign(b.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` }); } const text = T('Map'); if (b.firstChild.textContent !== text) { b.firstChild.textContent = text; b.title = T('Open the large map'); b.setAttribute('aria-label', b.title); } }
export default {
  id: 'map',
  screens: { map: (w, el) => page(w, el) },
  systems: [{ id: 'map',
    start(w) {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('./map.5299deb298.css', import.meta.url).href; document.head.append(l); const b = s.button = document.createElement('button'); b.type = 'button'; b.id = 'mapopen'; b.hidden = true; b.append(document.createElement('span')); b.onclick = () => { b.blur(); show(w); }; document.body.append(b);
      w.toward = me => toward(w, me); w.map = { open: () => w.open('map'), can: () => !!w.mission && !lost(w), page: () => s.open, get to() { return s.to; } }; for (const e of ['mission', 'build', 'home', 'rewind', 'step']) w.on(e, drop); const way = w.showWay; w.showWay = () => { drop(); way?.(); }; // whoever asks for the way to his task gets that one
    },
    tick(dt, w) { if ((s.t += dt) > .25 || !w.live !== s.button.hidden) { s.t = 0; place(w); } },
    keys: { Period: ['The large map: where you are, and where you can go', show] } }],
};
