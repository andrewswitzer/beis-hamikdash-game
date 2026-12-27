import * as THREE from '../../vendor/three.module.min.js';
// Fast graphics, for slow computers and phones. The same buildings, people and rules, drawn in a cheaper way:
// a simple light on every surface, one steady shadow of the building with a soft spot under each person, no glow or contact shadows, half-size textures, fewer figures up close, and a resolution that follows the speed (see `Pace`).
// It is decided once, before anything is built, so a change loads the page again (`setLook`). It belongs to the device and not to the player, because a player can go on at another computer.
const LOOK = 'beis-hamikdash-look', GFX = 'beis-hamikdash-graphics', WEEKS2 = 12096e5;
const from = (s, k) => { try { return s().getItem(k); } catch { return null; } }, here = () => sessionStorage, kept = () => localStorage;
// 'auto', 'full' or 'fast'. The session is asked first: a visit by a link (#play=…) keeps nothing in localStorage.
export const look = (() => { const v = from(here, LOOK) || from(kept, LOOK); return v === 'full' || v === 'fast' ? v : 'auto'; })();
const read = () => { try { const d = JSON.parse(from(kept, GFX)); return d && Date.now() - d.at < WEEKS2 ? d : {}; } catch { return {}; } };
// Graphics without a real card, and the cards of old and simple phones. Any other device is only called slow after it was.
const WEAK = /swiftshader|llvmpipe|software|basic render|mali-(4\d\d|t\d|g31|g51|g52)|adreno[^\d]*[2-5]\d\d\b|powervr (sgx|rogue g[ex])|videocore|tegra [2-4]/i;
export const isWeak = name => WEAK.test(name || '');
function weak() {
  if (typeof document === 'undefined' || location.hash.includes('still')) return false; // the tests, which look at the full picture unless they ask for the other
  if ((navigator.deviceMemory || 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2) return true;
  try { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return false; const i = g.getExtension('WEBGL_debug_renderer_info'), name = g.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : g.RENDERER); g.getExtension('WEBGL_lose_context')?.loseContext(); return isWeak(name); } catch { return false; }
}
export const fast = look === 'fast' || look === 'auto' && (!!read().slow || weak());
export const keepLook = v => { for (const s of [here, kept]) try { s().setItem(LOOK, v); } catch {} };
export function setLook(v) { keepLook(v); if (v === 'auto') try { localStorage.removeItem(GFX); } catch {} location.reload(); }

if (fast) {
  const C = THREE.ShaderChunk, cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error(`fast.js: "${a}" is not in this version of three.js`); return [s.slice(0, i), s.slice(j)]; };
  // The light of a surface: how far it faces the sun, and a highlight on what is smooth. Metal has no color of its own, so it mirrors a plain sky and a warm floor, worked out here and not read from a picture.
  const [a, b] = cut(C.lights_physical_pars_fragment, 'void RE_Direct_Physical', '#define RE_Direct');
  C.lights_physical_pars_fragment = `${a}
#if NUM_HEMI_LIGHTS > 0
#define SHEEN_OF_SKY mix( hemisphereLights[ 0 ].groundColor * .32, hemisphereLights[ 0 ].skyColor * .62, smoothstep( - .35, .5, up ) )
#else
#define SHEEN_OF_SKY vec3( .3 )
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
  vec3 irradiance = saturate( dot( geometryNormal, directLight.direction ) ) * directLight.color; reflectedLight.directDiffuse += irradiance * RECIPROCAL_PI * material.diffuseColor;
  float shine = 1. - material.roughness; if ( shine > .3 ) { float h = saturate( dot( geometryNormal, normalize( directLight.direction + geometryViewDir ) ) ); reflectedLight.directSpecular += irradiance * material.specularColor * pow( h, 4. + shine * shine * 90. ) * shine * shine * 1.6; }
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) { reflectedLight.indirectDiffuse += irradiance * 1.5 * RECIPROCAL_PI * material.diffuseColor; }
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
  float up = dot( reflect( - geometryViewDir, geometryNormal ), viewMatrix[ 1 ].xyz ); reflectedLight.indirectSpecular += material.specularColor * SHEEN_OF_SKY;
}
${b}`;
  C.normal_fragment_maps = ''; // no fine relief
  // One look at the shadow, softened between four neighbors.
  C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace(/shadow = texture2DCompare\( shadowMap, shadowCoord\.xy, shadowCoord\.z \);/, `vec2 at = shadowCoord.xy * shadowMapSize - .5, k = fract( at ), o = ( floor( at ) + .5 ) / shadowMapSize, d = 1. / shadowMapSize;
      shadow = mix( mix( texture2DCompare( shadowMap, o, shadowCoord.z ), texture2DCompare( shadowMap, o + vec2( d.x, 0. ), shadowCoord.z ), k.x ), mix( texture2DCompare( shadowMap, o + vec2( 0., d.y ), shadowCoord.z ), texture2DCompare( shadowMap, o + d, shadowCoord.z ), k.x ), k.y );`);
}

