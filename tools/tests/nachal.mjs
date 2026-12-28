// Plays "Measure the stream" along the arrows, with the real keys. argv: phone
const phone=process.argv.includes('phone');const {open}=await import('./play.mjs');const {b,p}=await open(phone?390:1100,phone?780:650,phone);
const snap=async n=>{await p.evaluate(()=>{const G=__game;for(let j=0;j<12;j++){for(let i=0;i<4;i++)G.camera();G.step(.03)}for(let i=0;i<20;i++)G.camera();G.render()});await p.screenshot({path:`/tmp/na${phone?'p':''}-${n}.jpg`,type:'jpeg',quality:82})};
p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.click('#sheet >> text=Bayis Shlishi');await p.click('#sheet fieldset >> text=Yisrael');await p.click('#sheet .go');await p.locator('#sheet button:has-text("Measure the stream")').first().click();await p.click('button:text-is("Begin")');
await p.evaluate(()=>__game.stop());
for(let g=0;g<30;g++){const r=await p.evaluate(async()=>{const G=__game,m=G.mission(),k=G.ctl.keys,s=m.step;if(!s)return{end:1,score:m.score};const i=m.i,t0=performance.now();let n=0;const sheet=()=>{const l=[...document.querySelectorAll('#sheet:not([hidden]) .opt')];return l.length?l:null};
  while(m.i===i&&n++<9000){const o=sheet();if(o){k.clear();const good=m.step.choices?.findIndex(c=>!c.mark)??0;(o[Math.max(0,good)]||o[0]).click()}
   else if(m.busy)k.clear();else if(m.ready(G.me)){k.clear();if(n%40<20)k.add('KeyE')}
   else{const q=m.route(G.me)[0];if(q){const dx=q.x-G.me.x,dz=q.z-G.me.z;G.ctl.yaw=Math.atan2(-dx,-dz);k.clear();k.add('KeyW');k.add('ShiftLeft')}else k.clear()}
   G.step(1/30);if(n%20===0)await new Promise(r=>setTimeout(r,0));if(m.step?.long&&!window['s'+i]&&n>400){window['s'+i]=1;return{id:s.id+'-way',pos:[G.me.x,G.me.y,G.me.z].map(v=>+v.toFixed(1))}}if(/over/.test(s.id)&&!window['w'+i]&&G.w.plan.nachal.water(G.me.x,G.me.z)>[0,.2,.8,1.6][+s.id.at(-1)]){window['w'+i]=1;return{id:s.id+'-in',deep:+G.w.plan.nachal.water(G.me.x,G.me.z).toFixed(2)}}}
  k.clear();return{id:s.id,n,secs:Math.round(n/30),stuck:m.i===i,pos:[G.me.x,G.me.y,G.me.z].map(v=>+v.toFixed(1)),score:m.score,ms:Math.round(performance.now()-t0)}});
 console.log(JSON.stringify(r));await snap(r.id||'end');if(r.end||r.stuck)break}
await b.close();process.exit();
