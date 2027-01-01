// Every name plate lies flat on its wall, with nothing in front of it: node signs.mjs [setting=value ...]
import { open } from './play.mjs'; const { b, p } = await open(600, 400, false); let bad = 0;
const sets = process.argv.slice(2).map(s => s.split('='));
for (const B of ['mishkan', 'rishon', 'sheini', 'shlishi']) {
  const r = await p.evaluate(async ([B, sets]) => { const THREE = await import('/vendor/three.module.min.js'), G = __game; for (const [k, v] of sets) G.w.ui.on.stands({ id: k }, v); G.w.pick.guest(B); await new Promise(f => setTimeout(f, 1500)); let root = G.w.body; while (root.parent) root = root.parent; root.updateMatrixWorld(true);
    const plates = [], all = []; root.traverse(o => { if (!o.isMesh || !o.visible) return; if (o.name === 'plate') plates.push(o); else if (!o.isSkinnedMesh && o.material.opacity === 1) all.push(o); });
    const ray = new THREE.Raycaster(), out = []; for (const q of plates) { const n = new THREE.Vector3(0, 0, 1).transformDirection(q.matrixWorld); let hid = 0, air = 0, back = [], first; for (let i = -6; i <= 6; i++) for (const j of [-1, 0, 1]) { const a = q.localToWorld(new THREE.Vector3(i / 13 * q.geometry.parameters.width, j * .45 * q.geometry.parameters.height, 0)), f = a.clone().addScaledVector(n, 4); ray.set(f, n.clone().negate()); ray.far = 12; const h = ray.intersectObjects(all, false)[0]; if (h && h.distance < 4) { hid++; first ||= h.object.name + ' ' + (4 - h.distance).toFixed(2); } else { const g = h ? h.distance - 4 : 9; back.push(g); if (g > 1.2) air++; } }
      out.push({ x: +q.position.x.toFixed(1), y: +q.position.y.toFixed(1), z: +q.position.z.toFixed(1), hid, air, first, gap: +Math.min(...back).toFixed(2), most: +Math.max(...back).toFixed(2), n: n.toArray().map(Math.round).join() }); } return { names: G.w.plan.labels.map(l => l.t), out }; }, [B, sets]);
  console.log(B, r.out.length, 'signs'); r.out.forEach((o, i) => { const f = o.hid || o.air > 9; if (f) bad++; console.log(f ? '  FAIL' : '  ok  ', r.names[i], JSON.stringify(o)); });
}
console.log(bad ? `${bad} problems` : 'all good'); await b.close(); process.exit(bad ? 1 : 0);
