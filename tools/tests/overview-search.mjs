// node overview-search.mjs [phone]: types into the search on the page "Every activity", and checks what is left. LANGUAGE_ON=he for Hebrew.
import {open} from './play.mjs';
const ph=process.argv[2]==='phone',he=process.env.LANGUAGE_ON||'en',{b,p}=await open(ph?390:1100,ph?780:800,ph);let bad=0;p.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});
const check=(n,v,more='')=>{if(!v)bad++;console.log(v?'ok ':'BAD',n,more)},list=()=>p.evaluate(()=>__game.w.open('overview')),look='#sheet input[type=search]';
const left=()=>p.evaluate(()=>({n:[...document.querySelectorAll('.every tbody:not([hidden]) tr:not([hidden]) .yes')].length,names:[...document.querySelectorAll('.every tbody:not([hidden]) tr:not([hidden]) th b')].map(e=>e.textContent),count:document.querySelector('#sheet [role=status]').textContent,wide:document.getElementById('sheet').scrollWidth-document.getElementById('sheet').clientWidth,empty:[...document.querySelectorAll('.every tbody:not([hidden])')].some(t=>![...t.rows].some(r=>!r.hidden&&r.querySelector('b')))}));
const type=async t=>{await p.fill(look,'');await p.type(look,t);return left()},shot=n=>p.screenshot({path:`/tmp/search-${n}-${ph?'phone':'wide'}-${he}.png`});
await list();const all=await left();check('everything is there',all.names.length>150&&!all.count,all.names.length);await p.waitForTimeout(100);check('ready to type on a computer only',await p.evaluate(()=>document.activeElement.type==='search')===!ph);check('the roles can be pressed',await p.evaluate(()=>document.querySelector('#sheet .who').getBoundingClientRect().height>=44));await shot('all');
let r=await type('ketor');check('part of a word',r.names.length>2&&r.names.length<20&&!r.empty&&r.wide<=0,JSON.stringify(r).slice(0,300));await shot('part');
for(const t of['qetoret','קטורת','incense'])check(t,(await type(t)).names.length>=6);
r=await type('holy of holies');check('another name for it',r.names.length>=4,r.names.join(', '));r=await type('goat purple');check('closest',r.names.length>0&&/\./.test(r.count),r.count);await shot('close');
r=await type('zzxqj');check('nothing',!r.names.length,r.count);await shot('none');
await type('shofar');await p.click('#sheet [data-role=gadol]:not(tbody)');r=await left();check('not for this role, so the others',r.names.length>0,r.count);
await p.click('#sheet [data-role=kohen]:not(tbody)');r=await left();check('only this role',r.names.length===1,r.names.join(', '));
await p.focus(look);await p.keyboard.press('Escape');check('Escape clears it',await p.inputValue(look)===''&&(await left()).names.length>50);await p.click('#sheet [data-role=all]');
await type('olah');await p.click('.every tbody:not([hidden]) tr:not([hidden]) .yes >> nth=-1');check('a mark that was found begins, or asks which kind',await p.evaluate(()=>!document.querySelector('.every')));
if(await p.evaluate(()=>!!document.querySelector('#sheet .picks'))){await p.click('#sheet .acts button');check('Back keeps the search',await p.inputValue(look)==='olah')}
console.log(bad?`${bad} bad`:'All good');await b.close();process.exit(bad?1:0);
