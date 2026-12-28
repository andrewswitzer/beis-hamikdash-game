// The stream that Yechezkel saw coming out of the Bayis, past the eastern gate and out of Har Habayis. Its course is always there; the water, the banks and the trees are fetched when the player comes near.
import { place, MARK } from './layout.js';
import { sources } from './sources.js';
import { missions, effects, follow, swept } from './mission.js';
const system = {
  id: 'nachal', root: null, plan: null, loading: null, t: 0,
  start(w) { this.w = w; w.on('build', () => this.fresh()); if (w.plan) this.fresh(); },
  get here() { return this.w?.choice?.building.id === 'shlishi' && !!this.w.plan?.nachal; },
  fresh() { if (this.root) { this.root.visible = this.here; if (!this.here || this.root.userData.g !== this.w.plan.nachal.g) { this.w.scene.remove(this.root); this.draw.clear(this.root); this.root = null; } } if (this.near()) this.come(); },
  near() { return this.here && this.w.me.x > 60; },
  come() {
    if (this.root || this.loading || this.failed > 0) return;
    this.loading = import('./draw.js').then(d => { if (!this.here) return; this.draw = d; this.root = d.build(this.w, this.w.plan.nachal); this.w.scene.add(this.root); }).catch(e => { console.warn('nachal:', e); this.failed = 20; }).finally(() => { this.loading = null; });
  },
  // How far along the water he is, or null when he is somewhere else.
  far(w) { const s = this.here && w.plan.nachal, z = w.zone; return s && (z?.startsWith('nachal') || w.me.x > s.g + 2 && w.me.x < s.g + 150 && w.me.z > 40 && w.me.z < 80 && w.me.y < 1) ? w.me.x - s.g : null; },
  tick(dt, w) {
    if (this.failed > 0) this.failed -= dt; if (!this.here) return; if (this.near()) this.come(); if (!this.root) return; if (!w.calm) this.t += dt; this.draw.tick(this.root, w, this.t);
    const { me } = w, s = w.plan.nachal, deep = s.water(me.x, me.z); if (w.live && deep > .15 && w.zone?.startsWith('nachal')) { me.v *= 1 - Math.min(.9, dt * (.8 + deep * 2.2)); swept(w, s, deep); this.root.userData.trees?.push(me); } else if (w.live) this.root.userData.trees?.push(me); follow(w, dt);
  },
  // The way is as long as it says, so he can pass over a part of it at once.
  button: {
    text: () => 'Pass over a part of the way', when(w) { const d = system.far(w); return d != null && !!system.root && !(w.mission?.step && !w.mission.step.long); },
    go(w) {
      const s = w.plan.nachal, d = system.far(w), side = w.me.z > (s.north(d) + s.south(d)) / 2 && d > 300 ? 's' : 'n', to = i => { const x = s.g + i * MARK - 14, z = side === 's' ? s.south(x - s.g) + 6 : s.north(x - s.g) - 6; Object.assign(w.me, i ? { x, z, y: s.at(x, z) } : { x: s.g + 8, z: 55, y: 0 }); w.me.eyeY = w.me.y; w.me.v = 0; w.emit('nachal-over'); };
      const list = []; const next = Math.floor((d + 40) / MARK) + 1, back = Math.ceil((d - 40) / MARK) - 1; if (next <= 4) list.push({ text: `On, until ${(next * MARK).toLocaleString('en')} amos from the gate`, go: () => to(next) }); if (!w.mission?.step) { if (back > 0) list.push({ text: `Back, until ${(back * MARK).toLocaleString('en')} amos from the gate`, go: () => to(back) }); if (d > 60) list.push({ text: 'Back to the eastern gate', go: () => to(0) }); }
      w.ask('Pass over a part of the way', `You are ${Math.round(d).toLocaleString('en')} amos from the gate. The way along the water is as long here as the pasuk says. Walking it is worth it, but you don’t have to.`, [...list, { text: 'Walk', esc: true, go: () => {} }]);
    } },
};
export default { id: 'nachal', missions, effects, rooms: [{ building: 'shlishi', place }], systems: [system], sources };
