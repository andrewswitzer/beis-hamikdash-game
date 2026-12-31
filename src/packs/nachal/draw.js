// The water, its banks and the trees on both sides, the land outside Har Habayis, and the poles after every 1,000 amos.
import * as T from '../../../vendor/three.module.min.js';
import { fast } from '../../engine/fast.js';
import { weathered } from '../../engine/materials.js';
import { shapes } from '../regel/land.js';
import { strewn } from '../scenery/skins.js';
import { MARK, END, GREEN, noise } from './layout.js';
const std = o => new T.MeshStandardMaterial(o), small = fast || matchMedia('(max-width: 760px), (pointer: coarse)').matches, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
let seed = 1; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const mesh = (P, C, I, m) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); if (C) g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const q = new T.Mesh(g, m); q.receiveShadow = true; return q; };
const strip = (I, n, i, k = n) => { for (let j = 0; j < n - 1; j++) { const a = i * k + j; I.push(a, a + 1, a + k, a + 1, a + k + 1, a + k); } };

function ground(g, s, big) {
  const m = strewn(weathered(std({ vertexColors: true, roughness: 1 }), { vary: .5 }), 'green', 8, 'earth'), c = new T.Color(), grass = new T.Color('#6f7d3c'), lush = new T.Color('#4f6b2c'), dry = new T.Color('#b39c66'), mud = new T.Color('#6d5a3e'), pebble = new T.Color('#8d8268');
  // the banks and the bed, in cross sections that follow the water. In pieces, so that only what is in view gets drawn
  const O = [130, 95, 70, 50, 36, 26, 18, 12, 8, 5, 3, 1.4, .5, 0], W = [.04, .1, .18, .27, .38, .5, .62, .73, .82, .9, .96], from = big ? 150 : 0, STEP = small ? 10 : 6, LONG = 240;
  for (let d0 = from; d0 < END + 160; d0 += LONG) { const P = [], C = [], I = [], n = O.length * 2 + W.length, row = Math.ceil(LONG / STEP) + 1; for (let i = 0; i < row; i++) { const d = d0 + i * STEP, x = s.g + d, no = s.north(d), w = s.wide(d), in_ = big && x < s.h + 3, put = (z, o) => {
        if (in_) z = Math.max(GREEN[0], Math.min(GREEN[1], z)); const y = s.at(x, z), e = noise(x * .05, z * .05) * .6 + noise(x * .4, z * .4) * .4; P.push(x, o === O[0] && !in_ ? y - 4 : y, z); if (o < 0) c.copy(pebble).lerp(mud, e).multiplyScalar(.8 - .35 * Math.min(1, s.deep(d) / 5)); else { c.copy(lush).lerp(grass, ss(6, 40, o + e * 20)).lerp(dry, ss(30, 130, o + e * 40) * .75); c.lerp(mud, (1 - ss(.4, 3.4, o + e * 1.6)) * .85); } C.push(c.r, c.g, c.b); };
      for (const o of O) put(no - o, o); for (const k of W) put(no + w * k, -1); for (const o of [...O].reverse()) put(no + w + o, o); if (i < row - 1) strip(I, n, i); } g.add(mesh(P, C, I, m)); }
  // the hills on every side, from Har Habayis on
  { const CELL = small ? 80 : 50, x0 = s.h + 6, nx = Math.ceil(5200 / CELL), nz = Math.ceil(4600 / CELL), z0 = 84 - 2300, P = [], C = [], I = []; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = x0 + i * CELL, z = z0 + j * CELL, d = x - s.g, o = Math.max(s.north(d) - z, z - s.south(d)), y = s.at(x, z) + ss(0, 700, x - x0 - 4300) * 160 * noise(x * .002, z * .002); P.push(x, o < 90 && d < END + 160 ? y - 22 : y, z); c.copy(grass).lerp(dry, Math.min(1, .35 + ss(60, 700, o) * .4 + (noise(x * .006, z * .006) - .4) * .9)); C.push(c.r, c.g, c.b); if (i < nx && j < nz) { const a = i * (nz + 1) + j; I.push(a, a + 1, a + nz + 1, a + 1, a + nz + 2, a + nz + 1); } } g.add(mesh(P, C, I, m)); }
}

