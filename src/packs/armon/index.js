// Out of Bayis Rishon and down to the house of Shlomo HaMelech, with a street of the city: Melachim I 5, 7 and 10. A place of its own, beside the building.
import { building } from './land.js';
import { missions, effects, setUp, tick, props, scenes, shows } from './mission.js';
import { sources } from './sources.js';
const system = {
  id: 'armon', start(w) { this.w = w; w.on('build', () => setUp(w)); if (w.plan) setUp(w); }, get on() { return !!this.w?.plan?.armon; }, tick(dt, w) { if (this.on) tick(w, dt); },
  // By the southern gates of Har Habayis: the way down. In the street and the court: the way back up.
  button: {
    when: w => !!w.def?.free && (system.on || w.choice.building.id === 'rishon' && w.me.z > 330 && (w.zone === 'har' || w.zone === 'out')), text: () => system.on ? 'Back up to Har Habayis' : 'Down to the king’s house',
    go(w) {
      if (!system.on) return w.ask('The house of Shlomo', 'Shlomo built his own house below Har Habayis, with a hall of judgment and the House of the Forest of Lebanon. You can walk down there through the city.', [{ text: 'Walk down', go: () => w.pick.walk('armon') }, { text: 'Stay here', esc: true, go: () => {} }]);
      w.ask('Back up to Har Habayis', 'The king has his own way up. Everybody else goes up by the southern gates.', [{ text: 'Go up to Har Habayis', go: () => w.pick.walk('rishon') }, { text: 'Stay here', esc: true, go: () => {} }]);
    } },
};
export default { id: 'armon', buildings: [building], missions, effects, props, scenes, shows, systems: [system], sources };
