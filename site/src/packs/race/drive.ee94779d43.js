// How a ride moves. No drawing here, so the same code drives the player, the brothers and sisters, and the tests.
// The one rule behind everything: a ride has only so much grip. Turning uses it, holding back uses it, and whoever asks for more than there is slides wide.
import { clamp } from '../../games/kit.js';
const G = 20; // how hard a hill pulls, in amos a second, every second

// A ride on the road: where it is, which way it faces, and how it moves over the ground.
export function mount(track, ride, s, u) {
  const p = track.at(s, u);
  return { ride, x: p.x, z: p.z, face: p.h, vx: 0, vz: 0, v: 0, s, u, steer: 0, slip: 0, breath: 1, lean: 0, down: 0, why: '', balk: 0, off: false, wide: 0, urged: false, tired: false, power: 1, done: null };
}

// How strongly the wind pushes someone who faces `face`, from .4 against it to 1.35 straight before it.
export const sail = (track, face, t) => { const c = Math.cos(face - track.wind); return (.875 + .475 * c) * (1 + .1 * Math.sin(t * .7) + .05 * Math.sin(t * 1.9)); };

// One moment. want: {steer: -1 (left) to 1 (right), go: 0 to 1, hold: 0 to 1, urge}. Returns what happened: '', 'fall', 'tip', 'balk', 'spent'.
export function drive(track, c, want, dt, t = 0) {
  const r = c.ride; let event = '';
  if (c.down > 0) { c.down -= dt; const k = Math.max(0, 1 - 5 * dt); c.vx *= k; c.vz *= k; c.v *= k; c.lean *= k; c.slip = 0; if (c.down <= 0) { const p = track.at(c.s, clamp(c.u, 1 - track.half(c.s), track.half(c.s) - 1)); c.x = p.x; c.z = p.z; c.face = p.h; c.vx = c.vz = c.v = 0; c.u = clamp(c.u, 1 - track.half(c.s), track.half(c.s) - 1); } return event; }
  if (c.balk > 0) { c.balk -= dt; want = { ...want, go: 0, hold: .7, urge: false }; }
  c.steer += clamp(want.steer - c.steer, -dt * r.quick, dt * r.quick);
  const fx = -Math.sin(c.face), fz = Math.cos(c.face), rx = -Math.cos(c.face), rz = -Math.sin(c.face), off = Math.abs(c.u) > track.half(c.s), rough = off ? r.rough : 1, slope = track.slope(c.s) * (fx * track.dx(c.s) + fz * track.dz(c.s));
  let ahead = c.vx * fx + c.vz * fz, side = c.vx * rx + c.vz * rz; const grip = r.grip * (off ? .72 : 1);
  // Urging it on: faster for a while, and it costs breath. What is spent comes back slowly, and faster when it is held back a little.
  // Whoever uses all of it has to go slowly until a good part of it is back.
  const urge = want.urge && !c.tired && !c.balk; c.urged = urge; if (urge) c.breath -= dt / r.wind; else c.breath = Math.min(1, c.breath + dt / r.rest * (want.go > .5 ? 1 : 1.8)); if (c.tired && c.breath > .4) c.tired = false;
  if (c.breath <= 0 && urge) { c.breath = 0; c.tired = true; event = 'spent'; if (r.balks) { c.balk = r.balks; event = 'balk'; } }
  let top = r.top * c.power * (urge ? r.urge : c.tired ? .84 : 1) * rough, pull = r.pull * c.power * (urge ? 1.35 : 1); if (r.sails) { const k = sail(track, c.face, t); top *= k; pull *= k; }
  // Holding back uses the same grip as turning, so doing both at once leaves less for the turn.
  const hold = Math.min(want.hold * r.hold, grip), left = Math.sqrt(Math.max(.12 * grip * grip, grip * grip - hold * hold * .8));
  let a = want.go * pull * clamp((top - ahead) / (top * .35), -1, 1); if (ahead > top) a = Math.max(a, -4 - r.roll * 2) - (off ? 6 : 0); a -= hold * (ahead > .2 ? 1 : 0) + (want.go < .1 ? r.roll : 0) * Math.min(1, Math.max(0, ahead)); a -= slope * G * r.hill; if (ahead < 5 && want.go && !hold) a = Math.max(a, 4); // uphill against the wind it still crawls
  ahead = Math.max(ahead + a * dt, 0);
  // Turning. Slowly it can turn on the spot, almost. Fast, it is asked for a little more than the grip gives: that is the slide.
  const most = Math.min(r.turn, (ahead + 3) / r.tight, 1.32 * grip / Math.max(4, ahead)); const spin = c.steer * most * (ahead > .3 ? 1 : .4); c.face += spin * dt;
  const f2x = -Math.sin(c.face), f2z = Math.cos(c.face), r2x = -Math.cos(c.face), r2z = -Math.sin(c.face); let vx = fx * ahead + rx * side, vz = fz * ahead + rz * side; ahead = vx * f2x + vz * f2z; side = vx * r2x + vz * r2z;
  const need = Math.abs(side) / dt, got = Math.min(need, left); side -= Math.sign(side) * got * dt; if (Math.abs(side) > .5) ahead = Math.max(0, ahead - Math.abs(side) * r.scrub * dt); // what grip can't hold goes on sliding, and sliding eats speed
  vx = f2x * ahead + r2x * side; vz = f2z * ahead + r2z * side; c.vx = vx; c.vz = vz; c.v = Math.hypot(vx, vz); c.x += vx * dt; c.z += vz * dt; c.slip = side; c.spin = spin;
  c.lean += (got * Math.sign(c.steer || 1) / grip - c.lean) * Math.min(1, dt * 5);
  // A high cart that turns too hard for too long goes over.
  if (r.tips) { const over = got / grip > .93 && Math.abs(side) > r.tips ? 1 : 0; c.wide = clamp(c.wide + (over ? dt * 1.25 : -dt * 1.6), 0, 1); if (c.wide >= 1) { c.wide = 0; c.down = 2.6; c.why = event = 'tip'; } }
  else { c.wide = clamp(Math.abs(side) / 9, 0, 1); if (Math.abs(side) > r.stumble) { c.down = r.falls; c.why = event = 'fall'; } }
  const p = track.near(c.x, c.z, c.s, r.cuts); c.s = p.s; c.u = p.u; c.off = off;
  const edge = track.half(c.s) + track.verge(c.s); if (Math.abs(c.u) > edge) { const k = track.at(c.s, Math.sign(c.u) * edge); c.x = k.x; c.z = k.z; c.u = Math.sign(c.u) * edge; const n = track.at(c.s, 0), nx = (k.x - n.x) / edge, nz = (k.z - n.z) / edge, w = c.vx * nx + c.vz * nz; if (w > 0) { c.vx -= nx * w * 1.2; c.vz -= nz * w * 1.2; c.vx *= .9; c.vz *= .9; if (w > 9) event ||= 'wall'; } }
  return event;
}