function water(g, s) {
  const P = [], D = [], I = [], n = 9; let i = 0; const put = d => { const x = s.g + d, a = s.north(d) - .3 * Math.min(1, d / 300), w = s.wide(d) + .6 * Math.min(1, d / 300), y = d < 150 ? .035 : s.top(x) + .175 * (1 - ss(150, 220, d)); for (let j = 0; j < n; j++) { const z = a + w * j / (n - 1); P.push(x, y, z); D.push(Math.min(1, s.water(x, z) / 4.5)); } if (i) strip(I, n, i - 1); i++; }; for (let d = s.from; d < END + 900; d += d < 160 ? 2.5 : 8) put(d);
  const q = mesh(P, null, I, std({ color: '#4d8f90', roughness: .08, metalness: .05, transparent: true, opacity: .9 })); q.geometry.setAttribute('deep', new T.Float32BufferAttribute(D, 1)); q.renderOrder = 2; q.frustumCulled = false; q.name = 'nachal-water'; const t = { value: 0 }, m = q.material; m.userData.t = t;
  m.onBeforeCompile = h => { h.uniforms.t = t; h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nattribute float deep; varying float vD; varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD = deep; vP = position;');
    h.fragmentShader = h.fragmentShader.replace('#include <common>', `#include <common>
      uniform float t; varying float vD; varying vec3 vP; float hh(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); } float nn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }
      float wave(vec2 p){ return nn(vec2(p.x * .5 - t * 1.5, p.y * 1.1)) * .6 + nn(vec2(p.x * 1.4 - t * 2.6, p.y * 2.7 + 4.)) * .4; }`)
      .replace('#include <color_fragment>', `float far = clamp(length(vViewPosition) / 260., 0., 1.); float wv = wave(vP.xz); diffuseColor.rgb = mix(vec3(.15, .38, .36), vec3(.03, .15, .19), smoothstep(0., .75, vD)); diffuseColor.rgb += smoothstep(.66, .82, wv) * .16 * (1. - far); diffuseColor.a = mix(.46, .95, smoothstep(0., .55, vD + far * .3));`)
      .replace('#include <normal_fragment_maps>', `{ float e = .12, k = 1.1 * (1. - far * .8); float dx = wave(vP.xz + vec2(e, 0.)) - wv, dz = wave(vP.xz + vec2(0., e)) - wv; normal = normalize((viewMatrix * vec4(normalize(vec3(-dx * k, 1., -dz * k)), 0.)).xyz); }`); };
  g.add(q); return t;
}

