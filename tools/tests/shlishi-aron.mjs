// node s3aron.mjs: pictures of the Aron in the Kodesh HaKodashim of Bayis Shlishi.
const {open}=await import('./play.mjs');const {b,p}=await open(1280,760);const err=[];p.on('pageerror',e=>err.push(e.message));
await p.evaluate(()=>__game.w.pick.walk('shlishi'));await p.waitForTimeout(800);
const r=await p.evaluate(()=>{const G=__game,a=G.plan().s3aron;return{b:G.choice.building.id,a,floor:G.floor(a.x+6,a.z)}});console.log(JSON.stringify(r));
for(const [n,dx,dz,yaw,pitch] of [['front',9,0,Math.PI/2,.05],['side',5,5.5,Math.PI/2+.8,.02],['door',17,0,Math.PI/2,.0]]){await p.evaluate(({a,dx,dz,yaw,pitch})=>{const G=__game;G.me.x=a.x+dx;G.me.z=a.z+dz;G.me.y=G.floor(G.me.x,G.me.z);G.me.eyeY=G.me.y;G.me.face=yaw;G.ctl.yaw=yaw;G.ctl.pitch=pitch;for(let i=0;i<90;i++)G.step(1/60);for(let i=0;i<60;i++)G.camera();G.render()},{a:r.a,dx,dz,yaw,pitch});await p.screenshot({path:`/tmp/aron-${n}.jpg`,type:'jpeg',quality:82})}
console.log('errors',err.length,err.slice(0,3));await b.close();process.exit()
