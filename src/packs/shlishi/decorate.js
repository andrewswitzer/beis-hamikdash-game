// What the Plan has no word for. For now only the Aron, as it is commanded in Shemos 25:10-22.
// Yechezkel names nothing inside the Kodesh HaKodashim. NOTES.md says on what the Aron here rests, and what about it is a guess.
// The two keruvim of the kapores are forms with wings and no faces, on purpose, as everywhere in the game.
export function decorate(THREE, mats, plan) {
  const g = new THREE.Group(), A = plan.s3aron; if (!A) return g;
  const gold = new THREE.MeshStandardMaterial({ color: '#f4cf6a', roughness: .3, metalness: .75, emissive: '#6a4a10', emissiveIntensity: .22 }), wing = gold.clone(); wing.side = THREE.DoubleSide;
  const q = new THREE.Group(); q.position.set(A.x, A.y, A.z); g.add(q);
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; q.add(o); return o; };
  const box = (a, h, d, x, y, z, m = gold) => add(new THREE.BoxGeometry(a, h, d), m, x, y, z);
  box(1.5, 1.5, 2.5, 0, .75, 0); box(1.58, .12, 2.58, 0, .06, 0); box(1.5, .17, 2.5, 0, 1.585, 0);                         // two and a half long, one and a half wide and high, and the kapores upon it (25:10, 25:17)
  for (const e of [-1, 1]) { box(.05, .3, 2.66, e * .78, 1.58, 0); box(1.61, .3, .05, 0, 1.58, e * 1.305); }               // the rim of gold around it (25:11)
  for (const e of [-1, 1]) { for (const x of [-.6, .6]) add(new THREE.TorusGeometry(.1, .03, 6, 12).rotateY(Math.PI / 2), gold, x, 1.1, e * 1.3);   // four rings, two on each side (25:12)
    add(new THREE.CylinderGeometry(.06, .06, A.poles, 10).rotateZ(Math.PI / 2), gold, 0, 1.1, e * 1.3); }                    // the poles stay in the rings (25:15). Their length is a guess
  const top = 1.67;
  for (const e of [-1, 1]) {                                                                                               // one at each end of the kapores, facing one another, with their wings spread above it (25:18-20)
    add(new THREE.CylinderGeometry(.08, .2, .8, 12).rotateX(-e * .1), gold, 0, top + .4, e * 1.02); add(new THREE.SphereGeometry(.115, 12, 8), gold, 0, top + .87, e * .92);
    for (const s of [-1, 1]) { const f = new THREE.Shape(); f.moveTo(0, 0); f.quadraticCurveTo(.5, .5, 1.02, .34); f.quadraticCurveTo(.6, .1, .12, -.2); f.lineTo(0, 0);
      const o = add(new THREE.ShapeGeometry(f, 8), wing, s * .07, top + .6, e * .98); o.rotation.set(0, e > 0 ? Math.PI / 2 : -Math.PI / 2, 0); o.rotation.z = .12; }
  }
  return g;
}
