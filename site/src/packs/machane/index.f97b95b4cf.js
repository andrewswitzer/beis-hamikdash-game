// The camp of Yisrael around the Mishkan in the midbar: a place of its own, beside the building. Bamidbar 2 and Shemos 16.
import { building, real, tick as wave } from './land.js';
import { missions, effects, setUp, tick } from './mission.js';
import { sources } from './sources.js';
const say = v => (Math.round(v / 100) * 100).toLocaleString('en');
const system = {
  id: 'machane', start(w) { this.w = w; w.on('build', () => setUp(w)); if (w.plan) setUp(w); }, get on() { return !!this.w?.plan?.machane; }, tick(dt, w) { if (this.on) { wave(dt); tick(w, dt); } },
  // At the edge of Machaneh Leviyah: the way out to the camp. In the camp: how far the Mishkan really is, and the way in.
  button: {
    when: w => system.on || w.choice.building.id === 'mishkan' && w.plan?.measures?.place === 'midbar' && !!w.def?.free && w.zone === 'har' && w.me.x > 70, text: w => system.on ? w.zone === 'machane-levi' && w.def?.free ? 'Go in to the Mishkan' : `Really ${say(real(w.me.x, w.me.z))} amos from the Mishkan` : 'Out to the camp of Yisrael',
    go(w) {
      if (!system.on) return w.ask('The camp of Yisrael', 'The Leviim camp close around the Mishkan. The twelve shevatim camp further out, 2,000 amos away, each by its flag.', [{ text: 'Walk out to the camp', go: () => w.pick.walk('machane') }, { text: 'Stay here', esc: true, go: () => {} }]);
      w.ask('How far is it really?', `From here to the Mishkan it is really about ${say(real(w.me.x, w.me.z))} amos. The tents of the shevatim begin 2,000 amos away from it. Here everything stands closer together.`, [...(w.def?.free ? [{ text: 'Go in to the Mishkan', go: () => w.pick.walk('mishkan') }] : []), { text: 'Walk on', esc: true, go: () => {} }]);
    } },
};
export default { id: 'machane', buildings: [building], missions: missions.map(m => ({ ...m })), effects, systems: [system], sources };