// A smaller copy of a picture, at half its width.
export function half(image) { const c = document.createElement('canvas'); c.width = image.width >> 1; c.height = image.height >> 1; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(image, 0, 0, c.width, c.height); return c; }

// The resolution follows the speed: it comes down until the game runs well, and goes up slowly when there is room.
// `most` and `least` are pixels in the whole picture. The words and buttons are drawn by the browser, so they stay sharp.
export class Pace {
  constructor(start, change) { this.k = start || .8; this.change = change; this.t = []; this.up = 0; }
  ratio(w, h, dpr) { const most = 700000, least = 110000, px = w * h, top = Math.min(dpr, Math.sqrt(most / px)), low = Math.min(top, Math.sqrt(least / px)); return low + (top - low) * this.k; }
  frame(raw) {
    if (raw > 2) return; this.t.push(raw); if (this.t.length < (raw > .1 ? 8 : 30)) return; const l = this.t.sort((a, b) => a - b), mid = l[l.length >> 1]; this.t = [];
    let k = this.k; if (mid > .036) { k -= mid > .07 ? .4 : .18; this.wait = this.up ? 40 : 12; this.up = 0; } else if (mid < .0195 && !(this.wait-- > 0)) { k += .1; this.up = 1; } // after a step up that was too much, it waits longer before the next
    k = Math.max(0, Math.min(1, k)); if (Math.abs(k - this.k) > .01) { this.k = k; this.change(); }
  }
}

// The shadow of the building, drawn once and kept until the player is somewhere else, the sun has moved or a door has turned. Whatever moves is left out of it, or its shadow would stay behind.
export class Still {
  constructor(gl) { this.gl = gl; gl.shadowMap.autoUpdate = false; this.dir = new THREE.Vector3(); this.key = ''; }
  // Before the picture: does it have to be drawn again? Then `rest` takes the things that move out of it, and gives back a function that undoes that.
  due(c, dir, R, more) { const key = `${c.x},${c.y},${c.z},${R},${more}`; if (key === this.key && this.dir.angleTo(dir) < .03) return false; this.key = key; this.dir.copy(dir); this.gl.shadowMap.needsUpdate = true; return true; }
  rest(scene, stays) { const off = []; for (const o of scene.children) if (!stays(o)) o.traverse(q => { if (q.castShadow && !q.isLight) { q.castShadow = false; off.push(q); } }); return () => { for (const q of off) q.castShadow = true; }; }
}

// Leaves out the parts of the building that are only a few pixels big from here, such as the rail of a far gallery. Never what moves, which could be near again a moment later. It uses a layer of its own, because `visible` belongs to the game.
const HIDDEN = 30, ball = new THREE.Sphere();
export function skipSmall(building, cam) {
  building.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.frustumCulled || !(o.layers.mask === 1 || o.userData.tiny)) return; const g = o.geometry; g.boundingSphere || g.computeBoundingSphere(); ball.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
    const d = ball.center.distanceTo(cam.position), tiny = ball.radius < d * (o.userData.tiny ? .008 : .007); if (tiny !== !!o.userData.tiny) { o.userData.tiny = tiny; o.layers.set(tiny ? HIDDEN : 0); } });
}

// A soft dark spot on the floor under everyone near, in place of a moving shadow. All of them are one draw call.
export class Spots {
  constructor(scene, n = 48) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(0,0,0,.62)'); q.addColorStop(.45, 'rgba(0,0,0,.4)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64);
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: '#000', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, toneMapped: false }), n); this.mesh.frustumCulled = false; this.mesh.renderOrder = 1; this.mesh.count = 0; this.n = n; this.m = new THREE.Matrix4(); scene.add(this.mesh);
  }
  // list: [{x, y, z, r, long, turn}], with y the floor below
  put(list) { let i = 0; const m = this.m; for (const o of list) { if (i >= this.n) break; m.makeRotationY(o.turn || 0); m.scale(new THREE.Vector3(o.r * (o.long || 1), 1, o.r)); m.setPosition(o.x, o.y + .04, o.z); this.mesh.setMatrixAt(i++, m); } this.mesh.count = i; this.mesh.visible = i > 0; this.mesh.instanceMatrix.needsUpdate = true; }
}
