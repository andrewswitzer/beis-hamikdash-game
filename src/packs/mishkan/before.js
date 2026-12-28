// What lay before the Aron, for the Mishkan and for Bayis Rishon: the jar of mahn, of earthenware (Shemos 16:33, Rashi), and the staff of Aharon, with its blossoms and almonds (Bamidbar 17:23-25).
// Gives [geometry, { color, rough, two }] around the middle of its foot. How they looked and where they stood is a guess.
export function before(THREE, kind) {
  const clay = { color: '#b58a5c', rough: .9 }, bark = { color: '#8a6a45', rough: .85 }, leaf = { color: '#5d7d3a', rough: .8 }, bloom = { color: '#f6efe6', rough: .6 }, almond = { color: '#b58f5e', rough: .7 };
  if (kind === 'jar') return [
    [new THREE.LatheGeometry([[0, 0], [.16, 0], [.25, .2], [.25, .36], [.13, .52], [.11, .6], [.15, .64]].map(v => new THREE.Vector2(v[0], v[1])), 18), { ...clay, two: true }],
    [new THREE.CylinderGeometry(.16, .16, .04, 16).translate(0, .66, 0), clay]];
  const l = [[new THREE.CylinderGeometry(.035, .045, 2.2, 8).rotateZ(Math.PI / 2).translate(0, .06, 0), bark]];
  for (let i = 0; i < 5; i++) l.push([new THREE.SphereGeometry(.045, 8, 6).scale(1, .7, 1).translate(-1.05 + i * .13, .13, (i % 2 - .5) * .12), i % 2 ? bloom : leaf]);
  for (const x of [-.98, -.72]) l.push([new THREE.SphereGeometry(.04, 8, 6).scale(1.5, .8, .9).translate(x, .12, -.1), almond]);
  return l;
}