// The fastest speed at which this ride can follow a bend, by how sharp it is.
export const bendSpeed = (r, k) => Math.sqrt(r.grip * .9 / Math.max(1e-4, Math.abs(k)));

// Somebody who drives by himself. `skill`: how close to the limit he dares to go. Over 1 is too daring, and he pays for it.
export function pilot(track, c, o) {
  const r = c.ride, L = track.line, v = c.v, look = 7 + v * r.eyes, target = L.at(c.s + look), away = o.away || 0, h = track.half(c.s + look) - 1.2, u = clamp(target.u + away, -h, h), p = track.at(c.s + look, u);
  const dir = Math.atan2(-(p.x - c.x), p.z - c.z), d = Math.atan2(Math.sin(dir - c.face), Math.cos(dir - c.face)), most = Math.min(r.turn, (v + 3) / r.tight, 1.32 * r.grip / Math.max(4, v));
  let limit = 1e9; for (let q = 0; q < 26; q++) { const at = q * 7, k = L.bend(c.s + at), top = bendSpeed(r, k) * o.skill * (track.slope(c.s + at) < -.06 ? .97 : 1); const can = Math.sqrt(top * top + 2 * r.hold * .72 * at); if (can < limit) limit = can; }
  if (o.slow) limit = Math.min(limit, o.slow); const over = v - limit;
  if (c.breath > .92) o.push = true; if (c.breath < .12) o.push = false;
  return { steer: clamp(d * Math.max(1.5, v / look * 2) / Math.max(.05, most), -1, 1), go: over > -.2 ? 0 : 1, hold: over > 0 ? clamp(over / 1.6, .15, 1) : 0, urge: !!o.push && limit > v + 5 && (track.slope(c.s) < .12 || r.top < 28) };
}
// A whole race without a picture. Gives the time, and when each part of the road was passed.
export function solo(track, ride, o = {}) {
  const c = mount(track, ride, 0, 0), who = { skill: o.skill ?? 1 }, dt = 1 / 30, marks = [], events = []; c.power = o.power ?? 1; let t = 0, next = 0;
  while (t < 600) { const e = drive(track, c, o.pilot ? o.pilot(track, c, t) : pilot(track, c, who), dt, t); if (e) events.push([Math.round(c.s), e]); t += dt; while (c.s >= next * 20) { marks[next] = { t, v: c.v }; next++; } if (c.s >= track.finish) return { t, marks, events, track }; }
  return { t: null, marks, events, s: c.s };
}
