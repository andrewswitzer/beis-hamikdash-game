// What stands along the walls in the streets and courtyards: which thing, where, and how it is turned. The things themselves are in things.js, which is only fetched when somebody walks into the city.
export const WARES = [
  ['trough', -124.8, 456.15, -1.571], ['jar-storage', -127.4, 456.10, 0], ['bench', -142.0, 456.00, -1.571],
  ['wood', -138.2, 456.05, -1.531], ['wood', -227.2, 593.0, 1.621], ['jar-storage', -230.2, 593.1, 0.6], ['jar-wide', -230.2, 594.9, 1.25],
  ['mill', -225.8, 603.2, 0.4], ['sack', -227.5, 604.2, -0.3], ['ladder', -231.35, 603.5, 0], ['loom', -208.3, 611.6, 3.142],
  ['wool', -208.6, 614.1, 0.04], ['trough', -209.0, 596.5, 3.142], ['jar-jug', -209.1, 599.2, 2.4], ['basket-figs', -220.6, 614.0, 0.2],
  ['bench', -183.5, 618.9, 1.571], ['jar-storage', -191.3, 618.4, 0.55], ['ladder', -188.5, 619.85, 1.571], ['wool', -100.4, 766.8, 0.05],
  ['jar-amphora', -100.5, 777.0, 1.1], ['jar-jug', -100.5, 778.4, -0.4], ['bench', -95.2, 761.8, -1.571], ['basket-pomegranates', -167.7, 924.55, 0.3],
  ['basket-grapes', -167.7, 930.4, -0.6], ['sack', -168.5, 931.7, 0.15], ['jar-amphora', -168.5, 933.0, 0.85], ['trough', -168.4, 935.2, 0],
  ['jar-wide', -168.4, 937.5, 1.45], ['ladder', -169.85, 976.0, 0], ['mill', -77.6, 906.7, 0.7], ['jar-wide', -79.2, 906.5, 1.4],
  ['wood', -66.0, 906.2, -1.531], ['jar-storage', -66.32, 472.5, 0], ['basket-figs', -66.24, 474.0, 0], ['basket-grapes', -66.24, 475.4, 0],
  ['wool', -66.40, 481.2, 0], ['sack', -53.62, 478.6, 3.142], ['basket-pomegranates', -53.76, 480.2, 3.142], ['loom', -99.5, 640.02, -1.571],
  ['wool', -97.0, 640.12, -1.571], ['loom', -91.2, 649.98, 1.571], ['wool', -88.4, 649.88, 1.571], ['jar-jug', -90.8, 640.04, -0.35],
  ['bench', -88.6, 640.08, -1.571], ['mill', -86.45, 640.28, 0],
];
// How far the big ones reach to both sides, along and across, so that nobody walks through them.
const BIG = { 'jar-storage': [.5, .5], trough: [.55, 1.3], bench: [.4, 1.6], loom: [.35, 1.3], mill: [.5, .5], wood: [.45, .9] };
export function guards(p) {
  for (const [kind, x, z, turn] of WARES) { const b = BIG[kind]; if (!b) continue; const c = Math.abs(Math.cos(turn)), s = Math.abs(Math.sin(turn)), dx = b[0] * c + b[1] * s, dz = b[0] * s + b[1] * c; p.guard({ x0: x - dx, x1: x + dx, z0: z - dz, z1: z + dz }); }
}
