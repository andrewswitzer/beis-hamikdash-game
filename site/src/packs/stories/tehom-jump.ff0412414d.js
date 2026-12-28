// Jumping into the hole of the shisin. The men who dig pull him out again, and the story goes on from where it was.
// While the deep stands high he falls into the water. At any other time he only falls: the rope holds him long before he comes to the water, because the piece of pottery was thrown into it.
import { T, ease } from '../days/kit.js';
import { gesture, face, reachTo } from '../../engine/actors.js';
import { T as say } from '../../engine/lang.js';
import { allows } from '../../tone/index.js';
import { eye, seeing } from './view.js';
import { remark } from './tell.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), part = (k, a, b) => ease((k - a) / (b - a)), LEN = { fall: 9, wet: 7.2 }, NEAR = 7.5, LEAP = .5;
const DANGER = ['Rambam, Rotzeach 11:5', 'https://www.sefaria.org/Mishneh_Torah%2C_Murderer_and_the_Preservation_of_Life.11.5']; // nobody may put himself in danger
let now = null; // the jump that is going on: {wet, t, len, ...}
export const scene = { len: LEN.fall, pose: () => null, shots: seeing.shots, limbs: (b, k, t, q) => { if (!now) return; now.k = k; const s = now.flail; for (const [a, f, d] of [[b.aL, b.fL, 0], [b.aR, b.fR, 2]]) { a.rotation.z += (2.1 + .7 * Math.sin(t * 15 + d)) * s * q; f.rotation.z += .5 * s * q; } b.lL.rotation.z += .7 * Math.sin(t * 13) * s * q; b.lR.rotation.z -= .7 * Math.sin(t * 13) * s * q; } };
// `F` is the middle of the hole, `crew` the men who dig, and `pit` says where the water is. `home(i)` is where a digger stood.
export function jumping(w, c, { F, hole, crew, pit, after }) {
  if (!allows('prank')) return { tick() {}, end() {} };
  const b = document.createElement('button'), key = document.createElement('kbd'), word = document.createElement('span'); b.type = 'button'; b.id = 'storyjump'; b.hidden = true; key.textContent = 'Space'; b.append(word, key); document.body.append(b);
  // The rope has two parts, over the edge and down to him.
  const ropes = [0, 1].map(() => { const o = c.thing(new T.Mesh(new T.CylinderGeometry(.07, .07, 1, 7).translate(0, .5, 0), new T.MeshStandardMaterial({ color: '#c2a470', roughness: 1 })), 0, 0, 0); o.visible = o.frustumCulled = false; return o; }), loose = (from = 0) => ropes.forEach((o, i) => { if (i >= from) o.visible = false; });
  const far = () => Math.hypot(w.me.x - F.x, w.me.z - F.z), can = () => w.live && !now && !!w.mission?.step && !w.mission.fx.watching?.() && far() < NEAR, wet = () => pit().y > -1;
  const tie = (i, from, to) => { const o = ropes[i], d = to.clone().sub(from), l = d.length() || 1; o.visible = true; o.position.copy(from); o.scale.set(1, l, 1); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.divideScalar(l)); };
  function leap() {
    if (!can()) return; const a = Math.atan2(w.me.z - F.z, w.me.x - F.x), deep = wet(), me = now = { m: w.mission, wet: deep, a, from: V(w.me.x, w.me.up, w.me.z), k: 0, len: deep ? LEN.wet : LEN.fall, flail: 0, was: crew.map(f => ({ x: f.g.position.x, z: f.g.position.z, turn: f.turn, pose: f.pose, amt: f.amt })), did: new Set() };
    w.me.up = w.me.vy = w.me.v = 0; w.score(-20, 'Jumped into the hole', [DANGER]); w.sound.fx('cloth'); eye.cut = true; look(me, 0); w.perform('story-jump', { long: me.len, aim: { x: F.x, y: 0, z: F.z } }).then(() => { if (now === me) over(me); });
  }
  const once = (me, id, f) => { if (!me.did.has(id)) { me.did.add(id); f(); } }, rim = (me, r, turn = 0) => [F.x + Math.cos(me.a + turn) * r, F.z + Math.sin(me.a + turn) * r];
  // How deep he is `t` seconds after the jump.
  const DEEP = 27, down = t => Math.min(DEEP, 6.5 * t * t);
  function look(me, t) {
    const on = (r, turn, y) => { const [x, z] = rim(me, r, turn); return [x, y, z]; }, y = me.y ?? 0, tall = w.cam.aspect < 1, more = tall ? 1.45 : 1; let pos, at;
    if (me.wet) { pos = on(7.5 * more, 1.1, 5.2 * more); at = on(tall ? 2.6 : 1, 0, tall ? 1.8 : .4); } else if (t < 1.25) { pos = on(4.6, 2.6, 6.4); at = [F.x, Math.max(-5, y), F.z]; }
    else if (t < 5.4) { pos = on(1.2, 2.4, y + 7.5); at = [F.x, y + .6, F.z]; } else { pos = on(9.5 * more, 1.2, 5.6 * more); at = on(tall ? 4 : 2.5, 0, tall ? 2.4 : .8); }
    eye.pos.set(...pos); eye.look.set(...at);
  }
  const line = me => {
    crew.forEach((f, i) => { const r = 5.4 + i * 1.7, [px, pz] = rim(me, r, (i % 2 ? .07 : -.07)); f.put(px, pz, Math.atan2(pz - F.z, F.x - px), 0); f.act('lean', .35); face(f.g, 'startled', 3); });
  };
  function posed() {
    const me = now; if (!me) return; if (w.mission !== me.m) return stop(); const t = me.t = me.k * me.len, g = w.body, u = g.userData, [ex, ez] = rim(me, 4.7), tilt = u.tilt; let x = F.x, z = F.z, y = 0; me.flail = 0;
    if (t < LEAP) { const k = t / LEAP; x = me.from.x + (F.x - me.from.x) * k; z = me.from.z + (F.z - me.from.z) * k; y = me.from.y * (1 - k) + 5.5 * k * (1 - k); me.flail = .8; }
    else if (me.wet) {
      const q = t - LEAP, pull = part(t, 5, 6.6); once(me, 'in', () => { w.sound.fx('splash'); for (let i = 0; i < 90; i++) w.acts.drop(V(F.x, .3, F.z), V((Math.random() - .5) * 9, 3 + Math.random() * 8, (Math.random() - .5) * 9), '#7fb4cc', .07 + Math.random() * .09, { floor: 0, life: 2 }); crew.forEach(f => { f.act(null); face(f.g, 'startled', 4); gesture(f.g, 'stumble'); }); });
      const sink = q < 1.3 ? -4.8 * Math.sin(Math.PI * Math.min(1, q / 1.6)) - 1.2 * Math.min(1, q) : -3.1 + .22 * Math.sin(q * 4); x += (ex - F.x) * pull; z += (ez - F.z) * pull; y = (sink) * (1 - part(t, 5.1, 6.3)); me.flail = q > 1 && t < 5 ? .55 : 0;
      if (t > 2.6) once(me, 'men', () => line(me)); if (t > 2.9) once(me, 'call', () => call('Hold on to the rope!'));
    } else {
      const q = t - LEAP, up = part(t, 5.4, 8); y = q < 5 ? -down(q) : -4.5 * (1 - up); me.flail = q < 2 ? 1 : .15; once(me, 'fall', () => w.sound.fx('wind'));
      if (q > 2.05) { const hang = Math.exp(-(q - 2.05) * 2) * Math.sin((q - 2.05) * 9); if (q < 5) y -= hang * 1.3; tilt.rotation.z = .16 * Math.sin(q * 2.6); once(me, 'men', () => { w.sound.fx('cloth'); line(me); }); if (q > 2.7) once(me, 'call', () => call('We have you! Hold on to the rope!')); if (q > 3 && q < 4.9) y += (q - 3) * 2.2; }
      else tilt.rotation.z = -.5 * Math.sin(q * 3.3); x += (ex - F.x) * part(t, 7.3, 8.3); z += (ez - F.z) * part(t, 7.3, 8.3); if (t > 5.4 && t < 8) y = -4.5 * (1 - up);
    }
    me.y = y; const pulled = me.wet ? t > 2.8 && t < 6.8 : t > LEAP + 1.4 && t < 8.4; g.position.set(x, y, z); g.rotation.y = Math.atan2(ez - F.z, F.x - ex) + (t < LEAP || me.wet && t < 4 ? 0 : Math.PI); g.updateMatrixWorld(true);
    if (pulled) { // from his hands over the edge to the men, who pull hand over hand
      const mid = g.localToWorld(V(.5, y < -2 ? 3.3 : 2, 0)), L = crew.map(f => f.g), out = L.at(-1).localToWorld(V(.6, 1.7, 0)); for (const h of ['L', 'R']) reachTo(g, h, mid.clone().add(V(0, h === 'L' ? .15 : -.1, 0)), 1);
      const [lx, lz] = rim(me, hole + .1), edge = V(lx, .12, lz); if (y < -1.5) { tie(0, edge, mid); tie(1, edge, out); } else { tie(0, mid, out); loose(1); }
      L.forEach((m, i) => { const beat = .35 * Math.sin(t * 5 + i); for (const [h, d] of [['L', .35], ['R', -.1]]) reachTo(m, h, m.localToWorld(V(1 + d + beat, 1.9, 0)), 1); });
    } else loose();
    look(me, t);
  }
  const call = text => { w.ui.beat(text); w.speak('yehuda', text); };
  function stop() { now = null; loose(); w.ui.beat(null); }
  function over(me) {
    stop(); const [x, z] = rim(me, 4.7); crew.forEach((f, i) => { const q = me.was[i]; f.put(q.x, q.z, q.turn, 0); f.act(q.pose, q.amt); }); w.put(x, z, Math.atan2(x - F.x, z - F.z)); w.body.position.set(x, 0, z); if (me.wet) w.sound.fx('drops');
    remark(w, me.wet ? 'The whole world is running away from the water, and you jump in. They pull you out.' : after() ? 'They pull you up. The water is sixteen thousand amos down, more than seven kilometers. Nobody has a rope like that.' : 'They pull you up. The hole is deep. You could also have asked.');
  }
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); leap(); }); b.onclick = leap; const off = w.on('posed', posed);
  return {
    tick() { // the jump of the game itself, with Space or its button, takes him in when he stands close and looks at the hole
      if (now?.k > 0 && w.live) now.k > .95 ? over(now) : stop(); // the jump is over, or he went to the main menu in the middle and came back
      const show = can(); if (b.hidden === show) b.hidden = !show; if (show) { const text = say('Jump into the hole'); if (word.textContent !== text) word.textContent = text; }
      if (show && w.me.up > .05 && -Math.sin(w.me.face) * (F.x - w.me.x) - Math.cos(w.me.face) * (F.z - w.me.z) > .3 * far()) leap(); },
    end() { off(); b.remove(); if (now) stop(); } };
}
