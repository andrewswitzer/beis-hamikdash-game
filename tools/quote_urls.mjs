// Prints the address of every Sefaria source that the game names, for import_quotes.py.
import {readFileSync} from 'fs';import {execSync} from 'child_process';
Object.assign(globalThis,{innerWidth:1280,innerHeight:800}); // some files look at the size of the screen while loading
const C=await import('../src/data/catalog.js'),{SOURCES}=await import('../src/data/sources.js'),{read}=await import('../src/packs/sources/refs.js');
const u=new Set(),add=s=>{if(Array.isArray(s))for(const q of s)if(Array.isArray(q)&&typeof q[1]==='string')u.add(q[1])};
for(const b of C.BUILDINGS)for(const r of C.ROLES)for(const d of C.DAYS)for(const m of C.missionsFor({building:b,role:r,day:d}))for(const [seed,o] of [...[1,2,3,5,8,13,21,34].map(n=>[n]),...(m.choose?.options||[]).map(q=>[1,q.opts])]){try{const q=C.make(m.id,seed,o);add(q.src);add(q.introSrc);for(const s of q.steps)add(s.src)}catch(e){console.error(m.id,e.message)}}
for(const id in SOURCES)for(const [,r] of read(SOURCES[id].ref))u.add('https://www.sefaria.org/'+r);
for(const g of (await import('../src/data/gaps.js')).GAPS)add(g.src);
add((await import('../src/packs/owner/errs.js')).SRC);
const n=u.size;for(const f of execSync("grep -rlE sefaria.org src --include=*.js").toString().trim().split('\n'))for(const x of readFileSync(f,'utf8').matchAll(/https:\/\/www\.sefaria\.org\/[^'"`\s\\]+/g))if(!x[0].includes('$'))u.add(x[0]);
console.error(n,u.size);process.stdout.write([...u].join('\n')+'\n',()=>process.exit()) // only after all of it is written, or a pipe gets just the first 64 KB
