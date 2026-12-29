import assert from 'node:assert/strict';
import { startStaticServer } from '../render/server.mjs';
import { launchHeadlessBrowser } from '../render/browser.mjs';

const srv=await startStaticServer();
let browser;
try {
  browser=await launchHeadlessBrowser();
  const page=await browser.newPage();
  await page.goto(`${srv.baseUrl}/core/examples/pop.html?capture=1`);
  await page.waitForFunction(()=>window.READY);
  const r=await page.evaluate(async()=>{
    const {drawActor}=await import('/core/runtime/taisho-rig.js');
    const {PARTED_LOCKS}=await import('/core/runtime/taisho-hair.js');
    const {createLotrCast}=await import('/core/characters/lotr.js');
    const cast=createLotrCast(), S=4;
    const shot=(pose={},who=cast.sam)=>{
      const canvas=document.createElement('canvas');canvas.width=canvas.height=640;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      drawActor(ctx,who,{shot:'portrait',headOnly:true,x:320,y:540,scale:S,turn:0,light:{angle:-.55,strength:.5},...pose});
      const data=ctx.getImageData(0,0,640,640).data;
      // Average colour of a patch in head coordinates.
      const mean=(x,y,w,h)=>{let sum=0,n=0;for(let j=0;j<h*S;j++)for(let i=0;i<w*S;i++){const q=4*((540+Math.round(y*S)+j)*640+320+Math.round(x*S)+i);sum+=data[q]+data[q+1]+data[q+2];n++;}return sum/n;};
      const count=test=>{let n=0;for(let i=0;i<data.length;i+=4) if(data[i+3]===255&&test(data[i],data[i+1],data[i+2])) n++;return n;};
      return {url:canvas.toDataURL(),mean,count};
    };
    const on=shot({hairLocks:true}), flip=shot({hairLocks:true,light:{angle:Math.PI+.55,strength:.5}});
    const green=(a,b,c)=>b>a+60&&b>c+60, blue=(a,b,c)=>c>a+60&&c>b+60;
    const wind={wind:.8,gusts:[1]}, at=t=>shot({hairLocks:true,t,dynamics:wind,acting:{blinks:[]}}).url;
    const bald=shot({hairLocks:{style:{...PARTED_LOCKS,locks:[],wisps:[]}}});
    return {same:shot().url===shot({hairLocks:null}).url, opt:shot().url!==on.url, repeat:on.url===shot({hairLocks:true}).url,
      lit:on.mean(24,-98,12,14)-on.mean(-48,-88,12,14), flipped:flip.mean(24,-98,12,14)-flip.mean(-48,-88,12,14),
      shine:[on.count(green),shot({hairLocks:{shine:'#00ff40'}}).count(green)],
      shadow:[on.count(blue),shot({hairLocks:{shadow:'#0000ff',depth:1}}).count(blue)],
      moves:at(1.2)!==at(1.5), replay:at(1.2)===at(1.2), style:bald.url!==on.url};
  });
  assert.ok(r.same && r.opt,'only changes hair that asks for it');
  assert.ok(r.repeat && r.replay,'same input, same picture');
  assert.ok(r.lit>25 && r.flipped<r.lit-40,'shine follows the light');
  assert.ok(r.shine[1]>r.shine[0]+500,'shine colour setting works');
  assert.ok(r.shadow[1]>r.shadow[0]+500,'shadow colour setting works');
  assert.ok(r.moves,'locks move in the wind');
  assert.ok(r.style,'accepts another cut');
  console.log('Hair option, light side, colour settings, wind, custom cut and replay passed');
} finally {
  await browser?.close();
  await srv.close();
}
