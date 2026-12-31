// Surfaces and leaves painted by Google's Nano Banana (textures/land/), for the land, the trees, the animals and the food.
// Every picture is divided by its own average color, so it adds detail and small changes of tone while the color is still the one the code asks for.
// Until a picture has come, or if it never comes, its place is one even pixel of that average, and everything looks as it did without it.
import * as T from '../../../vendor/three.module.min.js';
import { fast, half } from '../../engine/fast.js';
export const MEAN = { // the average colors, in linear light; for leaves and tufts only of what isn't see-through
  'bark': [0.240, 0.224, 0.203],
  'crust': [0.507, 0.191, 0.045],
  'earth': [0.519, 0.350, 0.214],
  'goathair': [0.320, 0.320, 0.320],
  'green': [0.128, 0.104, 0.055],
  'leaf-bush': [0.098, 0.126, 0.040],
  'leaf-cypress': [0.053, 0.070, 0.030],
  'leaf-olive': [0.131, 0.147, 0.089],
  'leaf-palm': [0.134, 0.160, 0.062],
  'planks': [0.251, 0.150, 0.081],
  'road': [0.484, 0.385, 0.277],
  'rock': [0.526, 0.507, 0.469],
  'rubble': [0.399, 0.353, 0.280],
  'sand': [0.740, 0.547, 0.331],
  'tuft-grass': [0.232, 0.167, 0.081],
  'tuft-wheat': [0.479, 0.232, 0.096] };
const CUT = /^(leaf|tuft)-/, made = {}, byte = v => Math.round((v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055) * 255), loader = new T.ImageLoader();
export function skin(name) {
  if (made[name]) return made[name]; const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.fillStyle = `rgb(${MEAN[name].map(byte)})`; g.fillRect(0, 0, 1, 1);
  const t = made[name] = new T.Texture(c), cut = CUT.test(name); t.colorSpace = T.SRGBColorSpace; if (!cut) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = fast ? 1 : 4; t.needsUpdate = true;
  loader.load(new URL(`../../../land-3ca2af443d/${name}.webp`, import.meta.url).href, i => { t.dispose(); /* its size changes */ t.image = fast ? half(i) : i; t.needsUpdate = true; }, undefined, () => {}); return t; }
// The color of a material that carries the picture `name`, so that on average it comes out as `color`. Leaves keep some of their own green, or their stalks and lights would turn pink.
export const even = (name, color = '#ffffff') => { const c = new T.Color(color), m = MEAN[name], g = (m[0] + m[1] + m[2]) / 3, k = CUT.test(name) ? .65 : 0, q = v => v + (g - v) * k; return c.setRGB(c.r / q(m[0]), c.g / q(m[1]), c.b / q(m[2])); };
export const per = name => `vec3(${MEAN[name].map(v => (1 / v).toFixed(3))})`; // the same inside a shader
// A detail of the picture `s` laid flat over the ground at `p` (x and z in amos): once small, for the feet, and once large, so that the eye doesn't find the repeats.
export const FLAT = `vec3 lay(sampler2D s, vec2 p, float size, vec3 k){ return texture2D(s, p / size).rgb * k${fast ? '' : ' * mix(vec3(1.), texture2D(s, p.yx / (size * 7.3) + .37).rgb * k, .55)'}; }`;
// For cards of leaves, which are seen from both sides: the back is lit like the front, so a tree is round and has no black leaves.
export const leafy = m => { const was = m.onBeforeCompile, key = m.customProgramCacheKey?.() ?? ''; m.onBeforeCompile = (s, r) => { was.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); }; m.customProgramCacheKey = () => 'leafy' + key; return m; };
// The same for any material that has no picture of its own: the ground at a place in the world gets the detail of one picture, or of two that change places slowly.
export const strewn = (m, a, size, b = a) => { const was = m.onBeforeCompile, key = m.customProgramCacheKey?.() ?? ''; m.onBeforeCompile = (s, r) => { was.call(m, s, r); s.uniforms.st_a = { value: skin(a) }; s.uniforms.st_b = { value: skin(b) };
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vStrewn;').replace('#include <project_vertex>', '#include <project_vertex>\nvStrewn = (modelMatrix * vec4(transformed, 1.)).xz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vStrewn; uniform sampler2D st_a, st_b; ${FLAT}`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
    { vec2 p = vStrewn; float k = smoothstep(-.5, .9, sin(p.x * .071 + sin(p.y * .053) * 2.) * sin(p.y * .063 + sin(p.x * .047) * 2.) + .25 * sin(p.x * .31 + p.y * .23)); diffuseColor.rgb *= mix(lay(st_a, p, ${size.toFixed(1)}, ${per(a)}), lay(st_b, p, ${(size * .8).toFixed(1)}, ${per(b)}), k); }`); }; m.customProgramCacheKey = () => `strewn${a}${b}${size}` + key; return m; };
export const foliage = (name, tone) => leafy(new T.MeshStandardMaterial({ map: skin(name), color: even(name, tone), alphaTest: .36, side: T.DoubleSide, roughness: .85 }));
