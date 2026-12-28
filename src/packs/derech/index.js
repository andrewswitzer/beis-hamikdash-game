// The way to the city of Bayis Shlishi, which by Rashi lies far south of Har Habayis: Yechezkel 48. A place of its own, beside the building.
import { building, real, EDGE, WHOLE } from './land.js';
import { missions as list, effects, setUp, tick } from './mission.js';
import { sources } from './sources.js';
const missions = list.map(m => ({ ...m, building: ['shlishi', 'derech'] })), n = v => Math.round(v / 100) * 100, say = v => n(v).toLocaleString('en');
const STOPS = [[EDGE.kohanim, 'to the land of the Leviim'], [EDGE.leviim + 8, 'to the open belt around the city'], [EDGE.wall - 40, 'to the gate of the city']];
const system = {
  id: 'derech', start(w) { this.w = w; w.on('build', () => setUp(w)); if (w.plan) setUp(w); }, get on() { return !!this.w?.plan?.derech; }, tick(dt, w) { if (this.on) tick(w, dt); },
  // On Har Habayis, by its southern edge: the way down. On the road: how far he has really gone.
  button: {
    when: w => system.on || w.choice.building.id === 'shlishi' && !!w.def?.free && w.me.z > 300 && w.zone === 'har', text: w => system.on ? `Really: ${say(real(w.me.z))} of ${WHOLE.toLocaleString('en')} amos` : 'The road to the city',
    go(w) {
      if (!system.on) return w.ask('The road to the city', 'By Yechezkel, as Rashi explains it, the city lies south of Har Habayis, 90,000 amos away. You can take the road there.', [{ text: 'Take the road', go: () => w.pick.walk('derech') }, { text: 'Stay here', esc: true, go: () => {} }]);
      const { me } = w, free = !!w.def?.free, m = w.plan.derech, next = STOPS.find(([z]) => z > me.z + 12), to = z => { const x = z > 640 ? 0 : z === EDGE.kohanim ? 0 : 6; Object.assign(me, { x, z: z - (free ? 0 : 4), v: 0, up: 0 }); me.y = me.eyeY = m.at(me.x, me.z); };
      w.ask('How far is it really?', `By the real measure you have gone ${say(real(me.z))} amos, and the whole way is ${WHOLE.toLocaleString('en')}: 45 mil. Here the road is much shorter.`, [...(free && next ? [{ text: `Pass on ${next[1]}`, go: () => to(next[0]) }] : []), ...(free ? [{ text: 'Back to Bayis Shlishi', go: () => w.pick.walk('shlishi') }] : []), { text: 'Walk on', esc: true, go: () => {} }]);
    } },
};
export default { id: 'derech', buildings: [building], missions, effects, systems: [system], sources };