// All kinds of fruit trees: figs, dates, pomegranates, olives, apples, esrogim and more, by color. Which one stands where is a guess.
const KINDS = [['leaf', [.25, .42, .27], '#6b3b63', 1], ['palm', [.24, .32, .38], '#8a4a1c', 1.15], ['leaf', [.29, .45, .25], '#b3262b', .85], ['leaf', [.19, .22, .4], '#3b3d22', .95], ['leaf', [.27, .4, .3], '#d9512f', 1], ['leaf', [.3, .5, .28], '#ecc437', .85], ['leaf', [.23, .45, .33], '#e58a2a', .95]];
function trees(g, s, big) {
  const K = shapes(), all = [], LONG = 160, cells = new Map(), o = new T.Object3D(), c = new T.Color(), bark = new T.Color('#6b5a48'), many = small ? .5 : 1; seed = 4747;
  const plant = (x, z, kind, size, low) => { const [shape, hsl, fruit, k] = KINDS[kind], y = s.at(x, z) - .4, a = r() * 6.28; size *= k; all.push({ x, z }); const id = Math.floor((x - s.g) / LONG); if (!cells.has(id)) cells.set(id, {}); const L = cells.get(id), add = (n, m, col) => (L[n] ||= []).push([m.clone(), col.clone()]); o.position.set(x, y, z); o.rotation.set(0, a, 0); o.scale.set(size, size * (.92 + r() * .16), size); o.updateMatrix(); const stem = o.matrix.clone(), lift = shape === 'palm' ? 0 : low ? .1 : .34 + r() * .14; if (lift) { stem.scale(new T.Vector3(1.1, 1 + lift * 1.3, 1.1)); o.position.y += lift * size; o.updateMatrix(); } c.setHSL(hsl[0] + (r() - .5) * .03, hsl[1], hsl[2] + (r() - .5) * .06); add(shape, o.matrix, c); add(shape === 'palm' ? 'palmTrunk' : 'olive', stem, bark);
    c.set(fruit); const m = o.matrix.clone(), n = shape === 'palm' ? 14 : low ? 26 : 16; for (let i = 0; i < n; i++) { const p = new T.Vector3(); if (shape === 'palm') { const b = i % 7 * .9; p.set(Math.cos(b) * .1, 1.62 - (i / n) * .16, Math.sin(b) * .1); } else { const e = r() * 6.28, h = r(), q = Math.sqrt(1 - (h * 1.3 - .75) ** 2) * .98; p.set(Math.cos(e) * q, .95 + (h * 1.3 - .75) * .55, Math.sin(e) * q); } p.applyMatrix4(m); o.position.copy(p); o.rotation.set(0, 0, 0); o.scale.setScalar(shape === 'palm' ? .34 : .14 + r() * .04); o.updateMatrix(); add('fruit', o.matrix, c); } };
  const first = big ? 210 : 30, clear = d => [1, 2, 3, 4].some(i => Math.abs(d - i * MARK) < 24) || big && Math.abs(s.g + d - s.h - 3) < 14;
  for (const side of [-1, 1]) for (const [row, far] of [[0, 15], [1, 28], [2, 43], [3, 62]]) for (let d = first + r() * 9; d < END + 120; d += (10 + r() * 6 + row * 2.5) / many) { if (clear(d) && row < 2) continue; const x = s.g + d, off = far + (r() - .5) * 9, z = side < 0 ? s.north(d) - off : s.south(d) + off; if (big && x < s.h + 8 && (z < GREEN[0] + 5 || z > GREEN[1] - 5) || s.tree && Math.hypot(x - s.tree.x - 16, z - s.tree.z + 4) < 27) continue; const kind = Math.floor(r() ** 1.1 * KINDS.length); plant(x, z, kind, (kind === 1 ? 9 : 7) + r() * 3); }
  { const d = 4 * MARK + 46, x = s.g + d, z = s.south(d) + 15; plant(x, z, 0, 5.6, 1); }
  const FR = { g: new T.IcosahedronGeometry(1, 1), m: std({ color: '#ffffff', roughness: .5 }) }, groups = [];
  for (const [id, L] of cells) { const b = new T.Group(); b.userData.x = s.g + (id + .5) * LONG; for (const [n, l] of Object.entries(L)) { const k = n === 'fruit' ? FR : K[n], q = new T.InstancedMesh(k.g, k.m, l.length); l.forEach(([m, col], i) => { q.setMatrixAt(i, m); q.setColorAt(i, col); }); q.computeBoundingSphere(); q.castShadow = n !== 'fruit' && !fast; q.receiveShadow = true; q.name = `nachal-${n}`; if (n === 'fruit') b.userData.fruit = q; b.add(q); } groups.push(b); g.add(b); }
  // reeds and grass where the bank meets the water, only near the player
  { const n = small ? 500 : 1500, q = new T.InstancedMesh(K.grass.g, K.grass.m, n), l = []; for (let i = 0; i < n * 3; i++) { const d = first - 40 + r() * (END - first), side = r() < .5, off = r() ** 2 * 4 - .7; if (clear(d)) continue; l.push([s.g + d, side ? s.south(d) + off : s.north(d) - off, r()]); } l.sort((a, b) => a[0] - b[0]); q.userData = { l, at: -1e9 }; q.frustumCulled = false; g.add(q); g.userData.reeds = q; }
  all.sort((a, b) => a.x - b.x);
  g.userData.trees = { push(me) { let a = 0, b = all.length; while (a < b) { const m = a + b >> 1; if (all[m].x < me.x - 1.4) a = m + 1; else b = m; } for (; a < all.length && all[a].x < me.x + 1.4; a++) { const dx = me.x - all[a].x, dz = me.z - all[a].z, l = Math.hypot(dx, dz); if (l < 1.3 && l > .01) { me.x = all[a].x + dx / l * 1.3; me.z = all[a].z + dz / l * 1.3; } } } };
  return groups;
}
function reeds(q, s, x) { const { l } = q.userData; if (Math.abs(x - q.userData.at) < 60) return; q.userData.at = x; const o = new T.Object3D(), c = new T.Color(); let a = l.findIndex(e => e[0] > x - 230); if (a < 0) a = l.length; let n = 0; for (; a < l.length && l[a][0] < x + 230 && n < q.instanceMatrix.count; a++, n++) { const [X, z, v] = l[a]; o.position.set(X, s.at(X, z) - .1, z); o.rotation.y = v * 9; o.scale.set(1.6, 1.2 + v * 2.2, 1.6); o.updateMatrix(); q.setMatrixAt(n, o.matrix); q.setColorAt(n, c.setHSL(.24 + v * .04, .4, .3 + v * .12)); } q.count = n; q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true; }

