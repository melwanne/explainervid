/** Faults a critic once found in a finished short, each kept out by a test: sliding feet, dust that vanishes at once,
 * speed lines left lying over a face. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright-core';
import {startStaticServer} from '../render/server.mjs';
import {findChromeExecutable} from '../render/browser.mjs';
import {walkNotes} from '../scripts/story-sketch.mjs';

for(const f of ['runtime/ink-moves.js','characters/ents-ink.js']) assert.ok(!/Math\.random|Date\.now|\.filter\s*=/.test(readFileSync(new URL(`../${f}`,import.meta.url),'utf8')),`${f} depends only on time`);
assert.equal(walkNotes([{n:1,code:'ent(c,{x,y,step:t*2});'}]).length,1,'a walker without a planted foot is pointed out');
assert.equal(walkNotes([{n:1,code:'ent(c,{x,y,step:t*2,by:[0,9]});treebeard(c,{t,step:t,feet:{}});ent(c,{x,y,t});'}]).length,0);

const srv=await startStaticServer();let browser;
try {
  browser=await chromium.launch({executablePath:findChromeExecutable()??undefined,args:['--no-sandbox','--disable-gpu','--disable-accelerated-2d-canvas']});
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`${srv.baseUrl}/core/examples/pop.html?capture=1`);await page.waitForFunction(()=>window.READY);
  const r=await page.evaluate(async()=>{
    const M=await import('/core/runtime/ink-moves.js'),E=await import('/core/characters/ents-ink.js'),B=await import('/core/runtime/taisho-ink-shots.js');
    const canvas=(draw,w=700,h=700)=>{const e=document.createElement('canvas');e.width=w;e.height=h;const c=e.getContext('2d',{willReadFrequently:true});c.fillStyle='#fff';c.fillRect(0,0,w,h);draw(c);return c.getImageData(0,0,w,h).data;};
    const ink=d=>{let n=0;for(let i=0;i<d.length;i+=4) if(d[i]<250||d[i+1]<250||d[i+2]<250) n++;return n;};
    // Where the planted foot (on the right between steps 1 and 2) touches the ground while an Ent walks down the page
    const sole=(step,by)=>{const d=canvas(c=>E.ent(c,{x:350,y:300+120*step,size:.2,i:0,t:0,step,by,lift:300,gait:2,flat:'#000'}));for(let y=699;y>=0;y--) for(let x=356;x<700;x++) if(d[(y*700+x)*4]<120) return y;return -1;};
    const steps=[1.15,1.3,1.45,1.6,1.75],spread=a=>Math.max(...a)-Math.min(...a);
    let slip=0;for(const s of [1,-1]) for(let n=0;n<6;n++){const down=(n%2===0)!==(s===1);if(down) for(let k=0;k<10;k++) slip=Math.max(slip,Math.abs(M.footAt(s,n+k/10)-M.footAt(s,n)));}
    let jump=0;for(let k=1;k<300;k++) for(const s of [1,-1]) jump=Math.max(jump,Math.abs(M.footAt(s,k/30)-M.footAt(s,(k-1)/30)));
    const low={w:2300,h:5500,near:.655,far:.285},[px,py]=M.pointFromBelow(500,900,{...low,ox:480,oy:1000,turn:-.05,G:.9}),up=B.heightFromBelow(low.h-py,low),k=low.near/low.far-1,sx=(px-low.w/2)*low.near/(1+k*(low.h-py)/low.h);
    const back=[480+.9*(sx*Math.cos(-.05)+up*Math.sin(-.05)),1000+.9*(sx*Math.sin(-.05)-up*Math.cos(-.05))];
    const area=[];for(let f=0;f<45;f++) area.push(ink(canvas(c=>M.drawDust(c,{x:350,y:500,w:220,tall:120,size:60,after:f/30}))));
    const burst=[.1,.2,.34,.6].map(after=>ink(canvas(c=>M.drawBurstLines(c,{x:350,y:350,after,from:60,length:200}))));
    // No pose of a leg may cross its own outline or shrink the shin to nothing
    const cross=(a,b,c,d)=>{const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0;};
    let folds=0,shin=1e9;for(const back of [false,true]) for(const s of [1,-1]) for(let up=0;up<=230;up+=23) for(let gy=-120;gy<=120;gy+=30) for(let gx=-60;gx<=60;gx+=30){const q=E.entLeg(s,{up,gx,gy,back});shin=Math.min(shin,q[3][1]-q[2][1]);for(let i=0;i<q.length-1;i++) for(let j=i+2;j<q.length-1;j++) if(cross(q[i],q[i+1],q[j],q[j+1])) folds++;}
    return {folds,shin,slip,jump,planted:spread(steps.map(s=>sole(s,[0,120]))),careless:spread(steps.map(s=>sole(s,[0,0]))),back,area,burst};
  });
  assert.deepEqual(errors,[]);
  assert.equal(r.folds,0,'a lifted leg never folds through itself');assert.ok(r.shin>60,`and keeps its shin (${r.shin})`);
  assert.equal(r.slip,0,'a planted foot never moves');assert.ok(r.jump<.2,'a foot in the air travels, it does not jump');
  assert.ok(r.planted<=2,`the drawn foot stays put (moved ${r.planted}px)`);assert.ok(r.careless>20,`and this test would catch one that slides (${r.careless}px)`);
  assert.ok(Math.hypot(r.back[0]-500,r.back[1]-900)<1,`a foot seen from below lands where it was put (${r.back})`);
  const top=Math.max(...r.area),peak=r.area.indexOf(top);assert.ok(top>5000);assert.equal(r.area.at(-1),0,'the dust settles');
  assert.ok(r.area.slice(peak+1).every((a,i)=>r.area[peak+i]-a<top*.2),'the dust never vanishes at once');assert.ok(r.area.slice(peak).filter(a=>a>0).length>=8);
  assert.ok(r.burst[0]>0&&r.burst[1]>0);assert.equal(r.burst[2],0,'speed lines are gone in a third of a second');assert.equal(r.burst[3],0);
  console.log('Feet stay planted, dust settles and speed lines clear.');
} finally {await browser?.close();await srv.close?.();}
