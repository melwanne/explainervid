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
    const {drawCoatArm,drawPalm}=await import('/core/runtime/taisho-arm.js');
    const make=draw=>{
      const canvas=document.createElement('canvas');canvas.width=canvas.height=800;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      const before=JSON.stringify([ctx.getTransform().toJSON(),ctx.lineWidth,ctx.fillStyle]);
      draw(ctx);
      return {url:canvas.toDataURL(),clean:before===JSON.stringify([ctx.getTransform().toJSON(),ctx.lineWidth,ctx.fillStyle]),
        at:(x,y)=>[...ctx.getImageData(Math.round(x),Math.round(y),1,1).data]};
    };
    // Palm scale 20 with fingers up: local (u,v) lands at (400+20v, 600-20u).
    const palm=(extra={})=>make(c=>drawPalm(c,{x:400,y:600,scale:20,skin:'#ff0000',ink:'#0000ff',...extra}));
    const open=palm(), local=(p,u,v)=>p.at(400+20*v,600-20*u);
    const blue=(p,u,v)=>{const [r,,b,a]=local(p,u,v);return a>0 && b>r;};
    const joins=[[-5.9,-.13],[-2,-.03],[1.9,.07]].flatMap(([v,a])=>[10.2,11.2,12.2,13.2].map(u=>blue(open,u,v+(u-9.8)*Math.tan(a))));
    const arm={shoulder:{x:300,y:200},elbow:{x:420,y:600},wrist:{x:430,y:340},width:60,sleeve:'#00ff00',cuff:'#ffff00',ink:'#0000ff'};
    const a=make(c=>drawCoatArm(c,arm)), b=make(c=>drawCoatArm(c,arm));
    const rejects=[{...arm,elbow:null},{...arm,wrist:{x:NaN,y:0}},{...arm,width:0}].map(bad=>{
      try{make(c=>drawCoatArm(c,bad));return false;}catch(e){return e instanceof RangeError;}});
    return {joins,thumbLeft:local(open,8.5,-9.5)[3],thumbRight:local(open,8.5,9.5)[3],
      mirrored:local(palm({side:-1}),8.5,9.5)[3],curled:palm({curl:1}).url!==open.url,
      shoulder:a.at(300,200),forearm:a.at(424,480),cuff:a.at(430,350),repeat:a.url===b.url,clean:a.clean&&open.clean,rejects};
  });
  assert.ok(r.joins.every(x=>!x),'no outline where fingers meet the palm');
  assert.ok(r.thumbLeft>0 && r.thumbRight===0,'thumb on the requested side');
  assert.ok(r.mirrored>0,'side mirrors the thumb');
  assert.ok(r.curled,'curl changes the hand');
  assert.deepEqual(r.shoulder,[0,255,0,255],'shoulder keeps the plain coat colour');
  assert.ok(r.forearm[1]>120 && r.forearm[1]>r.forearm[0],'forearm uses the coat colour');
  assert.ok(r.cuff[0]>150 && r.cuff[1]>150,'cuff sits on the wrist');
  assert.ok(r.repeat,'same input, same picture');
  assert.ok(r.clean,'restores the drawing state');
  assert.deepEqual(r.rejects,[true,true,true],'rejects broken joints');
  console.log('Joined fingers, thumb side, curl, coat blend, cuff, replay and joint checks passed');
} finally {
  await browser?.close();
  await srv.close();
}
