import * as THREE from '../../../vendor/three.module.min.js';
import { CM } from '../../people/figure.js';
import { face } from '../../people/motion.js';
import { fast } from '../../engine/fast.js';
// Tears of the person who brings a chatas: two wet lines from the eyes to the beard, and now and then a drop that runs down. They belong to the head, so they go wherever he looks.
const SHINE = { emissive: '#a9bccb', emissiveIntensity: .45 }; // fast graphics have no sky to mirror in a tear, so there it shines a little by itself
let wet = null; const DROP = 1.7;
const skin = g => { // the cheek, from just under the eye down: [forward, up, out] in centimeters, read from the face itself
  const m = g.userData.mesh || g.getObjectByProperty('isSkinnedMesh', true), p = m.geometry.attributes.position, look = m.geometry.attributes.look, out = [];
  for (let y = 158.9; y > 153.4; y -= .9) { let best = 0; for (let i = 0; i < p.count; i++) { if (look && Math.round(look.getY(i)) !== 0) continue; const X = p.getX(i) / CM, Y = p.getY(i) / CM, Z = p.getZ(i) / CM; if (Math.abs(Y - y) < .8 && Math.abs(Z - 3.6) < .9 && X > best) best = X; } if (best > 6) out.push([best + .12, y, 3.6]); }
  return out;
};
function make(g) {
  const path = skin(g), sk = g.userData.mesh?.skeleton || g.getObjectByProperty('isSkinnedMesh', true)?.skeleton, head = g.userData.bones?.head, i = sk?.bones.indexOf(head); if (!(i >= 0) || path.length < 3) return null;
  const all = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: '#f2f8ff', roughness: .04, transparent: true, opacity: fast ? .55 : .3, depthWrite: false, ...(fast && SHINE) }), bead = new THREE.MeshStandardMaterial({ color: '#f6fbff', roughness: .02, emissive: '#8fa3b5', emissiveIntensity: .1, transparent: true, opacity: fast ? .85 : .6, ...(fast && SHINE) }), drops = [];
  for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3(path.map(([x, y, z]) => new THREE.Vector3(x * CM, y * CM, s * z * CM).applyMatrix4(sk.boneInverses[i]))); all.add(new THREE.Mesh(new THREE.TubeGeometry(c, 14, (fast ? .2 : .14) * CM, 6), mat)); const d = new THREE.Mesh(new THREE.SphereGeometry(.36 * CM, 10, 8), bead); d.scale.y = 1.35; d.userData.c = c; all.add(d); drops.push(d); }
  head.add(all); return { g, all, drops, t: 0 };
}
const drop = () => { if (wet) { wet.all?.removeFromParent(); wet.all?.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); wet = null; } };
// Who has tears now: the owner of a chatas or an asham until the shechitah, and whoever brings his own, while he says the viduy (a Yisrael already when he leans on it).
export function crying(w) {
  const d = w.def, m = w.mission; if (!['chatas', 'asham'].includes(d?.type) || !m?.step) return null; const at = d.steps.findIndex(s => s.script === 'viduy'); if (at < 0) return null;
  return d.owner ? m.i <= at && w.owner?.g.visible ? w.owner.g : null : m.i <= at && m.i >= Math.min(at, d.gives ? d.steps.findIndex(s => s.show === 'lean') : at) ? w.body : null;
}
export const system = { id: 'tears', tick(dt, w) {
  const g = crying(w); if (!g) return drop(); if (wet?.g !== g) { drop(); wet = make(g) || { g, drops: [] }; /* a face that can't be read isn't tried again */ if (g === w.owner?.g) face(g, 'sad', 1e9); }
  wet.t += dt; wet.drops.forEach((d, i) => { const k = (wet.t / DROP + i * .55) % 2.4; d.visible = k < 1; if (d.visible) d.position.copy(d.userData.c.getPoint(k * k)); });
} };
