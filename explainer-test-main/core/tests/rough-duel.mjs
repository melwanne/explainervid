/** The fight template: every look, weapon, strike, reaction, sky and ending draws, the same each time; bodies keep their proportions. */
import assert from 'node:assert/strict';
import {startStaticServer} from '../render/server.mjs';
import {launchHeadlessBrowser} from '../render/browser.mjs';
const server=await startStaticServer(),browser=await launchHeadlessBrowser();
try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(server.baseUrl+'/core/stories/cast-page.html');
  const r=await page.evaluate(async()=>{
    const D=await import('/core/runtime/rough-duel.js'),{LOOKS,STRIKES,HURT}=D,out=[],W=270,H=480,v=document.createElement('canvas'),c=v.getContext('2d',{willReadFrequently:true}),sheet=(w=W,h=H)=>{v.width=w;v.height=h;};
    const bits=()=>new Uint32Array(c.getImageData(0,0,v.width,v.height).data.buffer),kinds=d=>new Set(d).size,same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
    // People: each pose with each weapon and head of hair, not empty and with every joint a real number
    const people=[...Object.values(STRIKES).flatMap(s=>s.poses),...Object.values(HURT.person)],hairs=['tail','loose','short','bald','helm','hood'],backs=['scarf','cape','none'];let drawn=0;
    people.forEach((p,i)=>['sword','axe','spear','mace'].forEach((weapon,j)=>{sheet(160,160);c.setTransform(.09,0,0,.09,40,130);const look={...LOOKS.ranger,weapon,hair:hairs[(i+j)%6],back:backs[(i+j)%3],beard:i%2===0};D.duelist(c,p,.3,j===3?D.inked(look,i%2?'hit':'dark'):look,{snapped:j===1&&i%3===0});if(kinds(bits())<20) out.push(`empty: person ${i} ${weapon}`);drawn++;}));
    for(const [name,p] of Object.entries(HURT.cloak)) for(const l of ['hood','wraith']){sheet(160,160);c.setTransform(.08,0,0,.08,70,140);D.cloaked(c,p,.3,LOOKS[l]);if(kinds(bits())<20) out.push(`empty: ${l} ${name}`);drawn++;}
    // Fast drawings may stretch a leg a little; nobody stands under the ground
    for(const [s,{poses}] of Object.entries(STRIKES)) poses.forEach((p,i)=>{for(const [f,o] of [[p.f1,-22],[p.f2,20]]){const d=Math.hypot(f[0]-8-p.p[0]-o,f[1]-34-p.p[1]);if(d>418*1.15) out.push(`leg too long: ${s} ${i} ${(d/418).toFixed(2)}`);if(f[1]>0) out.push(`foot under ground: ${s} ${i}`);}});
    // Scenes
    const fights=[{},{hero:LOOKS.shieldmaiden,foe:LOOKS.wraith,strike:'rise',sky:'storm'},{hero:LOOKS.soldier,foe:LOOKS.brute,strike:'thrust',sky:'dawn'},{hero:LOOKS.ranger,strike:'rise',sky:'moon',end:'crumble'},{hero:LOOKS.brute,foe:LOOKS.soldier,strike:'leap',sky:{wash:['#ffffff','#cccccc','#777777','#222222'],sun:'#ffffff',glint:'#aaaaaa',land:'#111111',mark:'#555555'}}];
    fights.forEach((f,i)=>{const draw=D.duel(f);for(const t of [.3,1.4,2,2.4,2.6,2.75,2.82,3,3.4,4.4,4.95,5.8]){sheet();draw(c,{t,length:5.9,W,H});if(kinds(bits())<30) out.push(`empty: fight ${i} at ${t}`);drawn++;}});
    const one=D.duel({}),at=(t,w,h)=>{sheet(w,h);one(c,{t,length:5.9,W:v.width,H:v.height});return bits();},a=at(4.95);at(1.4);const again=same(a,at(4.95)),wide=kinds(at(3,480,270));
    // The blow is black, white and red: hardly anything else but the soft edges between them
    const hit=at(3),odd=hit.filter(x=>{const [R,G,B]=[x&255,x>>8&255,x>>16&255],m=Math.max(R,G,B)-Math.min(R,G,B);return m>30&&!(R>G+20&&Math.abs(G-B)<70);}).length/hit.length;
    // Leaving out the start gives the same pictures, only sooner; a longer shot holds the end
    sheet();D.duel({from:'wind'})(c,{t:0,length:4,W,H});const cut=same(bits(),at(1.75));const last=kinds(at(9));
    const bad=[{strike:'spin'},{sky:'green'},{end:'fall'},{foe:LOOKS.brute,end:'split'},{from:'end'}].filter(o=>{try{D.duel(o);return true;}catch{return false;}}).length;
    return {out,drawn,again,wide,odd,cut,last,bad,LENGTH:D.LENGTH};
  });
  assert.deepEqual(r.out,[]);assert.deepEqual(errors,[]);assert(r.again,'the same moment must always give the same picture');assert(r.wide>30,'16:9');assert(r.odd<.01,`other colours in the blow: ${r.odd}`);
  assert(r.cut,'from must only leave out the start');assert(r.last>30);assert.equal(r.bad,0,'wrong choices must be refused');assert.equal(r.LENGTH.still,5.9);
  console.log(`rough-duel: ${r.drawn} drawings hold`);
}finally{await browser.close();await server.close();}
