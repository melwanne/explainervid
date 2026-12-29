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
    const {createLotrCast}=await import('/core/characters/lotr.js');
    const {sam}=createLotrCast();
    const S=4, shot=(pose={})=>{
      const canvas=document.createElement('canvas');canvas.width=canvas.height=600;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      drawActor(ctx,sam,{shot:'portrait',headOnly:true,x:300,y:400,scale:S,turn:0,light:{angle:-.55,strength:.5},...pose});
      const at=(x,y)=>[...ctx.getImageData(300+S*x,400+S*y,1,1).data].slice(0,3);
      return {url:canvas.toDataURL(),left:at(-40,-18),right:at(40,-18)};
    };
    const sum=c=>c[0]+c[1]+c[2], face=(depth,extra)=>shot({faceShade:{depth,seed:4},...extra});
    const plain=shot(), clean=face(0), dark=face(1), flipped=face(1,{light:{angle:Math.PI+.55,strength:.5}});
    return {opt:plain.url!==clean.url, off:plain.url===shot({faceShade:null}).url, repeat:dark.url===face(1).url,
      clean:sum(clean.left), dark:sum(dark.left), darkLit:sum(dark.right), tone:dark.left,
      flip:[sum(flipped.left),sum(flipped.right)], strokes:face(.7).url!==shot({faceShade:{depth:.7,seed:4,strokes:0}}).url};
  });
  assert.ok(r.opt && r.off,'only changes a face that asks for it');
  assert.ok(r.repeat,'same input, same picture');
  assert.ok(r.dark<r.clean-60,'depth darkens the shadow');
  assert.ok(r.darkLit>r.dark+200,'lit cheek stays readable');
  assert.ok(r.tone[0]>r.tone[2],'shadow stays warm');
  assert.ok(r.flip[0]>r.flip[1]+200,'shadow moves to the side away from the light');
  assert.ok(r.strokes,'strokes can be turned off');
  console.log('Face shade option, depth, warmth, light side, strokes and replay passed');
} finally {
  await browser?.close();
  await srv.close();
}
