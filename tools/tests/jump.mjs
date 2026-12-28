// node jump.mjs tag step(dig|ask|far) [phone]: the jump into the hole, in the story of Dovid and the deep
const [tag,step,mode='']=process.argv.slice(2),{open}=await import('./play.mjs'),phone=mode==='phone',{b,p}=await open(phone?390:1100,phone?780:680,phone);let bad=0;p.on('pageerror',()=>bad++);
await p.evaluate(()=>{[...document.querySelectorAll('#sheet button')].find(q=>/^(Stories|סיפורים)/.test(q.textContent)).click()});await p.click('[data-story="story-tehom"]');await p.click('button:text-matches("^(Begin|מתחילים)$")');
const snap=async n=>{await p.evaluate(()=>{for(let i=0;i<30;i++)__game.camera();__game.render()});await p.screenshot({path:`/tmp/${tag}-${n}.jpg`,type:'jpeg',quality:82})};
await p.evaluate(s=>{const G=__game,m=G.mission();m.go(m.def.steps.findIndex(q=>q.id===s));for(let i=0;i<90;i++)G.step(1/30);G.w.put(4300+(s==='far'?0:4.3),s==='far'?4.8:1.5,s==='far'?0:Math.PI/2);for(let i=0;i<20;i++)G.step(1/30);G.ctl.yaw=G.me.face;G.ctl.pitch=-.5},step);
await snap('0');console.log(await p.evaluate(()=>[document.getElementById('storyjump')?.hidden,__game.w.hour,__game.w.live,__game.mission().step.id,__game.mission().score]));
await p.evaluate(()=>{const G=__game;G.ctl.jump=true;for(let i=0;i<4;i++)G.step(1/30)});
for(let i=1;i<=12;i++){await p.evaluate(()=>{for(let i=0;i<25;i++)__game.step(1/30)});await snap(i);console.log(i,await p.evaluate(()=>[__game.w.body.position.toArray().map(v=>+v.toFixed(1)).join(' '),__game.w.live,document.getElementById('toast').hidden?'':document.getElementById('toast').innerText].join(' | ')))}
console.log(await p.evaluate(()=>[__game.mission().step.id,__game.mission().score,__game.me.x-4300,__game.me.z,__game.w.hour]),bad,'errors');await b.close();
process.exit(bad?1:0)