function marks(g, s) { // a heap of stones with a pole and a strip of linen, on both banks
  const K = shapes(), wood = std({ color: '#7a5a3a', roughness: 1 }), linen = std({ color: '#efe6d2', roughness: 1, side: T.DoubleSide }); for (let i = 1; i <= 4; i++) for (const side of [-1, 1]) { const d = i * MARK, x = s.g + d, z = side < 0 ? s.north(d) - 10 : s.south(d) + 10, y = s.at(x, z), b = new T.Group(); b.position.set(x, y, z); seed = i * 31 + side + 5; for (let k = 0; k < 9; k++) { const q = new T.Mesh(K['rock' + k % 2].g, K.rock0.m), f = .5 + r() * .5; q.position.set((r() - .5) * 2, k > 5 ? .7 : .1, (r() - .5) * 2); q.scale.setScalar(f); q.rotation.y = r() * 6; q.castShadow = q.receiveShadow = true; b.add(q); }
    const p = new T.Mesh(new T.CylinderGeometry(.1, .13, 7, 7).translate(0, 3.5, 0), wood); p.castShadow = true; b.add(p); for (let k = 0; k < i; k++) { const f = new T.Mesh(new T.PlaneGeometry(1.5, .5, 5, 1).translate(.75, 0, 0), linen), a = f.geometry.attributes.position; for (let v = 0; v < a.count; v++) a.setZ(v, Math.sin(a.getX(v) * 3) * .12); f.geometry.computeVertexNormals(); f.position.y = 6.6 - k * .72; f.castShadow = true; b.add(f); } g.add(b); }
}

export function build(w, s) {
  const g = new T.Group(), big = !!w.plan.s3big; g.name = 'nachal'; g.userData.g = s.g; g.userData.s = s; ground(g, s, big); g.userData.t = water(g, s); g.userData.groups = trees(g, s, big); marks(g, s); return g;
}
export function tick(g, w, t) {
  const x = w.cam.position.x, { s, groups, reeds: q } = g.userData; g.userData.t.value = t; for (const b of groups) { const d = Math.abs(b.userData.x - x); b.visible = d < (small ? 700 : 1300); b.userData.fruit.visible = d < (small ? 130 : 210); } reeds(q, s, x);
}
export function clear(g) { const keep = new Set(Object.values(shapes()).map(k => k.g)); g.traverse(o => { if (o.geometry && !keep.has(o.geometry)) o.geometry.dispose(); }); }
