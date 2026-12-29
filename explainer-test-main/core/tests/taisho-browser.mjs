import assert from 'node:assert/strict';
import { startStaticServer } from '../render/server.mjs';
import { launchHeadlessBrowser } from '../render/browser.mjs';

const srv = await startStaticServer();
let browser;
try {
  browser = await launchHeadlessBrowser();
  for (const aspect of ['9:16','16:9']) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.goto(`${srv.baseUrl}/core/examples/signal.html?capture=1&aspect=${aspect}`);
    assert.deepEqual(errors, []);
    await page.waitForFunction(() => window.READY);
    const subtitle = await page.evaluate(async portrait => {
      const {drawMangaSubtitles} = await import('/core/runtime/taisho-subtitles.js');
      const ctx = document.createElement('canvas').getContext('2d');
      const W = portrait ? 1080 : 1920, H = portrait ? 1920 : 1080;
      const stage = {ctx, W, H, isPortrait:portrait};
      const calls = [];
      ctx.fillText = (line,x,y) => {
        const m = ctx.getTransform();
        calls.push([line,ctx.fillStyle,ctx.font,Math.round(m.e+x),Math.round(m.f+y),ctx.shadowBlur,ctx.shadowOffsetY,ctx.measureText(line).width]);
      };
      const phrases = [[1,'First\nSecond'],[3,'Final'],[4,'W'.repeat(40)],[5,'']];
      for(const time of [0,1.2,3.2,4.2,5.2]) drawMangaSubtitles(stage,time,phrases,3);
      return {calls, restored:ctx.getTransform().isIdentity && ctx.shadowBlur===0};
    }, aspect==='9:16');
    const portrait = aspect==='9:16';
    assert.equal(subtitle.calls.length,4);
    assert.ok(subtitle.restored);
    assert.deepEqual(subtitle.calls.map(c=>c[1]),['#fff6e2','#ed795d','#ffca74','#ffca74']);
    assert.deepEqual(subtitle.calls[0].slice(2,7),portrait?['bold 59px Georgia',504,1409,11,4]:['bold 57px Georgia',960,847,11,4]);
    assert.equal(subtitle.calls[1][4]-subtitle.calls[0][4],65);
    assert.ok(subtitle.calls[3][7] <= (portrait?1080:1920)*.708+1);
    const engraving = await page.evaluate(async () => {
      const { drawEngraving } = await import('/core/runtime/taisho-engraving.js');
      const { drawSculptedBust } = await import('/core/runtime/taisho-rig.js');
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 192;
      // Match stableCanvas: repeated readback must not switch raster backends.
      const ctx = canvas.getContext('2d', {willReadFrequently:true});
      const path = new Path2D();
      path.arc(0, 0, 48, 0, 2*Math.PI);
      ctx.translate(96, 96);
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = '#abcdef';
      const frame = (angle, detail = 1) => {
        ctx.clearRect(-96, -96, 192, 192);
        drawEngraving(ctx, path, {x:-48,y:-48,w:96,h:96}, {angle, detail});
        return canvas.toDataURL();
      };
      const first = frame(0);
      const clipped = ctx.getImageData(52,52,1,1).data[3] === 0;
      ctx.fillRect(-90,-90,4,4);
      const restored = ctx.getImageData(7,7,1,1).data[3] === 204 && ctx.fillStyle === '#abcdef';
      const relit = first !== frame(Math.PI);
      const detailed = first !== frame(0, 0);
      const stable = first === frame(0);
      const portrait = engraving => {
        ctx.clearRect(-96,-96,192,192);
        drawSculptedBust(ctx, {x:0,y:0,scale:0.8,t:1,engraving});
        return canvas.toDataURL();
      };
      const original = portrait();
      return {clipped, restored, relit, detailed, stable,
        disabled:original === portrait({strength:0}), enabled:original !== portrait({strength:1})};
    });
    for (const [key, ok] of Object.entries(engraving)) assert.ok(ok, `${aspect}: engraving ${key}`);
    const checks = await page.evaluate(async () => {
      const { drawHumanoidRig } = await import('/core/runtime/taisho-rig.js');
      const capture = t => { window.seekTo(t); return window.STAGE.canvas.toDataURL(); };
      const frames = [0.12,2.34,4.71].map(capture);
      const repeat = [4.71,2.34,0.12].every((t,i) => capture(t) === frames[2-i]);
      const joints = drawHumanoidRig(window.STAGE.ctx, { x:600,y:900,facing:-1,scale:2,celT:1.4,
        targets:{rightHand:{x:350,y:340},leftFoot:{x:680,y:900}} });
      return { repeat, distinct:new Set(frames).size, hand:joints.rightHand, foot:joints.leftFoot };
    });
    assert.deepEqual(errors, []);
    assert.ok(checks.repeat, `Non-repeatable ${aspect} seek`);
    assert.equal(checks.distinct,3);
    assert.ok(Math.hypot(checks.hand.x-350,checks.hand.y-340)<1e-6);
    assert.ok(Math.hypot(checks.foot.x-680,checks.foot.y-900)<1e-6);
    console.log(`${aspect}: replay, mirrored IK and sole contact passed`);
    await page.addInitScript(() => {
      const original=HTMLCanvasElement.prototype.getContext;
      window.surfaces=new Set();
      HTMLCanvasElement.prototype.getContext=function(...args){
        window.surfaces.add(this);
        return original.apply(this,args);
      };
    });
    await page.goto(`${srv.baseUrl}/core/examples/harbor.html?capture=1&aspect=${aspect}&profile=economy`);
    await page.waitForFunction(()=>window.READY);
    const result=await page.evaluate(()=>{
      const st=window.STAGE;
      window.seekTo(1.71);
      const first=st.canvas.toDataURL();
      window.seekTo(4.1);
      const changed=first!==st.canvas.toDataURL();
      window.seekTo(1.71);
      const same=first===st.canvas.toDataURL();
      st.drawText('probe',st.W/2,st.H/2,{align:'center',size:40});
      const box=st.frameTexts.at(-1);
      return {changed,same,center:(box.x0+box.x1)/2,logical:st.W,
        buffers:[...window.surfaces].filter(c=>c.width>128 || c.height>128).map(c=>[c.width,c.height])};
    });
    assert.deepEqual(errors,[]);
    assert.ok(result.changed && result.same);
    assert.ok(Math.abs(result.center-result.logical/2)<2);
    assert.deepEqual(result.buffers,[aspect==='9:16'?[720,1280]:[1280,720]]);
    console.log(`${aspect}: economy single buffer, logical text and replay passed`);
    await page.close();
  }
} finally {
  await browser?.close();
  await srv.close();
}