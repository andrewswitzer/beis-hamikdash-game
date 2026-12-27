// node levels-more.mjs: what the levels change around the avodah: the first page, Preferences, watching, the sunset, going back in time, and the plates over the gates
const {open}=await import('./play.mjs'),{b,p}=await open(1100,700,false);let bad=0;p.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});
const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'BAD ',n,typeof x==='string'?x.slice(0,300):JSON.stringify(x))},read=async()=>(await p.innerText('#sheet').catch(()=>'')).replace(/\n+/g,' / ');
const start=async(level,go='Begin')=>{await p.evaluate(()=>{const G=__game;G.day.on.play(G.make('korban-olah',5,{animal:'lamb'}),true)});await p.click(`.grades button:nth-of-type(${level})`);await p.click(`button:text-is("${go}")`);await p.evaluate(()=>{for(let i=0;i<30;i++)__game.step(1/60)})};
const run=n=>p.evaluate(n=>{for(let i=0;i<n;i++)__game.step(1/30)},n),at=()=>p.evaluate(()=>{const G=__game,m=G.mission(),pl=[];G.w.scene.traverse(o=>{if(o.name==='plate')pl.push(o.visible)});const seen=q=>{const e=document.querySelector(q);return!!e&&getComputedStyle(e).display!=='none'&&!e.hidden};return{open:!!m.open,level:m.level,data:document.body.dataset.level,plates:pl.length&&pl.every(Boolean)?'all':pl.some(Boolean)?'some':'none',way:seen('#way'),info:seen('#info'),hour:G.w.hour,step:m.step?.id}});
for(const l of [2,3,4]){await start(l);const s=await at();ok('level '+l,s.open&&s.level===l&&s.data===String(l)&&!s.way&&(l===4)===(s.plates==='none')&&(l===4)!==s.info,s)}
// the sun on level 4, and on level 3
for(const l of [4,3]){await start(l);await p.evaluate(()=>{const m=__game.mission();m.took=0;for(const id of ['kiyor','meet','check','mizrak'])m.did.push(id);__game.w.hour=11.9});await run(40);const a=await at();await p.evaluate(()=>{__game.w.hour=__game.mission().level===4?12.4:__game.w.hour});await run(90);const s=await at();ok('sunset on level '+l,l===4?s.hour>=12:s.hour<12,{a:a.hour,b:s.hour,toast:await p.evaluate(()=>document.getElementById('toast').textContent),sheet:await read()})}
// going back in time: what he did is there again, and the mark "by heart" is lost
await start(4);await p.evaluate(async()=>{const G=__game,m=G.mission();m.pick?.length;for(let i=0;i<5;i++)G.step(1/30);G.history});await p.evaluate(()=>{const m=__game.mission();for(const id of ['kiyor','meet','check'])m.did.push(id);m.reached=3;m.i=3});await run(10);
const k=await p.evaluate(()=>{const G=__game,m=G.mission();const n=m.did.length;G.w.emit('rewind');return{n,back:m.back,heart:(m.reckon(),m.heart)}});ok('back in time',k.back&&!k.heart,k);
// watching from the first page is always the guided game
await start(4,'Watch it done');const w=await at();ok('watching',!w.open&&w.data==='0'&&w.plates==='all',w);
// back to guided
await start(1);const g=await at();ok('guided',!g.open&&g.data==='0'&&g.info&&g.plates==='all',g);
await p.evaluate(()=>__game.w.ui.on.prefs());const pr=await read();ok('Preferences',/How much the game helps you/.test(pr),pr.slice(0,120));
await b.close();console.log(bad?bad+' wrong':'all ok');process.exit(bad?1:0)
