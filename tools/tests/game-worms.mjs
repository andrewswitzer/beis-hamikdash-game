// node game-worms.mjs tag phone|desk|low good|bad [seed] [the number of the last log]
import {boot} from './game-boot.mjs';const [tag,ph,how='good',seed='7',last='99']=process.argv.slice(2),{p,step,snap,done,sheet}=await boot('packs/rooms/worms',tag,ph,+seed);await step(.2);await snap('ask');await p.click('#sheet [data-key="1"]');
const D=()=>p.evaluate(()=>__g.run?.debug?.()),press=id=>p.evaluate(id=>{__key(id,1);__key(id,0)},id);const shot=new Set();
for(let n=0;n<900;n++){if(await sheet())break;const s=await D();if(!s||s.i>+last)break;
if(s.stage==='look'){if(s.count<.99){await p.evaluate(()=>{const r=__g.run;for(let i=0;i<26;i++){r.turn(0,.26);__game.step(1/60)}r.turn(1.1,0);__game.step(1/60);r.turn(-2.2,0);__game.step(1/60);r.turn(1.1,0)});
// for the picture: the worm to the front, or the end that has it
await p.evaluate(()=>{const r=__g.run,d=r.debug(),c=d.o.cuts[0];if(c)r.turn(0,c.at-.6-d.roll);if(d.o.end)r.turn(d.o.which?-1.1:1.1,0)});await step(.05);await snap('log'+s.i)}
if(how==='bad'&&s.i%2)await press(s.is==='good'?'aside':'good');else await press(s.is);await step(.2);if(how==='bad'&&s.i===1)await snap('miss');continue}
if(s.stage==='cut'){await p.evaluate(([how])=>{const near=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));let on=0;for(let i=0;i<60;i++){const d=__g.run.debug();if(d.stage!=='cut')break;const want=d.o.cuts.some(c=>{const q=near(d.line+d.roll,c.at);return q>c.from-.03&&q<c.to+(how==='bad'?.8:.05)})?1:0;if(want!==on){__key('cut',want);on=want}__game.step(1/60);if(on&&!window.__cut&&i>10){window.__cut=1;break}}},[how]);if(await p.evaluate(()=>window.__cut===1&&(window.__cut=2)))await snap('cut'+s.i);await p.evaluate(()=>__key('cut',0));continue}
if(s.stage==='go'&&!shot.has(s.i)){shot.add(s.i);if(s.i===0||s.i===12){await step(.55);await snap('go'+s.i)}}await step(.25)}
console.log(JSON.stringify({...await D(),o:0}));await done();
