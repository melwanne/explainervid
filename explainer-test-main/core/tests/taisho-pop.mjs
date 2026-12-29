import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createAccent } from '../runtime/taisho-pop.js';
import { startStaticServer } from '../render/server.mjs';
import { launchHeadlessBrowser } from '../render/browser.mjs';

const accent=createAccent({hit:2,release:4,releaseFor:.5});
assert.equal(accent(0).value,0);
assert.ok(accent(1.86).value<-.13,'winds up before the snap');
assert.ok(Math.abs(accent(2).value-1)<1e-9,'lands on the hit');
assert.equal(accent(1.999).impact,0);
assert.equal(accent(2).impact,1);
assert.ok(accent(2.07).value>1.05,'overshoots');
assert.ok(Math.abs(accent(3.5).value-1)<.001,'settles');
assert.ok(Math.abs(accent(4.5).value)<1e-9,'releases');
for(const t of [2-.35,2-.13,2,4,4.5]) assert.ok(Math.abs(accent(t+1e-6).value-accent(t-1e-6).value)<1e-3,`continuous at ${t}`);
for(const bad of [{},{hit:1,travel:0},{hit:2,release:1}]) assert.throws(()=>createAccent(bad),RangeError);

// Optional directory for before/after stills: node core/tests/taisho-pop.mjs out/pop
const save=process.argv[2];
if(save) mkdirSync(save,{recursive:true});
const srv=await startStaticServer();
let browser;
try {
  browser=await launchHeadlessBrowser();
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`${srv.baseUrl}/core/examples/pop.html?capture=1`);
  await page.waitForFunction(()=>window.READY);
  const checks=await page.evaluate(async()=>{
    const {createSubjectPop}=await import('/core/runtime/taisho-pop.js');
    const canvas=document.createElement('canvas');canvas.width=canvas.height=200;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    const paint=(pop,options)=>{
      ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#808080';ctx.fillRect(0,0,200,200);
      ctx.setTransform(2,0,0,2,0,0);
      const value=pop(ctx,c=>{c.fillStyle='#0000ff';c.fillRect(25,25,50,50);return 7;},options);
      return {value,at:(x,y)=>[...ctx.getImageData(x,y,1,1).data]};
    };
    const light={angle:0,color:'#ff0000',width:4};
    const lit=paint(createSubjectPop(),{separation:.5,shade:'#000000',light});
    const result={value:lit.value,right:lit.at(147,100),left:lit.at(52,100),middle:lit.at(100,100),back:lit.at(10,10),
      scaled:ctx.getTransform().a===2};
    result.off=paint(createSubjectPop(),{separation:0,rim:0}).at(147,100);
    result.economy=paint(createSubjectPop({economy:true}),{separation:0,light}).at(147,100);
    return result;
  });
  assert.equal(checks.value,7,'returns the joints from draw');
  assert.ok(checks.right[0]>200 && checks.right[2]<60,'rim on the lit edge');
  assert.deepEqual(checks.left,[0,0,255,255],'no rim on the far edge');
  assert.deepEqual(checks.middle,[0,0,255,255]);
  assert.ok(Math.abs(checks.back[0]-64)<=2,'quiets the background');
  assert.ok(checks.scaled,'restores the transform');
  assert.deepEqual(checks.off,[0,0,255,255]);
  assert.deepEqual(checks.economy,[0,0,255,255]);
  for(const aspect of ['9:16','16:9']){
    const [width,height]=aspect==='9:16'?[1080,1920]:[1920,1080];
    await page.setViewportSize({width,height});
    for(const state of ['1','0']){
      await page.goto(`${srv.baseUrl}/core/examples/pop.html?capture=1&aspect=${aspect}&pop=${state}`);
      await page.waitForFunction(()=>window.READY);
      assert.ok(await page.evaluate(()=>{
        const frame=t=>{window.seekTo(t);return window.STAGE.canvas.toDataURL();};
        const a=frame(1.2),b=frame(2.07);
        return a!==b && a===frame(1.2) && b===frame(2.07);
      }),`${aspect} pop=${state}: repeatable seeks`);
      if(save) for(const t of [1,1.86,2,2.07,3.2]){
        await page.evaluate(time=>window.seekTo(time),t);
        writeFileSync(`${save}/${aspect.replace(':','x')}-pop${state}-${t}.png`,await page.screenshot());
      }
    }
  }
  assert.deepEqual(errors,[]);
  console.log('Accent timing, rim direction, separation, economy fallback and replay passed');
} finally {
  await browser?.close();
  await srv.close();
}
