// node tears.mjs [phone]: whoever brings a chatas or an asham has tears only while he says the viduy, whether the player is the owner or the kohen, in every building that has it
import {open} from './play.mjs';const ph=process.argv[2]==='phone',{b,p}=await open(ph?390:1100,ph?780:700,ph);let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x??'')};p.on('pageerror',e=>ok('error',0,e.message));
const run=s=>p.evaluate(async s=>{for(let i=0;i<s*30;i++){__game.step(1/30);if(i%10===0)await new Promise(r=>setTimeout(r,0))}},s),only=process.env.ONLY;
for(const [id,role] of [['korban-chatas','kohen'],['korban-asham','kohen'],['yisrael-chatas','yisrael'],['yisrael-asham','yisrael'],['own-chatas','kohen']].filter(q=>!only||q[0].includes(only))){
 const there=await p.evaluate(async([id,role])=>{const C=await import('/src/data/catalog.js'),G=__game;window.TEARS=await import('/src/packs/viduy/tears.js');G.choice.role=C.ROLES.find(r=>r.id===role);const d=G.make(id,5);if(!d)return 0;G.day.on.play(d,true);const S=G.sound;S.say=()=>new Promise(r=>setTimeout(r,60));return 1},[id,role]);if(!there){console.log('--   not here',id);continue}
 await p.evaluate(()=>[...document.querySelectorAll('#sheet button')].find(q=>q.textContent.startsWith('Begin'))?.click());await run(.5);
 const steps=await p.evaluate(()=>__game.mission().def.steps.map(s=>[s.id,s.script||'']));const at=steps.findIndex(s=>s[1]==='viduy');ok(id+' has a viduy',at>0,steps.map(s=>s[0]).join());let before=0,face='';
 const wet=()=>p.evaluate(()=>!!TEARS.crying(__game.w));
 for(let i=0;i<at;i++){for(let j=0;j<4;j++){await run(.5);if(await wet())before++}await p.evaluate(()=>{const m=__game.mission();m.busy=false;m.skip()})}
 ok('  dry before',before===0,before);await p.evaluate(()=>{const G=__game,m=G.mission(),q=G.plan().spots[m.step.at];Object.assign(G.me,{x:q.x,z:q.z,y:q.y??G.floor(q.x,q.z),v:0});G.me.eyeY=G.me.y;G.ctl.yaw=G.me.face});
 await run(1);await p.evaluate(()=>{const G=__game;if(G.mission().step.type==='do'){G.ctl.btn=true;for(let i=0;i<3;i++)G.step(1/30);G.ctl.btn=false}});
 let during=0,early=0;for(let i=0;i<90;i++){await run(.4);const s=await p.evaluate(()=>({i:__game.mission().i,w:!document.getElementById('words').hidden,o:document.getElementById('words').innerText}));const t=await wet();if(t&&s.w){if(!during++){for(let k=0;k<5;k++)await p.evaluate(()=>__game.camera());await p.evaluate(()=>__game.render());await p.screenshot({path:`/tmp/sh/tears-${id}.png`})}}if(t&&s.i!==at)early++;if(s.i>at)break}
 ok('  tears during',during>0,during);await run(1);ok('  dry after',!(await wet())&&!early,early);
}
console.log(bad?'BAD':'all ok');await b.close();process.exit()
